// North up. Compress the corridor south of 1604 to keep downtown on screen.
// First nine nodes use the saved destination IDs.
window.SATXMap=(()=>{
  const nodes=[[174,140],[127,79],[53,105],[112,159],[138,236],[172,251],[76,184],[226,47],
    [212,112],[110,115],[143,110],[157,138],[197,157],[55,159],[226,76],[160,202],[174,159],[53,45]];
  const roads=[
    ["Blanco Rd",[17,2,13],[13,6],[6,4]],
    ["Stone Oak Pkwy",[3,9,1],[1,14]],
    ["Huebner Rd",[2,9,10,8]],
    ["Sonterra Blvd",[10,11,0],[0,16]],
    ["Loop 1604",[13,3,16,12]],
    ["US 281",[7,14,8,12,15,4]],
    ["Commerce St",[4,5]]
  ];
  function route(from,to){
    const costs=nodes.map(()=>Infinity),prev=[],left=new Set(nodes.keys());
    costs[from]=0;
    while(left.size){
      const a=[...left].reduce((i,j)=>costs[i]<costs[j]?i:j);
      if(a===to)break;
      left.delete(a);
      for(const [name,...parts] of roads)for(const part of parts){
        const i=part.indexOf(a);
        if(i<0)continue;
        for(const b of [part[i-1],part[i+1]]){
          if(!left.has(b))continue;
          const length=Math.hypot(nodes[a][0]-nodes[b][0],nodes[a][1]-nodes[b][1]);
          if(costs[a]+length<costs[b]){
            costs[b]=costs[a]+length;prev[b]={a,b,name,length};
          }
        }
      }
    }
    const steps=[];
    for(let i=to;i!==from;i=prev[i].a)steps.unshift(prev[i]);
    return {steps,total:costs[to]};
  }
  function draw(g,from,to,f){
    const {steps,total}=route(from,to);
    g.scale(3,3);g.lineJoin=g.lineCap="round";
    const stroke=(path,w,c)=>{
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();
      path.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
    };
    const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
    const label=(s,x,y,size,color="#fff")=>{
      g.textAlign="center";g.font="bold "+size+"px sans-serif";g.strokeStyle="#102a35";g.lineWidth=3;
      g.strokeText(s,x,y);g.fillStyle=color;g.fillText(s,x,y);
    };
    g.fillStyle="#25453e";g.fillRect(0,0,300,270);
    for(let i=0;i<480;i++)circle(i*47%301,i*i*17%271,3+i%13,i%2?"#234237":"#294d40");
    for(let i=0;i<37;i++){
      const x=42+i*47%248,y=i*67%270;
      g.save();g.translate(x,y);g.rotate(Math.sin(i)*.55);
      for(let j=-18;j<19;j+=9){
        stroke([[-20,j],[0,j+2],[21,j]],1,"#57716a");
        g.fillStyle="#435b53";
        for(let k=-20;k<18;k+=6)g.fillRect(k,j+3,4,4);
      }
      g.restore();
    }
    stroke([[186,208],[177,223],[158,228],[156,244],[172,251],[166,257],[183,270]],5,"#3a9fbc");
    for(const [path,w] of [[[[53,45],[45,-3]],3],[[[53,45],[105,35],[127,79]],3],[[[143,110],[154,69],[163,18]],3],[[[226,47],[232,-2]],6],[[[229,30],[260,31],[300,13]],3],[[[0,177],[55,159]],6],[[[197,157],[263,174],[300,179]],6],[[[212,112],[259,120],[302,101]],3],[[[55,159],[65,221],[60,275]],3]]){
      stroke(path,w,w===6?"#cfb987":"#879791");
    }
    for(const [name,...parts] of roads)for(const part of parts){
      const path=part.map(i=>nodes[i]),major=name==="US 281"||name==="Loop 1604";
      stroke(path,major?9:5,"#182f35");stroke(path,major?6:3,major?"#daba79":"#a4b4ad");
      if(major)stroke(path,1,"#826e4e");
    }
    // Flyovers at the 281 / 1604 interchange.
    for(const [x,y,u,v] of [[174,156,207,127],[181,162,186,174],[217,159,204,137],[212,164,187,176]]){
      g.strokeStyle="#e1c394";g.lineWidth=2;g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(197,158,u,v);g.stroke();
    }
    const path=[nodes[from],...steps.map(s=>nodes[s.b])];
    stroke(path,8,"#112e52");stroke(path,5,"#54baff");
    let remaining=total*f,here=nodes[from];
    for(const {a,b,length} of steps){
      const t=Math.min(1,remaining/length);
      here=nodes[a].map((v,i)=>v+t*(nodes[b][i]-v));
      remaining-=length;if(remaining<=0)break;
    }
    label("N ↑",17,18,11);label("TPC Pkwy",265,24,9);label("US 281",254,87,10,"#ffe4a6");
    label("H-E-B",187,69,9);label("Evans Rd",267,130,9);label("Sonterra",129,131,9);
    label("Hollywood Park",122,198,9,"#b8cfc8");
    const labels=[["Costco",173,129],["Stone Oak",118,68],["Blanco Rd",34,94],["Loop 1604",111,174],
      ["Downtown",97,240],["River Walk",214,256],["Whataburger",51,204],["In-N-Out",262,51],["LA Fitness",253,107]];
    labels.forEach(([name,x,y],i)=>{
      circle(...nodes[i],5,"#132839");circle(...nodes[i],i===to?4:3,i===to?"#ffcc58":i===7?"#ff6555":"#fff");
      label(name,x,y,11,i===to?"#ffda74":"white");
    });
    circle(...here,6,"white");circle(...here,4,"#0874e6");
    return [...new Set(steps.map(s=>s.name))].join(" → ");
  }
  return {draw,route,nodes};
})();
