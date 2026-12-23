// User-level macOS job. Only the daily run or an interrupted item may start a team.
const fs = require('node:fs');
const path = require('node:path');
const {spawn,execFileSync} = require('node:child_process');
const {createInterface} = require('node:readline');

const root = process.cwd();
const queue = path.join(root,'docs/agent-progress.md');
const local = path.join(root,'dist/team');
const stateFile = path.join(local,'state.json');
const clock = new Intl.DateTimeFormat('sv-SE',{
  timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'
});
function today(now){
  const [date,hour] = clock.format(now).split(' ');
  return {date,hour:Number(hour)};
}
function due(state,now){
  const {date,hour} = today(now);
  if(state.retryAfter && now.getTime()<state.retryAfter)return false;
  return state.pending || (hour>=8 && date!==state.lastDay);
}
function quota(result){
  const bucket=result?.rateLimitsByLimitId?.codex ?? result?.rateLimits;
  if(!bucket)throw Error('Codex returned no usage data');
  const windows=[bucket.primary,bucket.secondary].filter(w=>Number.isFinite(w?.usedPercent));
  if(!windows.length && !bucket.rateLimitReachedType && !bucket.credits?.hasCredits && !bucket.credits?.unlimited)
    throw Error('Codex usage unavailable');
  const full=windows.filter(w=>w.usedPercent>=100);
  return {
    blocked:Boolean(bucket.rateLimitReachedType || full.length),
    reset:Math.max(0,...full.map(w=>(w.resetsAt||0)*1000))
  };
}

function readQuota(){
  return new Promise((resolve,reject)=>{
    const server=spawn('codex',['app-server','--stdio'],{stdio:['pipe','pipe','ignore']});
    const timer=setTimeout(()=>finish(Error('Codex usage check timed out')),30000);
    function finish(err,value){
      clearTimeout(timer);
      server.stdin.end();
      server.kill();
      if(err)reject(err);else resolve(value);
    }
    server.once('error',finish);
    server.stdin.on('error',finish);
    server.once('close',()=>{clearTimeout(timer);reject(Error('Usage check closed before reply'));});
    const send=msg=>server.stdin.write(JSON.stringify(msg)+'\n');
    createInterface({input:server.stdout}).on('line',line=>{
      let msg;
      try {msg=JSON.parse(line);} catch {return;}
      if(msg.id!==1 && msg.id!==2)return;
      if(msg.error)return finish(Error('Usage check failed: '+msg.error.message));
      if(msg.id===1){
        send({method:'initialized'});
        send({id:2,method:'account/rateLimits/read'});
      }else{
        try {finish(null,quota(msg.result));} catch(err){finish(err);}
      }
    });
    send({id:1,method:'initialize',params:{clientInfo:{name:'prestons_shift_team',title:'Preston’s Shift',version:'1.0'}}});
  });
}

module.exports={quota,today,due,readQuota};
if(require.main===module && process.argv[2]==='--check'){
  readQuota().then(q=>console.log(q.blocked?'Waiting for usage':'Codex usage available')).catch(e=>{console.error(e.message);process.exitCode=1;});
}

const instructions = `Work as my local software team on Preston's Shift in this repository.
Read docs/agent-progress.md and docs/roadmap.md. Respect current game decisions and my existing work.
As lead, inspect git status and any unfinished changes, record a checkpoint and scope one small playable step from the first unchecked task.
Assign an implementation subagent and a separate QA/review subagent. Explicitly give them different file responsibilities. Use specialist subagents for gameplay, UI/art, writing or performance where the step needs them. Keep work coordinated and wait for review of the actual code. Verify findings and fix regressions.
Update docs/agent-progress.md as you go, including remaining work and tests. Only check off a finished item after independent review and passing tests. Check mobile usability, saves and performance where relevant. Verify with npm test, git diff --check, npm run bundle and ./node_modules/.bin/cap copy ios. Report missing checks honestly.
Work only on this game. Keep changes local. No commits, pushes, installs, deployments, external messages, billing changes, purchases, reset redemption or edits to scheduling or the runner. Never discard another person's changes. If a decision is needed, document it and move to independent work.
If a usage limit interrupts you or a teammate, preserve unfinished work, stop and include TEAM_USAGE_LIMIT in your final response. Otherwise summarize changes, checks and next steps in a short development report.`;

