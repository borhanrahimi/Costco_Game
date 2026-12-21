// Small walkable stops along the Tacoma route.
window.drawDistrict=(g,p,t,ride,text,r,tree)=>{
  const river=p.dest===5,favorite=p.dest===7,burger=favorite||p.dest===6;
  r(-600,0,1810,340,"#8dc2dc");r(-600,145,1810,195,"#86a064");
  if(river){
    for(let i=0;i<14;i++){
      const h=54+(i*23)%74;
      r(i*47,148-h,45,h,i%2?"#997b65":"#657a83");
      for(let y=157-h;y<140;y+=13)for(let x=0;x<4;x++)r(i*47+x*10+4,y,6,8,"#d3c2a2");
    }
    r(395,16,8,130,"#d3b9a1");r(377,26,44,12,"#655e5b");r(382,38,34,6,"#afa498");
    r(398,0,2,24,"#3e4451");
  }else for(let x=-590;x<1210;x+=59)tree(x,154);
  if(burger){
    r(98,71,403,108,"#fff1cf");
    const trim=favorite?"#c5222b":"#e86d28";
    if(favorite){
      r(89,54,420,36,"#fbf5df");r(86,49,426,7,trim);r(89,83,420,7,trim);
      r(98,90,403,6,"#a77a67");r(98,163,403,16,trim);
      for(let x=102;x<499;x+=12)r(x,164,1,15,"#982828");
      for(const x of [112,384,432]){
        r(x,102,44,52,"#fff");r(x+3,105,38,46,"#43596a");
        r(x+5,107,34,22,"#80a6ad");r(x+20,105,3,46,"#eee6cf");
        r(x+4,135,36,6,trim);r(x+8,111,28,2,"#ffe6a6");
      }
      r(243,41,134,40,trim);r(250,46,120,4,"#ffc825");
      text("IN-N-OUT",310,62);text("B U R G E R",310,75);
      for(const x of [62,527]){
        r(x,45,7,123,"#ab7350");
        for(let y=54;y<166;y+=8)r(x,y,7,2,"#674434");
        for(let k=-3;k<=3;k++)for(let j=0;j<12;j++)
          r(x+k*j,42-j*(4-Math.abs(k))*.9+j*j*.14,8,6,k%2?"#246145":"#428047");
      }
      r(174,101,82,56,"#fffaf0");r(176,103,78,14,trim);text("DOUBLE-DOUBLE",215,113);
      for(const [i,c] of ["#e69c3d","#4e953a","#7c3520","#f4b936","#7c3520","#d89232"].entries())r(187,122+i*5,32,5,c);
      text("$6",237,139,trim);
    }else{
      for(let i=0;i<15;i++)r(82+i*29,48,29,42,i%2?"#f8eed8":"#f77421");
      r(208,53,198,32,"#ef6224");text("W H A T A B U R G E R",305,70);
      r(152,96,76,65,"#e96624");text("BURGER",190,114);text("$6",190,136);
    }
    r(275,98,84,71,"#283848");r(283,107,68,38,"#89b0b8");
    g.save();g.beginPath();g.rect(283,107,68,38);g.clip();
    Sprites.person(g,317,154,"down",0,{...Outfit.kitchen,cap:favorite?"#fff":trim,apron:trim});g.restore();
    if(!p.bag){r(335,119,16,24,"#ffe1ad");text(favorite?"IN":"W",343,135,trim);}
    r(264,140,106,8,"#b6582f");text("PICK UP",317,160);
  }else if(!river){
    r(65,93,210,65,"#c9ac89");r(58,81,224,16,"#994837");
    for(const x of [79,141,203])r(x,110,49,37,"#507486");
    r(310,99,170,37,"#216347");text(City.stops[p.dest].toUpperCase(),395,121);
  }
  if(river){
    r(-600,144,1810,74,"#267e81");
    for(let j=0;j<55;j++)r((j*89+t*14)%610,149+j*13%65,23,2,"#78b8ac");
    const x=(t*28)%740-130;
    r(x,177,122,13,"#9e342a");r(x+4,174,114,5,"#e9ca8c");
    for(let i=0;i<8;i++){r(x+9+i*14,162,8,12,i%2?"#fff4ea":"#ee9435");r(x+9+i*14,156,8,7,"#ba8165");}
    r(-600,213,1810,127,"#c6a07a");
    for(let j=0;j<7;j++)r(-600,218+j*18,1810,2,"#a68566");
    for(const x of [50,240,550]){r(x,166,4,49,"#393840");r(x-5,157,14,14,"#ffe295");}
    r(270,195,110,22,"#563925");text("RIVER WALK",325,209);
  }else{
    r(-600,180,1810,160,"#62686b");
    if(burger){
      r(-600,180,1810,10,"#c7bfae");r(-600,190,1810,5,"#383f46");
      r(-600,277,1810,3,"#eee3b6");r(-600,197,1810,3,"#eee3b6");
      for(const x of [55,180,410,535]){
        r(x-16,235,32,6,"#ede4cc");
        for(let j=0;j<12;j++)r(x+9+j,226+j,1,24-j*2,"#ede4cc");
      }
    }else{
      r(-600,180,1810,22,"#b9b7ad");
      r(-600,201,1810,4,"#ece4cf");
      for(let i=-8;i<16;i++)r(i*85,281,46,3,"#efe9d4");
    }
  }
  if(burger)ride(p.x,267,true);
  else if(!river)ride(161,262,false);
  else {tree(90,266);tree(503,263);}
};
