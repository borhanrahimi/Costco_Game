// Costco food court self-order kiosk. The menu and prices follow the U.S. food
// court menu as of December 2026; a few items are limited time or still in testing.
window.FoodCourtMenu=[
  {title:"HOT DOGS & HOT FOOD",items:[
    {id:"combo",name:"Hot Dog & Soda",sub:"¼ lb all-beef hot dog + 20 oz drink",price:1.50,icon:"hotdog",big:true,energy:35,boost:"hotdog"},
    {id:"bake",name:"Chicken Bake",sub:"Chicken, bacon, Caesar, cheese",price:3.99,icon:"bake",energy:45},
    {id:"strips",name:"Chicken Strips",sub:"5 pieces + dipping sauce",price:6.99,icon:"strips",energy:45}
  ]},
  {title:"PIZZA",items:[
    {id:"cheeseSlice",name:"Cheese Pizza Slice",sub:"⅙ of an 18 in pizza",price:1.99,icon:"sliceCheese",energy:30},
    {id:"pepSlice",name:"Pepperoni Pizza Slice",sub:"⅙ of an 18 in pizza",price:1.99,icon:"slicePep",energy:30},
    {id:"cheesePie",name:"Whole Cheese Pizza",sub:"18 in · 12 slices",price:9.95,icon:"pieCheese",energy:60},
    {id:"pepPie",name:"Whole Pepperoni Pizza",sub:"18 in · 12 slices",price:9.95,icon:"piePep",energy:60}
  ]},
  {title:"SANDWICHES & SALADS",items:[
    {id:"turkeyProv",name:"Hot Turkey & Provolone",sub:"Toasted, pesto, tomato",price:6.99,icon:"sandwich",energy:45},
    {id:"chickenBacon",name:"Chicken & Bacon Sandwich",sub:"Rotisserie chicken, bacon",price:6.99,icon:"sandwich",energy:45},
    {id:"turkeySwiss",name:"Turkey & Swiss Sandwich",sub:"New",price:6.99,icon:"sandwich",energy:45},
    {id:"caesar",name:"Chicken Caesar Salad",sub:"Romaine, chicken, parmesan",price:6.99,icon:"salad",energy:35},
    {id:"chef",name:"Rotisserie Chicken Chef Salad",sub:"Chicken, egg, ham, cheese",price:7.99,icon:"chef",energy:35}
  ]},
  {title:"DESSERTS",items:[
    {id:"churro",name:"Twisted Churro",sub:"Limited time",price:1.49,icon:"churro",energy:15},
    {id:"cookie",name:"Double Chocolate Chunk Cookie",sub:"Baked in warehouse",price:2.49,icon:"cookie",energy:15},
    {id:"cup",name:"Ice Cream Cup",sub:"Vanilla soft serve",price:1.99,icon:"cup",energy:15},
    {id:"sundaeC",name:"Chocolate Sundae",sub:"Vanilla + chocolate",price:2.49,icon:"sundaeC",energy:15},
    {id:"sundaeS",name:"Strawberry Sundae",sub:"Vanilla + strawberry",price:2.49,icon:"sundaeS",energy:15},
    {id:"brownie",name:"Caramel Brownie Sundae",sub:"Seasonal sundae",price:2.99,icon:"brownie",energy:20}
  ]},
  {title:"DRINKS & FROZEN",items:[
    {id:"mocha",name:"Cold Brew Mocha Freeze",sub:"Coffee + soft serve",price:2.99,icon:"mocha",energy:25,boost:"energy"},
    {id:"smoothie",name:"Strawberry Banana Smoothie",sub:"Real fruit",price:2.99,icon:"smoothie",energy:20},
    {id:"lemonade",name:"Frozen Strawberry Lemonade",sub:"Blended",price:2.99,icon:"lemonade",energy:20},
    {id:"soda",name:"20 oz Soda",sub:"Coca-Cola fountain · refills",price:0.69,icon:"soda",energy:10}
  ]}
];

