// sound.js — little "voice" blips while someone talks, plus optional real sound files.
// A character's voice in their file: voice: { pitch: 520, wave: "square" }
//   pitch: higher number = higher voice (try 200 to 900)
//   wave:  "square" (buzzy), "triangle" (soft), "sawtooth" (harsh), "sine" (smooth)
// A line can also play a recorded clip: { who: "Borhan", text: "...", sound: "sounds/borhan-torta.m4a" }

window.Sound = (() => {
  let actx = null;
  let clip = null;

  function unlock(){
    if (!actx){ try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){} }
    if (actx && actx.state === "suspended") actx.resume();
  }

  function beep(freq, dur = 0.05, type = "square", vol = 0.03){
    if (!actx) return;
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
  }

  // One blip of a character's voice (called while the text types out).
  function voice(v = {}){
    const pitch = v.pitch || 440;
    beep(pitch * (0.9 + Math.random() * 0.2), 0.03, v.wave || "square", 0.018);
  }

  // Play a recorded file like "sounds/borhan-torta.m4a". Returns true if it started.
  function playFile(src){
    try {
      if (clip){ clip.pause(); clip = null; }
      clip = new Audio(src);
      clip.play().catch(() => console.warn("Couldn't play sound file:", src));
      return true;
    } catch(e){ return false; }
  }

  function stopFile(){ if (clip){ clip.pause(); clip = null; } }

  // Electric forklift: just the beep-beep while it moves.
  const backupBeep    = () => beep(1050, .22, "square", .02);

  // Two nasal cartoon "mig mig" notes, scheduled together for a crisp call.
  function migMig(){
    if(!actx)return;
    for(const delay of [0,.19]){
      const t=actx.currentTime+delay,o=actx.createOscillator(),g=actx.createGain();
      o.type="sawtooth";o.frequency.setValueAtTime(750,t);
      o.frequency.exponentialRampToValueAtTime(1050,t+.025);
      o.frequency.setValueAtTime(1050,t+.085);
      o.frequency.exponentialRampToValueAtTime(800,t+.13);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.025,t+.015);
      g.gain.exponentialRampToValueAtTime(.0001,t+.13);
      const nasal=actx.createBiquadFilter();nasal.type="bandpass";
      nasal.frequency.value=1600;nasal.Q.value=2.5;
      o.connect(nasal).connect(g).connect(actx.destination);o.start(t);o.stop(t+.14);
    }
  }

  const talkStart = () => { beep(660, 0.06); setTimeout(() => beep(880, 0.06), 60); };
  const nextLine  = () => beep(780, 0.05);

  function noise(seconds,hz,level){
    if(!actx||actx.state!=="running")return;
    const samples=actx.createBuffer(1,Math.floor(actx.sampleRate*seconds),actx.sampleRate);
    const data=samples.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    const source=actx.createBufferSource(),filter=actx.createBiquadFilter(),gain=actx.createGain();
    source.buffer=samples;filter.type="lowpass";filter.frequency.value=hz;
    const t=actx.currentTime;
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.2);
    gain.gain.linearRampToValueAtTime(0,t+seconds);
    source.connect(filter).connect(gain).connect(actx.destination);source.start();
  }
  // ---- World sounds: footsteps, cart rattle, the pickup bell and store/lot ambience ----
  let grit=null;
  function gritBuffer(){
    if(!grit){
      grit=actx.createBuffer(1,Math.floor(actx.sampleRate*.5),actx.sampleRate);
      const d=grit.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }
    return grit;
  }
  // A short filtered noise burst, optionally panned and delayed.
  function burst(at,len,type,hz,q,level,offset=0){
    const src=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain();
    src.buffer=gritBuffer();f.type=type;f.frequency.value=hz;f.Q.value=q;
    g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(level,at+Math.min(.008,len/4));
    g.gain.exponentialRampToValueAtTime(.0001,at+len);
    src.connect(f).connect(g).connect(actx.destination);src.start(at,offset);src.stop(at+len+.02);
  }
  const ready=()=>actx&&actx.state==="running";
  // Sneakers on polished concrete squeak a little; asphalt outside is a dull scuff.
  function step(outdoor){
    if(!ready())return;
    const t=actx.currentTime,off=Math.random()*.4;
    if(outdoor)burst(t,.07,"lowpass",900+Math.random()*200,.8,.05,off);
    else{burst(t,.045,"bandpass",2200+Math.random()*500,1.4,.035,off);if(Math.random()<.12)beep(2400+Math.random()*600,.03,"sine",.006);}
  }
  // A train of carts: metal baskets clinking and small wheels chattering.
  function rattle(count){
    if(!ready())return;
    const t=actx.currentTime,n=Math.min(4,1+Math.floor(count/3));
    for(let i=0;i<n;i++){
      const at=t+Math.random()*.12;
      burst(at,.05,"bandpass",3200+Math.random()*1800,6,.03);
      beep(1300+Math.random()*900,.04,"triangle",.008);
    }
    burst(t,.12,"lowpass",420,1,.03,Math.random()*.3);
  }
  // Counter service bell: a bright strike with a long shimmering tail.
  function bell(times=2){
    if(!ready())return;
    for(let k=0;k<times;k++){
      const t=actx.currentTime+k*.22;
      for(const [m,v] of [[1,.05],[2.76,.02],[5.4,.008]]){
        const o=actx.createOscillator(),g=actx.createGain();
        o.type="sine";o.frequency.value=1760*m;
        g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+1.1/m+.3);
        o.connect(g).connect(actx.destination);o.start(t);o.stop(t+1.5);
      }
    }
  }
  // Store PA "ding-dong" before an announcement nobody listens to.
  function chime(){
    if(!ready())return;
    [[659,0],[523,.42]].forEach(([f,d])=>{
      const t=actx.currentTime+d,o=actx.createOscillator(),g=actx.createGain();
      o.type="sine";o.frequency.value=f;
      g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.03,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+1.2);
      o.connect(g).connect(actx.destination);o.start(t);o.stop(t+1.3);
    });
  }
  // Register scanner beep from a nearby lane.
  const scan=()=>{if(ready())beep(1850+Math.random()*80,.07,"square",.006);};
  // Kiosk touchscreen tap.
  const tap=()=>{if(ready())beep(1250,.035,"sine",.03);};
  // A car rolling past in the lot: a low swell that fades out.
  function whoosh(level=.03){
    if(!ready())return;
    const t=actx.currentTime,src=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain();
    src.buffer=gritBuffer();src.loop=true;f.type="lowpass";f.frequency.setValueAtTime(240,t);f.frequency.linearRampToValueAtTime(520,t+1);f.frequency.linearRampToValueAtTime(220,t+2.2);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+1);g.gain.linearRampToValueAtTime(.0001,t+2.4);
    src.connect(f).connect(g).connect(actx.destination);src.start(t);src.stop(t+2.5);
  }
  return { noise, unlock, beep, voice, playFile, stopFile, talkStart, nextLine, backupBeep, migMig,
    step, rattle, bell, chime, scan, tap, whoosh };
})();
