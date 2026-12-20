// A168 drawn at display resolution, shared by the wrist and ID preview.
window.drawA168=(g,x,y,scale,minutes,day)=>{
  g.save();g.translate(x,y);g.scale(scale,scale);
  const metal=(a,b,c,d)=>{
    const grad=g.createLinearGradient(a,b,c,d);
    ["#404652","#fafcff","#a5aab0","#eef3fa","#777d85","#e6ecf1","#333943"].forEach((v,i)=>grad.addColorStop(i/6,v));
    return grad;
  };
  const box=(x,y,w,h,r,c)=>{
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();
  };
  const text=(s,x,y,size,c,font="bold")=>{
    g.font=font+" "+size+"px Arial";g.textAlign="center";g.textBaseline="middle";g.fillStyle=c;g.fillText(s,x,y);
  };
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      const y=side*(73+i*10)-5,w=54-i*1.7;
      box(-w,y,2*w,11,2,"#30353c");
      for(const [a,b] of [[-w,-21],[-20,20],[21,w]])
        box(a,y+1,b-a,9,1,metal(0,y,0,y+11));
    }
    for(const h of side<0?[-29,31]:[31])box(side*96-6,h-6,12,13,3,metal(0,h-6,0,h+7));
  }
  const shell=(w,h,k,color)=>{
    g.beginPath();
    for(const [a,b] of [[-w+k,-h],[w-k,-h],[w,-h+k*1.55],[w,h-k*1.55],[w-k,h],[-w+k,h],[-w,h-k*1.55],[-w,-h+k*1.55]])g.lineTo(a,b);
    g.closePath();g.fillStyle=color;g.fill();g.lineWidth=1.5;g.strokeStyle="#323842";g.stroke();
  };
  shell(96,86,22,metal(-96,0,96,0));shell(93,83,21,metal(0,-83,0,83));
  box(-84,-69,168,138,27,"#070b10");box(-81,-66,162,132,25,"#386885");
  box(-79,-64,158,128,23,"#0b0c11");
  text("CASIO",-30,-51,12,"#f6f5ec");text("ALARM CHRONO",25,-51,6,"#e6c6a6");
  box(-52,-43,104,11,4,"#195576");text("ELECTRO LUMINESCENCE",0,-37,7,"#bfdefb","italic bold");
  box(-57,-29,114,57,6,"#454644");box(-54,-26,108,51,4,"#bdc2b5");
  const ink="#1c211f",pad=n=>String(n).padStart(2,"0");
  const now=Math.floor(minutes*60),hr=Math.floor(now/3600)%24;
  text("24H",-39,-15,7,ink);
  text(["MO","TU","WE","TH","FR","SA","SU"][(day-1)%7]+"   "+pad(day),19,-15,13,ink,"bold");
  function digital(s,x,y,size){
    g.save();g.translate(x,y);g.scale(size,size);g.transform(1,0,-.07,1,0,0);
    for(const ch of s){
      if(ch===":"){for(const j of [6,15])box(0,j,2,2,1,ink);g.translate(5,0);continue;}
      const mask=[63,6,91,79,102,109,125,7,127,111][+ch];
      [[1,0,8,2],[9,1,2,9],[9,12,2,9],[1,20,8,2],[0,12,2,9],[0,1,2,9],[1,10,8,2]].forEach(([a,b,w,h],i)=>box(a,b,w,h,1,mask&(1<<i)?ink:"#b2b7ac"));
      g.translate(14,0);
    }
    g.restore();
  }
  digital(pad(hr)+":"+pad(Math.floor(now/60)%60),-46,-4,1.08);
  digital(pad(now%60),24,4,.73);
  text("◀ ILLUMINATOR ▶",0,36,9,"#ef6477","italic bold");
  box(-59,43,118,1,0,"#493837");text("WATER   WR   RESIST",0,52,8,"#dfc392");
  for(const side of [-1,1]){
    g.save();g.translate(66*side,0);g.rotate(-Math.PI/2);
    text(side<0?"MODE      LIGHT":"START / STOP",0,0,6,"#ede4d7");g.restore();
  }
  g.restore();
};