// Small pixel pictures for the kiosk tiles, drawn at 2x on a 30x20 grid.
window.FoodCourtIcon=(g,icon)=>{
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x*2,y*2,w*2,h*2);};
  const cup=(fill,top)=>{R(10,4,10,2,"#d9dde0");R(11,6,8,12,"#f4f4f0");R(11,9,8,5,fill);R(12,6,1,12,"#ffffff");if(top)top();};
  const pizza=(pep)=>{
    for(let r=0;r<9;r++)R(15-r,3+r*1.6|0,1+r*2,2,r<1?"#c9822f":"#f2c14e");
    R(6,15,18,3,"#c9822f");R(7,14,16,1,"#e9a84a");
    if(pep)for(const [x,y] of [[14,7],[11,11],[17,11],[14,13]])R(x,y,2,2,"#b8312c");
    else for(const [x,y] of [[13,8],[16,11],[11,12]])R(x,y,2,1,"#ffe28a");
  };
  const pie=(pep)=>{
    // Round 18 in pie in a box, with crust ring and cut lines.
    R(2,1,26,18,"#c9a874");R(3,2,24,16,"#f3ead8");
    g.fillStyle="#c9822f";g.beginPath();g.arc(30,20,17,0,Math.PI*2);g.fill();
    g.fillStyle="#f2c14e";g.beginPath();g.arc(30,20,14,0,Math.PI*2);g.fill();
    g.strokeStyle="#d9a441";g.lineWidth=1;g.beginPath();
    for(let a=0;a<6;a++){g.moveTo(30,20);g.lineTo(30+Math.cos(a*Math.PI/3)*14,20+Math.sin(a*Math.PI/3)*14);}g.stroke();
    if(pep)for(const [x,y] of [[12,5],[17,6],[9,9],[14,9],[19,10],[11,13],[16,13]])R(x,y,2,2,"#b8312c");
  };
  const sundae=(sauce)=>{R(9,13,12,5,"#f4f4f0");R(10,17,10,1,"#c9ccd0");R(10,6,10,7,"#fff8e8");R(12,3,6,4,"#fff8e8");R(10,6,10,3,sauce);R(12,4,6,2,sauce);};
  ({
    hotdog(){R(2,8,26,6,"#e6b765");R(2,8,26,2,"#f3d08c");R(1,10,28,3,"#a94a2c");R(1,10,28,1,"#c6603a");
      for(let x=3;x<27;x+=4)R(x,9,2,1,"#f2c230");R(4,15,22,2,"#d79f4f");cup("#c41f2f");},
    bake(){R(3,7,24,9,"#d9a55a");R(2,9,26,5,"#d9a55a");R(3,7,24,2,"#ebc27c");for(let x=5;x<26;x+=4)R(x,10,2,1,"#f6ecd2");R(4,15,22,1,"#a8763a");},
    strips(){R(3,13,24,5,"#e3e5e6");for(const [x,y,w] of [[4,8,9],[13,6,10],[8,11,12],[17,10,9],[6,4,8]]){R(x,y,w,3,"#c98a3a");R(x,y,w,1,"#e2ad5d");}R(23,12,5,4,"#c43b2a");},
    sliceCheese(){pizza(false);},slicePep(){pizza(true);},pieCheese(){pie(false);},piePep(){pie(true);},
    sandwich(){R(3,6,24,5,"#d8a25d");R(3,6,24,1,"#ecc183");R(3,11,24,2,"#6aa84f");R(3,13,24,2,"#f0d27a");R(3,15,24,2,"#c96b5c");R(3,17,24,2,"#c98d4c");R(14,4,2,3,"#8b6a3c");},
    salad(){R(3,12,24,6,"#f4f4f0");R(4,17,22,1,"#c9ccd0");for(const [x,y] of [[5,8],[10,6],[16,7],[21,9],[8,10],[18,10]])R(x,y,5,4,"#5f9f3e");R(10,9,4,2,"#e8d6a8");R(17,8,3,2,"#e8d6a8");R(13,11,4,1,"#f6f0dc");},
    chef(){R(3,12,24,6,"#f4f4f0");R(4,17,22,1,"#c9ccd0");for(const [x,y] of [[5,8],[10,6],[16,7],[21,9]])R(x,y,5,4,"#6fb04a");R(9,9,3,3,"#ffffff");R(10,10,1,1,"#f2c230");R(15,9,4,2,"#e7a6a1");R(19,10,3,2,"#f2c94c");R(12,7,3,2,"#d9b98a");},
    churro(){for(let i=0;i<12;i++)R(4+i*2,15-i,4,3,i%2?"#c98a3a":"#b7752c");for(let i=0;i<12;i+=3)R(5+i*2,15-i,1,1,"#fbe9c8");},
    cookie(){R(8,4,14,14,"#b57a3c");R(6,6,18,10,"#b57a3c");R(9,5,8,2,"#c99052");for(const [x,y] of [[10,8],[16,7],[19,11],[12,13],[16,14],[8,11]])R(x,y,2,2,"#4a2a17");},
    cup(){R(9,12,12,6,"#f4f4f0");R(10,17,10,1,"#c9ccd0");R(10,7,10,5,"#fff8e8");R(12,4,6,4,"#fff8e8");R(14,2,2,2,"#fff8e8");R(11,8,1,3,"#ffffff");},
    sundaeC(){sundae("#5a2f1c");},sundaeS(){sundae("#d9384a");},
    brownie(){sundae("#c47b2a");R(12,8,3,2,"#4a2a17");R(16,10,3,2,"#4a2a17");},
    mocha(){cup("#8a5a3a",()=>{R(11,4,8,3,"#fff8e8");R(14,1,1,4,"#d9dde0");R(12,5,6,1,"#5a2f1c");});},
    smoothie(){cup("#e04d6a",()=>{R(14,1,1,4,"#d9dde0");R(12,5,6,1,"#f0a3b2");});},
    lemonade(){cup("#ef6f8a",()=>{R(14,1,1,4,"#d9dde0");R(12,10,6,1,"#ffe38a");});},
    soda(){cup("#c41f2f",()=>{R(14,1,1,4,"#d9dde0");R(12,11,6,2,"#ffffff");});}
  })[icon]?.();
};

