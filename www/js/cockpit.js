// Windshield and interior share a virtual dashboard coordinate system.
// Roadside objects are projected from their distance ahead of the cab.
window.drawTacomaCab = (g,w,h,t,p,clock,dark,rain,sky,music,look={}) => {
  g.save();
  const unit=Math.min(w/450,h/350),W=w/unit,H=h/unit;
  g.scale(unit,unit);
  const mid=W/2, dash=H*.61;
  const depth=Math.max(92,Math.min(245,H*.25)),horizon=dash-depth;
  const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b);};
  const box=(x,y,a,b,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,a,b,r);g.fill();};
  const poly=(c,...xy)=>{
    g.fillStyle=c;g.beginPath();g.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
    g.closePath();g.fill();
  };
  const line=(x,y,X,Y,size,c)=>{g.strokeStyle=c;g.lineWidth=size;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();};
  const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();};
  const label=(txt,x,y,size,c)=>{g.font="bold "+size+"px monospace";g.textAlign="center";g.textBaseline="middle";g.fillStyle=c;g.fillText(txt,x,y);};
  const grad=(a,b,top,bottom)=>{const f=g.createLinearGradient(0,a,0,b);f.addColorStop(0,top);f.addColorStop(1,bottom);return f;};
  const dist=p.distance, offset=(p.y-268)/48;
  const bend=Math.sin(dist/330)*25,vanish=mid+bend;
  const center=k=>vanish-((64+offset*44)*k+bend*k*(2-k));
  const pt=(k,side)=>[center(k)+side*k,horizon+depth*k];
  const band=(l,r,c,a=0,b=1.12)=>poly(c,...pt(a,l),...pt(a,r),...pt(b,r),...pt(b,l));
  rect(0,0,W,dash,grad(0,horizon,rain>1?"#607e94":"#428fc2",rain>1?"#c0c7c6":"#ffebc2"));
  if(p.sunset){
    g.save();g.globalAlpha=p.sunset;rect(0,0,W,horizon,grad(0,horizon,"#764683","#ff9b49"));g.restore();
  }
  if(rain===1&&dark<.99)dot(mid-128,horizon-58+40*p.sunset,18,"#fff5cb");
  for(let i=0;i<8;i++){
    const x=(i*167+W-dist*.011)%(W+180)-90,y=horizon*(.2+(i%5)*.13);
    g.save();g.globalAlpha=.3;
    g.fillStyle=rain>1?"#677888":"#fff9ee";
    g.beginPath();g.ellipse(x,y,60,9,0,0,7);g.ellipse(x+6,y-6,25,12,0,0,7);g.fill();g.restore();
  }
  for(let i=0;i<24;i++){
    const x=(i*51-dist*.018+W+120)%(W+120)-60;
    dot(x,horizon+21,36+12*Math.sin(i*7),"#758e83");
    dot(x+20,horizon+19,29+9*Math.cos(i*4),"#405e55");
  }
  // A compressed San Antonio skyline beyond the oak-lined north side.
  g.save();g.translate(vanish+Math.sin(dist/1250)*6,horizon);
  const north=p.toHome||p.dest===7||p.dest===8;
  if(north){
    for(let j=0;j<3;j++)for(let x=-380;x<380;x+=4){
      const y=37-j*10+9*Math.sin(x/68+j*3)+4*Math.sin(x/22+j);
      rect(x,-y,5,y+1,["#729193","#54786b","#42654b"][j]);
      if(j===2)dot(x,-y,3+2*Math.sin(x*17),"#42654b");
    }
  }
  const farScale=north ? .25 : ([4,5].includes(p.dest) ? .84+dist/7400 : .54);
  g.scale(farScale,farScale);
  for(let i=-13;i<=13;i++){
    const height=16+Math.floor(17*(Math.sin(i*14)+1));
    const x=i*10;
    rect(x,-height,11,height,i%3?"#778995":"#566b7b");
    for(let j=4;j<height;j+=5)rect(x+1,j-height,8,1,dark>.25&&j%3?"#ffdb83":"#9cabb2");
  }
  // Stepped office towers and the copper crown of the Tower Life Building.
  for(const [x,y,b,c] of [[-41,65,24,"#757a80"],[-37,72,16,"#87939c"],[8,56,15,"#7b7165"],[24,59,19,"#627889"]]){
    rect(x,-y,b,y,c);
    for(let j=4;j<y;j+=4)rect(x+2,j-y,b-4,1,dark>.25?"#efca81":"#afb6b6");
  }
  poly("#45695f",7,-56,16,-76,24,-56);rect(15,-82,1,10,"#565664");
  // Tower of the Americas observation deck and antenna.
  rect(61,-99,5,99,"#a79282");rect(63,-125,1,35,"#5b6670");
  poly("#6c747d",51,-98,76,-98,70,-87,57,-87);
  rect(49,-103,29,6,"#a59a90");rect(50,-100,27,3,"#354b59");
  rect(54,-106,19,3,"#bdafa1");rect(59,-111,9,6,"#68747b");
  dot(63,-125,1.4,"#e06c42");
  g.restore();
  rect(0,horizon,W,depth+16,"#8c9e5e");
  // Draw the same curved projection for the surface, lane edges and road furniture.
  const freeway=[3,4,5,7,8].includes(p.dest);
  const surface=grad(horizon,dash,rain>1?"#778391":"#898a88",rain>1?"#293641":"#42464d");
  const strip=(l,r,c)=>{
    g.fillStyle=c;g.beginPath();
    for(let i=0;i<=22;i++)g.lineTo(...pt(i/20,l));
    for(let i=22;i>=0;i--)g.lineTo(...pt(i/20,r));
    g.closePath();g.fill();
  };
  strip(-205,205,"#b7ab97");strip(-188,188,surface);
  for(const side of [-178,178])strip(side-2,side+2,"#f2f0d9");
  if(freeway){
    strip(-12,12,"#494f54");strip(-9,9,"#aba999");strip(-5,1,"#dbd7c6");
  }
  for(const side of freeway?[-14,14]:[-4,4])strip(side-1.7,side+1.7,"#edbf53");
  for(const side of [-108,-63,55,101])strip(side-7,side+7,rain>1?"#e9f5ff14":"#1917150d");
  for(let j=0;j<105;j++){
    const z=(j*71+5000-dist)%500,k=92/(z+40);
    if(k>1.08)continue;
    const x=j*131%333-166;
    band(x,x+1+j%7,j%2?"#ffffff20":"#00000020",k,92/(z+41));
  }
  for(let i=0;i<15;i++){
    const z=(i*65+3900-dist)%975;
    const k=Math.min(1.1,92/(z+40)),end=92/(z+61);
    if(freeway)for(const side of [-126,126])band(side-2,side+2,"#f9f6e8",end,k);
    if(z<44)continue;
    const [x,y]=pt(k,0);
    rect(x-2*k,y,4*k,2*k,"#fff19a");
  }
  if(rain>1)strip(32,125,"#a7c2d129");
  const start=Math.floor(dist/70);
  for(let i=start+21;i>=start;i--){
    const z=(i+1)*70-dist;
    const k=92/(z+40);
    if(k>1.15)continue;
    const far=92/(z+44);
    for(const sign of [-1,1]){
      band(sign*193,sign*204,"#918f80",far,k);
      const [x,y]=pt(k,sign*210);
      rect(x-2*k,y-20*k,4*k,20*k,"#dddccd");
    }
    for(const side of [-1,1]){
      const [x,y]=pt(k,side*242);
      g.save();g.translate(x,y);g.scale(k,k);
      // Leave a clear approach to the green direction signs.
      if(side===1&&i%11>=3&&i%11<=5){
        rect(-12,-10,27,10,"#747e41");
      }else if(freeway&&i%5===1){
        rect(-80,-72,160,72,"#b1a68e");
        rect(-84,-78,168,9,"#776d5f");
        rect(-74,-58,148,5,"#d3c49e");
        for(let j=0;j<6;j++){
          rect(-72+j*25,-48,20,39,grad(-48,-9,"#7293a3","#273f50"));
          rect(-72+j*25,-24,20,1,"#a5b5bb");
        }
        rect(-83,-51,166,6,"#325548");
      }else if((i+(side===1?2:0))%5===1){
        // Limestone residences with terracotta roof tiles.
        rect(-65,-74,130,74,"#dac5a3");
        for(let j=-68;j<0;j+=8)rect(-65,j,130,1,"#ad8467");
        poly("#994729",-78,-74,0,-119,78,-74);
        for(let j=0;j<4;j++)rect(-71+j*16,-78-j*9,142-j*32,3,"#bc663e");
        for(let j=0;j<8;j++)rect(-53+j%2*14,-68+j*8,1,8,"#b79c7e");
        for(const a of [-48,21])rect(a,-57,27,37,dark>.3?"#ffd680":"#567184");
        rect(-11,-40,22,40,"#543c33");
        for(const a of [-35,34])rect(a,-57,2,37,"#d8c9ab");
        rect(-48,-39,27,2,"#d8c9ab");rect(21,-39,27,2,"#d8c9ab");
      }else{
        rect(-9,-106,18,106,"#5b483b");
        line(-1,-37,-53,-95,11,"#5b483b");line(0,-46,58,-88,10,"#69503b");
        dot(-55,-106,39,"#395e3e");dot(57,-98,38,"#375b37");
        dot(36,-118,47,"#436b39");
        for(const [dx,dy,r,c] of [[0,-101,54,"#284c39"],[27,-112,38,"#376341"],[-27,-120,37,"#547b46"],[5,-139,27,"#719051"]])dot(dx,dy,r,c);
      }
      if(i%3===0){
        for(let row=0;row<3;row++)for(let j=0;j<5;j++){
          rect(-86+j*35-row%2*12,row*9-29,34,8,(row+j)%2?"#d7c3a1":"#c2ac8a");
        }
        for(let j=-3;j<=3;j++)line(30,2,30+j*7,-25+Math.abs(j)*5,4,"#476f49");
      }
      if(i%4===0&&!(side===1&&i%11>=3&&i%11<=5)){
        rect(-3,-196,6,196,"#52616a");line(0,-194,-side*62,-204,5,"#5c6871");
        rect(-side*62-14,-206,28,8,"#c3caca");
        if(dark>.2)dot(-side*62,-201,8,"#ffe198");
      }
      if(side===1&&i%11===5){
        rect(-13,-103,6,103,"#6d7779");rect(-114,-145,224,66,"#f6f3df");rect(-111,-142,218,60,"#13694f");
        const us=[4,5,7,8].includes(p.dest);
        rect(-104,-136,54,48,"#faf6e9");label(us?"US":"LOOP",-77,-124,12,"#162d39");label(us?"281":"1604",-77,-103,20,"#162d39");
        label(["Sonterra","Stone Oak","Blanco Rd","Loop 1604","Downtown","River Walk","Frontage","TPC Pkwy","Evans Rd"][p.dest],29,-120,21,"#ffffff");
        label(p.dest===8?"LA Fitness ↑":p.dest===7?"In-N-Out ↑":p.toHome?"Parkway ↑":us?"South ↑":"Next exit ↑",29,-97,15,"#f5f9e7");
      }
      g.restore();
    }
  }
  // Frontage-road underpass. Its shadow moves over the cab as the truck passes.
  const bridge=2150-dist;
  if(freeway&&bridge>0&&bridge<1200){
    const k=92/(bridge+18),[x,y]=pt(k,0);
    g.save();g.translate(x,y);g.scale(k,k);
    poly("#12192447",-212,0,210,0,260,41,-260,41);
    for(const side of [-1,1]){
      rect(225*side-13,-125,26,125,"#867e71");
      rect(225*side-13,-125,12,125,"#c7bbab");
      rect(225*side-24,-125,48,23,"#a99c8a");
    }
    rect(-1500,-169,3000,51,grad(-169,-118,"#ded4c6","#746d66"));
    for(let j=-50;j<51;j++)rect(j*28,-167,20,7,"#655f59");
    rect(-1500,-128,3000,12,"#4e4d49");
    rect(-26,-166,206,43,"#f3f3dd");rect(-23,-163,200,37,"#126447");
    label(p.dest===8||p.dest===7?"US 281 NORTH":"LOOP 1604",77,-152,14,"#fff");
    label(p.dest===8?"Evans Rd ↗":p.dest===7?"TPC Pkwy ↑":City.stops[p.dest]+" ↑",77,-136,12,"#fff");
    g.restore();
  }
  City.roadside(g,p,pt,rect,poly,line,dot,label);
  // Oncoming traffic passes on the opposite side of the centerline.
  const carScale=100/(35+((760-(dist*1.7)%760)%760));
  const [carX,carY]=pt(carScale,-86);
  g.save();g.translate(carX,carY);g.scale(carScale,carScale);
  box(-45,-34,90,32,6,"#923e36");poly("#87372c",-39,-33,-26,-54,26,-54,39,-33);
  poly("#374c5a",-34,-34,-24,-50,24,-50,34,-34);
  for(const x of [-37,22]){rect(x,-9,15,11,"#1a2024");rect(x,-27,15,9,"#fdefba");}
  rect(-20,-21,40,11,"#292e31");g.restore();
  if(p.parking){
    const center=mid-(p.y-268)*1.6,edge=horizon+12+(dist-3540)*.4;
    rect(0,horizon,W,depth,"#606771");
    rect(0,horizon,W,8,"#bbb6a7");
    for(let j=-3;j<4;j++)line(center+35*(j+.5),edge,center+191*(j+.5),dash,3,"#f5edd7");
    rect(center-27,edge,54,7,"#e5b443");
    rect(center-53,horizon-34,106,27,"#214b5d");
    label(City.stops[p.dest],center,horizon-20,12,"#fff");
  }
  if(freeway&&bridge<0&&bridge>-95)rect(0,0,W,dash,"#0b122349");
  sky(g,W,dash,t,true);
  if(dark>.15||rain>1)poly("#fff0af30",mid-184,dash,mid-72,horizon+26,mid+75,horizon+26,mid+180,dash);
  // Hood, windshield seals and rain sweep.
  poly("#6a7279",0,dash,84,dash-19,W-62,dash-19,W,dash);
  line(88,dash-18,W-68,dash-18,2,"#b6c0c6");
  if(rain>1){
    const arc=(1-Math.cos(t*(rain===3?6:3.6)))*.69;
    for(const x of [mid-17,mid+182]){
      g.save();g.translate(x,dash-3);g.rotate(arc);
      line(0,0,-120,-10,4,"#252931");line(-51,-9,-183,-17,5,"#10151a");g.restore();
    }
  }
  for(const side of [-1,1]){
    g.save();g.translate(side===1?0:W,0);g.scale(side,1);
    poly("#171e26",0,0,77,0,11,dash,0,dash);poly("#505860",0,0,60,0,0,dash-17);g.restore();
  }
  rect(0,0,W,13,"#1a2026");
  rect(mid+73,0,13,34,"#202831");box(mid+12,17,136,39,8,"#141a20");
  box(mid+17,21,126,30,5,"#87a6b1");rect(mid+17,35,126,14,"#426046");
  poly("#535762",mid+78,34,mid+85,34,mid+114,50,mid+43,50);
  line(mid+83,38,mid+86,49,1,"#edc869");
  for(let i=0;i<4;i++){
    const n=(dist/100+i/4)%1;
    rect(mid+125-35*n,23+11*n,5-3*n,18-12*n,"#254838");
  }
  City.rearCar(g,p,mid+83,35,.21);
  rect(mid+17,21,126,30,"rgba(12,20,44,"+dark*.55+")");
  // Lower console and footwell are visible on portrait screens.
  rect(0,dash,W,H-dash,"#141b23");
  City.mirrors(g,p,W,dash,rect,box,poly,line,label);
  // Dash and binnacle. The center stack stays visible on narrow screens.
  if(p.parking){
    rect(mid-76,dash-65,152,42,"#192932");
    label("P   •   ALIGN & STOP",mid,dash-53,10,"#ffffff");
    rect(mid-17,dash-44,34,15,"#438769");rect(mid+p.y-268-4,dash-44,8,15,"#ffda54");
  }
  g.translate(mid-46,dash);
  rect(-W,0,W*2,H,"#12171e");
  rect(-W,0,W*2,36,grad(0,36,"#49505a","#1c232a"));
  rect(-W,33,W*2,5,"#8b9194");
  if(H-dash>185){
    box(-68,94,136,166,26,"#202832");
    for(const x of [-178,30]){
      box(x,219,132,275,62,grad(219,400,"#39445a","#222939"));
      line(x+55,225,x+52,399,2,"#4b5263");
    }
    box(136,155,175,270,20,"#474e56");
    box(142,175,162,247,16,"#1d242a");
    box(159,205,88,166,26,"#0c1014");
    rect(190,217,17,69,"#747e89");box(172,198,53,48,15,"#474d53");
    box(176,202,45,36,14,"#242930");label("D",199,219,13,"#89dad8");
  }
  box(-126,9,252,119,39,"#0b0e14");
  const speed=Math.round(p.speed*.23);
  for(const x of [-49,49]){
    const amount=x<0?.11+p.speed/460:speed/100;
    dot(x,58,36,"#8d979e");dot(x,58,33,"#101921");
    for(let i=0;i<=24;i++){
      const a=2.42+i*.19;
      line(x+Math.cos(a)*29,58+Math.sin(a)*29,x+Math.cos(a)*(i%4?26:22),58+Math.sin(a)*(i%4?26:22),1,i>20?"#fe6142":"#d1e7e9");
    }
    const a=2.42+amount*4.56;
    line(x,58,x+Math.cos(a)*25,58+Math.sin(a)*25,2,"#ff5844");dot(x,58,4,"#b9c2c6");
    label(x<0?"RPM":"MPH",x,74,7,"#a5c6cc");
  }
  label(speed,0,47,16,"#f4fff8");label("D",0,64,9,"#89dad8");
  box(127,11,170,160,10,"#616975");box(131,15,162,150,8,"#191f26");
  for(const x of [146,227])for(let i=0;i<4;i++)rect(x,22+5*i,48,2,"#535e69");
  poly("#df4c43",210,35,216,23,222,35);
  rect(143,48,139,78,"#0b3444");label(clock,164,59,10,"#f1eabf");
  label("SAN ANTONIO TX",246,59,7,"#b9d6dc");
  label(City.stops[p.dest].toUpperCase(),211,76,12,"#e9fafb");
  label(music,211,92,9,"#f4cd87");
  rect(154,103,114,4,"#375b68");rect(154,103,114*dist/3600,4,"#64e0d6");
  for(const x of [157,210,263]){
    dot(x,145,15,"#849295");dot(x,145,12,"#20262e");
    line(x,135,x,139,2,"#dce5eb");
  }
  for(let i=-285;i<350;i+=6)rect(i,31,3,.8,"#c0c6cd77");
  for(const x of [-185,330]){
    box(x-28,49,56,77,10,"#899097");box(x-25,52,50,71,9,"#0f141b");
    for(let j=0;j<8;j++)rect(x-21,60+7*j,42,2,"#4e565e");
    box(x-9,80,18,5,2,"#9099a4");
  }
  // Wheel spokes, grips and Preston's striped sleeves and silver watch.
  g.translate(0,115);g.rotate((p.turn||0)*.31+Math.sin(dist/330)*.045);
  g.lineWidth=21;g.strokeStyle="#0b1015";g.beginPath();g.arc(0,0,104,0,7);g.stroke();
  g.lineWidth=13;g.strokeStyle="#313941";g.beginPath();g.arc(0,0,104,0,7);g.stroke();
  g.lineWidth=1.1;g.strokeStyle="#a1a4a8";g.beginPath();
  for(let j=0;j<110;j++){
    const a=j*Math.PI/55;g.moveTo(99*Math.cos(a),99*Math.sin(a));g.lineTo(99*Math.cos(a+.024),99*Math.sin(a+.024));
  }
  g.stroke();
  poly("#858f94",-105,-14,105,-14,85,14,27,31,14,103,-14,103,-27,31,-85,14);
  box(-93,-16,186,28,8,"#222b32");
  box(-46,-28,92,63,20,"#121a20");box(-42,-25,84,54,16,"#273039");
  label("TOYOTA",0,-6,12,"#dbe3e4");
  label("SRS AIRBAG",0,13,6,"#596673");
  for(const side of [-1,1]){
    g.save();g.scale(side,1);
    for(let i=0;i<3;i++)rect(56+10*i,-8,6,5,"#a7b6bb");
    g.translate(106,-28);
    poly("#c59272",-12,0,12,-3,44,58,13,75);
    box(-16,-20,35,46,12,"#dca987");box(-21,-11,13,27,6,"#e5b794");
    for(let i=0;i<3;i++)line(6,-10+i*8,18,-9+i*8,1,"#b47d5f");
    g.rotate(-.38);rect(-14,51,39,400,look.shirt||"#cf978b");if(look.stripes)for(let i=0;i<4;i++)rect(-11+i*10,51,2,400,"#f4cdc1");
    if(side<0){
      rect(-14,32,36,14,"#b2bbc1");box(-9,28,25,22,4,"#e4e8ea");rect(-6,31,19,16,"#16242c");rect(-4,35,15,9,"#a9bdac");
    }
    g.restore();
  }
  g.restore();
};
