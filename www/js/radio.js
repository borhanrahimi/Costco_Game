// Original driving loops. Optional recordings stay in this browser tab.
window.createRadio=(s)=>{
  const names=["The Weeknd","Kendrick Lamar","Loud mix","Off"];
  const styles=["Neon • synth pop","South • hip-hop","Rush • rock","Radio off"];
  const playlists=[[],[],[]];
  let channel=s.radio??0,playing=false,ctx=null,bus=null,noise=null,next=0,beat=0,track=null,index=0;
  const $=id=>document.getElementById(id);
  function unlock(){
    if(!ctx){
      try{
        ctx=new (window.AudioContext||window.webkitAudioContext)();
        bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
        noise=ctx.createBuffer(1,ctx.sampleRate*.25,ctx.sampleRate);
        const a=noise.getChannelData(0);
        for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      }catch{ctx=null;return;}
    }
    if(ctx.state==="suspended")ctx.resume();
  }
  let position=0;
  function stop(){
    if(track){position=track.currentTime;track.pause();track.onended=null;track=null;}
    if(bus)bus.gain.setTargetAtTime(0,ctx.currentTime,.025);
    playing=false;
  }
  function select(n){
    stop();position=0;channel=s.radio=n;index=0;update();
  }
  function update(){
    $("station").textContent=channel===3?"Radio off":"Preset • "+names[channel];
    $("musicLabel").hidden=channel===3;
    $("musicLabel").textContent=channel===3?"":playlists[channel].length?"Replace "+playlists[channel].length+" tracks":"Add music";
    $("radioBtn").textContent=channel===3?"RADIO OFF":"♫ "+(playlists[channel].length?names[channel]:styles[channel].split(" • ")[0]);
    $("musicInfo").textContent=channel===3?"":playlists[channel].length?
      "Local files • this session only":"Original instrumental • "+styles[channel];
  }
  $("musicFiles").onchange=e=>{
    const list=playlists[channel];
    if(!list||!e.target.files.length)return;
    stop();
    for(const f of list)URL.revokeObjectURL(f.url);
    playlists[channel]=Array.from(e.target.files,f=>({url:URL.createObjectURL(f),name:f.name.replace(/\.[^.]+$/,"")}));
    position=0;index=0;e.target.value="";update();
  };
  function localTrack(){
    const list=playlists[channel];
    track=new Audio(list[index].url);track.volume=.45;
    if(position)track.currentTime=position;
    track.onended=()=>{position=0;index=(index+1)%list.length;localTrack();};
    const current=track;
    track.play().catch(()=>{
      if(track!==current)return;
      track=null;playing=false;
      for(const f of list)URL.revokeObjectURL(f.url);
      list.length=0;update();
      $("musicInfo").textContent="File unavailable • instrumental selected";
    });
  }
  // Schedule short phrases on the audio clock instead of timing notes to frames.
  function voice(at,freq,len,level,type="triangle",sweep=0){
    const gain=ctx.createGain();
    let src;
    if(type==="noise"){
      src=ctx.createBufferSource();src.buffer=noise;
      const hp=ctx.createBiquadFilter();hp.type="highpass";hp.frequency.value=freq;
      src.connect(hp).connect(gain);
    }else{
      src=ctx.createOscillator();src.type=type;src.frequency.value=freq;
      if(sweep)src.frequency.exponentialRampToValueAtTime(sweep,at+len*.65);
      src.connect(gain);
    }
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.linearRampToValueAtTime(level,at+.007);
    gain.gain.exponentialRampToValueAtTime(.0001,at+len);
    gain.connect(bus);src.start(at);src.stop(at+len+.01);
  }
  // A wordless vocal line. Filter harmonics into vowel bands and slide into pitch.
  function sing(at,pitch,duration){
    const src=ctx.createOscillator(),level=ctx.createGain();
    src.type="sawtooth";
    src.frequency.setValueAtTime(pitch*.92,at);
    src.frequency.exponentialRampToValueAtTime(pitch,at+.065);
    src.frequency.linearRampToValueAtTime(pitch*1.012,at+duration*.85);
    for(const f of [540,1130,2260]){
      const vowel=ctx.createBiquadFilter();vowel.type="bandpass";vowel.frequency.value=f;vowel.Q.value=6;
      src.connect(vowel).connect(level);
    }
    level.gain.setValueAtTime(0,at);level.gain.linearRampToValueAtTime(.068,at+.055);
    level.gain.linearRampToValueAtTime(.04,at+duration*.76);
    level.gain.linearRampToValueAtTime(0,at+duration);
    level.connect(bus);src.start(at);src.stop(at+duration);
  }
  function bar(i,at,d){
    const kick=channel===0?i%4===0:channel===1?[0,3,7,10,14].includes(i):[0,2,6,8,10,11].includes(i);
    if(kick)voice(at,134,.21,.29,"sine",43);
    if(i%8===4){voice(at,950,.17,.13,"noise");voice(at,180,.12,.08);}
    if(i%2===0||channel===2)voice(at,7400,.045,i%4===2?.064:.029,"noise");
    const root=[110,87.31,130.81,98][Math.floor(beat/16)%4];
    if(s.sing&&[0,4,6,10].includes(i))sing(at,root*(i===4?1.5:i===6?2:1),d*(i===4?1.9:3.8));
    if(channel===0){
      if(i%4===0)voice(at,root/2,d*4,.19);
      if(i===0||i===8)for(const m of [2,3,4])voice(at,root*m,7*d,.052);
      if(i%2===1)voice(at,root*[4,6,8,6,4,3,6,8][i>>1],2*d,.052,"sine");
    }else if(channel===1){
      if(kick)voice(at,root*.55,d*5,.32,"sine",root*.48);
      if([2,6,9,15].includes(i))for(const m of [2,2.38,3,3.56])voice(at,root*m,d*3,.052);
    }else if(i%2===0||i===11){
      for(const m of [1,1.5,2.01])voice(at,root*m,i%4?d:d*3,.046,"sawtooth");
      voice(at,root/2,d*2,.16);
    }
  }
  function skipTrack(){
    const list=playlists[channel];
    if(!list?.length){cycle();return;}
    stop();position=0;index=(index+1)%list.length;
  }
  function tick(on){
    if(!on||channel===3||document.visibilityState==="hidden"){if(playing)stop();return;}
    if(!playing){
      if(playlists[channel].length){playing=true;localTrack();return;}
      if(!ctx)return;
      playing=true;beat=0;next=ctx.currentTime+.02;bus.gain.setTargetAtTime(.36,next,.04);
    }
    if(track&&ctx&&s.sing){
      if(next<ctx.currentTime){
        bus.gain.setTargetAtTime(.36,ctx.currentTime,.04);
        sing(ctx.currentTime+.01,[165,196,220,196][beat++%4],.3);
        next=ctx.currentTime+.45;
      }
      return;
    }
    if(track||!ctx)return;
    const d=15/[113,86,155][channel];
    if(next<ctx.currentTime)next=ctx.currentTime+.01;
    while(next<ctx.currentTime+.12){bar(beat%16,next,d);beat++;next+=d;}
  }
  function cycle(){unlock();select((channel+1)%4);}
  $("station").onclick=$("radioBtn").onclick=cycle;
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")stop();});
  update();
  return {tick,cycle,next:skipTrack,unlock,title:()=>track?playlists[channel][index].name.slice(0,19):styles[channel]};
};
