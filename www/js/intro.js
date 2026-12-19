// Mobile title scene. Reuse the actual Tacoma and Preston sprites.
window.createIntro=(story,look)=>{
  const c=document.getElementById("opening"),g=c.getContext("2d");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const sky=g.createLinearGradient(0,0,0,175);
  ["#13203e","#403560","#a94e66","#fa885d","#ffc572"].forEach((v,i)=>sky.addColorStop(i/4,v));
  const r=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);};
  const disk=(cx,cy,radius,color)=>{
    for(let y=-radius;y<=radius;y++){
      const w=Math.round(Math.sqrt(radius*radius-y*y));
      r(cx-w,cy+y,w*2,1,color);
    }
  };
  let start,previous=-1;
  return now=>{
    if(start===undefined)start=now;
    const t=reduced.matches?4:(now-start)/1000;
    if(previous>=0&&t-previous<1/24)return;
    previous=t;
    g.imageSmoothingEnabled=false;
    r(0,0,360,260,sky);
    for(let i=0;i<43;i++)r(i*73%360,i*37%93,1,1,Math.sin(t*2+i)>.65?"#fff5ca":"#ffdac461");
    disk(266,141,39,"#ffe19a");
    for(let i=0;i<5;i++)r(220,142+i*6,92,i%2+1,"#ffa364");
    for(let i=0;i<9;i++){
      const x=(438+i*113+t*3)%440-80,y=90+i*23%54;
      r(x,y,26+i*3,2,"#ffd59575");r(x+12,y-2,19,2,"#ffcda059");
    }
    for(let i=0;i<37;i++){
      const y=135+Math.sin(i*14)*14;
      r(i*10,y,11,60,"#9d5966");
    }
    for(let i=0;i<19;i++){
      const y=Math.round(154+Math.sin(i*3.4)*17);
      const x=i*20-5;
      r(x,y,21,60,"#423855");r(x+14,y,6,60,"#59405b");
      for(let a=x+3;a<x+14;a+=4)for(let b=y+4;b<182;b+=5)
        if((a+b)%3)r(a,b,2,2,(a+b)%7?"#916370":"#ffcb83");
    }
    for(let i=0;i<4;i++)r(42+i*5,114-i*5,34-i*7,72,"#33314f");
    for(let j=0;j<10;j++)r(48,117+j*5,20,2,"#76536a");
    // Tower of the Americas above the river.
    r(292,76,1,34,"#352945");r(291,95,4,78,"#3b304e");
    r(287,100,12,6,"#443752");r(281,106,24,7,"#312b46");r(284,113,18,4,"#41344c");
    r(288,117,10,3,"#423352");r(282,108,22,2,"#ef9569");r(292,76,2,2,"#ff9b82");
    r(0,171,360,36,"#443c63");
    for(let j=0;j<90;j++)r((j*83+t*4)%365-5,172+j*7%22,2+j%10,1,j%3?"#725574":"#e29a7b");
    r(0,191,360,3,"#211f38");r(0,201,360,10,"#171f32");
    for(let x=0;x<360;x+=23)r(x,191,3,10,"#2b243d");
    r(0,208,360,52,"#302e45");r(0,209,360,3,"#966173");r(0,214,360,2,"#614958");
    for(let x=-4;x<360;x+=62)r(x,229,34,2,"#c98756");
    for(const x of [23,336]){
      r(x,126,3,87,"#202137");r(x-8,124,20,4,"#202137");r(x-6,128,16,3,"#ffeab2");
      disk(x+2,130,13,"#ffdc8d25");
    }
    const progress=Math.min(1,t/1.75),dx=-272*(1-progress)**2;
    r(67+dx,229,214,9,"#171727");
    story.truck(g,t,{x:168+dx,y:230,moving:t<1.85,distance:dx,lights:true});
    if(t>=1.85){
      const walk=Math.min(1,(t-1.85)/.93);
      g.save();g.translate(198+walk*79,244);g.scale(1.55,1.55);
      Sprites.person(g,0,0,walk<1?"right":"down",walk<1?Math.floor(t*10)%4:0,
        {...look,blink:t%4.7<.13,friendlySmile:true});g.restore();
    }
    for(let i=0;i<10;i++)r(0,241+i*2,360,2,"rgba(14,22,38,"+(i+1)/10+")");
  };
};