function runTeam(){
  return new Promise((resolve,reject)=>{
    const proc=spawn('codex',['exec','--sandbox','workspace-write','--json','-C',root,instructions],
      {stdio:['ignore','pipe','pipe']});
    let report='',limited=false,lastError='';
    const inspect=text=>{
      if(/TEAM_USAGE_LIMIT|usage[ _-]limit (?:has been |was )?(?:reached|exceeded)|hit your usage limit|usage_limit_reached|out of credits|insufficient_quota/i.test(text))limited=true;
    };
    createInterface({input:proc.stdout}).on('line',line=>{
      let event;
      try {event=JSON.parse(line);} catch {return;}
      if(event.type==='item.completed' && event.item?.type==='agent_message'){
        report=event.item.text;
        inspect(report);
      }
      if(event.type==='error'||event.type==='turn.failed'||event.item?.type==='error'){
        lastError=event.error?.message || event.message || event.item?.message || 'Codex turn failed';
        inspect(lastError);
      }
    });
    createInterface({input:proc.stderr}).on('line',inspect);
    proc.once('error',reject);
    proc.once('close',code=>resolve({limited,report,code,lastError}));
  });
}

function save(state){
  fs.writeFileSync(stateFile+'.tmp',JSON.stringify(state,null,2)+'\n',{mode:0o600});
  fs.renameSync(stateFile+'.tmp',stateFile);
}
function log(text){
  fs.appendFileSync(path.join(local,'runs.log'),new Date().toISOString()+' '+text+'\n',{mode:0o600});
}
async function main(){
  fs.mkdirSync(local,{recursive:true,mode:0o700});
  if(fs.existsSync(path.join(local,'paused')))return;
  const state=fs.existsSync(stateFile)?JSON.parse(fs.readFileSync(stateFile,'utf8')):{};
  if(!due(state,new Date()))return;
  if(!fs.existsSync(queue) || !/^- \[ \] /m.test(fs.readFileSync(queue,'utf8')))return;
  const branch=execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim();
  if(branch!=='feature/san-antonio-realism'){
    if(state.blockedBranch!==branch)log('Waiting for feature/san-antonio-realism branch');
    save({...state,blockedBranch:branch});return;
  }
  // launchd serializes invocations of this job. Persist the handoff before starting Codex.
  state.pending=true;
  delete state.blockedBranch;
  const defer=(reason,reset=0)=>{
    state.retryAfter=Math.max(Date.now()+14*60000,reset);
    save(state);log(reason+' · retry after '+new Date(state.retryAfter).toISOString());
  };
  let usage;
  try {usage=await readQuota();}catch(e){return defer(e.message);}
  if(usage.blocked)return defer('Waiting for Codex usage',usage.reset);
  save(state);
  log('Starting game team');
  const result=await runTeam();
  if(result.limited){
    const after=await readQuota().catch(()=>null);
    return defer('Usage limit reached',after?.reset);
  }
  const {date}=today(new Date());
  const ok=result.code===0 && result.report && !result.lastError;
  const report=result.report || result.lastError || 'Codex exited with code '+result.code;
  fs.appendFileSync(path.join(local,date+'.md'),'## '+new Date().toISOString()+'\n\n'+report+'\n\n',{mode:0o600});
  log(ok?'Run finished':'Run needs review. See '+date+'.md');
  save({lastDay:date,pending:false});
}
if(require.main===module && process.argv[2]==='--scheduled'){
  main().catch(err=>{console.error(err.message);process.exitCode=1;});
}
