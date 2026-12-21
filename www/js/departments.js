// Optional assignments sit above the regular shift until finished or dismissed.
window.createDepartments=(shift,player,save,toast)=>{
  const s=shift.s;
  const list=[
    ["Register 7",103,45],["Pizza kitchen",109,48],["Hot dog grill",109,50],
    ["Check member cards",112,84],["Verify receipts",116,81],
    ["Receiving • Unload truck",4,71],["Pallet jack",9,64],["Floor scrubber",93,60],
    ["Staff break room",110,24],["Tire Center",121,62],["Membership desk",113,68],
    ["Bakery pickup",20,81],["Produce rotation",40,82],["Deli orders",20,50],
    ["Dairy delivery",9,37],["Electronics pickup",93,81]
  ];
  // Each stop is a separate interaction. The player must move to the next
  // workstation before answering another ticket.
  const service={
    9:[
      ["Check appointment",121,62,"09:30 • Ruiz • gray Tacoma, plate TX 318\nChoose the matching work order.",["09:30 • TX 381","09:30 • TX 318","10:30 • TX 318"],1],
      ["Find tires",122,39,"Order TX 318 • 4 × 265/70 R16\nSelect a matching rack label.",["265/70 R16","265/70 R17","245/70 R16"],0],
      ["Stage set at bay 2",125,48,"Bay 2 • set of four\nScan result • three matching tires, one wrong size.",["Release to technician","Cancel appointment","Swap the incorrect tire"],2],
      ["Release keys",121,62,"Technician signed off • TX 318\nWhich pickup ticket matches?",["TX 813","TX 318","TX 381"],1]
    ],
    10:[
      ["Look up account",113,68,"R. Ortiz • #69304\nMember lost their card. Find the account.",["Ortiz #69340","Ortiz #69304","Ruiz #69304"],1],
      ["Verify member",113,68,"#69304 • ID matches account photo\nStatus • active through day "+(s.day+9),["Replace lost card","Charge renewal","Open duplicate account"],0],
      ["Check new card",113,68,"Replacement scanner\nNew card • active. Lost card • still active.",["Hand over both","Create a new account","Deactivate lost card"],2]
    ],
    11:[
      ["Find cake order",20,81,"Pickup #214 • vanilla, blue trim, ‘Happy birthday Ana’",["Chocolate • Ana","Vanilla • Anna","Vanilla • Ana"],2],
      ["Match pickup slip",20,81,"Cake #214 • Which claim slip matches?",["214","241","124"],0]
    ],
    12:[
      ["Inspect pear cases",40,82,"Delivery • 8 cases, 2 damaged. How many go on display?",["8","6","2"],1],
      ["Rotate display",40,82,"Two lots of pears • older stock is still fresh.",["Older lot in front","New lot in front","Discard both"],0]
    ],
    13:[
      ["Read catering ticket",20,50,"Ticket 82 • two sandwich trays, one fruit tray.",["2 fruit, 1 sandwich","3 sandwich","2 sandwich, 1 fruit"],2],
      ["Label trays",20,50,"Ticket 82 • one label per tray. Two printed.",["Print one more","Print three more","Release without label"],0]
    ],
    14:[
      ["Scan dairy shipment",9,37,"Invoice • 5 crates of 6 cartons each. Scanner shows 28.",["Complete","2 short","2 extra"],1],
      ["Rotate milk",9,37,"Both lots are in date. Which sells first?",["Later expiry","Earlier expiry"],1]
    ],
    15:[
      ["Find boxed TV",93,81,"Pickup #883 • 55 inch, model Q55B",["Q55B","Q55D","Q65B"],0],
      ["Verify serial",93,81,"Ticket ends 0007. Scanned unit ends 0070.",["Release unit","Find matching serial"],1]
    ]
  };
  const manifests=[
    ["PO 6931 • 24 cases of water\nScan • 24 intact cases",["Accept delivery","Record shortage","Hold for damage"],0],
    ["PO 6932 • 16 paper cases\nScan • 14 intact cases",["Accept all 16","Record 2 missing","Record 4 missing"],1],
    ["PO 6933 • 12 cereal cartons\nScan • 11 intact, 1 crushed",["Accept all 12","Reject the truck","Separate damaged carton"],2]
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
    if(a.off)return ["Get back on "+["the pallet jack","the pallet jack","the scrubber"][a.id-5],Math.floor(a.off.x/32),Math.floor((a.off.y-2)/32)];
    if(service[a.id])return service[a.id][a.stage].slice(0,3);
    if(a.id===5&&a.stage)return a.stage%2?["Stage pallet "+Math.ceil(a.stage/2),9,73]:["Collect next pallet",4,71];
    if(a.id===6&&a.stage)return a.stage===1?["Lift paper pallet",6,64]:["Deliver paper",18,10];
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
  const mounted=()=>s.assignment?.stage>0&&[5,6,7].includes(s.assignment.id)&&!s.assignment.off;
  // Step off the pallet jack, forklift or scrubber and leave it parked here.
  function park(){
    if(!mounted())return false;
    s.assignment.off={x:player.x,y:player.y,dir:player.dir};save();return true;
  }
  function work(){
    const a=s.assignment;
    if(!a)return false;
    const [label,x,y]=target();
    if(!shift.near(x,y,1.85)){toast("Follow the gold marker • "+label);return true;}
    if(a.off){delete a.off;save();toast("Back on • "+list[a.id][0]);Sound.beep(520,.08);return true;}
    if(a.id<5||service[a.id]||a.id===5&&a.stage%2===0){api.panel();return true;}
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
    if(a?.id!==7||!a.stage||a.off||s.storyOn)return;
    dirt.forEach(([x,y],i)=>{
      if(!a.cleaned.includes(i)&&shift.near(x,y,.85)){a.cleaned.push(i);Sound.beep(440+i*100,.07);}
    });
    if(a.cleaned.length===dirt.length)finish();
  }
  function question(){
    const a=s.assignment;
    if(service[a.id])return service[a.id][a.stage].slice(3);
    if(a.id===5)return manifests[a.stage/2];
    if(a.id===0){
      const item=a.order[a.stage];
      if(item)return ["On belt • "+item[0]+"    $"+item[1]+"\nSubtotal $"+a.total,goods.map(([n])=>n),goods.findIndex(([n])=>n===item[0])];
      return ["Collect payment • $"+a.total,["$"+(a.total+5),"$"+a.total,"$"+(a.total-2)],1];
    }
    if(a.id<=2){
      const r=recipes[a.id-1],i=a.stage;
      return ["Order • "+(a.id===1?"Pepperoni slice":"Hot dog combo")+"\n"+(r.slice(0,i).join(" → ")||"Start with the main ingredient"),[r[3],r[0],r[5],r[2],r[1],r[4]], [1,4,3,0,5,2][i]];
    }
    if(a.id===3){
      const name=["C. Garcia","R. Ortiz","J. Lee"][a.stage];
      const expired=!a.valid&&a.stage!==1,mismatch=!a.valid&&a.stage===1;
      return ["MEMBERSHIP   #"+(69300+a.stage)+"\nCard • "+name+"\nPhoto check • "+(mismatch?"No match":"Match")+"\nExpiry • Day "+(expired?s.day-1:s.day+3)+"\nToday • Day "+s.day,
        ["Admit","Refer for renewal","Request identity check"],expired?1:mismatch?2:0];
    }
    const text=
      "RECEIPT   #"+(320+a.stage)+"\n"+a.order.slice(0,3).map(([n])=>n).join(" · ")+"\nCART\n"+[a.order[0][0],a.order[a.valid?1:3][0],a.order[2][0]].join(" · ");
    return [text,["Mark receipt","Recheck cart"],a.valid?0:1];
  }
  function answer(index){
    const a=s.assignment;
    if(index!==question()[2]){Sound.beep(150,.09);return "Check again";}
    Sound.beep(980,.05);
    if(a.id===0&&a.stage<4)a.total+=a.order[a.stage][1];
    a.stage++;
    if(a.id===5||service[a.id]){
      if(a.stage===service[a.id]?.length)finish();
      else {save();toast(target()[0]);}
      return "done";
    }
    if(a.stage===[5,6,6,3,3][a.id]){finish();return "done";}
    if(a.id>=3){a.valid=Math.random()>.5;a.order.push(a.order.shift());}
    save();return "";
  }
  function draw(g){
    const a=s.assignment;
    const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    if(s.storyOn)return;
    if(a?.id===9){
      g.save();g.translate(125*32,46*32);
      r(-39,-9,93,85,"#303d4d");r(-34,-17,83,82,"#9aa7b2");
      r(-30,4,75,31,"#2a465c");r(-29,7,72,5,"#7796a5");
      r(-30,50,16,8,"#ffe4a5");r(28,50,16,8,"#ffe4a5");
      r(-16,53,43,9,"#243345");r(-9,62,29,8,"#fff");
      for(const x of [-54,51])for(const y of [-4,37]){
        r(x,y,14,25,"#202631");r(x+3,y+3,8,19,a.stage>=2?"#8793a2":"#434955");
      }
      g.restore();
    }
    if(a?.id===7)dirt.forEach(([x,y],i)=>{
      if(!a.cleaned.includes(i)){g.fillStyle="#79411abe";g.beginPath();g.ellipse(x*32+16,y*32+23,20,10,0,0,7);g.fill();}
    });
    if(a?.id===5||a?.id===6){
      g.save();g.translate(3*32,71*32);
      if(a.id===5){
        r(-94,-61,94,102,"#54616b");r(-90,-57,87,94,"#bebfbb");
        for(let i=0;i<11;i++)r(-90+i*8,-55,2,88,"#8f999d");
        r(-9,-49,18,80,"#282e30");r(-88,-22,72,23,"#a62733");
        for(let i=0;i<3;i++){
          if(i<Math.floor(a.stage/2))r(194,21-i*16,20,15,"#b47c42");
          else if(i>=Math.ceil(a.stage/2))r(-78+i*22,7,20,15,"#b47c42");
        }
      }else if(a.stage<2)r(96,-190,31,25,"#bc9257");
      g.restore();
    }
    if(!mounted()&&!(a?.off&&a.stage>0&&[5,6,7].includes(a.id)))return;
    const at=a.off||{x:player.x,y:player.y,dir:player.dir};
    g.save();g.translate(at.x,at.y);
    const side=at.dir==="left"?-1:1;
    if(at.dir==="up"||at.dir==="down"){
      if(a.id!==7)g.translate(-29,at.dir==="up"?-35:22);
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
  const api={target,list,choose,work,question,answer,draw,mounted,park,tick};
  return api;
};
