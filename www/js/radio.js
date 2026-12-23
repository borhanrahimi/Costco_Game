// Original driving loops. Optional recordings stay in this browser tab.
window.createRadio=(s)=>{
  const names=["The Weeknd","Kendrick Lamar","Loud mix","Off"];
  const styles=["Midnight Drive • synthwave","South • hip-hop","Rush • rock","Radio off"];
  // Short names for the HUD button so it fits on small phones.
  const short=["Neon","South","Rush"];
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
    $("radioBtn").textContent=channel===3?"RADIO OFF":"♫ "+short[channel];
    $("radioBtn").title=channel===3?"Radio off":styles[channel].split(" • ")[0];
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
  // ---- "Midnight Drive": an original 80s synthwave song for the Neon preset ----
  // Fast night-drive tempo, pumping pads, a big echoing snare and a bright lead
  // with vibrato and a dotted-eighth echo. Key, chords and melodies are original.
  let fx=null;
  function effects(d){
    if(fx&&fx.d===d)return fx;
    // Reverb: a decaying noise impulse. Echo: dotted-eighth delay with darkened feedback.
    const verb=ctx.createConvolver(),len=Math.floor(ctx.sampleRate*1.6),imp=ctx.createBuffer(2,len,ctx.sampleRate);
    for(let c=0;c<2;c++){const a=imp.getChannelData(c);for(let i=0;i<len;i++)a[i]=(Math.random()*2-1)*(1-i/len)**2.6;}
    verb.buffer=imp;const verbOut=ctx.createGain();verbOut.gain.value=.55;verb.connect(verbOut).connect(bus);
    const echo=ctx.createDelay(1),fb=ctx.createGain(),tone=ctx.createBiquadFilter(),echoOut=ctx.createGain();
    echo.delayTime.value=d*3;fb.gain.value=.38;tone.type="lowpass";tone.frequency.value=2600;echoOut.gain.value=.5;
    echo.connect(tone).connect(fb).connect(echo);tone.connect(echoOut).connect(bus);
    return fx={d,verb,echo};
  }
  function send(node,verbAmt,echoAmt){
    if(verbAmt){const g=ctx.createGain();g.gain.value=verbAmt;node.connect(g).connect(fx.verb);}
    if(echoAmt){const g=ctx.createGain();g.gain.value=echoAmt;node.connect(g).connect(fx.echo);}
  }
  // Detuned oscillators through a low-pass, with optional vibrato, attack and sends.
  function synth(at,freq,len,level,o={}){
    const {type="sawtooth",cutoff=1800,detune=8,attack=.012,vibrato=0,verb=0,echo=0,sweep=0}=o;
    const gain=ctx.createGain(),lp=ctx.createBiquadFilter();
    lp.type="lowpass";lp.Q.value=2;lp.frequency.setValueAtTime(cutoff,at);
    if(sweep)lp.frequency.exponentialRampToValueAtTime(sweep,at+len*.8);
    lp.connect(gain);
    let lfo=null,depth=null;
    if(vibrato){
      lfo=ctx.createOscillator();depth=ctx.createGain();lfo.frequency.value=5.6;
      depth.gain.setValueAtTime(0,at);depth.gain.linearRampToValueAtTime(vibrato,at+Math.min(.35,len*.6));
      lfo.connect(depth);lfo.start(at);lfo.stop(at+len+.05);
    }
    for(const cents of detune?[-detune,detune]:[0]){
      const osc=ctx.createOscillator();osc.type=type;osc.frequency.value=freq;osc.detune.value=cents;
      if(depth)depth.connect(osc.detune);
      osc.connect(lp);osc.start(at);osc.stop(at+len+.05);
    }
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.linearRampToValueAtTime(level,at+attack);
    gain.gain.setTargetAtTime(level*.7,at+attack+.03,len*.4);
    gain.gain.exponentialRampToValueAtTime(.0001,at+len);
    gain.connect(bus);send(gain,verb,echo);
  }
  function hit(at,freq,len,level,verbAmt){
    // Snare / clap: filtered noise with a heavy reverb send, cut short like an 80s gated drum.
    const src=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),g=ctx.createGain();
    src.buffer=noise;bp.type="bandpass";bp.frequency.value=freq;bp.Q.value=.7;
    g.gain.setValueAtTime(level,at);g.gain.setValueAtTime(level*.8,at+len*.7);g.gain.linearRampToValueAtTime(.0001,at+len);
    src.connect(bp).connect(g);g.connect(bus);send(g,verbAmt,0);src.start(at);src.stop(at+len+.01);
  }
  // F minor: Fm – Db – Ab – Eb. Notes are semitones above F4.
  const MD_ROOTS=[87.31,69.30,103.83,77.78],MD_THIRD=[1.189,1.26,1.26,1.26];
  const MD_HOOK=[                       // step: [note, length in steps]
    {0:[7,2],2:[3,2],4:[7,2],6:[10,2],8:[12,4],12:[10,2],14:[7,2]},
    {0:[8,4],4:[7,2],6:[3,2],8:[5,6],14:[3,2]},
    {0:[7,2],2:[10,2],4:[15,4],8:[14,2],10:[10,2],12:[7,4]},
    {0:[5,4],4:[2,2],6:[5,2],8:[7,8]},
  ];
  const MD_VERSE=[                      // a lower, breathier answer line for the verse
    {4:[0,2],6:[3,2],8:[5,4],14:[3,2]},
    {0:[0,6],8:[-2,2],10:[0,2],12:[3,4]},
    {4:[3,2],6:[5,2],8:[7,4],12:[5,4]},
    {0:[3,4],4:[2,2],6:[-2,2],8:[0,8]},
  ];
  function midnight(i,at,d){
    effects(d);
    const barN=Math.floor(beat/16),section=Math.floor(barN/8)%5,chord=barN%4,lastBar=barN%8===7;
    // Sections: 0 intro, 1 verse, 2 build, 3 chorus, 4 chorus with octave lead.
    const root=MD_ROOTS[chord],third=MD_THIRD[chord],drums=section>0,chorus=section>=3;
    if(drums&&i%4===0)voice(at,150,.26,.34,"sine",40);
    if(drums&&(i===4||i===12))hit(at,1400,.24,.3,.9);
    if(section===2&&lastBar&&i>=8)hit(at,1600,.08,.1+i*.012,.3);                // snare roll into the chorus
    if(drums&&i%2===1)voice(at,8500,.035,chorus?.04:.03,"noise");
    if(chorus&&i%4===2)voice(at,6500,.14,.045,"noise");
    if(barN%8===0&&i===0&&chorus)hit(at,700,.9,.12,1.2);                          // crash-like wash
    // Bass: driving eighths, octave jump on the off-beat.
    if(drums&&i%2===0)synth(at,root*(i%4?2:1),d*1.7,.15,{cutoff:chorus?900:600,detune:5});
    if(!drums&&i===0)synth(at,root,d*16,.12,{cutoff:400,detune:5,attack:.3});
    // Pads pump on every beat, ducking like they are sidechained to the kick.
    if(i%4===0)for(const m of [2,2*third,3,4])synth(at,root*m,d*4,chorus?.032:.024,{cutoff:chorus?2200:1400,detune:16,attack:d*1.6,verb:.35});
    // Sparkly arpeggio with echo.
    if(section!==0||barN%8>=4)synth(at,root*8*[1,third,1.5,2][i%4]*(i%8>3?1:.5),d*.8,.022,{type:"square",cutoff:3500,detune:0,echo:.5});
    // Melody: hook in the intro (filtered) and choruses, answer line in the verse.
    const line=section===1?MD_VERSE:section===2?null:MD_HOOK;
    const n=line&&line[chord][i];
    if(n){
      const f=349.23*2**(n[0]/12),len=n[1]*d;
      if(section===0)synth(at,f,len,.05,{cutoff:900,sweep:1600,vibrato:8,echo:.4,verb:.3});
      else if(section===1)synth(at,f/2,len,.07,{type:"triangle",cutoff:2000,detune:6,vibrato:10,echo:.35,verb:.4});
      else{
        synth(at,f,len,.075,{cutoff:3800,detune:12,vibrato:12,echo:.45,verb:.35});
        synth(at,f*2,len,.022,{type:"square",cutoff:3000,detune:0,echo:.3});
        if(section===4)synth(at,f*1.5,len,.03,{cutoff:2600,detune:10,vibrato:12});
      }
    }
    if(section===2&&i===0)synth(at,root*4,d*16,.03,{cutoff:500,sweep:4000,detune:20,attack:d*8,verb:.4}); // riser
  }
  function bar(i,at,d){
    if(channel===0){
      midnight(i,at,d);
      const root=MD_ROOTS[Math.floor(beat/16)%4]*2;
      if(s.sing&&[0,4,6,10].includes(i))sing(at,root*(i===4?1.5:i===6?2:1),d*(i===4?1.9:3.8));
      return;
    }
    const kick=channel===0?i%4===0:channel===1?[0,3,7,10,14].includes(i):[0,2,6,8,10,11].includes(i);
    if(kick)voice(at,134,.21,.29,"sine",43);
    if(i%8===4){voice(at,950,.17,.13,"noise");voice(at,180,.12,.08);}
    if(i%2===0||channel===2)voice(at,7400,.045,i%4===2?.064:.029,"noise");
    const root=[110,87.31,130.81,98][Math.floor(beat/16)%4];
    if(s.sing&&[0,4,6,10].includes(i))sing(at,root*(i===4?1.5:i===6?2:1),d*(i===4?1.9:3.8));
    if(channel===1){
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
    const d=15/[171,86,155][channel];
    if(next<ctx.currentTime)next=ctx.currentTime+.01;
    while(next<ctx.currentTime+.12){bar(beat%16,next,d);beat++;next+=d;}
  }
  function cycle(){unlock();select((channel+1)%4);}
  $("station").onclick=$("radioBtn").onclick=cycle;
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")stop();});
  update();
  return {tick,cycle,next:skipTrack,unlock,title:()=>track?playlists[channel][index].name.slice(0,19):styles[channel]};
};
