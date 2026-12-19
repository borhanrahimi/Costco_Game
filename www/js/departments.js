// Optional assignments sit above the regular shift until finished or dismissed.
window.createDepartments=(shift,player,save,toast)=>{
  const s=shift.s;
  const list=[
    ["Register 7",103,45],["Pizza kitchen",109,48],["Hot dog grill",109,50],
    ["Check member cards",112,84],["Verify receipts",116,81],
    ["Unload truck",4,10],["Pallet jack",9,14],["Floor scrubber",93,60],
    ["Staff break room",110,24]
  ];
  const dirt=[[94,60],[96,61],[97,64],[95,65],[93,64]];
  const goods=[["Coffee",12],["Milk",4],["Eggs",6],["Socks",9],["Pizza",10],["Apples",5]];
  const recipes=[
    ["Stretch dough","Sauce","Mozzarella","Pepperoni","Bake","Slice"],
    ["Heat frank","Steam bun","Add frank","Mustard","Wrap","Fill soda"]
  ];
  function choose(id){
    if(id==null){delete s.assignment;save();return;}
    if(s.assignment?.id===id)return;
    const order=[...goods].sort(()=>Math.random()-.5).slice(0,4);
    s.assignment={id,stage:0,order,valid:Math.random()>.5,cleaned:[],total:0};
    save();
  }
  function target(){
    const a=s.assignment;
    if(!a)return null;
    if(a.id===5&&a.stage)return a.stage%2?["Stage pallet "+Math.ceil(a.stage/2),14,10]:["Collect next pallet",4,10];
    if(a.id===6&&a.stage)return a.stage===1?["Lift paper pallet",10,10]:["Deliver paper",18,10];
    if(a.id===7&&a.stage)return ["Scrub "+a.cleaned.length+"/5",...dirt.find((_,i)=>!a.cleaned.includes(i))];
    if(a.id===8&&a.stage)return ["Take a break",114,24];
    return list[a.id];
  }
  function finish(){
    const a=s.assignment;
    s.xp+=15;s.cash+=8;
    s.ledger??=[];s.ledger.unshift(["Day "+s.day+" • "+list[a.id][0],8]);s.ledger.length=Math.min(s.ledger.length,32);
    delete s.assignment;save();toast("Job complete • $8 and 15 XP");Sound.beep(760,.12);
  }
  const mounted=()=>s.assignment?.stage>0&&[5,6,7].includes(s.assignment.id);
  function work(){
    const a=s.assignment;
    if(!a)return false;
    const [label,x,y]=target();
    if(!shift.near(x,y,1.85)){toast("Follow the gold marker • "+label);return true;}
    if(a.id<5){api.panel();return true;}
    if(a.id===7&&a.stage)return true;
    if(a.id===8&&a.stage){s.energy=100;finish();return true;}
    a.stage++;
    if(a.id===8){s.badged=true;toast("Employee badge accepted");}
    if(a.id===5&&a.stage===6||a.id===6&&a.stage===3)finish();
    else{Sound.beep(420,.08);save();}
    return true;
  }
  function tick(){
    const a=s.assignment;
    if(a?.id!==7||!a.stage||s.storyOn)return;
    dirt.forEach(([x,y],i)=>{
      if(!a.cleaned.includes(i)&&shift.near(x,y,.85)){a.cleaned.push(i);Sound.beep(440+i*100,.07);}
    });
    if(a.cleaned.length===dirt.length)finish();
  }
  function question(){
    const a=s.assignment;
    if(a.id===0){
      const item=a.order[a.stage];
      if(item)return ["On belt • "+item[0]+"    $"+item[1]+"\nSubtotal $"+a.total,goods.map(([n])=>n),goods.findIndex(([n])=>n===item[0])];
      return ["Collect payment • $"+a.total,["$"+(a.total+5),"$"+a.total,"$"+(a.total-2)],1];
    }
    if(a.id<=2){
      const r=recipes[a.id-1],i=a.stage;
      return ["Order • "+(a.id===1?"Pepperoni slice":"Hot dog combo")+"\n"+(r.slice(0,i).join(" → ")||"Start with the main ingredient"),[r[3],r[0],r[5],r[2],r[1],r[4]], [1,4,3,0,5,2][i]];
    }
    const text=a.id===3?
      "MEMBERSHIP   #"+(69300+a.stage)+"\nCard • "+["C. Garcia","R. Ortiz","J. Lee"][a.stage]+"\nExpiry • Day "+(a.valid?s.day+3:s.day-1)+"\nToday • Day "+s.day:
      "RECEIPT   #"+(320+a.stage)+"\n"+a.order.slice(0,3).map(([n])=>n).join(" · ")+"\nCART\n"+[a.order[0][0],a.order[a.valid?1:3][0],a.order[2][0]].join(" · ");
    return [text,a.id===3?["Admit","Send to membership"]:["Mark receipt","Recheck cart"],a.valid?0:1];
  }
  function answer(index){
    const a=s.assignment;
    if(index!==question()[2]){Sound.beep(150,.09);return "Check again";}
    Sound.beep(980,.05);
    if(a.id===0&&a.stage<4)a.total+=a.order[a.stage][1];
    a.stage++;
    if(a.stage===[5,6,6,3,3][a.id]){finish();return "done";}
    if(a.id>=3){a.valid=Math.random()>.5;a.order.push(a.order.shift());}
    save();return "";
  }
  function draw(g){
    const a=s.assignment;
    const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    if(s.storyOn)return;
    if(a?.id===7)dirt.forEach(([x,y],i)=>{
      if(!a.cleaned.includes(i)){g.fillStyle="#79411abe";g.beginPath();g.ellipse(x*32+16,y*32+23,20,10,0,0,7);g.fill();}
    });
    if(a?.id===5||a?.id===6){
      g.save();g.translate(3*32,10*32);
      if(a.id===5){
        r(-94,-61,94,102,"#54616b");r(-90,-57,87,94,"#bebfbb");
        for(let i=0;i<11;i++)r(-90+i*8,-55,2,88,"#8f999d");
        r(-9,-49,18,80,"#282e30");r(-88,-22,72,23,"#a62733");
        for(let i=0;i<3;i++){
          if(i<Math.floor(a.stage/2))r(354,21-i*16,20,15,"#b47c42");
          else if(i>=Math.ceil(a.stage/2))r(-78+i*22,7,20,15,"#b47c42");
        }
      }else if(a.stage<2)r(223,5,31,25,"#bc9257");
      g.restore();
    }
    if(!mounted())return;
    g.save();g.translate(player.x,player.y);
    const side=player.dir==="left"?-1:1;
    if(player.dir==="up"||player.dir==="down"){
      if(a.id!==7)g.translate(-29,player.dir==="up"?-35:22);
    }
    g.scale(side,1);
    if(a.id===7){
      r(-16,-15,36,18,"#245f89");r(-14,-18,30,5,"#5199b7");r(-20,1,45,5,"#1b303e");
      for(let j=0;j<5;j++)r(-19+j*9+Math.floor(player.anim/3)%6,2,4,2,"#95d6e6");
      r(10,-23,4,18,"#333");r(3,-24,13,4,"#222");
    }else{
      r(9,-4,39,4,"#e39a23");r(9,3,39,4,"#e39a23");r(8,-18,6,22,"#394148");r(5,-21,13,5,"#1a2025");
      if(a.id===5?a.stage%2:a.stage===2){
        r(16,-29,30,26,"#cd9459");r(28,-29,6,26,"#e3c085");r(18,-23,9,7,"#fff3da");
      }
    }
    g.restore();
  }
  const api={target,list,choose,work,question,answer,draw,mounted,tick};
  return api;
};
