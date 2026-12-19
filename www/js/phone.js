// All messages, photos and transactions are local game data.
window.createPhone=({shift,home,jobs,radio,save,toast,canvas,setState,look})=>{
  const s=shift.s,$=id=>document.getElementById(id),body=$("apps");
  const photoKey="prestons-shift-photos";
  const names=["GPS","Messages","Bank","Schedule","Jobs","Music","Camera","Gallery","Casio"];
  let page="Home",chat="Mama King",preview=null,feedback="";
  let photos=[];
  try{photos=JSON.parse(localStorage.getItem(photoKey)||"[]")||[];}catch{}
  s.inbox??={};
  const chats={
    "Mama King":[["What's for dinner?","Tacos. Bring Borhan and a bag of ice."],["How's my mustache?","I counted two yesterday. Is the third one new?"],["Heading to work","Love you. Take it easy on 1604."]],
    Borhan:[["Still wearing your watch","Good. Now you can be on time for once."],["Notice anything different?","The mustache is coming in great. All three of them!"],["Need help?","Check Jobs. Receiving needs a pallet jack."]],
    "Front end • Group":[["Who wants lunch?","Carlos • Two slices for me!","Amanda • I'll meet you at pickup."],["How's checkout?","Borhan • Lane seven needs a hand.","Carlos • Beat my scan time!"],["Off the clock","Amanda • River Walk tonight?","Borhan • I'll bring the crew."]]
  };
  function send(i){
    const row=chats[chat][i];
    s.inbox[chat]=[...(s.inbox[chat]||[]),...row.map((text,j)=>[j===0,text])].slice(-10);
    save();open("Chat");
  }
  function add(tag,text,cls,fn){
    const el=document.createElement(tag);el.textContent=text;el.className=cls||"";
    if(fn)el.onclick=fn;
    body.appendChild(el);return el;
  }
  const button=(txt,fn)=>add("button",txt,"appBtn",fn);
  const note=txt=>add("div",txt,"note");
  const go=name=>()=>open(name);
  function close(){preview=null;setState("play");}
  function capture(){
    const c=document.createElement("canvas"),scale=Math.min(1,680/Math.max(canvas.width,canvas.height));
    c.width=canvas.width*scale;c.height=canvas.height*scale;
    c.getContext("2d").drawImage(canvas,0,0,c.width,c.height);
    preview=c.toDataURL("image/jpeg",.83);
    open("Camera");
  }
  function store(items){
    try{localStorage.setItem(photoKey,JSON.stringify(items));photos=items;open("Gallery");}
    catch{note("Storage is full. Delete a photo to make space.");}
  }
  function open(name="Home"){
    page=name;setState("phone");body.textContent="";body.scrollTop=0;
    $("phoneTime").textContent=home.clock()+"    •    SAN ANTONIO";
    $("appName").textContent=name==="Chat"?chat:name==="Home"?"Preston":name;
    body.className=name==="Home"?"tiles":"";
    const p=home.p;
    if(name==="Home"){
      names.forEach((title,i)=>add("button",["↗","•••","$","▦","✓","♫","◉","▧","◷"][i]+"\n"+title,"appIcon",go(title)));
    }else if(name==="GPS"){
      const map=add("canvas","","routeMap");map.width=280;map.height=190;
      const g=map.getContext("2d");
      g.fillStyle="#153449";g.fillRect(0,0,280,190);
      const current=p.place==="store"?0:(p.place==="district"||p.place==="window")?p.dest:p.place==="road"?(p.origin??0):1;
      const dest=s.destination??(home.road()?p.dest:current===0?1:0);
      g.lineWidth=4;g.strokeStyle="#39677b";
      for(const [a,b] of [[0,1],[0,2],[2,3],[1,3],[2,4],[4,5],[3,6],[5,6]]){
        g.beginPath();g.moveTo(...City.points[a]);g.lineTo(...City.points[b]);g.stroke();
      }
      g.strokeStyle="#ffce66";g.beginPath();g.moveTo(...City.points[current]);g.lineTo(...City.points[dest]);g.stroke();
      if(home.road()){
        const [x,y]=City.points[current],[dx,dy]=City.points[dest],f=p.distance/3600;
        g.fillStyle="#ec6341";g.beginPath();g.arc(x+(dx-x)*f,y+(dy-y)*f,5,0,7);g.fill();
      }
      City.points.forEach(([x,y],i)=>{
        g.fillStyle=i===dest?"#ffcc60":"#eff6fd";g.fillRect(x-4,y-4,8,8);
        g.textAlign="center";g.font="bold 11px monospace";g.fillText(City.stops[i],x,y+16);
      });
      note((home.road()?"Driving to ":"Next drive • ")+City.stops[dest]+(home.road()?" • "+Math.floor(p.distance/36)+"%":"\nUse the Tacoma to start."));
      note("Signal before a light to turn. First junction • Blanco or Loop 1604. Second • Downtown or River Walk.");
      button("Parking • "+(s.manualPark?"Manual":"Automatic"),()=>{s.manualPark=!s.manualPark;save();open(name);});
      City.stops.forEach((stop,i)=>button("↗ "+stop,()=>{home.navigate(i);open("GPS");}));
    }else if(name==="Messages"){
      Object.keys(chats).forEach(n=>button(n,()=>{chat=n;open("Chat");}));
    }else if(name==="Chat"){
      button("‹ Conversations",go("Messages"));
      for(const [me,text] of s.inbox[chat]||[])add("div",text,me?"outgoing":"incoming");
      note("Quick replies");
      chats[chat].forEach(([txt],i)=>button(txt,()=>send(i)));
      body.scrollTop=body.scrollHeight;
    }else if(name==="Bank"){
      add("div","$"+s.cash.toFixed(2),"balance");note("Available balance • Preston");
      for(const [what,cash] of s.ledger||[])note(what+"    "+(cash<0?"−":"+")+"$"+Math.abs(cash));
      if(!s.ledger?.length)note("Paychecks appear here after clock-out.");
    }else if(name==="Schedule"){
      note("Day "+s.day+" • "+(s.job<0?"Off duty":"On shift")+"\n"+shift.target()[0]);
      for(let i=0;i<5;i++)note("Day "+(s.day+i)+"     08:00 – 16:00\n"+["Front end","Receiving","Food court","Merchandising","Membership"][(s.day+i-1)%5]+" coverage");
      note("Suggested coverage. Clock out at the office after your checklist.");
    }else if(name==="Jobs"){
      note("Choose an assignment. Follow the gold marker and use WORK. Each pays $8. Switching resets that task.");
      if(s.storyOn)note("Pause the July story under ID to show job markers.");
      if(s.assignment)button("Return to shift list",()=>{jobs.choose(null);close();});
      jobs.list.forEach(([n,x,y],i)=>button(n+"  ·  "+x+", "+y,()=>{jobs.choose(i);close();}));
    }else if(name==="Music"){
      note("Bluetooth • Tacoma\n"+radio.title());
      button(s.disconnected?"Connect Tacoma":"Disconnect",()=>{s.disconnected=!s.disconnected;save();open(name);});
      button(s.paused?"▶ Play":"Ⅱ Pause",()=>{s.paused=!s.paused;save();open(name);});
      button("Next track  ▸▸",()=>{radio.next();open(name);});
      button("Preset • "+$("station").textContent.replace("Preset • ",""),()=>{radio.cycle();open(name);});
      if(s.radio!==3)button("Add local tracks",()=>$("musicFiles").click());
      button("Sing along • "+(s.sing?"On":"Off"),()=>{s.sing=!s.sing;save();open(name);});
      note("Plays while driving. Built-in instrumentals or files you select for this session.");
    }else if(name==="Camera"){
      if(!preview)return capture();
      add("img","","snapshot").src=preview;
      button("Save photo",()=>{store([preview,...photos].slice(0,12));preview=null;});
      button("Retake",capture);
      button("Back to view",()=>{preview=null;close();});
    }else if(name==="Gallery"){
      if(!photos.length)note("Use Camera to save a view. The newest 12 stay here.");
      photos.forEach((url,i)=>{add("img","","snapshot").src=url;button("Delete photo",()=>store(photos.filter((_,j)=>i!==j)));});
    }else if(name==="Casio"){close();api.watch();}
    else if(name==="Drive-through"){
      note("Whataburger • San Antonio\nPreston’s balance   $"+s.cash);
      for(const [item,price] of [["Whataburger",6],["Fries",3],["Water",0]]){
        button(item+"   $"+price,()=>{
          if(s.cash<price){note("Not enough cash. Water is free.");return;}
          s.cash-=price;s.energy=Math.min(100,s.energy+(price?55:10));
          s.ledger??=[];s.ledger.unshift(["Whataburger • "+item,-price]);s.ledger=s.ledger.slice(0,32);
          p.bag=item;save();close();toast(item+" • Collected at the window");
        });
      }
    }else if(name==="Mirror"){
      const c=add("canvas","","mirror");c.width=24;c.height=21;
      Sprites.person(c.getContext("2d"),12,46,"down",0,look);
      note(look.peachFuzz?"One. Two. Three. Still a personal best.":"Clean shaven. All three have gone missing.");
      button(look.peachFuzz?"Shave":"Grow three hairs",()=>{look.peachFuzz=s.peachFuzz=!look.peachFuzz;save();open(name);});
    }else if(name==="Station"){
      const a=s.assignment,[text,options]=jobs.question();
      $("appName").textContent=jobs.list[a.id][0];
      note(text);if(feedback)note(feedback);
      options.forEach((opt,i)=>button((a.id===0&&a.stage<4?"Scan • ":"")+opt,()=>{
        feedback=jobs.answer(i);
        if(feedback==="done"){feedback="";close();}else open(name);
      }));
    }
  }
  $("appBack").onclick=()=>{preview=null;open();};
  $("appClose").onclick=close;
  home.order=go("Drive-through");home.mirror=go("Mirror");jobs.panel=()=>{feedback="";open("Station");};
  const api={open,close,get page(){return page;}};
  return api;
};