window.createFoodCourt=({shift,save,toast,setState})=>{
  const $=id=>document.getElementById(id),s=shift.s;
  const items=new Map(FoodCourtMenu.flatMap(sec=>sec.items).map(i=>[i.id,i]));
  let tray=[];
  const money=n=>"$"+n.toFixed(2);
  const total=()=>Math.round(tray.reduce((sum,id)=>sum+items.get(id).price,0)*100)/100;
  function el(tag,cls,text,parent){
    const e=document.createElement(tag);e.className=cls;if(text!=null)e.textContent=text;
    parent?.appendChild(e);return e;
  }
  function build(){
    const board=$("fcBoard");board.textContent="";
    for(const sec of FoodCourtMenu){
      const col=el("section","fcSection",null,board);
      el("h3","fcHead",sec.title,col);
      for(const it of sec.items){
        const tile=el("button","fcItem"+(it.big?" fcBig":""),null,col);
        const pic=el("canvas","fcPic",null,tile);pic.width=60;pic.height=40;
        FoodCourtIcon(pic.getContext("2d"),it.icon);
        const words=el("span","fcWords",null,tile);
        el("b","fcName",it.name,words);el("small","fcSub",it.sub,words);
        el("span","fcPrice",money(it.price),tile);
        tile.onclick=()=>add(it.id);
      }
    }
  }
  function render(){
    const list=$("fcOrder");list.textContent="";
    const counts=new Map();for(const id of tray)counts.set(id,(counts.get(id)||0)+1);
    if(!counts.size)el("div","fcEmpty","Tap an item to add it to your order.",list);
    for(const [id,n] of counts){
      const row=el("div","fcLine",null,list),it=items.get(id);
      const thumb=el("canvas","fcThumb",null,row);
      thumb.width=60;thumb.height=40;
      FoodCourtIcon(thumb.getContext("2d"),it.icon);
      el("span","fcQty",n+"×",row);el("span","fcLineName",it.name,row);
      el("span","fcLinePrice",money(it.price*n),row);
      el("button","fcMinus","−",row).onclick=()=>{tray.splice(tray.lastIndexOf(id),1);render();};
    }
    $("fcTotal").textContent=money(total());
    $("fcBalance").textContent="Preston’s balance "+money(s.cash);
    $("fcPay").textContent=tray.length?"Pay "+money(total())+" • Tap membership card":"Pay";
    $("fcPay").disabled=!tray.length;
  }
  function add(id){if(items.has(id)&&tray.length<20){tray.push(id);render();Sound.tap();}}
  function open(){tray=[];build();render();setState("foodCourt");}
  function close(){setState("play");}
  function pay(){
    const cost=total();
    if(!tray.length)return false;
    if(s.cash<cost){toast("Card declined • Not enough money");return false;}
    s.cash=Math.round((s.cash-cost)*100)/100;
    s.ledger??=[];s.ledger.unshift(["Costco food court • "+tray.length+(tray.length===1?" item":" items"),-cost]);s.ledger=s.ledger.slice(0,32);
    s.fcOrders=(s.fcOrders||0)+1;
    s.ticket=100+((s.fcOrders-1)%899)+1;s.tray=[...tray];tray=[];
    Sound.bell(1);save();close();toast("Order "+s.ticket+" • "+money(cost)+" paid • Pick up at the left window");
    return true;
  }
  // Describe and apply what the pickup window hands over.
  // Page large orders so even a single slice stays legible on a phone.
  function drawTray(g,x,y,width,t){
    const ids=s.tray?.length?s.tray:["combo"];
    const start=Math.floor(t/1.6)%Math.ceil(ids.length/3)*3;
    const page=ids.slice(start,start+3);
    const scale=width/(60*page.length+8);
    g.save();g.translate(x,y);g.scale(scale,scale);
    g.fillStyle="#8e2031";g.fillRect(0,0,60*page.length+8,48);
    g.fillStyle="#fff7e6";g.fillRect(3,3,60*page.length+2,42);
    g.translate(4,4);
    for(const id of page){
      if(items.has(id))FoodCourtIcon(g,items.get(id).icon);
      if(["combo","bake","strips","pepSlice","cheeseSlice","pepPie","cheesePie","turkeyProv"].includes(id)){
        g.save();
        g.fillStyle="#fff";
        for(let i=0;i<3;i++){
          const rise=(t*.8+i/3)%1;
          g.globalAlpha=.85*(1-rise);
          const dx=18+i*11+Math.sin(rise*6)*2,dy=9-rise*16;
          g.fillRect(dx,dy,2,4);g.fillRect(dx+1,dy-3,2,3);
        }
        g.restore();
      }
      g.translate(60,0);
    }
    g.restore();
  }
  function collect(){
    const got=(s.tray||["combo"]).map(id=>items.get(id)).filter(Boolean);
    delete s.tray;
    return got;
  }
  function names(list){
    const counts=new Map();for(const it of list)counts.set(it.name,(counts.get(it.name)||0)+1);
    return [...counts].map(([n,c])=>(c>1?c+" × ":"")+n).join(", ");
  }
  $("fcClose").onclick=close;
  $("fcClear").onclick=()=>{tray=[];render();};
  $("fcPay").onclick=pay;
  addEventListener("keydown",e=>{if(e.code==="Escape"&&!$("foodCourt").hidden)close();});
  return {open,close,add,pay,collect,drawTray,names,items,get tray(){return tray;}};
};
