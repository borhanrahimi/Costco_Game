// Route coordinates are game distances. The phone and cab share one trip.
window.City = (()=>{
  const stops=["Costco","Stone Oak",null,"Loop 1604",null,"River Walk","Whataburger","In-N-Out","LA Fitness"];
  // Preserve the numeric IDs used by existing saves.
  const turn=(cross,signal)=>cross===850?(signal<0?0:3):(signal<0?7:5);
  const points=SATXMap.nodes.slice(0,stops.length);
  function traffic(p,minutes,dt){
    p.elapsed=(p.elapsed||0)+dt;
    p.follower=Math.min(p.distance-94,(p.follower??-250)+dt*(p.rush?157:189));
    const hour=minutes/60;
    p.rush=hour>=7&&hour<9||hour>=16&&hour<19;
    p.signalTime=(p.signalTime||0)+dt;
    if(p.signalTime>6)p.signal=0;
    const cycle=p.elapsed%10;
    p.light=cycle<4?"red":cycle<9?"green":"yellow";
    p.cross=[850,2450].find(x=>x>p.distance)??5000;
    const gap=p.cross-p.distance;
    // A signaled turn at the stop line selects the side road.
    if(gap<42&&p.light!=="red"&&p.signal){
      p.dest=turn(p.cross,p.signal);
      p.toHome=false;p.signal=0;
    }
    p.works=p.distance>1230&&p.distance<1920;
    const max=p.works?110:p.rush?185:260;
    p.speed=Math.min(p.speed,max);
    if(!p.cars)p.cars=Array.from({length:p.rush?6:3},(_,i)=>({d:420+i*(p.rush?350:820),speed:130}));
    let front=Infinity;
    for(let i=p.cars.length-1;i>=0;i--){
      const c=p.cars[i],line=[850,2450].find(x=>x>c.d)??5000;
      const stop=Math.min(front-102,p.light==="red"?line-25:Infinity);
      const pace=c.d>1230&&c.d<1920?100:p.rush?140:207;
      c.speed=Math.min(pace,Math.max(0,c.speed+85*dt),Math.sqrt(Math.max(0,(stop-c.d)*420)));
      c.d+=c.speed*dt;front=c.d;
    }
    let limit=p.light==="red"?gap-22:Infinity;
    for(const c of p.cars)if(c.d>p.distance)limit=Math.min(limit,c.d-p.distance-92);
    if(limit<165)p.speed=Math.min(p.speed,Math.sqrt(Math.max(0,limit*420)));
    p.waiting=limit<4;
  }
  function signal(p,side){p.signal=p.signal===side?0:side;p.signalTime=0;Sound.beep(660,.04);}
  function roadside(g,p,pt,rect,poly,line,dot,label){
    const cross=p.cross-p.distance;
    if(cross>0&&cross<750){
      const a=92/(cross+90),b=92/(cross+40);
      const [x,y]=pt(b,0);
      rect(-2500,pt(a,0)[1],5000,y-pt(a,0)[1],"#525663");
      for(let j=-150;j<180;j+=35)rect(x+j*b,y-6*b,18*b,6*b,"#eee9db");
      if(p.light==="red"){
        const u=((p.elapsed%4)/4-.5)*820;
        g.save();g.translate(x+u*a,y-10*a);g.scale(a,a);
        rect(-54,-23,108,22,"#397486");rect(-29,-42,55,20,"#a9c2ca");
        for(const v of [-32,32])dot(v,0,10,"#171e27");g.restore();
      }
      g.save();g.translate(x,y);g.scale(Math.min(1.1,b),Math.min(1.1,b));
      line(196,0,196,-126,6,"#4a5053");line(196,-126,5,-126,5,"#4a5053");
      rect(72,-122,117,24,"#196444");label(p.cross===850?"SONTERRA":"LOOP 1604",130,-110,15,"white");
      rect(26,-126,24,64,"#29292b");
      ["red","yellow","green"].forEach((c,i)=>dot(38,-114+i*20,8,p.light===c?["#ff3c25","#ffce30","#31ff99"][i]:"#4c5053"));
      g.restore();
    }
    for(let d=1910;d>1230;d-=55){
      const k=92/(d-p.distance+40);if(k<=0||k>1.15)continue;
      const [x,y]=pt(k,166);
      poly("#ff6c1e",x-13*k,y,x+13*k,y,x,y-38*k);rect(x-7*k,y-16*k,14*k,6*k,"#fff9e1");
    }
    for(const c of [...(p.cars||[])].reverse()){
      const gap=c.d-p.distance;if(gap<1||gap>1300)continue;
      const k=92/(gap+40),[x,y]=pt(k,78);
      g.save();g.translate(x,y);g.scale(k,k);
      rect(-38,-29,76,24,["#406282","#c1bcb0","#842d30","#414447"][p.cars.indexOf(c)%4]);poly("#314354",-35,-29,-23,-52,23,-52,35,-29);
      rect(-25,-46,50,15,"#96b4be");rect(-11,-18,22,9,"#e2dfd2");
      for(const j of [-36,23]){rect(j,-10,13,11,"#1c242a");rect(j,-25,13,7,c.speed<100?"#ff6148":"#a52923");}
      g.restore();
    }
  }
  // Both side mirrors and the reversing camera project the same following car.
  function rearCar(g,p,cx,base,scale){
    if(p.parking)return;
    const gap=Math.max(76,p.distance-(p.follower??-250));
    const size=scale*85/gap;
    g.save();g.translate(cx+(p.y-268)*size*.8,base+size*62);g.scale(size,size);
    g.fillStyle="#812f25";g.fillRect(-39,-23,78,23);g.fillRect(-28,-39,56,18);
    g.fillStyle="#526d7d";g.fillRect(-24,-36,48,13);
    g.fillStyle="#f7da98";g.fillRect(-36,-20,14,8);g.fillRect(22,-20,14,8);
    g.fillStyle="#26303c";g.fillRect(-18,-17,36,12);g.restore();
  }
  function mirrors(g,p,W,dash,rect,box,poly,line,label){
    for(const side of [-1,1]){
      const x=side<0?6:W-80,y=dash-52;
      box(x,y,74,43,9,"#182129");
      g.save();g.beginPath();g.rect(x+4,y+4,66,34);g.clip();
      rect(x,y,74,43,"#98b8c5");rect(x,y+17,74,26,"#5c8341");
      const cx=x+37-side*13-(p.y-268)*.11;
      poly("#555e64",cx,y+14,cx-63,y+42,cx+63,y+42);
      line(cx,y+15,cx+side*20,y+40,2,"#fff1cd");
      for(let i=0;i<4;i++){
        const f=(i/4+1-(p.distance/180%1))%1;
        rect(cx+side*f*50,y+15-f*11,1+4*f,3+17*f,"#354c38");
      }
      rearCar(g,p,cx-side*8,y+15,.28);
      g.restore();
      if(p.signal===side&&p.signalTime%.8<.43)label(side<0?"◀":"▶",x+36,y-10,19,"#38ff87");
    }
  }
  function reverse(g,w,h,p){
    const x=w/2+(p.y-268)*1.5,y=h*.52;
    g.fillStyle="#2e4054";g.fillRect(0,0,w,h*.32);
    g.fillStyle="#535963";g.fillRect(0,h*.32,w,h);
    g.fillStyle="#5d7740";g.fillRect(0,h*.27,w,h*.1);
    for(let i=0;i<12;i++){
      const a=(i*63+p.distance*.3)%w;
      g.fillStyle="#294c37";g.fillRect(a,h*.16,30,52);
    }
    const approach=(p.distance%210)/210;
    if(!p.parking){
      g.fillStyle="#e6c843";g.fillRect(x-31,h*.38,4,h*.5);
      rearCar(g,p,x,h*.39,Math.min(w/230,h/200));
    }
    if(p.parking)for(let i=-2;i<=2;i++){
      g.strokeStyle="#fff6c9";g.lineWidth=3;g.beginPath();g.moveTo(x+40*i,h*.4);g.lineTo(x+180*i,h);g.stroke();
    }
    for(const side of [-1,1]){
      g.strokeStyle="#9eda61";g.beginPath();g.moveTo(w/2+side*w*.32,h*.94);
      g.lineTo(w/2+side*44-p.turn*52,h*.49);g.stroke();
    }
    g.fillStyle="#e8bc50";g.fillRect(x-65,y+approach*80,130,6);
    g.fillStyle="#151f28";g.fillRect(0,h*.9,w,h*.1);g.fillStyle="white";g.font="bold 12px monospace";g.textAlign="center";
    g.fillText("R   •   REAR CAMERA",w/2,h*.96);
  }
  return {turn,rearCar,stops,points,traffic,signal,roadside,mirrors,reverse};
})();
