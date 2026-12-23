// Shift progress lives in the same save as the vehicle and player.
window.createShift = ({saved,player,people,lift,driving,toast,save}) => {
  const $=id=>document.getElementById(id);
  const touch=matchMedia("(pointer: coarse)").matches;
  const cash=()=>Number.isInteger(s.cash)?s.cash:s.cash.toFixed(2);
  const s={day:1,job:0,time:0,cash:0,xp:0,energy:100,battery:100,forks:false,
    crashes:0,friends:{},found:false,spill:Math.floor(Math.random()*3),...saved};
  // Apply the opening deposit once, preserving the net of earlier purchases and pay.
  if(!s.openingDeposit){
    s.cash+=10000;
    s.openingDeposit=true;
    s.ledger??=[];
    s.ledger.push(["Opening deposit",10000]);
  }
  delete s.friends.Amanda;
  const closeFriends=["Borhan","Omar","Carlos"];
  for(const name of closeFriends)s.friends[name]=5;
  // Daily store-clock minutes. Lane 3 stays open for clothing purchases.
  const cashiers=[
    {name:"Borhan",lane:3,start:600,end:630,relief:true},
    {name:"Carlos",lane:4,start:645,end:675,relief:false}
  ].map(slot=>({...slot,person:people.find(n=>n.name===slot.name)})).filter(c=>c.person);
  // Carts live where they do at a real Costco: members leave them in the
  // parking-lot corrals, and the front end nests them in rows by the entrance.
  const CAP=16,lotCorral=p=>p.y>=90||p.x>=141;
  const corralProps=(window.Game?.map?.props||[]).filter(p=>p.type==="cartCorral");
  const corrals=corralProps.filter(lotCorral).map(p=>({x:p.x,y:p.y,key:p.x+","+p.y}));
  const fronts=corralProps.filter(p=>!lotCorral(p));
  function stockCorrals(){
    s.corrals??={};
    corrals.forEach((c,i)=>{s.corrals[c.key]=Math.max(s.corrals[c.key]||0,[5,3,4,2,3][i%5]);});
  }
  // Older saves held loose carts collected from fixed spots in the lot.
  s.carts??=Array.isArray(s.collected)?s.collected.length:0;
  delete s.collected;
  stockCorrals();s.frontCarts??=20;
  const corralCarts=c=>s.corrals[c.key]||0;
  const jobsOn=()=>!!window.Game?.features?.shiftJobs;
  const remaining=()=>jobsOn()&&s.job===0?corrals.filter(c=>corralCarts(c)>0).map(c=>[c.x,c.y+4]):[];
  const cartCount=()=>jobsOn()&&!s.storyOn&&!s.assignment&&!driving()&&(s.job===0||s.job===1)?s.carts:0;
  // Stand at the corral's open end, on the drive aisle.
  const approach=c=>[c.x,c.y+8];
  const distance=([x,y])=>Math.hypot(player.x/32-x-.5,player.y/32-y-.8);
  const closest=()=>corrals.filter(c=>corralCarts(c)>0).sort((a,b)=>distance(approach(a))-distance(approach(b)))[0];
  const carts={
    corrals,
    // A member leaving drops a cart in the corral; a member arriving takes one from the front.
    deposit(c){s.corrals[c.key]=Math.min(CAP,corralCarts(c)+1);},
    take(){s.frontCarts=Math.max(0,s.frontCarts-1);},
    count(p){
      if(lotCorral(p))return s.corrals[p.x+","+p.y]||0;
      const i=fronts.indexOf(p);
      return Math.max(0,Math.min(CAP,s.frontCarts-i*CAP));
    }
  };
  const spills=[[96,54],[95,62],[94,70]];
  const jobs=[
    ["Collect 10 carts",99,91],["Return 10 carts",114,91],
    ["Talk to Borhan",99,39,"Borhan"],["Mop the spill",...spills[s.spill]],
    ["Talk to Carlos",99,41,"Carlos"],["Lift the water pallet",111,76],
    ["Stock the water shelf",110,63],["Lift the second pallet",111,76],
    ["Stack the second pallet",110,63],["Charge at the yellow bay",111,72],
    ["Clock out at the office",110,36]
  ];
  const rank=()=>s.xp>=400?"Shift lead":s.xp>=120?"Senior driver":"Driver";
  const near=(x,y,r=2)=>Math.hypot(player.x/32-x-.5,player.y/32-y-.8)<r;
  const vehicleJob=()=>s.job>=5&&s.job<=9;
  const loaded=()=>s.job===6||s.job===8;
  function target(){
    if(s.storyOn&&api.story?.active())return api.story.target();
    if(s.errand&&api.errands)return api.errands.target();
    if(!jobsOn())return ["Tap to choose a Costco task",player.x/32-.5,player.y/32-.8];
    if(s.assignment&&api.jobs)return api.jobs.target();
    if(s.job===0){const c=closest();return ["Collect carts "+s.carts+"/10"+(c?" • corral has "+corralCarts(c):""),...(c?approach(c):[114,91])];}
    if(s.job<0)return ["Clock in",player.x/32,player.y/32];
    if(vehicleJob()&&!driving())return ["Board forklift",lift.px/32-.5,lift.py/32-.8,"Lift"];
    const job=jobs[s.job], n=people.find(p=>p.name===job[3]);
    return n?[job[0],n.px/32-.5,n.py/32-.8,n.name]:job;
  }
  function advance(){
    s.xp+=10;
    s.job++;
    if(s.job===jobs.length){
      const pay=80+Math.floor(s.xp/100)*5+Math.max(0,20-s.crashes*2);
      s.cash+=pay;s.ledger??=[];
      s.ledger.unshift(["Day "+s.day+" • Paycheck",pay]);s.ledger=s.ledger.slice(0,32);
      toast("Shift "+s.day+" paid $"+pay+" • "+rank()+(touch?" • Tap START to clock in":" • F to clock in again"));
      Object.assign(s,{job:-1,day:s.day+1,energy:100,time:0,crashes:0,forks:false});
    }else{
      const note={3:"Borhan • Grab the mop. Someone dropped a soda.",5:"Carlos • Two water pallets to the shelf by Tire, then recharge."};
      toast(note[s.job]||"✓ +10 XP • "+jobs[s.job][0]);
    }
    Sound.beep(740,.12);
    save();
  }
  function work(){
    if(s.job<0){
      s.spill=(s.spill+1)%3;
      jobs[3]=["Mop the spill",...spills[s.spill]];
      s.carts=0;s.job=0;stockCorrals();toast("Shift "+s.day+" • Bring in the carts from the lot corrals");save();return;
    }
    if(!s.found&&near(40,83)){
      s.found=true;s.cash+=15;s.ledger??=[];s.ledger.unshift(["Golden pear",15]);toast("Golden pear! Mama King • Finally, a vegetable. +$15");save();return;
    }
    const [label,x,y,person]=target();
    if(driving()){
      if(near(111,72,2.4)&&(!vehicleJob()||s.job===9||s.battery<20)){
        s.battery=100;
        if(s.job===9)advance();else toast("Battery charged");return;
      }
      if(vehicleJob()&&s.job<9&&near(x,y,2.5)){
        s.forks=!loaded();advance();return;
      }
      s.forks=!s.forks;toast(s.forks?"Forks raised":"Forks lowered");return;
    }
    if(s.job===0&&near(x,y,2.4)){
      const c=closest();
      if(!c){toast("The corrals are empty • Members will bring more carts");return;}
      const took=Math.min(corralCarts(c),10-s.carts);
      s.corrals[c.key]-=took;s.carts+=took;
      if(s.carts>=10)advance();
      else {Sound.beep(480+s.carts*30,.08);toast("Took "+took+(took===1?" cart":" carts")+" • "+s.carts+"/10");save();}
      return;
    }
    if(s.job===1&&near(x,y)){
      // Nest the returned carts into the rows by the entrance.
      s.frontCarts=Math.min(CAP*Math.max(1,fronts.length),s.frontCarts+s.carts);s.carts=0;
      advance();return;
    }
    if(!person&&near(x,y))advance();
    else toast((person?(touch?"TALK • ":"Space / TALK • "):"Follow the gold marker • ")+label);
  }
  function greet(n){
    if(n.isStation){s.energy=100;return;}
    const name=n.name;
    // Amanda is Preston's ex. Talking to her never builds a friendship.
    if(name==="Amanda"){s.friends[name]=0;if(!s.assignment&&!s.storyOn&&jobs[s.job]?.[3]===name)advance();return;}
    s.friends[name]=Math.min(5,(s.friends[name]||0)+1);
    if(!s.assignment&&!s.storyOn&&jobs[s.job]?.[3]===name)advance();
  }
  function extra(n){
    const bond=s.friends[n.name]||0;
    if(n.name==="Mama King"&&bond)return "Preston, I brought your dinosaur lunch box. Carlos said to use the loudspeaker.";
    if(n.name==="Carlos"&&s.crashes)return "The shelves are winning, Preston. Want me to draw you a parking spot?";
    return null;
  }
  let cooldown=0,refresh=0;
  function crash(){
    if(cooldown>0)return;
    cooldown=4;s.crashes++;s.energy=Math.max(0,s.energy-5);
    toast("Carlos • That shelf had right of way! Safety bonus −$2");
  }
  const rush=()=>s.job>=0&&s.time%120>=50&&s.time%120<95;
  function tick(dt,distance){
    cooldown-=dt;
    if(s.job>=0&&!s.storyOn){
      s.time+=dt;
      s.energy=Math.max(0,s.energy-distance/350);
    }
    if(driving())s.battery=Math.max(0,s.battery-distance/250);
    if((refresh-=dt)>0)return;
    refresh=.1;
    const minutes=Math.floor(s.minutes);
    $("count").textContent="D"+s.day+" "+String(Math.floor(minutes/60)%24).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0")+"  $"+cash();
    $("energy").value=s.energy;
    const [label,x,y,person]=target();
    if(!jobsOn()){
      // Costco tasks only: the bar names the active task, or invites a tap to pick one.
      $("task").textContent=s.storyOn||s.errand?(person?"TALK":"TASK")+" · "+label:"☐ TASKS · Tap to choose";
      $("work").textContent="WORK";
    }else{
    $("task").textContent=(person?"TALK":touch?(driving()?"LIFT":"WORK"):"F")+" · "+label+(driving()?" · "+Math.ceil(s.battery)+"% "+(s.forks?"↑":"↓"):"");
    $("work").textContent=s.storyOn||s.assignment||s.errand?"WORK":s.job<0?"START":driving()?"LIFT":"WORK";
    }
    const g=$("radar").getContext("2d");
    g.save();g.scale(136/Game.map.lot.width,102/Game.map.lot.depth);
    g.drawImage($("baseMap"),0,0,Game.map.lot.width,Game.map.lot.depth);
    g.fillStyle="#16f6ce";
    if(!s.storyOn&&!s.assignment)for(const [a,b] of remaining())g.fillRect(a-2,b-2,4,4);
    for(const [a,b,c] of [[lift.px/32,lift.py/32,"#51ddff"],[x,y,"#ffd131"],[player.x/32,player.y/32,"#ff5345"]]){
      g.fillStyle="#101925";g.fillRect(a-4,b-4,8,8);g.fillStyle=c;g.fillRect(a-3,b-3,6,6);
    }
    g.restore();
  }
  function card(){
    return ["PRESTON   /   #0693   /   "+rank(),s.xp+" XP   •   $"+cash()+"   •   Energy "+Math.ceil(s.energy)+"%",
      "Kit   "+(cartCount()?cartCount()+"/10 carts":s.job===3?"Mop":loaded()?"Water pallet":"Warehouse keys")+(s.found?" + golden pear":""),
      "Forklift "+Math.ceil(s.battery)+"%  •  Charge at (111,72)",
      "Best friends   "+closeFriends.join(" · "),
      "Coworkers   "+(Object.entries(s.friends).filter(([name])=>name!=="Amanda"&&!closeFriends.includes(name)).map(([n,b])=>n+" "+b+"/5").join(" · ")||"Talk to coworkers"),
      "Carlos rivalry   "+s.crashes+" bumps",
      "",...(jobsOn()?jobs.map(([name],i)=>(i<s.job||s.job<0?"✓ ":i===s.job?"▶ ":"  ")+name):
        ["COSTCO TASKS",...(api.errands?.list||[]).map(e=>(api.errands.checked(e)?"✓ ":s.errand?.id===e.id?"▶ ":"☐ ")+e.task)])].join("\n");
  }
  // Whether the gold marker and map pin have somewhere to point.
  const hasTarget=()=>!!(s.storyOn||s.errand||jobsOn()&&(s.job>=0||s.assignment));
  const api={s,cashiers,jobsOn,hasTarget,carts,buddies:closeFriends.map(name=>people.find(n=>n.name===name)),remaining,cartCount,target,tick,greet,extra,work,crash,card,rush,loaded,near};
  return api;
};
