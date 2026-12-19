// Small walkable stops along the Tacoma route.
window.drawDistrict=(g,p,t,ride,text,r,tree)=>{
  const river=p.dest===5,downtown=p.dest===4||river,burger=p.dest===6;
  r(0,0,610,340,"#8dc2dc");r(0,145,610,195,"#86a064");
  if(downtown){
    for(let i=0;i<14;i++){
      const h=54+(i*23)%74;
      r(i*47,148-h,45,h,i%2?"#997b65":"#657a83");
      for(let y=157-h;y<140;y+=13)for(let x=0;x<4;x++)r(i*47+x*10+4,y,6,8,"#d3c2a2");
    }
    r(395,16,8,130,"#d3b9a1");r(377,26,44,12,"#655e5b");r(382,38,34,6,"#afa498");
    r(398,0,2,24,"#3e4451");
  }else for(let x=0;x<660;x+=59)tree(x,154);
  if(burger){
    r(98,71,403,108,"#fff1cf");
    for(let i=0;i<15;i++)r(82+i*29,48,29,42,i%2?"#f8eed8":"#f77421");
    r(208,53,198,32,"#ef6224");text("W H A T A B U R G E R",305,70);
    r(275,98,84,71,"#283848");r(283,107,68,38,"#89b0b8");
    g.save();g.beginPath();g.rect(283,107,68,38);g.clip();
    Sprites.person(g,317,154,"down",0,{...Outfit.kitchen,cap:"#e86d28",apron:"#e86d28"});g.restore();
    if(!p.bag){r(335,119,16,24,"#ffe1ad");text("W",343,135,"#d95b23");}
    r(264,140,106,8,"#b6582f");text("PICK UP",317,160);
    r(152,96,76,65,"#e96624");text("BURGER",190,114);text("$6",190,136);
  }else if(!river){
    r(65,93,210,65,"#c9ac89");r(58,81,224,16,"#994837");
    for(const x of [79,141,203])r(x,110,49,37,"#507486");
    r(310,99,170,37,"#216347");text(City.stops[p.dest].toUpperCase(),395,121);
  }
  if(river){
    r(0,144,610,74,"#267e81");
    for(let j=0;j<55;j++)r((j*89+t*14)%610,149+j*13%65,23,2,"#78b8ac");
    const x=(t*28)%740-130;
    r(x,177,122,13,"#9e342a");r(x+4,174,114,5,"#e9ca8c");
    for(let i=0;i<8;i++){r(x+9+i*14,162,8,12,i%2?"#fff4ea":"#ee9435");r(x+9+i*14,156,8,7,"#ba8165");}
    r(0,213,610,127,"#c6a07a");
    for(let j=0;j<7;j++)r(0,218+j*18,610,2,"#a68566");
    for(const x of [50,240,550]){r(x,166,4,49,"#393840");r(x-5,157,14,14,"#ffe295");}
    r(270,195,110,22,"#563925");text("RIVER WALK",325,209);
  }else{
    r(0,180,610,160,"#62686b");
    for(let i=0;i<6;i++)r(i*108,189,3,112,"#e6d7b0");
  }
  if(burger)ride(p.x,267,true);
  else if(!river)ride(161,262,false);
  else {tree(90,266);tree(503,263);}
};
