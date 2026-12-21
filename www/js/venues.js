// Shared floor coordinates for the artwork, collision boxes and interactions.
window.createVenues=(p,s,save,leave,buddies)=>{
  const workout=[["Treadmill",121,10],["Weights",305,20],["Bike",489,10]];
  const gym=s.gym??={sessions:0,minutes:0,stage:0,lastDay:0};
  const active=()=>p.place==="diner"||p.place==="gym";
  const tables=[[57,203,128,46],[425,203,128,46]];
  const near=(x,y)=>Math.hypot(p.x-x,p.y-y)<51;
  function action(){
    if(near(305,295))return p.ticket?["Collect order #"+p.ticket+" first ↗"]:["Exit to Tacoma",leave];
    if(p.place==="gym"){
      const [name,x,minutes]=workout[gym.stage];
      if(near(x,153))return [name+" • "+minutes+" min",()=>{
        gym.minutes+=minutes;s.minutes=(s.minutes+minutes)%1440;
        s.energy=Math.max(0,s.energy-4);
        if(++gym.stage===workout.length){
          gym.stage=0;gym.sessions++;gym.lastDay=s.day;
          s.inbox.Omar=[...(s.inbox.Omar||[]),[false,"Omar • Nice work at Evans! That’s session "+gym.sessions+"."]].slice(-10);
        }
        Sound.beep(780,.1);save();
      }];
      return [(gym.stage===0&&gym.lastDay===s.day?"Workout logged • ":"")+name+" "+(x<p.x?"←":"→")+"  •  Exit ↓"];
    }
    if(!p.ticket&&!p.bag&&near(221,150))return ["Order at counter",api.order];
    if(p.ticket&&near(395,150))return ["Pick up #"+p.ticket,()=>{
      p.bag=p.pending;delete p.pending;delete p.ticket;Sound.beep(860,.12);save();
    }];
    const together=s.meetForBurgers&&near(121,238);
    if(p.bag&&tables.some(([x,y,w])=>near(x+w/2,y+35)))return [together?"Eat with the guys":"Eat at booth",()=>{
      if(together){
        p.shared=true;
        s.inbox["Best friends"]=[...(s.inbox["Best friends"]||[]),[false,"Borhan • Same booth next week? I’m calling dibs on the Animal Style."]].slice(-10);
      }
      s.energy=Math.min(100,s.energy+(p.bag==="Water"?10:55));
      p.bag=null;p.ate=true;Sound.beep(660,.1);save();
    }];
    if(p.shared)return ["Borhan • Same booth next week?  •  Exit ↓"];
    if(p.bag&&s.meetForBurgers)return ["Meet the guys at the left booth ←"];
    return [p.ticket?"Pick up #"+p.ticket+" ↗":p.bag?"Eat by a booth or exit ↓":p.ate?"Meal finished • Exit ↓":"Order ↖  •  Exit ↓"];
  }
  function draw(g,t,r,text,height){
    const fitness=p.place==="gym",accent=fitness?"#244e79":"#c5222b";
    r(-200,-400,1010,1200,fitness?"#393e48":"#e4cfad");
    for(let y=128;y<720;y+=20)for(let x=-180;x<800;x+=20){
      r(x,y,19,19,fitness?"#48515c":(x+y)%40?"#faf3dc":"#f5e5c8");
    }
    r(-200,-400,1010,528,fitness?"#b0c5ce":"#fff5dd");
    for(let i=-2;i<10;i++){
      r(i*100,-140,3,135,"#344055");r(i*100-19,-7,41,10,accent);r(i*100-15,3,33,4,"#fff9be");
    }
    r(-200,18,1010,31,accent);text(fitness?"LA FITNESS    /    EVANS RD":"IN-N-OUT   •   SAN ANTONIO",305,37);
    for(const x of [30,510]){
      r(x,55,70,62,"#405160");r(x+3,58,64,56,"#93c0d1");
      r(x+3,96,64,18,"#4a7655");r(x+33,58,4,56,"#ede6cd");
    }
    const gradient=(y,h,...colors)=>{
      const fill=g.createLinearGradient(0,y,0,y+h);
      colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));return fill;
    };
    const line=(x,y,a,b,w,c)=>{
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();
    };
    const shade=(x,y,w,h)=>{
      g.fillStyle="#14162336";g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill();
    };
    const chrome=gradient(66,48,"#344654","#e3e9e7","#74838a","#333c41");
    const ceiling=fitness?"#283541":"#c8c1a7";
    r(-200,-420,1010,430,gradient(-180,190,ceiling,fitness?"#485867":"#f5eed6"));
    for(let x=-180;x<=780;x+=82){
      line(x,8,x+(x-305)*.45,-225,3,fitness?"#162431":"#928d813d");
      r(x,-68,50,4,"#fffde9");
    }
    for(let y=-210;y<0;y+=40)r(-200,y,1010,2,"#111c2526");
    r(-200,8,1010,9,gradient(8,9,"#15192355","#ffffff22"));
    r(-200,128,1010,80,gradient(128,80,"#251d214a","#31271800"));
    for(const x of [30,510]){
      r(x+3,58,64,56,gradient(58,56,"#81afcb","#ffeac2"));
      for(let i=0;i<7;i++){
        const h=5+i*7%11;
        r(x+3+i*9,100-h,9,h,i%2?"#566d55":"#668350");
      }
      r(x+3,100,64,14,"#787f85");r(x+3,105,64,1,"#faf4d4");
      r(x+33,58,4,56,"#dddcd4");
      line(x+13,61,x+32,93,4,"#ffffff42");line(x+40,75,x+55,101,2,"#ffffff67");
      r(x-3,116,76,5,"#b7aca3");
    }
    if(fitness){
      // Mirror wall, reflected equipment, dumbbell rack and rubber mats.
      for(let x=104;x<510;x+=50){
        r(x,52,48,72,gradient(52,72,"#7c94a6","#e3ebee","#8898a0"));
        r(x+3,57,29,2,"#fff8dc");
        line(x+5,107,x+14,81,3,"#5d7483");line(x+14,81,x+25,108,3,"#637d8b");
        line(x+5,56,x+37,111,5,"#ffffff30");
      }
      for(const x of [121,305,489]){
        r(x-63,125,126,43,"#101c2999");r(x-60,127,120,37,"#293541");
        for(let i=0;i<8;i++)r(x-54,128+i*5,108,1,"#a5b5bc17");
        shade(x,134,66,7);
      }
      for(const x of [210,397]){
        r(x-26,97,5,36,chrome);r(x+21,97,5,36,chrome);
        for(let j=0;j<3;j++){
          const y=94+j*12;
          r(x-29,y+3,58,3,"#8698a2");
          for(let i=-2;i<=2;i++){
            r(x+i*11-5,y,10,2,"#c4cfd6");
            for(const d of [-5,2]){r(x+i*11+d,y-3,3,8,"#1a232a");r(x+i*11+d,y-3,3,1,"#4a5965");}
          }
        }
      }
    }else{
      // Glazed tiles, menu boards and the open stainless service line.
      for(let x=106;x<504;x+=12)for(let y=50;y<123;y+=7)r(x,y,11,6,"#e8decb");
      for(const x of [121,469]){
        r(x,58,24,47,chrome);r(x+1,61,22,8,accent);
        for(let i=0;i<4;i++){r(x+3+i*5,73,4,7,["#dd4032","#172b47","#e4b12e","#468658"][i]);r(x+4+i*5,81,2,7,"#313339");}
        r(x,95,24,3,"#37434a");r(x-4,105,32,22,"#a2adaf");
      }
      if(height>=400)for(let i=0;i<3;i++){
        const x=168+i*94;
        r(x,-28,88,41,"#57443c");r(x+2,-26,84,37,"#fffae4");
        r(x+4,-24,80,9,accent);
        text(["BURGERS","FRIES","SHAKES"][i],x+44,-16);
        for(let j=0;j<4;j++){
          r(x+8,-11+j*5,27+(i*17+j*7)%27,1,"#7c5946");r(x+70,-11+j*5,9,1,"#714b38");
        }
      }
      for(const x of [221,395]){
        r(x-84,130,168,25,gradient(130,25,"#ac291333","#ac291300"));
        shade(x,134,87,5);
      }
    }
    if(fitness){
      for(const [i,[name,x]] of workout.entries()){
        r(x-57,115,114,18,"#222b36");r(x-51,61,102,16,"#162838");text(name.toUpperCase(),x,73);
        for(const dx of [-37,32])r(x+dx,78,5,47,"#778794");
        if(i===0){
          r(x-31,105,62,22,"#151e29");
          for(let j=0;j<4;j++)r(x-29,106+(j*5+t*10)%20,58,1,"#607483");
          r(x-17,82,34,13,"#1e3850");text("RUN",x,92,"#85eac3");
        }else if(i===1){
          for(let y=91;y<121;y+=14){
            r(x-46,y,92,4,"#d9e3ed");
            for(const dx of [-43,-36,30,37])r(x+dx,y-5,6,14,"#151e29");
          }
        }else{
          g.beginPath();g.arc(x+12,111,16,0,7);g.fillStyle="#151e29";g.fill();
          r(x-19,90,5,34,"#b3c7d5");r(x-26,88,20,6,"#171c24");r(x+9,81,5,28,"#d2d9df");
          r(x+10,108,6,6,"#f4b639");
        }
        if(gym.stage===i)text("▼",x,146,"#ffce50");
      }
      r(216,210,178,28,"#1d3048");text(gym.sessions+" workouts  •  "+gym.minutes+" min",305,228);
    }else{
      for(const [x,name] of [[221,"ORDER"],[395,"PICK UP"]]){
        r(x-65,54,130,50,"#2a393e");r(x-61,57,122,42,"#c7d3ce");
        r(x-61,57,122,42,chrome);
        for(let j=0;j<6;j++){
          const a=x-59+j*20;
          r(a,62,18,5,"#d7d9d5");r(a,68,18,3,"#44505b");r(a,82,18,4,"#363d3e");
          r(a+2,78,14,4,j%2?"#dc9949":"#b25837");
        }
        Sprites.person(g,x,106,"down",0,{...Outfit.kitchen,cap:"#fff",apron:accent});
        r(x-83,102,166,28,"#c6beb2");
        for(let i=-82;i<82;i+=9)for(let j=104;j<129;j+=9)r(x+i,j,8,8,"#fffaf0");
        r(x-84,99,168,6,chrome);r(x-83,128,166,4,accent);
        for(const dx of [-70,70]){
          for(let h=0;h<13;h++)r(x+dx+Math.round(Math.sin(h/5)*3),112+h,2,1,"#805733");
          for(const d of [-1,1])for(let k=0;k<8;k++){
            r(x+dx+k*d,109+Math.floor(k*k/10),2,2,"#268356");
            r(x+dx+k*d,112+Math.floor(k*k/16),2,2,"#3f9853");
          }
        }
        r(x-54,107,108,19,accent);text(name,x,121);
      }
      r(177,86,25,17,"#182d37");r(179,88,21,9,"#6eacac");
      if(p.ticket){r(411,79,26,23,"#eac18a");text("#"+p.ticket,424,94,accent);}
      for(const [x,y,w] of tables){
        shade(x+w/2,y+47,w*.65,11);
        r(x-4,y+5,w+8,49,"#50322955");
        for(const dx of [0,98]){r(x+dx,y,30,46,gradient(y,46,"#94212b","#ed444e","#b2232e","#811625"));r(x+dx,y,30,7,"#ee5951");}
        r(x+31,y+3,66,40,"#bc9b78");r(x+31,y,66,37,"#fffdf5");
        r(x+58,y+4,12,8,"#abb2b5");r(x+60,y+2,8,5,"#fff");
        if(p.bag&&Math.abs(p.x-x-64)<90&&Math.abs(p.y-y-35)<85){
          r(x+35,y+12,57,21,accent);r(x+37,y+14,53,17,"#ffeed5");
          const usual=p.bag==="Preston’s usual";
          if(/Water|shake/.test(p.bag)){r(x+59,y+15,10,14,p.bag==="Water"?"#96cde0":"#975339");r(x+58,y+14,12,2,"white");}
          else if(/fries/i.test(p.bag)){
            for(let i=0;i<9;i++)r(x+50+i*3,y+15+i%3,2,11,"#ffba34");
            r(x+49,y+22,28,7,accent);
          }else for(let i=0;i<(usual?4:1);i++){
            const bx=usual?x+38+i*13:x+58;
            const wrap=(usual?i<2:p.bag.includes("Protein"))?"#70b344":"#efb34d";
            r(bx+1,y+16,9,2,wrap);r(bx,y+18,11,10,wrap);
            r(bx,y+20,11,2,"#c93d22");r(bx,y+22,11,3,"#663625");
            r(bx,y+25,11,1,"#ffca2b");
            if(usual?i===3:p.bag==="Double-Double")r(bx,y+26,11,2,"#663625");
          }
        }
      }
    }
    if(!fitness){
      if(s.meetForBurgers){
        buddies.forEach((friend,i)=>{
          const x=[72,120,170][i];
          Sprites.person(g,x,222,"down",0,{...friend.look,vest:null,badge:false,friendlySmile:true,blink:(t+i)%4<.12});
          text(friend.name,x,170,"#593d30");
        });
      }
      for(const x of [40,565]){
        r(x-15,135,30,40,"#afa59b");r(x-14,139,28,13,"#4b3c39");r(x-15,160,30,4,accent);
      }
      r(12,319,218,8,accent);r(380,319,218,8,accent);
    }
    for(const x of [50,305,560]){
      const light=g.createRadialGradient(x,185,0,x,185,175);
      light.addColorStop(0,fitness?"#a1d9ff15":"#fff4cd36");light.addColorStop(1,"#fff4cd00");
      r(x-175,10,350,350,light);
    }
    r(255,308,100,30,accent);text("EXIT ↓",305,324);
  }
  const api={active,draw,action,tables};
  return api;
};
