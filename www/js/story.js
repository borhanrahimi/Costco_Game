// July side story. Only the current objective and completed scenes persist.
window.createStory=({shift,people,playerLook,save,setState,toast})=>{
  const s=shift.s, $=id=>document.getElementById(id);
  const objectives=[
    ["Meet Lou by your Tacoma",111,97],
    ["Help Amanda with the return",113,70,"Amanda"],
    ["Break up the chicken fight",30,56],
    ["Ask Borhan for a favor",99,39,"Borhan"],
    ["Bring the tickets to the deli",30,56],
    ["Meet Lou at your truck",111,97]
  ];
  const scenes=[
    ["JULY 17   /   8 AM","Preston pulls into work in his lifted gray Tacoma. He's hauling a Christmas tree for Lou. In July."],
    ["LOU   /   MEMBER SINCE 1987","Thanks for hauling my tree, Preston. Good thing you have that truck! Can you help me return it? Amanda knows the story."],
    ["MEMBERSHIP   /   JULY RETURNS","Amanda finds a string of lights wrapped around the receipt. A shout cuts across the store. Two shoppers have grabbed the same chicken!"],
    ["ROTISSERIE   /   ONE LEFT","“I called dibs!”  “I brought a coupon!”  Preston grabs the tray before it hits the floor. Borhan keeps the next-batch tickets at checkout."],
    ["BORHAN   /   CHECKOUT","Two tickets, two hot chickens. Now get back there before somebody calls a lawyer."],
    ["ROTISSERIE   /   PEACE OFFERING","The shoppers let go and take their tickets. Lou gets the last chicken for his Christmas-in-July dinner."],
    ["LOU   /   DINNER AT SIX","The tree was too tall for my living room. Fit just fine in your Tacoma, though. Bring Amanda and Borhan tonight. I owe you all dinner."]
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
      [friend?"Preston! My favorite backup. Look what Lou brought me.":"A Christmas tree in July? Please tell me you have the receipt.",
       "It's in the branches. He says the top six feet won't light.",
       "Refund approved. Wait, is that shouting coming from Rotisserie?"]:
      [friend?"For you, buddy? I'll put two fresh ones aside.":"Two people fighting over a chicken? I thought I had a tough register.",
       "Can I get two numbers for the next batch?",
       "Here. And tell them to keep their hands off the potato salad."];
  }
  function finishTalk(n){
    if(active()&&target()[3]===n.name){
      s.friends[n.name]=Math.min(5,(s.friends[n.name]||0)+1);
      scene(s.chapter+1);
    }
  }
  function camera(dt){
    if(shot<0)return null;
    elapsed+=dt;
    const [x,y]=[ [111,97],[111,97],[112,70],[30,56],[99,39],[30,56],[111,97] ][shot];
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
  function truck(g,t,ride=null){
    const progress=shot===0?Math.min(1,elapsed/3):1;
    const offset=-196*(1-progress)**2;
    g.save();g.translate(ride?.x??111*32+offset,ride?.y??97*32);
    if(ride?.left)g.scale(-1,1);
    const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    r(-87,-8,179,12,"#121b283d");r(-64,-33,130,9,"#262a30");
    for(const x of [-57,55]){
      r(x-6,-44,12,27,"#cb6332");
      g.save();g.translate(x,-17);g.rotate((ride?.distance??offset)/18);
      for(const [radius,c] of [[21,"#171b20"],[13,"#343b42"],[9,"#aeb6bb"],[4,"#222931"]]){
        g.fillStyle=c;g.beginPath();g.arc(0,0,radius,0,7);g.fill();
      }
      for(let i=0;i<12;i++){g.rotate(Math.PI/6);r(-3,-22,6,4,"#292d33");}
      g.restore();
    }
    r(-88,-68,175,29,"#444b52");r(-86,-67,171,20,"#858e96");
    r(-83,-66,166,3,"#c4cbd0");r(-29,-94,72,34,"#9ba4aa");
    r(-25,-90,64,22,"#203645");r(1,-90,4,25,"#737e89");
    for(let i=0;i<9;i++)r(42+i*2,-91+i*3,4,25-i*2,"#8b969d");
    r(-28,-96,68,4,"#d3d6d8");r(43,-68,40,4,"#c7cdd0");
    r(-87,-63,7,13,"#ff5448");r(75,-63,11,8,"#fff3b1");r(82,-54,7,12,"#202833");
    r(78,-42,13,5,"#b4bdc5");r(-27,-41,58,4,"#171d24");
    r(-23,-60,9,3,"#323c42");r(8,-60,9,3,"#323c42");
    g.font="bold 8px monospace";g.textAlign="center";g.fillStyle="#152333";g.save();
    if(ride?.left)g.scale(-1,1);
    g.fillText("TACOMA",ride?.left?-8:8,-48);g.restore();
    if(shot===0||ride?.moving){
      g.save();g.beginPath();g.rect(6,-90,32,22);g.clip();Sprites.person(g,21,-45,"right",0,playerLook);g.restore();
    }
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
