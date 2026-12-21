// A separate camera for the break. The live warehouse and its patrols stay paused.
window.createBreakRoom = ({setState, playerLook, people}) => {
  const $=id=>document.getElementById(id), g=$("breakShot").getContext("2d");
  const cast=["Preston","Borhan","Carlos","Omar","Nick"];
  const looks=[playerLook,...cast.slice(1).map(name=>people.find(n=>n.name===name).look)];
  const lines=[
    [1,"Nigga, you saved me a seat?"],
    [0,"That was for my lunch, but yeah. Go ahead."],
    [2,"Nigga! I didn't see you at the gym."],
    [0,"Bitch I was busy with some one you might know."],
    [1,"Nigga! I told you she's mine!"],
    [3,"Yeah, I know."],
    [2,"Bitch! I ran 26 miles on the morning!"],
    [0,"This nigga and his running. I don't even know why he runs."],
    [1,"Nigga, Respect my son!"],
    [2,"Nigga, I was just trying to get a break. Pissing me Off already."],
    [3,"Dureeee! calmate!"],
    [2,"Got to hell bitch!"],
    [0,"ahahaha"],
    [1,"why are you gay? you are gay!"],
    [-1,"Carlos grabs his drink and storms out of the break room."],
    [4,"Dureee, what the hell is going on? I could hear you all from the membership."]
  ];
  // Carlos walks out on the first beat; Nick comes in on the second.
  const EXIT=lines.length-2,NICK=lines.length-1;
  let leaveT=null,nickT=null;
  let time=0,line=-1,age=0,pan=192;
  const duration=()=>line<0?5.8:Math.max(2.4,1.1+lines[line][1].length*.062);
  function leave(){setState("play");}
  function next(){
    if(++line===lines.length){leave();return;}
    time=Math.max(time,5.8);age=0;
    if(line===EXIT)leaveT=time;
    if(line===NICK){leaveT??=time-2;nickT=time;}
    $("breakName").textContent=lines[line][0]<0?"Break room":cast[lines[line][0]];
    $("breakLine").textContent=lines[line][1];
    $("breakNext").textContent=line===lines.length-1?"Back to work":"Next ›";
  }
  function start(){
    time=age=0;line=-1;pan=192;leaveT=nickT=null;
    $("breakName").textContent="Break room";
    $("breakLine").textContent="Preston grabs a seat. Here come the guys.";
    $("breakNext").textContent="Start chat ›";
    $("toast").hidden=true;
    setState("break");draw();
  }
  $("breakNext").onclick=next;
  $("breakLeave").onclick=leave;
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  function oval(x,y,w,h,c){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();
  }
  function room(){
    rect(0,0,384,216,"#eadac0");
    for(let y=86;y<216;y+=13){
      rect(0,y,384,13,y%2?"#ba9073":"#c39a7e");
      for(let x=(y%3)*27;x<384;x+=81)rect(x,y,1,13,"#805a452f");
    }
    rect(0,80,384,7,"#795c52");
    rect(10,5,59,85,"#886452");rect(14,9,51,81,"#405365");
    rect(14,72,51,18,"#788693");rect(14,29,51,4,"#aabac5");
    rect(14,9,10,81,"#273644");rect(21,47,2,7,"#ffd26c");
    g.drawImage(Tiles.propImage("kitchenette"),78,8,152,85);
    g.drawImage(Tiles.propImage("breakFridge"),232,1,43,94);
    g.drawImage(Tiles.propImage("vendingSnack"),289,2,42,93);
    g.drawImage(Tiles.propImage("vendingDrink"),332,2,42,93);
    rect(0,0,384,5,"#43332e42");
    rect(0,5,384,90,"#ffda9c18");
    oval(192,179,145,28,"#38273540");
    rect(173,155,38,41,"#575054");oval(192,195,34,6,"#42393a");
  }
  const seats=[[150,135],[232,135],[316,184],[68,184],[300,168]];
  const arrivals=[0,.45,1.85,3.45], walks=[0,1.75,2.1,1.55];
  // How far along the door-to-seat path someone is (1 = arrived), and whether they are seated.
  function progress(id){
    if(id===4)return nickT==null?null:{walk:Math.min(1,(time-nickT)/1.9),sit:0,out:false};
    if(id===2&&leaveT!=null){
      const back=Math.min(1,(time-leaveT)/1.9);
      return back>=1?null:{walk:1-back,sit:0,out:true};
    }
    const start=arrivals[id];
    if(time<start)return null;
    return {walk:id===0?1:Math.min(1,(time-start)/walks[id]),sit:Math.min(1,Math.max(0,(time-start-walks[id])/.48)),out:false};
  }
  function actor(id,speaker){
    const [x,y]=seats[id], step=progress(id);
    if(!step)return;
    const {walk,sit,out}=step;
    const active=id===speaker, speaking=active&&age<duration()-.4;
    const laugh=[4,8,10,13].includes(line)&&!active&&id!==4&&age>.6&&age<1.65;
    const bob=laugh?Math.abs(Math.sin(age*12))*4:speaking?Math.sin(age*9)*1.6:0;
    // Walk behind the chairs, then turn into the open seat.
    const turn=[0,.8,.76,0,.7][id];
    const across=turn?Math.min(1,walk/turn):walk;
    const px=39+(x-39)*across;
    const py=94+(y-94)*Math.max(0,(walk-turn)/(1-turn))+sit*13-bob;
    const scale=(id===3?1.68:1.94)*(.68+.32*walk);
    const dir=out?(walk>=turn?"up":"left"):walk<1?(walk>=turn?"down":"right"):id===3&&!active?"right":id===2&&!active?"left":id===4&&!active?"left":"down";
    oval(px,py-12*sit,19,5,"#33252d45");
    g.save();
    if(sit>0){
      g.beginPath();g.rect(0,0,384,y-9);g.clip();
    }
    Sprites.person(g,px,py,dir,walk<1?Math.floor(time*9)%4:0,{
      ...looks[id],closeUp:true,widthScale:scale,heightScale:scale,blink:(time+id*.83)%3.4<.11,
      friendlySmile:(laugh||active)&&id!==4,thickBrows:id===4||looks[id].thickBrows,speaking:speaking&&Math.sin(age*20)>0
    });
    g.restore();
    if((id===2||id===3)&&sit===1){
      // Bent knees and shoes beside the table.
      const side=id===2?-1:1;
      for(const dx of [-6,5]){
        const knee=x+dx+side*6;
        rect(knee-5,y-14,11,17,"#29394b");
        rect(knee-5+side*2,y,11,5,"#271f23");
      }
    }
    if(active){
      const h=py-46*scale-8;
      g.fillStyle="#ffcc53";g.beginPath();g.moveTo(x-6,h-5);g.lineTo(x+6,h-5);g.lineTo(x,h+2);g.fill();
    }
  }
  function draw(){
    const speaker=line<0?-1:lines[line][0];
    const moving=id=>{const st=progress(id);return st&&st.walk<1;};
    g.save();g.imageSmoothingEnabled=false;
    const close=Math.min(1,Math.max(0,(time-5.5)*1.25));
    const zoom=1+.085*Math.min(1,time/6)+.48*close;
    g.translate(192,108);g.scale(zoom,zoom);g.translate(-pan,-108);
    room();
    // The inbound walkers pass behind the seated group.
    const approaching=id=>id!==4&&moving(id);
    for(const id of [1,2,3,4])if(approaching(id))actor(id,speaker);
    for(const [x,y] of seats){
      rect(x-18,y-51,36,39,"#224153");rect(x-16,y-49,32,28,"#36718b");
      rect(x-19,y-13,38,6,"#19384c");
      for(const dx of [-15,12])rect(x+dx,y-7,3,16,"#534846");
    }
    for(const id of [0,1,2,3])if(!approaching(id))actor(id,speaker);
    oval(192,156,110,37,"#684934");oval(192,151,110,37,"#b48a66");
    oval(192,147,110,36,"#efe1c4");oval(192,145,104,32,"#fff0d3");
    for(const [x,y] of [[122,149],[211,131],[268,152],[163,168]]){
      oval(x+3,y,8,3,"#47313444");rect(x-5,y-15,10,15,"#f8faf6");
      rect(x-5,y-11,10,6,"#c43033");rect(x-6,y-16,12,2,"#bfced0");rect(x+1,y-21,2,5,"#d8403b");
    }
    const pizzaX=175+(line>=13?Math.min(1,line>13?1:age*2)*56:0);
    oval(pizzaX,146,22,10,"#e1cab1");oval(pizzaX,144,22,10,"#fff");
    g.save();g.translate(pizzaX-21,131);g.scale(.7,.58);FoodCourtIcon(g,"slicePep");g.restore();
    // Nick stands at the front corner of the table once he is in.
    if(nickT!=null&&!moving(4))actor(4,speaker);
    g.restore();
  }
  function tick(dt){
    time+=dt;age+=dt;
    if(line>=0){
      const who=lines[line][0],target=192+((who<0?240:seats[who][0])-192)*.54;
      pan+=(target-pan)*(1-Math.exp(-4*dt));
    }
    if(age>=duration()){next();if(line===lines.length)return;}
    draw();
  }
  return {start,next,tick,leave};
};
