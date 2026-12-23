// Background traffic follows walkable tiles. Cache the paths between stops.
window.createFloor = (shift,player,solid) => {
  const paths=new Map(), W=Game.map.tiles[0].length;
  const key=([x,y])=>y*W+x;
  function path(a,b,walking=false){
    const start=key(a),end=key(b),id=start+"-"+end;
    if(!walking&&paths.has(id))return paths.get(id);
    const queue=[start],prev=new Map([[start,null]]);
    for(let i=0;i<queue.length&&!prev.has(end);i++){
      for(const n of [queue[i]-1,queue[i]+1,queue[i]-W,queue[i]+W]){
        if(Math.abs(n%W-queue[i]%W)>1||prev.has(n)||solid(n%W,Math.floor(n/W)))continue;
        prev.set(n,queue[i]);queue.push(n);
      }
    }
    if(walking&&!prev.has(end))return [];
    if(!prev.has(end))throw Error("Blocked shopping route "+a+" to "+b);
    const result=[];
    for(let n=end;n!==start;n=prev.get(n))result.push([n%W,Math.floor(n/W)]);
    result.reverse();
    if(!walking)paths.set(id,result);
    return result;
  }
  const stops=[[38,76],[57,60],[73,42],[77,33],[52,33],[39,40],[96,67],[93,79]];
  const actors=Array.from({length:16},(_,i)=>{
    const staff=i>=13;
    const at=i<4?[99-i,46]:stops[i%8];
    const look={...(staff?Outfit.staff:Outfit.member),skin:Colors.skin[i%6],hair:Colors.hair[i%7],
      shirt:["#edab49","#48999b","#8e69ac","#df7361","#436ba3"][i%5]};
    return {i,staff,look,at,x:at[0]*32+16,y:at[1]*32+29,wait:i*.65,dir:"right",walk:0,route:[],index:i%8};
  });
  const line=actors.slice(0,4);
  function tick(dt){
    for(const a of actors){
      if((a.wait-=dt)>0)continue;
      if(!a.route.length){
        let slot=line.indexOf(a);
        if(slot===0&&a.at[0]===99&&a.at[1]===46){
          line.shift();slot=-1;a.index=6;
        }else if(slot<0&&!a.staff&&line.length<(shift.rush()?8:3)){
          slot=line.push(a)-1;
        }
        const to=slot>=0?[99-slot,46]:stops[a.index=(a.index+(a.staff?2:1))%8];
        // Queue bends south before the candy fixtures.
        if(slot>=7){to[0]=93;to[1]=46+slot-6;}
        a.route=path(a.at,to).slice();
        if(!a.route.length){a.wait=.5;a.dir="right";continue;}
      }
      const [x,y]=a.route[0],dx=x*32+16-a.x,dy=y*32+29-a.y;
      const d=Math.hypot(dx,dy),step=Math.min(d,dt*(a.staff?78:58));
      a.dir=dx?dx>0?"right":"left":dy>0?"down":"up";
      a.x+=step*dx/d;a.y+=step*dy/d;a.walk+=step;
      if(step===d){
        a.at=a.route.shift();
        if(!a.route.length)a.wait=line[0]===a?(shift.rush()?14:5):line.includes(a) ? .3 : 3;
      }
    }
  }
  function cart(g,x,y,side=0){
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(side||1,1);
    const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    const line=(x,y,a,b,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();};
    g.fillStyle="#11182755";g.beginPath();g.ellipse(2,1,17,4,0,0,7);g.fill();
    for(const dx of [-10,10]){
      r(dx-2,-6,5,7,"#141d29");r(dx,-4,2,2,"#a7afaf");
      line(dx,-6,dx-3,-24,2,"#e2e7e4");
    }
    r(-13,-8,26,2,"#93a8ae");r(-12,-7,24,1,"#354655");
    r(-13,-23,26,13,"#42586f99");
    for(let j=-12;j<=12;j+=4)line(j,-23,j*.85,-10,1.3,"#d2dee2");
    for(let j=-22;j<=-10;j+=4)r(-12,j,25,1,"#d3dde0");
    r(-14,-24,28,2,"#eff5f6");r(-12,-11,24,2,"#92a8b3");
    if(side){line(-11,-12,-16,-29,2,"#e7e9ec");r(-20,-30,9,4,"#e22924");r(-11,-23,6,6,"#b02827");}
    else {r(-9,-23,18,5,"#a73236");r(-14,-27,28,4,"#d6292e");r(-12,-27,24,1,"#ff9b79");}
    g.restore();
  }
  function train(g){
    const n=shift.cartCount();
    const dx=player.dir==="left"?-1:player.dir==="right"?1:0;
    const dy=dx?0:player.dir==="up"?-1:1;
    // Tighten the spacing on approach to parked cars and the return.
    const handle=dx?32:20;
    let length=handle+(n-1)*10;
    for(let d=10;d<=length;d+=4){
      if(solid(Math.floor((player.x+dx*d)/32),Math.floor((player.y+dy*d-2)/32))){length=d-4;break;}
    }
    for(let j=0;j<n;j++){
      const i=dy>0?j:n-1-j;
      const d=Math.min(handle,length)+Math.max(0,length-handle)*i/Math.max(1,n-1);
      cart(g,player.x+dx*d,player.y+dy*d,dx);
    }
  }
  function drawActor(g,a){
    const {x,y,dir}=a;
    const dx=dir==="right"?19:dir==="left"?-19:0;
    if(!a.staff&&dir==="up")cart(g,x,y-20);
    Sprites.person(g,x,y,dir,a.wait>0?0:Math.floor(a.walk/9)%4,a.look);
    if(!a.staff&&dir!=="up")cart(g,x+dx,y+(dx?0:12));
  }
  function crate(g,x,y){
    g.fillStyle="#385982";g.fillRect(x-16,y-5,32,5);
    for(let i=-14;i<14;i+=14){
      g.fillStyle="#79bce1";g.fillRect(x+i,y-21,13,16);
      g.fillStyle="#e4faff";g.fillRect(x+i+1,y-17,11,5);
      g.fillStyle="#215185";g.fillRect(x+i+4,y-16,6,2);
      g.fillStyle="#b2e1fc";for(let j=1;j<13;j+=4)g.fillRect(x+i+j,y-23,3,3);
    }
  }
  function draw(g,t){
    const s=shift.s;
    if(!s.storyOn&&!s.assignment&&shift.jobsOn()){
      if(player.dir!=="up")train(g);
    }
    if(s.job===3&&!s.storyOn&&shift.jobsOn()){
      const [,x,y]=shift.target();
      g.fillStyle="#458ebacc";g.beginPath();g.ellipse(x*32+16,y*32+16,28,11,0,0,7);g.fill();
      g.fillStyle="#bdedff";g.fillRect(x*32,y*32+11,16,3);
    }
    if(s.job===5||s.job===7)crate(g,111*32+16,77*32);
    for(let i=0;i<(s.job<0||s.job>=9?2:s.job>=7?1:0);i++)crate(g,109*32,64*32-i*21);
    g.strokeStyle="#f2ba30";g.lineWidth=3;g.strokeRect(110*32,71*32,80,70);
    g.fillStyle="#dba529";g.font="bold 12px monospace";g.fillText("CHARGE",110*32+14,72*32+6);
    if(!s.found){g.fillStyle="#ffbf20";g.beginPath();g.arc(40*32+16,83*32+15,6,0,7);g.fill();}
    if(shift.hasTarget()){
      const [,x,y]=shift.target();
      g.save();g.translate((x+.5)*32,y*32-36+4*Math.sin(t*4));
      g.fillStyle="#ffcf33";g.strokeStyle="#473519";g.beginPath();
      g.moveTo(-11,0);g.lineTo(11,0);g.lineTo(0,14);g.closePath();g.fill();g.stroke();g.restore();
    }
  }
  function forks(g,v){
    const x=v.px+(v.dir==="left"?-39:v.dir==="right"?39:0);
    const y=v.py+(v.dir==="up"?-43:v.dir==="down"?16:0)-(shift.s.forks?19:0);
    g.fillStyle="#526377";
    for(const i of [-10,10])g.fillRect(x+i,y-9,4,12);
    if(shift.loaded())crate(g,x,y);
  }
  // The member queue feeds lane seven. Extra tills open during the rush.
  function register(g,p,time){
    const lane=(p.y-34)/2+1;
    const slot=shift.cashiers.find(c=>c.lane===lane);
    const away=slot && (slot.person.onBreak || slot.person.returning);
    const staffed=slot ? !away || slot.relief : lane===7 || shift.rush();
    const active=staffed&&(lane!==7||line.length>0);
    const seconds=time+lane*1.63;
    const phase=seconds%2.4/2.4;
    g.save();g.translate(p.x*32,(p.y+1)*32-88);
    const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    // Two-sided lamp box and pole, aligned with the infeed rail.
    r(12,21,4,13,"#56616a");r(13,21,1,11,"#d8dbdc");
    r(1,1,27,25,"#4a3537");r(2,2,24,22,"#f4ede0");r(3,3,22,20,"#bd202d");
    r(4,24,20,3,staffed?"#52ee95":"#73323c");
    g.textAlign="center";g.textBaseline="middle";g.font="900 20px Arial";g.fillStyle="#fff";
    g.fillText(String(lane),14,14);
    if(staffed){
      g.save();g.beginPath();g.rect(92,-9,39,31);g.clip();
      Sprites.person(g,113,38,"down",0,{...Outfit.staff,skin:Colors.skin[lane%6],hair:Colors.hair[lane%7],curly:lane%2===0,blink:seconds%4<.13});
      g.restore();
      const hand=Math.round(5*Math.sin(phase*Math.PI));
      r(101,16,5,7+hand,"#c52e33");r(101,21+hand,5,5,Colors.skin[lane%6]);
    }
    g.font="bold 9px monospace";g.textAlign="center";g.textBaseline="middle";
    g.fillStyle=staffed?"#a7ffd4":"#ff9b81";
    if(staffed)g.fillText(active?"$"+(12+Math.floor(seconds/2.4+.42)%7*9)+".99":"OPEN",169,17);
    if(!staffed){
      r(24,37,46,13,"#f5eee1");r(25,38,44,11,"#ac202e");
      g.fillStyle="#fff";g.fillText(away?"BREAK":"CLOSED",47,44);
    }else if(active){
      // Slide the scanned item onto the rollers while the belt pauses.
      const travel=Math.min(1,phase*1.5);
      const step=travel*travel*(3-2*travel);
      for(let i=0;i<4;i++){
        const unload=i===3?Math.max(0,(phase-.67)/.33):0;
        const x=Math.round(11+i*27+27*step+unload*55),y=44;
        const product=(Math.floor(seconds/2.4)-i+lane+4)%3;
        r(x-9,y-2,20,5,"#0005");
        if(product===0){
          r(x-9,y-12,18,12,"#4985b6");r(x-9,y-10,18,5,"#d4f0f5");
          for(let j=-8;j<9;j+=4)r(x+j,y-15,3,4,"#9cd4df");
        }else if(product===1){
          r(x-9,y-12,18,12,"#b62f29");r(x-8,y-14,16,3,"#ee6554");
          r(x-6,y-8,12,3,"#fff5de");r(x-5,y-13,6,1,"#6b3129");
        }else{
          r(x-9,y-10,18,10,"#e2aa52");
          for(const j of [-8,-3,2]){r(x+j,y-13,5,8,"#f8832b");r(x+j,y-13,3,2,"#6a963c");}
          r(x-8,y-5,16,3,"#448348");
        }
      }
      if(phase>.46&&phase<.78){r(99,34,31,14,"#ff29354a");r(100,39,29,2,"#ff7060");}
    }
    if(away && staffed){
      r(24,37,46,13,"#f5eee1");r(25,38,44,11,"#195874");
      g.fillStyle="#fff";g.fillText("RELIEF",47,44);
    }
    g.restore();
  }
  let activeTicket=null, handoffStart=null;
  function foodService(g,p,t,ticket,foodCourt,server){
    g.save();g.translate(p.x*32,p.y*32);
    if(p.type==="foodCourtTable"){
      if(p.y===57||p.x===107){
        g.translate(0,-14);
        g.fillStyle="#fbf6e5";g.fillRect(27,33,41,16);
        if(p.x===107)Sprites.hotdog(g,29,35,1);
        else{
          g.fillStyle="#eab044";g.beginPath();g.moveTo(29,34);g.lineTo(48,34);g.lineTo(40,47);g.fill();
          g.fillStyle="#b5282d";for(const x of [32,40])g.fillRect(x,36,4,3);
        }
        g.fillStyle="#b22330";g.fillRect(54,28,9,14);
        g.fillStyle="#fff";g.fillRect(53,27,11,3);g.fillRect(58,22,2,5);g.fillRect(55,34,7,3);
      }
    }else{
      // Start the handoff at the window, even when loading a paid ticket.
      if(ticket!==activeTicket){activeTicket=ticket;handoffStart=null;}
      const near=Math.hypot(player.x-(p.x*32+34),player.y-(p.y*32+134))<110;
      if(ticket&&near&&handoffStart===null){handoffStart=t;Sound.bell(2);}
      const elapsed=handoffStart===null?0:t-handoffStart;
      const progress=Math.min(1,elapsed/.75);
      const slide=progress*progress*(3-2*progress);
      const reach=Math.sin(progress*Math.PI);
      g.save();g.beginPath();g.rect(6,90,57,35);g.clip();
      Sprites.person(g,34+Math.sin(t*1.6)*6*(1-reach),(server?131:137)+reach*4,"down",Math.floor(t*3)%4,
        server?{...server.look,blink:t%3<.14,cap:"#fffdf4",apron:"#c22834"}:{...Outfit.kitchen,blink:t%3<.14,cap:"#fffdf4",apron:"#c22834"});
      g.restore();
      // Name him once Preston walks up for his food.
      if(server&&near)Sprites.nameTag(g,server.name,34,ticket?68:80);
      if(ticket){
        g.fillStyle="#13342d";g.fillRect(5,77,59,14);
        g.fillStyle="#b4ffbe";g.textAlign="center";g.font="bold 10px monospace";
        g.fillText("READY "+ticket,34,88);
        const width=((shift.s.tray?.length||1)>1?100:58)*(0.72+0.28*slide);
        // Slide the tray down onto the ledge so the server's face stays visible.
        const x=34-width/2,y=92+(server?24:12)*slide-4*reach;
        g.fillStyle="#271d2255";g.fillRect(x-1,y+4,width+2,width*.7/Math.min(3,shift.s.tray?.length||1));
        foodCourt.drawTray(g,x,y,width,elapsed);
        if(progress>0&&progress<1){
          for(const side of [-1,1]){
            const hand=34+side*(width/2-1);
            g.fillStyle="#d6e4eb";g.fillRect(hand-3,y+4,6,8+reach*5);
            g.fillStyle="#fff";g.fillRect(hand-4,y+9+reach*5,8,6);
          }
        }
      }
    }
    g.restore();
  }
  return {walkingPath:(a,b)=>path(a,b,true),train,foodService,register,tick,actors,drawActor,draw,forks,line,cart};
};
