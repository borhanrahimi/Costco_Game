// All messages, photos and transactions are local game data.
window.createPhone=({shift,home,jobs,errands,radio,save,toast,canvas,setState,look})=>{
  const s=shift.s,$=id=>document.getElementById(id),body=$("apps");
  const photoKey="prestons-shift-photos";
  const allApps=["GPS","Messages","Bank","Schedule","Jobs","Tasks","Music","Camera","Gallery","Casio"];
  const icons={GPS:"↗",Messages:"•••",Bank:"$",Schedule:"▦",Jobs:"✓",Tasks:"☑",Music:"♫",Camera:"◉",Gallery:"▧",Casio:"◷"};
  // The Jobs app is hidden while the regular shift jobs are switched off (core.js).
  const apps=()=>allApps.filter(n=>n!=="Jobs"||shift.jobsOn());
  let page="Home",chat="Mama King",preview=null,feedback="";
  let photos=[];
  try{photos=JSON.parse(localStorage.getItem(photoKey)||"[]")||[];}catch{}
  s.inbox??={};
  const chats={
    "Mama King":[["What's for dinner?","Tacos. Bring Borhan and a bag of ice."],["How's my mustache?","I counted two yesterday. Is the third one new?"],["Heading to work","Love you. Take it easy on 1604."]],
    "Best friends":[["Usual after work?","Borhan • Two Protein Style, one Animal Style and a Double-Double?","Omar • I’ll grab the booth.","Carlos • You boys better save me a seat."],["Gym tonight?","Omar • Evans Road. I’m in.","Carlos • I’ll meet you after close.","Borhan • I’ll follow you in the Altima."]],
    Omar:[["LA Fitness?","Meet me on 281. I’ve got the playlist."],["Got a minute?","For you? Always, man. What’s up?"]],
    Carlos:[["Lunch break?","I know, I know. In-N-Out again. I’ll drive the Gladiator this time."],["Cover me?","Yeah, I’ve got your lane. Go see Borhan."]],
    Borhan:[["Still wearing your watch","Good. Now you can be on time for once."],["Notice anything different?","The mustache is coming in great. All three of them!"],["Need help?","Check Jobs. Receiving needs a pallet jack."]],
    "Front end • Group":[["Who wants lunch?","Carlos • Two slices for me!","Omar • Save me a hot dog."],["How's checkout?","Borhan • Lane seven needs a hand.","Carlos • Beat my scan time!"],["Off the clock","Borhan • In-N-Out tonight? I'll take the Altima.","Carlos • Gladiator's got room for three."]]
  };
  function send(i){
    const row=chats[chat][i];
    if(chat==="Best friends"&&i===0)s.meetForBurgers=true;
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
      apps().forEach(title=>add("button",icons[title]+"\n"+title,"appIcon",go(title)));
    }else if(name==="GPS"){
      const map=add("canvas","","routeMap");map.width=900;map.height=810;
      const current=p.place==="store"?0:["district","window","gym","diner"].includes(p.place)?p.dest:home.road()?(p.origin??0):1;
      const dest=home.road()?p.dest:s.destination??(current===0?1:0);
      const roads=SATXMap.draw(map.getContext("2d"),current,dest,home.road()?p.distance/3600:0);
      const select=i=>{if(i!==current||home.road()){home.navigate(i);open("GPS");}};
      map.onclick=e=>{
        const box=map.getBoundingClientRect();
        const distances=City.points.map(([x,y],i)=>!City.stops[i]?Infinity:Math.hypot(x-(e.clientX-box.left)*300/box.width,y-(e.clientY-box.top)*270/box.height));
        const nearest=Math.min(...distances);
        if(nearest<20)select(distances.indexOf(nearest));
      };
      const address=dest===8?"21044 US 281 N • Evans Rd":dest===7?"22226 N US 281 • South of TPC Pkwy":dest===0?"Sonterra Park • 1201 N Loop 1604 E":"";
      note([(home.road()?"Driving • ":"Next drive • ")+City.stops[dest]+(home.road()?" • "+Math.floor(p.distance/36)+"%":""),address,roads].filter(Boolean).join("\n"));
      button(home.road()?"Back to driving":"Use route • Return to game",close);
      note("Tap a pin or choose a stop. "+(home.road()?"Signal near a light to change course.":"Get in the Tacoma to drive."));
      for(const i of [0,1,7,8,3,5,6]){
        button((i===dest?"✓ ":"↗ ")+City.stops[i]+(i===7?"  ★ Preston’s favorite":"")+(i===current&&!home.road()?" • Here":""),()=>select(i));
      }
      if(dest===0)button("Costco parking • "+(s.manualPark?"Manual":"Automatic"),()=>{s.manualPark=!s.manualPark;save();open(name);});
    }else if(name==="Messages"){
      Object.keys(chats).forEach(n=>button(n,()=>{chat=n;open("Chat");}));
    }else if(name==="Chat"){
      button("‹ Conversations",go("Messages"));
      for(const [me,text] of s.inbox[chat]||[])add("div",text,me?"outgoing":"incoming");
      if(chat==="Best friends"&&s.meetForBurgers)note("Meet at In-N-Out • Left booth");
      note("Quick replies");
      chats[chat].forEach(([txt],i)=>button(txt,()=>send(i)));
      body.scrollTop=body.scrollHeight;
    }else if(name==="Bank"){
      add("div","$"+s.cash.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2}),"balance");note("Available balance • Preston");
      for(const [what,cash] of s.ledger||[])note(what+"    "+(cash<0?"−":"+")+"$"+Math.abs(cash).toLocaleString("en-US",Number.isInteger(cash)?{}:{minimumFractionDigits:2}));
      if(!s.ledger?.length)note("Paychecks appear here after clock-out.");
    }else if(name==="Schedule"){
      note("Day "+s.day+" • "+(s.job<0?"Off duty":"On shift")+"\n"+shift.target()[0]);
      const clock=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
      for(const {name,lane,start,end,person,relief} of shift.cashiers){
        const status=person.onBreak?"On break":person.returning?"Returning":"On duty";
        const coverage=relief?"Relief cashier":"Lane closed";
        note(name+" • Lane "+lane+" • "+status+"\nBreak "+clock(start)+" – "+clock(end)+" · "+coverage);
      }
      note("LA Fitness • Evans Rd\n"+s.gym.sessions+" workouts · "+s.gym.minutes+" minutes\n"+s.gym.stage+"/3 stations · "+(s.gym.lastDay?"Last visit day "+s.gym.lastDay:"First workout pending"));
      for(let i=0;i<5;i++)note("Day "+(s.day+i)+"     08:00 – 16:00\n"+["Front end","Receiving","Food court","Merchandising","Membership"][(s.day+i-1)%5]+" coverage");
      note("Suggested coverage. Clock out at the office after your checklist.");
    }else if(name==="Jobs"){
      note("Choose an assignment. Follow the gold marker and use WORK. Each pays $8. Switching resets that task.");
      if(s.storyOn)note("Pause the July story under ID to show job markers.");
      if(s.assignment)button("Return to shift list",()=>{jobs.choose(null);close();});
      jobs.list.forEach(([n,x,y],i)=>button(n+"  ·  "+x+", "+y,()=>{jobs.choose(i);close();}));
    }else if(name==="Tasks"){
      // Costco task checklist: tap a task to start it, then follow the gold marker and use WORK.
      const done=errands.list.filter(e=>errands.checked(e)).length;
      note(done+" of "+errands.list.length+" done • Tap a task, follow the gold marker, then use WORK. Clothes are paid for at Borhan's register.");
      if(s.errand)button("Stop current task",()=>{errands.choose(null);open(name);});
      for(const e of errands.list){
        const active=s.errand?.id===e.id,ticked=errands.checked(e),locked=ticked&&e.wear;
        const row=add("button","","taskRow"+(active?" active":"")+(ticked?" done":""));
        row.disabled=!!locked;
        const box=document.createElement("span");box.className="taskBox";box.textContent=ticked?"✓":active?"▶":"";row.appendChild(box);
        const pic=document.createElement("canvas");pic.width=80;pic.height=56;pic.className="errandPic";
        ErrandIcon(pic.getContext("2d"),e.id,0,0,2);row.appendChild(pic);
        const info=document.createElement("span");info.className="errandInfo";
        info.textContent=e.task+"\n"+e.where+" • "+errands.money(e.price)+(active?" • In progress":locked?" • Owned":ticked?" • Done today":"");
        row.appendChild(info);
        row.onclick=()=>{if(!active)errands.choose(e.id);close();};
      }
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
      const favorite=p.dest===7,shop=City.stops[p.dest];
      note(shop+" • San Antonio\nPreston’s balance   $"+s.cash.toFixed(2));
      const dine=p.place==="diner";
      if(dine)$("appName").textContent="Order at counter";
      const usual="Preston’s usual";
      if(favorite)note("Preston’s usual • 4 burgers\n2 × Protein Style cheeseburger\n1 × Animal Style burger\n1 × Double-Double");
      const menu=favorite?[[usual,19],["Double-Double",6],["Protein Style cheeseburger",4],["Animal Style burger",5],["Cheeseburger",4],["Animal Style fries",5],["Chocolate shake",3]]:[["Whataburger",6],["Fries",3]];
      for(const [item,price] of [...menu,["Water",0]]){
        button(item+"   $"+price,()=>{
          if(s.cash<price){note("Not enough cash. Water is free.");body.scrollTop=body.scrollHeight;return;}
          s.cash-=price;
          s.ledger??=[];s.ledger.unshift([shop+" • "+item,-price]);s.ledger=s.ledger.slice(0,32);
          if(dine){
            s.orderNumber=(s.orderNumber||0)%99+1;p.ticket=s.orderNumber;p.pending=item;
          }else{
            s.energy=Math.min(100,s.energy+(price?55:10));p.bag=item;
          }
          save();close();toast(dine?"Order #"+p.ticket+" • Pick up on the right":item+" • Collected at the window");
        });
      }
    }else if(name==="Mirror"){
      const c=add("canvas","","mirror");c.width=24;c.height=21;
      Sprites.person(c.getContext("2d"),12,46,"down",0,{...look,headScale:1});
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
