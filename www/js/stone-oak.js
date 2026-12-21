// Stone Oak uses a separate scene so a trip never moves the warehouse forklift.
window.createStoneOak=(shift,story,look,save,radio)=>{
  const s=shift.s;
  const p=s.trip??={place:"store",x:300,y:260,dir:"down",distance:0,speed:0};
  if(!City.stops[s.destination])delete s.destination;
  if(!City.stops[p.origin])p.origin=0;
  if(p.dest!=null&&!City.stops[p.dest]){
    p.dest=0;
    if(p.place==="district")p.place="store";
  }
  if(p.dest!==0)p.parking=false;
  s.minutes??=480+s.time;
  const active=()=>p.place!=="store",road=()=>p.place==="road";
  const clamp=(a,b,c)=>Math.max(b,Math.min(c,a));
  const clock=()=>[Math.floor(s.minutes/60)%24,Math.floor(s.minutes)%60].map(n=>String(n).padStart(2,"0")).join(":");
  const near=(x,y,r=46)=>Math.hypot(p.x-x,p.y-y)<r;
  const modes=["Auto","Clear","Rain","Storm"];
  const weather=()=>modes[s.weather||0];
  let gait=0,moving=false,brake=false,flash=0,stormTimer=4,noiseTime=0;
  const hour=()=>s.minutes%1440/60;
  const dark=()=>clamp(Math.abs(hour()-13)-5,0,2)/2;
  const rain=()=>s.weather||[1,2,3,1][Math.floor(s.minutes/120)%4];
  function enter(place,x,y){
    Object.assign(p,{place,x,y,speed:0,dir:"down"});
    Input.reset();save();
  }
  const venues=createVenues(p,s,save,()=>drive(true),shift.buddies);
  venues.order=()=>api.order();
  function navigate(dest){
    if(!City.stops[dest])return;
    s.destination=dest;
    if(road()){p.dest=dest;p.toHome=dest===1;p.parking=false;}
    save();
  }
  function drive(toHome){
    // Keep a saveable departure point independent of GPS changes and turns.
    if(!road())p.departure={place:p.place,x:p.x,y:p.y,dest:p.dest,route:s.destination};
    if(p.place==="diner"&&p.shared){s.meetForBurgers=false;delete p.shared;}
    p.origin=p.place==="store"?0:inside()||p.place==="yard"?1:p.dest;
    p.dest=s.destination??(toHome?1:0);
    Object.assign(p,{toHome:p.dest===1,distance:0,turn:0,reverse:false,signal:0,elapsed:0,follower:-250,cars:null,parking:false});
    enter("road",0,268);
  }
  p.dest??=p.toHome?1:0;
  function exitTruck(){
    if(!road()||p.speed>0)return false;
    // Older saves only recorded the origin stop.
    const origin=p.origin??0;
    const place=origin===0?"store":origin===1?"yard":origin===8?"gym":origin===7?"diner":origin===6?"window":"district";
    const fallback={store:[0,0],yard:[163,283],gym:[305,218],diner:[305,218],window:[295,267],district:[290,262]};
    const [x,y]=fallback[place];
    const from=p.departure||{place,x,y,dest:origin};
    if(from.route==null)delete s.destination;
    else s.destination=from.route;
    delete p.departure;
    Object.assign(p,{dest:from.dest,distance:0,signal:0,turn:0,parking:false,reverse:false,confirmed:false,waiting:false});
    // Don't re-trigger the automatic departure at the drive-through exit.
    enter(from.place,from.place==="window"?Math.min(from.x,310):from.x,from.y);
    return true;
  }
  function arrive(){
    delete p.departure;
    delete s.destination;
    p.parking=false;p.reverse=false;
    if(p.dest===1)enter("yard",163,283);
    else if(p.dest===0)enter("store",0,0);
    else if(p.dest===8)enter("gym",305,188);
    else if(p.dest===6||p.dest===7){p.bag=null;p.ate=false;enter("window",116,267);}
    else enter("district",290,262);
  }
  function gear(){
    if(!road())return;
    p.speed=0;p.reverse=!p.reverse;Input.reset();
  }
  const inside=()=>p.place==="inside";
  const furniture=[[41,80,127,69],[230,78,153,41],[457,75,112,46],[383,175,140,50],[104,228,109,54]];
  const yard=[[40,75,480,98],[65,207,186,60],[547,178,43,41]];
  function prompt(){
    if(road()){
      const name=City.stops[p.dest];
      if(p.signal&&p.cross-p.distance<390)return "Turn → "+City.stops[City.turn(p.cross,p.signal)];
      if(p.reverse)return "Reverse • ↑ back up · V drive";
      if(p.parking)return "Center in bay · brake · Space to park";
      if(p.speed===0)return name+" • ↑ drive · Space get out";
      return name+" • "+Math.floor(p.distance/36)+"% • "+(p.waiting?"Traffic stop":p.works?"Road work":p.rush?"Rush hour":"↑ drive · ↓ brake");
    }
    if(venues.active()){
      const [label,use]=venues.action();return (use?"Space • ":"")+label;
    }
    if(p.place==="window"&&p.dest===7&&!p.bag&&p.x<260)return "Space • Go inside or drive right";
    if(p.place==="window")return p.bag?"Drive right to leave • "+p.bag:Math.abs(p.x-298)<38?"Space • Order at the window":"Hold → to pull up to the window";
    if(p.place==="district"){
      return City.stops[p.dest]+" • Space by "+(p.dest===5?"River Walk sign":"truck")+" to leave";
    }
    if(inside()){
      if(near(206,100))return "Space • Bathroom mirror";
      if(near(303,288))return "Space • Go outside";
      if(near(108,165,60))return "Space • Sleep until 7 AM";
      if(near(515,139,50))return "Space • Make breakfast";
      return "Stone Oak • Home";
    }
    if(near(331,189))return "Space • Go inside";
    if(near(158,276,85))return "Space • Drive to "+City.stops[s.destination??0];
    return "← Tacoma   •   Front door ↑";
  }
  function use(){
    if(venues.active()){venues.action()[1]?.();return;}
    if(p.place==="window"&&p.dest===7&&!p.bag&&p.x<260){enter("diner",305,218);return;}
    if(p.place==="window"){
      if(Math.abs(p.x-298)<38&&!p.bag)api.order();
      else if(p.bag)drive(true);
      return;
    }
    if(p.place==="district"){
      if(p.dest===5?near(325,240,60):near(158,277,88))drive(true);
      return;
    }
    if(road()&&p.parking&&p.speed<5&&Math.abs(p.y-268)<17&&p.distance>=3540){p.parking=false;p.distance=3600;p.confirmed=true;return;}
    if(road()){Sound.beep(330,.18,"triangle",.08);Sound.beep(409,.18,"triangle",.06);return;}
    if(inside()){
      if(near(206,100)){api.mirror();return;}
      if(near(303,288))enter("yard",330,205);
      else if(near(108,165,60)){s.minutes=420;s.energy=100;Sound.beep(640,.15);}
      else if(near(515,139,50)){s.energy=100;Sound.beep(800,.1);}
    }else if(near(331,189))enter("inside",303,257);
    else if(near(158,276,85))drive(false);
    save();
  }
  function step(dt){
    const k=Input.keys,stick=Input.stick;
    let dx=Number(k.right)-Number(k.left),dy=Number(k.down)-Number(k.up);
    if(stick.id!==null){dx=stick.dx;dy=stick.dy;}
    if(road()){
      const throttle=-dy;
      p.turn=((p.turn||0)+(dx-(p.turn||0))*Math.min(1,dt*7));
      brake=throttle<-.1;
      p.speed=clamp(p.speed+dt*(brake?-360:throttle>.1?155*throttle:-78),0,260);
      if(!p.reverse&&!p.parking){
        City.traffic(p,s.minutes,dt);
        s.destination=p.dest;
      }
      if(p.reverse||p.parking)p.speed=Math.min(p.speed,65);
      p.distance=Math.max(0,p.distance+(p.reverse?-1:1)*p.speed*dt);
      if(p.distance<3500)p.parking=false;
      p.y=clamp(p.y+p.turn*dt*p.speed*.45,218,315);
      if(p.confirmed){p.confirmed=false;arrive();return;}
      if(p.dest===0&&s.manualPark&&p.distance>=3540){
        p.parking=true;
        if(p.distance>=3600){p.distance=3600;p.speed=0;}
        if(p.speed===0&&dx)p.y=clamp(p.y+dx*dt*35,218,315);
      }else if(p.distance>=3600)arrive();
      return;
    }
    if(p.place==="window"){
      p.x=clamp(p.x+dx*dt*108,95,p.bag?540:314);
      if(p.x>=530)drive(true);
      return;
    }
    const d=Math.max(1,Math.hypot(dx,dy));
    moving=Math.hypot(dx,dy)>.15;
    if(!moving)return;
    p.dir=Math.abs(dx)>Math.abs(dy)?dx>0?"right":"left":dy>0?"down":"up";
    const obstacles=venues.active()?(p.place==="gym"?[]:venues.tables):p.place==="district"?(p.dest===5?[]:[[65,207,186,60]]):inside()?furniture:yard;
    const clear=(x,y)=>!obstacles.some(([a,b,w,h])=>x>a-6&&x<a+w+6&&y>b-3&&y<b+h+6);
    const x=clamp(p.x+dx/d*dt*127,35,573),y=clamp(p.y+dy/d*dt*127,venues.active()?137:inside()?84:p.place==="district"?(p.dest===5?225:187):173,307);
    if(clear(x,p.y))p.x=x;
    if(clear(p.x,y))p.y=y;
    gait+=dt*12;
  }
  function atmosphere(dt,outside){
    s.minutes=(s.minutes+dt*(road()?4:2))%1440;
    flash=Math.max(0,flash-dt);
    if(outside&&rain()===3&&(stormTimer-=dt)<0){
      flash=.13;stormTimer=7+Math.random()*11;Sound.noise(.95,145,.22);
    }
    if((noiseTime-=dt)<=0){
      noiseTime=.75;
      if(road())Sound.beep(57+p.speed*.28,1,"triangle",.042);
      if(outside&&rain()>1)Sound.noise(1.4,3200,.032);
      else if(!active()&&!outside)Sound.noise(1.4,490,.017);
    }
  }
  function sky(g,w,h,t,outside){
    const sunset=Math.max(0,1-Math.abs(hour()-18.5)/1.8);
    g.fillStyle="rgba(255,126,55,"+sunset*.19+")";g.fillRect(0,0,w,h);
    g.fillStyle="rgba(9,20,61,"+dark()*(outside ? .54 : .16)+")";g.fillRect(0,0,w,h);
    if(!outside||rain()===1)return;
    g.fillStyle="#2d465e44";g.fillRect(0,0,w,h);
    g.strokeStyle="#c1e2f888";g.lineWidth=1;g.beginPath();
    for(let i=0;i<(rain()===3?225:115);i++){
      const x=(i*139+w-(t*100)%w)%w,y=(i*73+t*(270+i%7*24))%h;
      g.moveTo(x,y);g.lineTo(x-3,y+10);
    }
    g.stroke();
    if(flash>0){g.fillStyle="#e8eefe44";g.fillRect(0,0,w,h);}
  }
  function render(g,w,h,t){
    if(road()&&p.reverse)return City.reverse(g,w,h,p);
    if(road()){
      p.sunset=Math.max(0,1-Math.abs(hour()-18.5)/1.8);
      return drawTacomaCab(g,w,h,t,p,clock(),dark(),rain(),sky,s.disconnected?"BT disconnected":s.paused?"Paused":radio.title(),look);
    }
    const scale=venues.active()?Math.min(h/340,w/340):Math.max(h/340,w/610);
    const center=w/scale>=610?305:clamp(p.x,w/scale/2,610-w/scale/2);
    g.save();g.translate(w/2-center*scale,(h-340*scale)/2);g.scale(scale,scale);
    const r=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b);};
    const text=(v,x,y,c="#fff")=>{g.font="bold 10px monospace";g.fillStyle=c;g.textAlign="center";g.fillText(v,x,y);};
    const windowPane=(x,y)=>{
      r(x-4,y-4,67,49,"#fff1d2");r(x,y,59,41,dark()>.35?"#ffd785":"#739eaf");
      r(x+28,y,3,41,"#e5e4cd");r(x,y+19,59,3,"#e5e4cd");r(x-6,y+41,71,5,"#674735");
    };
    const tree=(x,y)=>{
      r(x-5,y-60,10,60,"#74533e");r(x-29,y-77,58,47,"#275547");
      r(x-22,y-91,43,45,"#41734c");r(x-16,y-94,26,16,"#70984f");
    };
    const ride=(x,y,moving,left=false)=>{
      const opts={x,y,moving,left,distance:p.place==="window"?p.x:moving?p.distance:0,lights:moving&&(dark()>.2||rain()>1),brake:moving&&brake};
      if(rain()>1){
        g.save();g.globalAlpha=.16;g.translate(0,y);g.scale(1,-.38);
        story.truck(g,t,{...opts,y:0});g.restore();
      }
      story.truck(g,t,opts);
    };
    if(venues.active())venues.draw(g,t,r,text,h/scale);
    else if(p.place==="district"||p.place==="window")drawDistrict(g,p,t,ride,text,r,tree);
    else if(inside()){
      r(0,0,610,340,"#764e3b");
      for(let y=80;y<330;y+=13)for(let x=-(y%3)*31;x<610;x+=96)r(x,y,95,12,y%2?"#b77c51":"#c78e60");
      r(0,0,610,79,"#8da99b");r(0,71,610,8,"#f8deb4");
      r(168,0,76,104,"#bee1db");r(168,0,5,110,"#4a706b");r(240,0,5,110,"#4a706b");
      r(175,9,64,59,"#ecf0e9");r(180,13,54,42,"#93b7c6");
      if(near(206,100))Sprites.person(g,206,59,"down",0,{...look,headScale:1});
      r(177,57,59,20,"#d7e0dc");r(187,61,38,10,"#879ca0");r(205,54,5,12,"#b1b4ba");
      text("MIRROR",206,84,"#433c38");windowPane(382,18);
      // Wall clock, bedside light and handwoven rug trim.
      r(14,81,26,20,"#67412e");r(23,57,4,24,"#b59152");
      r(16,49,18,17,"#ffe7a3");r(13,64,24,4,"#faad51");
      r(473,17,63,23,"#51372d");text(clock(),504,32,"#ffdb8d");
      r(241,151,130,99,"#245865");r(247,157,118,87,"#cb714b");r(252,162,108,77,"#e2b579");
      for(let i=0;i<10;i++){
        for(const y of [147,249])r(244+i*13,y,6,5,"#f1d2a9");
        for(const y of [167,229])r(257+i*10,y,5,4,"#ad6745");
      }
      r(41,53,127,96,"#593936");r(45,63,119,78,"#f6e6ca");r(50,69,40,22,"#fffaf2");r(48,96,114,47,"#416c91");
      r(48,100,114,4,"#94c2c7");
      r(230,70,153,49,"#714239");r(253,20,106,68,"#1f2530");r(258,25,96,57,"#334960");text("STONE OAK",306,57);
      r(457,59,112,62,"#537368");r(455,54,116,12,"#dfccb3");r(469,55,23,8,"#69858a");
      for(const x of [478,516,550])r(x,77,9,3,"#d9ceb4");
      r(383,155,140,70,"#68352b");for(const x of [390,433,476]){r(x,158,40,52,"#c86545");r(x,181,40,26,"#e4885d");}
      r(104,218,109,64,"#6c4636");r(104,209,109,60,"#a56740");r(132,221,36,21,"#eee4c8");r(174,224,9,12,"#29424a");
      r(266,279,76,36,"#4f4741");text("EXIT",304,301);
    }else{
      r(0,0,610,340,"#a1c9d5");r(0,110,610,230,"#769453");
      for(let i=0;i<15;i++)tree((i*55+4500)%810-70,140+i%3*8);
      r(45,67,470,106,"#c79e78");
      for(let y=73;y<172;y+=10)r(45,y,470,2,"#ac8464");
      r(32,61,495,12,"#493634");
      for(let i=0;i<12;i++)r(32+i*5,61-i*4,495-i*10,4,i%2?"#4a4041":"#554847");
      r(64,83,189,90,"#efe2ca");for(let i=0;i<6;i++)r(70,89+i*14,177,12,"#918a7c");
      r(303,89,55,84,"#24535a");r(312,97,37,27,"#8baaa6");r(344,140,5,6,"#ffd872");
      windowPane(403,96);r(54,173,210,167,"#b7b6ae");r(302,173,57,167,"#ccc5af");
      for(let i=0;i<5;i++)r(305,184+i*34,52,2,"#979486");
      for(const x of [282,385]){
        r(x-4,155,10,20,"#a45330");r(x-9,143,20,14,"#385d36");
        for(let i=0;i<4;i++)r(x-8+i*5,141+(i%2)*7,4,5,"#f1bf5c");
      }
      tree(574,212);r(401,193,119,26,"#3a514a");text("STONE OAK",460,210);
      ride(158,267,false,true);
    }
    if(p.place!=="window")Sprites.person(g,p.x,p.y,p.dir,moving?Math.floor(gait)%4:0,look);
    g.restore();sky(g,w,h,t,!inside()&&!venues.active());
  }
  const api={gear,exitTruck,navigate,p,step,render,sky,active,road,enter,use,drive,clock,prompt,atmosphere,weather,dark};
  return api;
};
