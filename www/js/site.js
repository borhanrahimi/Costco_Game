// Sonterra Park overview, drawn from the same lot data the game walks on:
// roof, stalls, parked cars, islands, corrals and Costco Gasoline.
window.drawSite=(g,player,shift)=>{
  const M=Game.map,L=M.lot,cols=L.width,rows=L.depth;
  const s=Math.min(680/cols,(510-46)/rows),ox=(680-cols*s)/2,oy=6;
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(ox+x*s,oy+y*s,w*s,h*s);};
  const disk=(x,y,r,c)=>{g.beginPath();g.arc(ox+x*s,oy+y*s,r,0,7);g.fillStyle=c;g.fill();};
  const label=(t,x,y,size=15,c="#fff")=>{
    g.font="bold "+size+"px Arial";g.textAlign="center";g.textBaseline="middle";g.lineWidth=5;g.lineJoin="round";
    g.strokeStyle="#142335";g.strokeText(t,ox+x*s,oy+y*s);g.fillStyle=c;g.fillText(t,ox+x*s,oy+y*s);
  };
  g.fillStyle="#65744f";g.fillRect(0,0,680,510);
  // Ground: asphalt outside, a flat light roof over the warehouse.
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const c=M.tiles[y][x];
    rect(x,y,1.02,1.02,c==="X"?"#474d56":c==="W"||c==="w"?"#a9a69e":"#cfcdc6");
  }
  for(let i=0;i<14;i++)for(let j=0;j<7;j++)rect(8+i*7.5,6+j*12,1.6,1.6,"#b5b3ab");   // rooftop HVAC
  for(const st of L.stalls){
    rect(st.x,st.y,.18,4,st.accessible?"#4b86d6":"#d7d6cf");rect(st.x+3,st.y,.18,4,st.accessible?"#4b86d6":"#d7d6cf");
  }
  for(const p of M.props){
    if(p.type.startsWith("car:")){
      const [,model,paint]=p.type.split(":");
      rect(p.x+.25,p.y+.3,1.5,3.4,paint||CarArt.MODELS[model].paint);rect(p.x+.45,p.y+1.3,1.1,1.2,"#26313b");
    }else if(p.type==="oakIsland"){rect(p.x,p.y,2,4,"#6f8a4e");disk(p.x+1,p.y+1.4,s*.9,"#2f5a3a");}
    else if(p.type==="cartCorral"){const r=p.rotation===-90;rect(p.x,p.y,r?2:8,r?8:2,"#8fa0a6");}
    else if(p.type==="gasCanopy"){rect(p.x,p.y,42,16,"#e9e9e4");rect(p.x,p.y,42,1,"#e31837");rect(p.x,p.y+15,42,1,"#e31837");}
  }
  // Preston's Tacoma is drawn by the story; the crew's cars are props.
  rect(L.tacoma.x+.25,L.tacoma.y+.3,1.5,3.4,"#8b9298");
  for(const c of L.crosswalks)for(let k=0;k<(c.h>c.w?c.h:c.w);k++)
    c.h>c.w?rect(c.x+.3,c.y+k+.2,c.w-.6,.55,"#efefe6"):rect(c.x+k+.2,c.y+.3,.55,c.h-.6,"#efefe6");
  // Loop 1604 frontage along the south edge.
  g.fillStyle="#535966";g.fillRect(0,oy+rows*s,680,40);g.fillStyle="#9a926f";g.fillRect(0,oy+rows*s+18,680,4);
  for(let x=0;x<680;x+=22){g.fillStyle="#d4cdab";g.fillRect(x,oy+rows*s+9,12,1);g.fillRect(x,oy+rows*s+31,12,1);}
  label("N LOOP 1604 E",cols/2,rows+5.6,15);label("N ↑",5,3,13);
  label("COSTCO",58,40,30,"#ffffff");label("SONTERRA PARK • #693",58,49,13);
  label("Costco Gasoline",167,11,13,"#ffd2d9");label("Tire Center",125,50,11);
  label("Entrance",120,78,12);label("Return",118,92.5,12);label("East lot",165,36.5,14);label("South lot",60,104,14);
  const pin=(x,y,color,r)=>{disk(x+.5,y+.5,r+3,"#132030");disk(x+.5,y+.5,r+1,"#ffffff");disk(x+.5,y+.5,r-1,color);};
  for(const [x,y] of shift.remaining())pin(x,y,"#00dcb0",7);
  const [,x,y]=shift.target();
  if(shift.s.job>=0||shift.s.assignment||shift.s.storyOn)pin(x,y,"#ffbf12",8);
  pin(player.x/32-.5,player.y/32-.8,"#ff433a",6);
};
