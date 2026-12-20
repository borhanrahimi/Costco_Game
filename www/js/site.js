// Sonterra Park overview. The south aisle is expanded so pickups remain distinct.
window.drawSite=(g,player,shift)=>{
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const disk=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();};
  const label=(s,x,y,size=15)=>{
    g.font="bold "+size+"px Arial";g.textAlign="center";g.lineWidth=5;g.lineJoin="round";
    g.strokeStyle="#142335";g.strokeText(s,x,y);g.fillStyle="#fff";g.fillText(s,x,y);
  };
  const tree=(x,y,i)=>{
    disk(x+3,y+3,6,"#1c2a3488");disk(x,y,5,"#294b34");disk(x-2,y-2,4,i%2?"#61804b":"#789052");
  };
  rect(0,0,680,510,"#65744f");
  rect(0,14,680,26,"#8b8980");rect(14,0,24,510,"#888982");
  for(let i=0;i<10;i++){
    rect(50+i*65,4,49,26,"#514f49");rect(52+i*65,1,49,25,i%3?"#c7c2b3":"#aa7661");
    tree(46+i*65,20,i);
  }
  rect(34,44,620,390,"#babaaf");rect(39,48,610,382,"#525867");
  const lot=(x,y,n,rows)=>{
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
      const a=x+i*9,b=y+j*42,v=(i*17+j*31+i*j*3)%23;
      rect(a,b,1,22,"#a49f98");
      if(i%11===0){tree(a+4,b+10,i+j);continue;}
      if(v<5)continue;
      rect(a+2,b+4,7,16,"#333b47");rect(a+2,b+3,6,14,["#c3c1b7","#a84f47","#27374b","#989e9b","#e3e0d4"][v%5]);
      rect(a+2,b+6,6,3,"#333e49");rect(a+2,b+13,6,2,"#333e49");
    }
  };
  lot(417,60,24,6);lot(52,342,65,2);
  rect(49,53,350,236,"#242f40");rect(54,61,339,239,"#d9d6ca");
  rect(59,66,329,228,"#babdb7");
  for(let j=0;j<10;j++)for(let i=0;i<15;i++){
    const x=68+21*i,y=73+j*22;
    rect(x,y,5,6,"#999c98");rect(x+1,y+2,4,4,"#f5f0dd");
    if((i*7+j*11)%19===0){rect(x,y,15,10,"#858984");rect(x+2,y+2,13,9,"#e4ded2");}
  }
  rect(353,274,43,29,"#efefdf");rect(353,298,43,5,"#c1453d");
  for(let i=0;i<11;i++)rect(373+6*i,306,3,21,"#e7e4cf");
  for(let i=0;i<22;i++)tree(50+i*28,436,i);
  rect(0,449,680,61,"#535966");rect(0,476,680,7,"#9a926f");
  for(let x=0;x<680;x+=22)for(const y of [462,496])rect(x,y,12,1,"#d4cdab");
  label("N  LOOP  1604  E",340,486,18);label("N ↑",23,29);
  label("COSTCO",218,168,28);label("SONTERRA PARK",218,191,16);
  label("Food court",326,223);label("Pharmacy",116,237);
  label("Entrance",355,289);label("East lot",526,172,18);
  label("South lot",156,328,18);
  function project(x,y){
    const south=Math.min(1,Math.max(0,(y-85)/5));
    const east=Math.max(0,x-114);
    const a=58+x*2.94+east*7,b=63+y*2.64;
    return [a+(49+x*4.28-a)*south,b+(334+(y-90)*8.4-b)*south];
  }
  const pin=(x,y,color,r)=>{
    const [a,b]=project(x,y);disk(a+1,b+2,r+3,"#132030");disk(a,b,r+1,"#ffffff");disk(a,b,r-1,color);
  };
  const [rx,ry]=project(114,91);
  label("Return",rx,ry-17,17);
  for(const [x,y] of shift.remaining())pin(x,y,"#00dcb0",8);
  const [,x,y]=shift.target();
  if(shift.s.job>=0||shift.s.assignment||shift.s.storyOn)pin(x,y,"#ffbf12",9);
  pin(player.x/32-.5,player.y/32-.8,"#ff433a",7);
};
