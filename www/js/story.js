// July side story. Only the current objective and completed scenes persist.
window.createStory=({shift,people,playerLook,save,setState,toast})=>{
  const s=shift.s, $=id=>document.getElementById(id);
  const objectives=[
    ["Meet Lou by your Tacoma",110,95],
    ["Help Amanda with the return",113,70,"Amanda"],
    ["Break up the chicken fight",30,56],
    ["Ask Borhan for a favor",99,39,"Borhan"],
    ["Bring the tickets to the deli",30,56],
    ["Meet Lou at your truck",110,95]
  ];
  const scenes=[
    ["JULY 17   /   8 AM","Preston pulls into work in his lifted gray Tacoma. He's hauling a Christmas tree for Lou. In July."],
    ["LOU   /   MEMBER SINCE 1987","Thanks for hauling my tree, Preston. Good thing you have that truck! Can you help me return it? Membership has the receipt."],
    ["MEMBERSHIP   /   JULY RETURNS","Amanda finds a string of lights wrapped around the receipt. A shout cuts across the store. Two shoppers have grabbed the same chicken!"],
    ["ROTISSERIE   /   ONE LEFT","“I called dibs!”  “I brought a coupon!”  Preston grabs the tray before it hits the floor. Borhan keeps the next-batch tickets at checkout."],
    ["BORHAN   /   CHECKOUT","Two tickets, two hot chickens. Now get back there before somebody calls a lawyer."],
    ["ROTISSERIE   /   PEACE OFFERING","The shoppers let go and take their tickets. Lou gets the last chicken for his Christmas-in-July dinner."],
    ["LOU   /   DINNER AT SIX","The tree was too tall for my living room. Fit just fine in your Tacoma, though. Bring Borhan, Omar and Carlos tonight. I owe you all dinner."]
  ];
  let shot=-1,elapsed=0;
  const active=()=>s.storyOn&&!!objectives[s.chapter];
  function target(){
    if(!active())return null;
    const [label,x,y,name]=objectives[s.chapter],n=people.find(p=>p.name===name);
    return n?[label,n.px/32-.5,n.py/32-.8,name]:[label,x,y];
  }
  function scene(i){
    shot=i;elapsed=0;
    $("sceneName").textContent=scenes[i][0];$("caption").textContent=scenes[i][1];
    setState("cinema");
  }
  function begin(){
    if(!active()){
      if(!objectives[s.chapter])s.chapter=0;
      s.storyOn=true;
      if(!s.chapter)scene(0);else setState("play");
    }else{s.storyOn=false;setState("play");}
    save();
  }
  function next(){
    if(shot<0)return;
    if(shot>0){
      s.chapter++;
      if(!active()){
        s.storyOn=false;
        if(!s.julyDone){s.xp+=75;s.cash+=30;s.ledger??=[];s.ledger.unshift(["July dinner",30]);s.julyDone=true;toast("July dinner • +75 XP and $30");}
      }
    }
    shot=-1;setState("play");save();
  }
  function work(){
    if(!active())return false;
    const [label,x,y,n]=target();
    if(n||!shift.near(x,y,2.6))toast((n?"TALK • ":"WORK • ")+label);
    else scene(s.chapter+1);
    return true;
  }
  function lines(n){
    if(!active()||target()[3]!==n.name)return null;
    const friend=(s.friends[n.name]||0)>=2;
    return n.name==="Amanda"?
      ["Of course it's you. A Christmas tree in July? Don't make this weird.",
       "Receipt's in the branches. I'll process it. You can stand over there.",
       "Refund's done. Now go away. And is that shouting coming from Rotisserie?"]:
      [friend?"For you, buddy? I'll put two fresh ones aside.":"Two people fighting over a chicken? I thought I had a tough register.",
       "Can I get two numbers for the next batch?",
       "Here. And tell them to keep their hands off the potato salad."];
  }
  function finishTalk(n){
    if(active()&&target()[3]===n.name){
      // Amanda is Preston's ex: the errand never warms things up.
      if(n.name!=="Amanda")s.friends[n.name]=Math.min(5,(s.friends[n.name]||0)+1);
      scene(s.chapter+1);
    }
  }
  function camera(dt){
    if(shot<0)return null;
    elapsed+=dt;
    const [x,y]=shot===4?target().slice(1,3):[ [109,95],[109,95],[112,70],[30,56],null,[30,56],[109,95] ][shot];
    const ease=1-Math.exp(-elapsed*1.2);
    return {x:x*32+16-(shot===0?72*(1-ease):0),y:y*32-20,zoom:1.05+.45*ease};
  }
  const lou={...Outfit.member,hair:"#d8d4c9",moustache:true,glasses:true,shirt:"#3a7889",sideSwept:true};
  function tree(g,x,y){
    g.fillStyle="#704324";g.fillRect(x-4,y-32,8,32);
    for(let i=0;i<4;i++){
      const w=26-i*5,b=y-10-i*17;
      g.fillStyle=i%2?"#267455":"#185637";
      g.beginPath();g.moveTo(x-w,b);g.lineTo(x,b-35);g.lineTo(x+w,b);g.fill();
      for(const side of [-1,1]){g.fillStyle=side>0?"#ffc646":"#ea4545";g.fillRect(x+side*w*.48,b-9,5,5);}
    }
    g.fillStyle="#ffd467";g.fillRect(x-4,y-100,8,9);
  }
  // Preston's lifted gray Tacoma. In the store lot it is drawn top-down in
  // its stall; the side-view stops pass a ride object instead.
  function truck(g,t,ride=null){
    if(ride)return sideTruck(g,t,ride);
    const progress=shot===0?Math.min(1,elapsed/3):1;
    // Nose-in from the fire lane: the arrival rolls down into the stall.
    const roll=300*(1-progress)**2;
    CarArt.top(g,109*32,95*32-roll,{model:"tacoma",scale:1.6,angle:Math.PI,brake:progress<1,
      tree:active()&&s.chapter===0});
    if(active()&&shot!==0&&s.chapter!==1)Sprites.person(g,110*32+18,96*32+20,"left",0,{...lou,friendlySmile:true,blink:t%4<.13});
  }
  // Original side-view lifted Tacoma, used by the drive-through, driveway and title.
  function sideTruck(g,t,ride){
    const progress=shot===0?Math.min(1,elapsed/3):1;
    const offset=-196*(1-progress)**2;
    g.save();g.translate(ride?.x??111*32+offset,ride?.y??97*32);
    if(ride?.left)g.scale(-1,1);
    const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    const metallic=(a,b,colors)=>{
      const fill=g.createLinearGradient(0,a,0,b);
      colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));return fill;
    };
    const shape=(c,...points)=>{
      g.fillStyle=c;g.beginPath();g.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
      g.closePath();g.fill();
    };
    const circle=(x,y,radius,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,radius,0,7);g.fill();};
    const steel=metallic(-69,-37,["#dce2e6","#939fa8","#758089","#9ba4aa","#525b66","#313c43"]);
    const glass=metallic(-91,-67,["#172736","#456176","#223742"]);
    const shadow=g.createRadialGradient(0,0,4,0,0,93);
    shadow.addColorStop(0,"#08121ad9");shadow.addColorStop(1,"#09152300");
    g.save();g.scale(1.2,.13);circle(0,0,94,shadow);g.restore();
    r(-79,-37,157,8,"#1c222a");r(-45,-31,90,5,"#38414a");
    for(const x of [-57,55]){
      r(x-6,-44,12,27,"#b46338");
      for(let j=0;j<5;j++)r(x-6,-32+j*3,12,1,"#292e33");
      g.save();g.translate(x,-17);g.rotate((ride?.distance??offset)/21);
      circle(0,0,21,"#10161c");circle(0,0,18,"#20242b");circle(0,0,15,"#11151a");
      circle(0,0,12,"#88959b");circle(0,0,11,"#182329");
      for(let i=0;i<24;i++){
        g.rotate(Math.PI/12);r(-2,-22,4,3,"#272e35");
        if(i%4===0){shape("#a9b3b9",-3,-11,2,-11,1,-3,-2,-3);circle(0,-6,1,"#404851");}
      }
      circle(0,0,4,"#414a51");circle(0,0,2,"#acb4bb");g.restore();
    }
    // Double cab, flared fenders and short bed.
    shape(steel,-89,-67,56,-67,81,-64,89,-57,89,-40,79,-38,69,-51,44,-51,34,-38,-36,-38,-46,-50,-69,-50,-79,-39,-88,-40);
    shape(metallic(-97,-65,["#f0f3f4","#919ca5","#626e79"]),-32,-66,-30,-93,-25,-97,28,-97,39,-94,59,-65);
    shape(glass,-27,-69,-26,-91,-2,-91,-2,-69);
    shape(glass,3,-69,3,-91,29,-91,38,-87,50,-69);
    r(-31,-70,84,2,"#202832");r(-1,-92,4,23,"#161e27");
    r(-89,-69,56,3,"#29353d");r(-87,-65,53,1,"#f5fcff");
    r(-33,-69,2,26,"#414d54");r(0,-67,1,24,"#58636a");r(39,-68,1,20,"#505c65");
    r(-87,-63,7,14,"#d53332");r(-86,-56,5,3,"#f2e4ce");r(-91,-45,12,5,"#94a0a7");
    shape("#23313b",70,-63,87,-60,88,-53,76,-54);
    r(76,-61,10,4,"#fff9cc");r(75,-61,2,5,"#ff9732");
    r(82,-54,7,12,"#202833");r(78,-43,13,5,"#a5b1b8");circle(84,-46,2,"#e7e2bd");
    for(const x of [-57,55]){
      g.lineWidth=5;g.strokeStyle="#283039";g.beginPath();g.arc(x,-22,24,Math.PI*1.08,Math.PI*1.92);g.stroke();
      g.lineWidth=1;g.strokeStyle="#bbc5cc";g.beginPath();g.arc(x,-22,27,Math.PI*1.18,Math.PI*1.82);g.stroke();
    }
    r(-33,-39,65,4,"#1b2228");r(-31,-39,61,1,"#b5c0c4");
    for(const x of [-26,7]){r(x,-62,9,3,"#263139");r(x,-62,8,1,"#d4dadd");}
    r(37,-74,9,7,"#1d2932");r(38,-74,8,3,"#b8c2ca");
    g.font="bold 5px monospace";g.textAlign="center";g.fillStyle="#1e2b33";g.save();
    if(ride?.left)g.scale(-1,1);
    g.fillText("TACOMA",ride?.left?-18:18,-47);g.restore();
    if(shot===0||ride?.moving){
      g.save();g.beginPath();g.rect(6,-90,32,22);g.clip();Sprites.person(g,21,-45,"right",0,playerLook);g.restore();
    }
    for(const x of [-25,5])shape("#cdeaf42e",x,-90,x+13,-90,x+21,-70,x+13,-70);
    if(ride?.lights){
      g.fillStyle="#ffefab44";g.beginPath();g.moveTo(84,-59);g.lineTo(249,-40);g.lineTo(249,11);g.lineTo(84,-53);g.fill();
      r(78,-64,10,9,"#fffad5");
    }
    if(ride?.brake)r(-89,-64,10,15,"#ff281a");
    if(!ride&&active()&&s.chapter===0)tree(g,-58,-65);
    g.restore();
    if(!ride&&active()&&shot!==0&&s.chapter!==1)Sprites.person(g,111*32+24,97*32+13,"down",0,{...lou,friendlySmile:true,blink:t%4<.13});
  }
  function draw(g,t){
    if(!active())return;
    g.save();

    if(s.chapter===1){
      tree(g,112*32,71*32);
      Sprites.person(g,111*32,71*32,"right",0,lou);
    }
    if(s.chapter>=2&&s.chapter<=4){
      const calm=shot===5;
      const x=30*32+16,y=57*32,pull=calm?0:Math.sin(t*9)*5;
      for(const side of [-1,1]){
        const px=x+pull+side*(calm?34:24);
        Sprites.person(g,px,y,side<0?"right":"left",calm?0:Math.floor(t*7)%4,
          {...Outfit.member,shirt:side<0?"#bf4841":"#4266b1",curly:side<0,angryFace:!calm,friendlySmile:calm});
        g.fillStyle=calm?"#ffdc71":"#e5af82";g.fillRect(px+(side<0?6:-20),y-25,14,calm?10:5);
        if(!calm)Sprites.steam(g,px,y,t);
      }
      g.translate(x+pull,y-25);g.rotate(pull*.035);
      g.fillStyle="#222934";g.fillRect(-15,0,30,6);
      g.fillStyle="#cf752c";g.beginPath();g.ellipse(0,-4,12,8,0,0,7);g.fill();
      g.fillStyle="#ffbd5b";g.fillRect(-6,-10,9,3);g.fillRect(8,-6,7,4);
    }
    g.restore();
  }
  return {truck,arriving:()=>shot===0,active,target,begin,next,work,lines,finishTalk,camera,draw};
};
