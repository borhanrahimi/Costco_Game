// Install the reviewed runner as a per-user LaunchAgent on this Mac.
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {execFileSync}=require('node:child_process');
const {today}=require('./team-runner.cjs');
const root=path.resolve(__dirname,'..');
const label='com.prestonsshift.team';
const domain='gui/'+process.getuid();
const support=path.join(os.homedir(),'Library/Application Support/PrestonsShiftTeam');
const plist=path.join(os.homedir(),'Library/LaunchAgents',label+'.plist');
const runner=path.join(support,'team-runner.cjs');
const local=path.join(root,'dist/team');
const escapeXML=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const bin=path.dirname(process.execPath);
const xml=`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>${label}</string>
  <key>ProgramArguments</key><array>
    <string>${escapeXML(process.execPath)}</string>
    <string>${escapeXML(runner)}</string><string>--scheduled</string>
  </array>
  <key>WorkingDirectory</key><string>${escapeXML(root)}</string>
  <key>EnvironmentVariables</key><dict>
    <key>PATH</key><string>${escapeXML(bin)}:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
  </dict>
  <key>StartCalendarInterval</key><dict><key>Hour</key><integer>8</integer><key>Minute</key><integer>0</integer></dict>
  <key>StartInterval</key><integer>900</integer>
  <key>RunAtLoad</key><true/>
  <key>StandardErrorPath</key><string>${escapeXML(support)}/errors.log</string>
</dict></plist>\n`;
if(process.argv[2]==='--preview'){
  process.stdout.write(xml);
}else if(process.argv[2]==='--install'){
  fs.accessSync(path.join(bin,'codex'),fs.constants.X_OK);
  if(fs.existsSync(plist)||fs.existsSync(runner))throw Error('Game team already installed. Check the existing job before changing it.');
  fs.mkdirSync(support,{recursive:true,mode:0o700});
  fs.mkdirSync(path.dirname(plist),{recursive:true});
  fs.mkdirSync(local,{recursive:true,mode:0o700});
  // The interactive team is handling today's work. First scheduled run is tomorrow.
  const state=path.join(local,'state.json');
  if(!fs.existsSync(state))fs.writeFileSync(state,JSON.stringify({lastDay:today(new Date()).date,pending:false})+'\n',{flag:'wx',mode:0o600});
  fs.copyFileSync(path.join(__dirname,'team-runner.cjs'),runner,fs.constants.COPYFILE_EXCL);
  fs.writeFileSync(plist,xml,{flag:'wx',mode:0o600});
  execFileSync('/usr/bin/plutil',['-lint',plist],{stdio:'inherit'});
  execFileSync('/bin/launchctl',['bootstrap',domain,plist],{stdio:'inherit'});
  console.log('Loaded '+domain+'/'+label);
}
