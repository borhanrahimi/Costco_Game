// Inside a coworker's car: Preston leans in at the open door and talks to the owner in the seat.
// Like the break room, it has its own camera; the live lot stays paused behind it.
// Lines only advance when the player presses Next.
window.createCarScene = ({setState, playerLook, people, onEnd}) => {
  const $=id=>document.getElementById(id), g=$("carShot").getContext("2d");
  const W=384,H=216;
  // Cabin palettes: Altima beige cloth, Jetta black cloth, Gladiator Mojave black with orange stitching.
  const CABINS={
    Borhan:{seat:"#b7ab98",seatD:"#968b7a",trim:"#cfc6b6",dash:"#4a4743",liner:"#d9d2c4",stitch:null},
    Omar:{seat:"#2e3035",seatD:"#1f2125",trim:"#55585e",dash:"#25272b",liner:"#8d8f93",stitch:null},
    Carlos:{seat:"#1d1f22",seatD:"#131416",trim:"#2c2f33",dash:"#18191c",liner:"#3a3c40",stitch:"#f08a1c"},
    // Corvette: red leather sports seats, black dash and carbon trim.
    Nick:{seat:"#9b1f24",seatD:"#741519",trim:"#26272b",dash:"#151619",liner:"#2c2d31",stitch:"#e9e2d0"},
  };
  let car=null,cab=null,look=null,lines=[],line=-1,time=0,age=0,closing=null,shake=0;
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const poly=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
  const oval=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();};
  const loud=t=>/!/.test(t)||/[A-Z]{4,}/.test(t);
  const duration=()=>line<0?1.6:Math.max(2.4,1.1+lines[line].text.length*.062);
  const speaker=()=>line<0?null:lines[line].who;

  function start(c,script,ownerLook){
    car=c;cab=CABINS[c.who];look=ownerLook;lines=script;
    line=-1;time=age=0;closing=null;shake=0;
    $("carScene").style.setProperty?.("--carAccent",c.color);
    $("carName").textContent=c.title;
    $("carLine").textContent=c.intro;
    $("carNext").textContent="Next ›";
    $("toast").hidden=true;
    setState("car");draw();
  }
  function next(){
    if(closing)return;
    if(line+1>=lines.length){shut();return;}
    line++;
    age=0;
    const l=lines[line];
    $("carName").textContent=l.who==="Preston"?"Preston":car.who;
    $("carLine").textContent=l.text;
    $("carNext").textContent=line===lines.length-1?"Close the door":"Next ›";
    if(car.slam&&l.who===car.who)shake=.35;
    Sound.beep(l.who==="Preston"?300:car.slam?440:520,.05);
  }
  // The door swings shut across the view (Carlos slams it himself).
  function shut(){
    if(closing)return;
    closing={t:0};
    if(car.slam){shake=.5;Sound.beep(60,.22,"square",.06);}
    else setTimeout(()=>Sound.beep(98,.12),220);
  }
  function leave(){
    const c=car;car=null;setState("play");onEnd(c);
  }

  // ---------------------------------------------------------------- drawing
  // Laid out from the driver's door: the front of the car is on the left. Passenger
  // doors mirror the whole cabin, so their dashboard ends up on the right.
  function outside(){
    // The view through the far windows: sky, the Costco storefront and the lot.
    const sky=g.createLinearGradient(0,18,0,100);
    sky.addColorStop(0,"#8fc3ea");sky.addColorStop(1,"#dcf0f9");
    g.fillStyle=sky;g.fillRect(0,18,W,84);
    rect(150,58,234,32,"#cfc7b8");rect(150,62,234,5,"#c8102e");rect(150,67,234,2,"#005daa");
    for(let x=166;x<384;x+=44)rect(x,73,20,17,"#8e9aa5");
    rect(0,88,W,14,"#565b62");
    for(const [x,c] of [[176,"#a7afb6"],[292,"#7d1f24"],[346,"#e4e2db"]]){
      rect(x,84,34,10,c);rect(x+5,80,22,6,c);rect(x+8,81,16,4,"#2f3b48");
    }
  }
  function sparkle(x,y){
    const a=(Math.sin(time*5+x)+1)/2;g.globalAlpha=.35+.65*a;
    rect(x-1,y-4,2,8,"#fff");rect(x-4,y-1,8,2,"#fff");g.globalAlpha=1;
  }
  function cabin(){
    const driverNear=car.side>0;
    rect(0,0,W,H,"#15171b");
    outside();
    // Windshield glare and the hood line.
    g.fillStyle="#ffffff22";poly([[20,22],[40,22],[16,84],[0,84],[0,60]],"#ffffff1c");
    // Headliner with a dome light, far A-pillar and far B-pillar.
    poly([[0,0],[W,0],[W,30],[0,20]],cab.liner);rect(188,14,26,5,"#f6f0dc");
    poly([[98,20],[112,20],[152,98],[138,98]],cab.trim);
    rect(276,28,10,74,cab.trim);
    // Far door: window sill, armrest, handle, window switches and speaker.
    rect(140,98,W-140,80,cab.trim);rect(140,98,W-140,4,cab.liner);
    rect(140,130,W-140,7,cab.seatD);rect(188,110,20,5,"#9aa0a6");rect(300,124,18,4,"#2a2c30");
    oval(320,160,13,10,cab.seatD);oval(320,160,9,7,"#1b1c1f");
    // The far front seat, mostly hidden behind the near seat.
    poly([[250,72],[284,68],[290,160],[254,162]],cab.seatD);rect(254,56,28,16,cab.seatD);
    if(!driverNear)wheel(238,108,.62,true);
    // Dashboard: top pad, face, vents, center stack and screen.
    poly([[0,86],[70,82],[156,92],[188,102],[188,110],[0,114]],shade(cab.dash,1.25));
    poly([[0,112],[188,108],[200,152],[150,162],[0,168]],cab.dash);
    rect(0,112,188,2,"#0006");
    rect(12,118,26,9,"#0d0e10");for(let i=0;i<3;i++)rect(14,120+i*2,22,1,"#3a3c40");
    // Center stack.
    poly([[150,104],[190,106],[200,152],[156,158]],shade(cab.dash,.85));
    rect(156,110,30,19,"#0c0d10");rect(158,112,26,15,car.who==="Carlos"?"#ff8a2a":car.who==="Nick"?"#e0322b":"#4aa3df");
    rect(160,114,10,4,"#ffffff66");rect(172,120,10,3,"#ffffff44");
    rect(158,134,12,6,"#0d0e10");rect(173,134,12,6,"#0d0e10");
    oval(164,148,4,4,"#2b2d31");oval(180,148,4,4,"#2b2d31");rect(163,145,2,3,"#d34");rect(179,145,2,3,"#3af");
    if(driverNear){
      // Gauge cluster under its hood, behind the wheel.
      if(car.who==="Nick"){
        // The Corvette's wide digital cluster.
        poly([[62,94],[132,94],[128,112],[66,114]],"#111215");rect(70,99,54,11,"#0c1820");rect(72,101,30,3,"#e0322b");rect(104,101,18,7,"#9fd8ff55");
      }else{
        poly([[66,96],[128,96],[124,112],[70,114]],"#111215");
        for(const x of [82,108]){oval(x,105,8,6,"#1d2a36");g.strokeStyle="#cfe7ff";g.lineWidth=1;g.beginPath();g.ellipse(x,105,7,5,0,0,Math.PI*2);g.stroke();rect(x-1,101,2,5,"#ff5a3a");}
      }
    }else{
      // Glovebox in front of the passenger seat (and the Gladiator's grab bar).
      rect(60,124,76,26,shade(cab.dash,1.1));rect(60,124,76,2,"#0005");rect(90,130,16,3,"#0008");
      if(car.who==="Carlos"){rect(70,102,64,5,"#0b0b0d");rect(70,102,64,1,"#f08a1c");}
    }
    // Footwell and pedals.
    poly([[0,168],[150,160],[146,216],[0,216]],"#0b0c0f");
    if(driverNear){rect(52,190,8,16,"#2a2c30");rect(68,192,12,12,"#2a2c30");}
    // Center console: shifter, cupholders and a drink.
    poly([[150,160],[246,152],[252,216],[140,216]],shade(cab.trim,.7));
    rect(178,168,6,14,"#1b1c1f");oval(181,166,6,5,"#2a2c30");rect(176,182,10,4,"#0d0e10");
    oval(212,190,9,5,"#0d0e10");oval(230,188,8,4,"#0d0e10");
    if(car.who==="Nick"){
      // A 45 lb dumbbell riding in the console and a tub of pre-workout.
      rect(196,178,34,6,"#3a3d42");for(const x of [190,226])rect(x,170,10,22,"#1c1d20");rect(192,172,6,18,"#2a2c30");
      rect(160,168,14,18,"#e8452f");rect(160,168,14,4,"#1c1d20");rect(162,176,10,3,"#fff");
    }
    if(car.who==="Borhan"){rect(206,172,12,18,"#e9e4dc");rect(206,176,12,3,"#5d3b2a");rect(211,164,2,9,"#2e8b57");}
    if(car.who==="Carlos")rect(150,160,96,1,"#f08a1c");
    // Both of these cars are spotless.
    if(car.who!=="Omar")for(const [x,y] of [[40,98],[164,116],[120,140],[226,160],[330,112]])sparkle(x,y);
    // Mirror and tree air freshener (vanilla for Borhan, pine for Carlos).
    rect(96,22,4,8,"#2b2d31");rect(78,28,38,9,"#2b2d31");rect(80,30,34,5,"#91a6b6");
    if(car.who!=="Omar"){
      const tree=car.who==="Carlos"?"#2f9a47":"#f1e3b8";
      rect(97,37,1,8,"#ddd");poly([[97,44],[90,58],[104,58]],tree);poly([[97,50],[88,66],[106,66]],tree);rect(96,66,3,3,"#7a4a26");
    }
  }
  function shade(hex,k){
    const n=parseInt(hex.slice(1),16),c=v=>Math.max(0,Math.min(255,Math.round(v*k)));
    return "#"+[(n>>16)&255,(n>>8)&255,n&255].map(v=>c(v).toString(16).padStart(2,"0")).join("");
  }
  function wheel(x,y,s,far){
    // Seen from the side: a narrow tilted rim, spokes, a badge on the hub and the column.
    g.save();g.translate(x,y);g.scale(s,s);
    poly([[-4,10],[4,8],[26,-14],[18,-18]],"#1b1c1f");
    g.lineWidth=7;g.strokeStyle="#1d1e21";g.beginPath();g.ellipse(0,0,11,32,-.22,0,Math.PI*2);g.stroke();
    g.lineWidth=2;g.strokeStyle="#3a3c40";g.beginPath();g.ellipse(0,0,11,32,-.22,0,Math.PI*2);g.stroke();
    rect(-4,-3,8,22,"#26282c");rect(-6,-8,12,12,"#2d2f33");
    rect(-3,-5,6,5,far?"#555":"#a9b0b8");
    g.restore();
  }
  function nearSeat(){
    // The owner's seat: tall back with headrest behind them, cushion under them.
    poly([[214,58],[256,52],[270,204],[222,208]],cab.seat);
    poly([[250,52],[258,54],[274,204],[268,204]],cab.seatD);
    rect(216,36,38,24,cab.seat);rect(218,38,34,4,shade(cab.seat,1.08));rect(226,60,3,6,"#888");rect(242,60,3,6,"#888");
    if(cab.stitch){g.fillStyle=cab.stitch;for(let y=64;y<200;y+=8)g.fillRect(238+(y-64)*.08,y,1.5,4);}
    poly([[96,180],[250,172],[256,206],[92,212]],cab.seat);
    rect(92,206,164,10,cab.seatD);
  }
  function owner(){
    const s=speaker()===car.who,mad=!!car.slam;
    const talking=s&&!closing&&age<duration()-.4&&Math.sin(age*20)>0;
    const jit=mad&&s?Math.round(Math.sin(time*60)*2):0;
    const hs=look.heightScale||1,ws=look.widthScale||1,sc=3;
    const SH=sc*hs,SW=sc*ws,hip=184,ox=176+jit,py=hip+13*SH;
    const skin=mad?"#e0453a":look.skin,pants=look.pants||"#2d3447",shoe=look.shoes||"#1c1d22";
    nearSeat();
    // Upper body only: the legs bend forward under the wheel.
    g.save();g.beginPath();g.rect(0,0,W,hip+1);g.clip();
    Sprites.person(g,ox,py,"down",0,{...look,closeUp:true,headScale:1.12,widthScale:SW,heightScale:SH,
      blink:time%3.6<.12,speaking:talking,friendlySmile:!mad&&s,thickBrows:mad||look.thickBrows,skin});
    g.restore();
    // Thighs out toward the dashboard, knees, shins down into the footwell.
    const knee=ox-38*ws-(car.side>0?0:6),th=7*SW/3;
    for(const [dy,k] of [[0,1],[th*1.6,.86]]){
      g.fillStyle=k<1?shade(pants,.8):pants;
      g.beginPath();g.moveTo(ox+10,hip-6+dy);g.lineTo(knee,hip-10+dy);g.lineTo(knee-2,hip-10+dy+th*1.5);g.lineTo(ox+12,hip-4+dy+th*1.5);g.fill();
      rect(knee-10,hip-10+dy,th*1.4,36,g.fillStyle);
      rect(knee-12,hip+24+dy,th*1.8,6,shoe);
    }
    rect(ox-22*ws,hip-8,44*ws,4,"#1b1714");
    if(car.side>0)wheel(116,130,1);
    if(car.who==="Omar"){rect(ox-12,hip-22,24,14,"#111");rect(ox-10,hip-20,20,10,"#7fd1ff");}
    if(mad){
      // Anger vein and steam puffs.
      const x=ox+30,y=hip-104+Math.sin(time*10)*1.5;
      g.fillStyle="#d8352a";
      for(const [a,b] of [[0,0],[12,0],[0,12],[12,12]]){g.fillRect(x+a,y+b-4,4,8);g.fillRect(x+a-4,y+b,8,4);}
      for(let i=0;i<2;i++){
        const ph=(time*1.4+i*.5)%1,sx=ox+(i?44:-44)*(.6+ph*.4),sy=hip-96-ph*30;
        g.globalAlpha=1-ph;oval(sx,sy,8+ph*6,6+ph*4,"#f3f3f3");g.globalAlpha=1;
      }
    }
  }
  function preston(){
    // Preston leans into the open door beside the camera, facing out so we see him talk.
    const s=speaker()==="Preston",talking=s&&!closing&&age<duration()-.4&&Math.sin(age*20)>0;
    const sc=3.05,lean=Math.sin(time*1.6)*1.2;
    const flinch=car.slam&&speaker()===car.who?Math.round(Math.sin(time*40)):0;
    Sprites.person(g,312+lean+flinch,246,"down",0,{...playerLook,closeUp:true,headScale:1.12,
      widthScale:sc*1.1,heightScale:sc*1.12,blink:(time+1.3)%3.9<.12,speaking:talking,friendlySmile:s&&!car.slam});
  }
  function doorFrame(){
    // The opening of the door Preston is leaning into.
    poly([[0,0],[W,0],[W,10],[0,8]],car.paint);
    poly([[0,0],[26,8],[8,216],[0,216]],car.paint);
    poly([[358,8],[W,8],[W,216],[362,216]],car.paint);
    rect(0,204,W,12,car.paint);rect(0,202,W,3,"#0d0e10");
    rect(24,8,3,200,"#0d0e10");rect(356,10,3,196,"#0d0e10");
    g.fillStyle="#fff3";g.fillRect(4,206,W-8,1);
  }
  function speedLines(color,alpha,seed){
    const cx=W/2,cy=H*.45,R=Math.hypot(W,H);
    g.save();g.globalAlpha=alpha;g.fillStyle=color;
    for(let i=0;i<54;i++){
      const h=Tiles.hash(i*97+seed*13),a=i/54*Math.PI*2+h*.1,r=R*(.32+h*.16),w=.012+h*.02;
      g.beginPath();g.moveTo(cx+Math.cos(a-w)*R,cy+Math.sin(a-w)*R);g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);g.lineTo(cx+Math.cos(a+w)*R,cy+Math.sin(a+w)*R);g.fill();
    }
    g.restore();
  }
  function popText(text,k,color){
    const s=1+(1-Math.min(1,k/.25))*.8;
    g.save();g.translate(W/2,48);g.rotate(-.06);g.scale(s,s);
    g.font="italic 900 30px system-ui,sans-serif";g.textAlign="center";g.textBaseline="middle";
    g.lineJoin="round";g.lineWidth=6;g.strokeStyle="#111";g.strokeText(text,0,0);
    g.fillStyle=color;g.fillText(text,0,0);g.restore();
  }
  function draw(){
    g.save();g.imageSmoothingEnabled=false;
    if(shake>0)g.translate((Math.random()-.5)*12*shake,(Math.random()-.5)*8*shake);
    // Leaning in: a slight push-in when the door first opens.
    const lean=1+.06*Math.min(1,time/1.2);
    g.translate(W/2,H/2);g.scale(lean,lean);g.translate(-W/2,-H/2);
    // Passenger doors face the other way: the dashboard ends up on the right.
    g.save();
    if(car.side<0){g.translate(W,0);g.scale(-1,1);}
    cabin();owner();
    doorFrame();
    preston();
    g.restore();
    g.restore();
    // Anime touches: an opening flash and speed lines; shouted lines get them too (red for Carlos).
    const l=line>=0?lines[line]:null;
    if(time<.9)speedLines("#111",.6*(1-time/.9),Math.floor(time*20));
    else if(l&&loud(l.text)&&age<1.4&&!closing)speedLines(l.who===car.who&&car.slam?"#c4161c":"#111",.45,Math.floor(time*14));
    if(time<1.3&&line<0)popText(car.sfx,time,car.slam?"#ffdf3a":"#fff");
    if(time<.12){g.globalAlpha=1-time/.12;rect(0,0,W,H,"#fff");g.globalAlpha=1;}
    if(closing){
      // The door panel swings in from the hinge side and shuts the view.
      const k=Math.min(1,closing.t/(car.slam?.18:.45)),w=W*k*k,fromLeft=car.side<0;
      rect(fromLeft?0:W-w,0,w,H,car.paint);
      rect(fromLeft?w-6:W-w,0,6,H,"#0d0e10");
      if(car.slam&&k>=1)popText("SLAM!",closing.t-.18,"#ffdf3a");
    }
  }
  function tick(dt){
    if(!car)return;
    time+=dt;age+=dt;shake=Math.max(0,shake-dt);
    if(closing){closing.t+=dt;draw();if(closing.t>(car.slam?.9:.75))leave();return;}
    if(car)draw();
  }
  $("carNext").onclick=()=>next();
  $("carLeave").onclick=()=>shut();
  return {start,next,tick,shut,get active(){return !!car;},get line(){return line;},get closing(){return !!closing;}};
};
