// Shift progress lives in the same save as the vehicle and player.
window.createShift = ({saved,player,people,lift,driving,toast,save}) => {
  const $=id=>document.getElementById(id);
  const touch=matchMedia("(pointer: coarse)").matches;
  const s={day:1,job:0,time:0,cash:0,xp:0,energy:100,battery:100,forks:false,
    crashes:0,friends:{},found:false,spill:Math.floor(Math.random()*3),...saved};
  const spills=[[96,54],[95,62],[94,70]];
  const jobs=[
    ["Return a parking lot cart",105,95],["Push it to the corral",114,91],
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
    if(s.assignment&&api.jobs)return api.jobs.target();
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
      s.job=0;toast("Shift "+s.day+" • Start in the parking lot");save();return;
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
    if(!person&&near(x,y))advance();
    else toast((person?(touch?"TALK • ":"Space / TALK • "):"Follow the gold marker • ")+label);
  }
  function greet(n){
    if(n.isStation){s.energy=100;return;}
    const name=n.name;
    s.friends[name]=Math.min(5,(s.friends[name]||0)+1);
    if(!s.assignment&&!s.storyOn&&jobs[s.job]?.[3]===name)advance();
    else if(s.friends[name]===3)toast(name+" • Check the back of Produce for something golden.");
  }
  function extra(n){
    const bond=s.friends[n.name]||0;
    if(n.name==="Mama King"&&bond)return "Preston, I brought your dinosaur lunch box. Carlos said to use the loudspeaker.";
    if(n.name==="Carlos"&&s.crashes)return "The shelves are winning, Preston. Want me to draw you a parking spot?";
    if(bond>=3)return "Between us, I hid a golden pear in Produce. Try WORK near the back.";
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
    $("count").textContent="D"+s.day+" "+String(Math.floor(minutes/60)%24).padStart(2,"0")+":"+String(minutes%60).padStart(2,"0")+"  $"+s.cash;
    $("energy").value=s.energy;
    const [label,x,y,person]=target();
    $("task").textContent=(person?"TALK":touch?(driving()?"LIFT":"WORK"):"F")+" · "+label+(driving()?" · "+Math.ceil(s.battery)+"% "+(s.forks?"↑":"↓"):"");
    $("work").textContent=s.storyOn||s.assignment?"WORK":s.job<0?"START":driving()?"LIFT":"WORK";
    const g=$("radar").getContext("2d");
    g.drawImage($("baseMap"),0,0,136,102);
    for(const [a,b,c] of [[lift.px/32,lift.py/32,"#51ddff"],[x,y,"#ffd131"],[player.x/32,player.y/32,"#ff5345"]]){
      g.fillStyle="#101925";g.fillRect(a-4,b-4,8,8);g.fillStyle=c;g.fillRect(a-3,b-3,6,6);
    }
  }
  function card(){
    return ["PRESTON   /   #0693   /   "+rank(),s.xp+" XP   •   $"+s.cash+"   •   Energy "+Math.ceil(s.energy)+"%",
      "Kit   "+(s.job===1?"Shopping cart":s.job===3?"Mop":loaded()?"Water pallet":"Warehouse keys")+(s.found?" + golden pear":""),
      "Forklift "+Math.ceil(s.battery)+"%  •  Charge at (111,72)",
      "Friends   "+(Object.entries(s.friends).map(([n,b])=>n+" "+b+"/5").join(" · ")||"Talk to coworkers"),
      "Carlos rivalry   "+s.crashes+" bumps",
      "",...jobs.map(([name],i)=>(i<s.job||s.job<0?"✓ ":i===s.job?"▶ ":"  ")+name)].join("\n");
  }
  const api={s,target,tick,greet,extra,work,crash,card,rush,loaded,near};
  return api;
};
