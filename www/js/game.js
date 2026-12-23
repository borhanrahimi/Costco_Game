// game.js — runs the game: loads the map and characters, moves Preston,
// handles conversations, draws everything, and shows the menus.
// To change the store or the people, edit maps/ and characters/ instead.

(() => {
  const TS = Game.TS, SPEED = 200, TALK_RANGE = 56;
  // Foreshorten floor depth for a shallower three-quarter presentation.
  const DEPTH = .8;
  let VH=360, WORLD_VH=VH/DEPTH;
  const $ = id => document.getElementById(id);
  const touchUI=matchMedia("(pointer: coarse)");
  const canvas = $("game"), ctx = canvas.getContext("2d");
  let VW = 600;

  // ---------------------------------------------------------------- map
  const M = Game.map;
  if (!M) throw new Error("No map loaded. Check that maps/warehouse.js is listed in index.html.");
  const MW = Math.max(...M.tiles.map(r => r.length)), MH = M.tiles.length;
  const grid = M.tiles.map((row, i) => {
    if (row.length !== MW) console.warn(`Map row ${i} is ${row.length} squares wide, expected ${MW}. Filling the gap with wall.`);
    return row.padEnd(MW, "W").split("");
  });
  // Outdoor squares: flood-fill the open "X" ground from the map edge. The
  // two squares beside the building become sidewalk, the rest asphalt.
  const outdoor=new Uint8Array(MW*MH);
  {
    const queue=[];
    for(let x=0;x<MW;x++)queue.push([x,0],[x,MH-1]);
    for(let y=0;y<MH;y++)queue.push([0,y],[MW-1,y]);
    while(queue.length){
      const [x,y]=queue.pop();
      if(x<0||y<0||x>=MW||y>=MH||outdoor[y*MW+x]||grid[y][x]!=="X")continue;
      outdoor[y*MW+x]=1;queue.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
    }
    for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
      if(outdoor[y*MW+x]!==1)continue;
      let near=false;
      for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++){
        const c=grid[y+dy]?.[x+dx];
        if(c&&c!=="X"&&!outdoor[(y+dy)*MW+x+dx]){near=true;break;}
      }
      if(near)outdoor[y*MW+x]=2;
    }
  }
  const ground=(tx,ty)=>outdoor[ty*MW+tx];
  // Props (like the forklift) block the squares they cover.
  const props = (M.props || []).map(p => {
    const size=Tiles.PROPS[p.type] || { w:1,h:1 };
    return {...p,size:p.rotation === -90 ? {w:size.h,h:size.w}:size};
  });
  const propSolid = new Set();
  props.filter(p => p.solid !== false).forEach(p => { for (let y = 0; y < p.size.h; y++) for (let x = 0; x < p.size.w; x++) propSolid.add((p.x + x) + "," + (p.y + y)); });
  // Preston's Tacoma is parked nose-in by the exit crosswalk.
  const TRUCK=M.lot?.tacoma||{x:108,y:93};
  for(let y=TRUCK.y;y<TRUCK.y+4;y++)for(let x=TRUCK.x;x<TRUCK.x+2;x++)propSolid.add(x+","+y);
  const isSolid = (tx, ty) => tx < 0 || ty < 0 || tx >= MW || ty >= MH || Tiles.SOLID.has(grid[ty][tx]) || propSolid.has(tx + "," + ty);
  const isObject = c => Tiles.HEIGHT[c] > 0;

  // ---------------------------------------------------------------- people
  const P = Game.player || { name: "Preston", look: Outfit.forklift, voice: { pitch: 300 } };
  const playerLook = { ...Outfit.forklift, ...P.look };
  const SAVE_KEY = "prestons-shift-save-v1";

  function loadProgress(){
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      return saved && saved.version === 1 ? saved : null;
    } catch (e) {
      console.warn("Couldn't load shift progress:", e);
      return null;
    }
  }

  function saveProgress(force=false){
    if (!player || !npcs || (state === "title" && force!==true)) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        version: 1, shift: shift.s,
        player: { x: player.x, y: player.y, dir: player.dir },
        talked: npcs.filter(n => n.talked).map(n => n.name),
        driving: driving ? vehicles.indexOf(driving) : null,
        vehicles: vehicles.map(v => ({ x: v.px, y: v.py, dir: v.dir })),
        hotdogs,
        doneShown,
      }));
    } catch (e) {
      console.warn("Couldn't save shift progress:", e);
    }
  }

  // Turn whatever is in a character file into a list of { who, text, sound } lines.
  function readConversation(c){
    const raw = c.conversation || (c.line ? [c.line] : ["..."]);
    return raw.map(l => typeof l === "string" ? { who: c.name, text: l } : { who: l.who || c.name, text: l.text || "", sound: l.sound });
  }

  let player, npcs, stations, state = "title", talkedCount = 0, doneShown = false, hotdogs = 0, boostT = 0, boostKind = null;
  // Preston's random thoughts: a bubble over his head every so often.
  const THOUGHT_SHOW = 4, thoughtGap = () => 8 + Math.random() * 10;
  let thought = null, thoughtT = 5, lastThought = -1, queuedThoughts = [];
  let cold = false, coldTime = 0;
  let banterPhase="waiting", banterTime=4;
  const coldThoughts = [
    "it's cold NIGGA!!!",
  ];
  // Vehicles Preston can drive. While driving, the forklift rides on the player.
  const OPPOSITE = { up: "down", down: "up", left: "right", right: "left" };
  let vehicles = [], driving = null, reversing = false, beepT = 0;
  const cam = { x: 0, y: 0 };

  let windowStaff = [];
  // The pickup window speaks as the person working it, with their portrait and look.
  function staffFor(st){
    const w = st.action === "hotdog" && windowStaff.find(n => n.servesAt === "pickup");
    return w ? { name: w.name, role: w.role, portrait: w.portrait, look: w.look, staffName: w.name } : {};
  }
  function resetGame(saved = null){
    cold = false; coldTime = 0;banterPhase="waiting";banterTime=4;
    const st = M.start || { x: 2, y: 2, facing: "down" };
    player = { x: (st.x + .5) * TS, y: (st.y + 1) * TS - 2, dir: st.facing || "up", anim: 0, moving: false };
    npcs = Game.characters.map((c, i) => {
      const pos = c.position || { x: 2, y: 2 };
      if (isSolid(pos.x, pos.y)) console.warn(`${c.name} is standing inside something solid at x:${pos.x}, y:${pos.y}. Move them to a floor square.`);
      const px = (pos.x + .5) * TS, py = (pos.y + 1) * TS - 2;
      return {
        id: i, name: c.name, role: c.role || "", look: { ...Outfit.staff, ...(c.look || {}) }, portrait: c.portraitLarge || c.portrait || null,
        since: c.employeeSince || null,
        nameTag: c.nameTag !== false, angry: !!c.angry, wander: !!c.wander, voice: c.voice || {},
        dashSeconds: c.dashSeconds || 0, dashRoute: null, dashBubbleT: 0, patrol: c.patrol || null, patrolIndex: 1, patrolPause: c.patrolPause || 0, patrolWait: c.patrolPause || 0, banter: c.banter || null, bubble: null, walkSpeed: c.walkSpeed || 56,
        randomCalloutConversation: !!c.randomCalloutConversation,
        calloutRange: c.calloutRange || Infinity,
        callouts: c.callouts || null, calloutWait: 5+Math.random()*5,
        calloutTime: 0, lastCallout: -1,
        interactionRange: c.interactionRange || TALK_RANGE,
        servesAt: c.servesAt || null,
        conversationVariants: c.conversationVariants || null, lastConversation: -1,
        afterConversationThought: c.afterConversationThought || null,
        lines: readConversation(c),
        px, py, hx: px, hy: py, dir: pos.facing || "down", resumeFacing: c.resumeFacing && pos.facing,
        talked: false, anim: 0, moving: false, wt: 1 + Math.random() * 3, wdx: 0, wdy: 0, madT: 0,
      };
    });
    // Window staff (Alex at food court pickup) are drawn behind their counter, not on the floor.
    windowStaff = npcs.filter(n => n.servesAt);
    npcs = npcs.filter(n => !n.servesAt);
    stations = Game.stations.map((st, i) => {
      const pos = st.position || { x: 2, y: 2 };
      return { ...st, id: 100 + i, isStation: true, role: st.role || "", lines: readConversation(st),
               px: (pos.x + .5) * TS, py: (pos.y + 1) * TS, portrait: st.portrait || null, look: {},
               ...staffFor(st) };
    });
    hotdogs = 0; boostT = 0; boostKind = null; $("dogStat").hidden = true;
    thought = null; thoughtT = 5;queuedThoughts=[];
    vehicles = Game.vehicles.map(v => {
      const pos = v.position || { x: 2, y: 2 };
      return { ...v, px: (pos.x + .5) * TS, py: (pos.y + 1) * TS - 2, dir: pos.facing || "up" };
    });
    driving = null; reversing = false;
    talkedCount = 0; doneShown = false; talk.who = null;
    if (saved){
      // Restore parking positions before validating Preston's saved position.
      if (Array.isArray(saved.vehicles)) vehicles.forEach((v, i) => {
        const pos = saved.vehicles[i];
        if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y) || !OPPOSITE[pos.dir]) return;
        const previous = { px: v.px, py: v.py, dir: v.dir };
        v.px = pos.x; v.py = pos.y; v.dir = pos.dir;
        if (blocked(v.px, v.py, v)) Object.assign(v, previous);
      });
      if (Number.isInteger(saved.driving) && vehicles[saved.driving]){
        driving = vehicles[saved.driving];
        player.dir = driving.dir;
      }
      const sx = Number(saved.player?.x), sy = Number(saved.player?.y);
      if (Number.isFinite(sx) && Number.isFinite(sy) && !blocked(sx, sy, player)){
        player.x = sx; player.y = sy;
      } else driving = null;
      if (["up", "down", "left", "right"].includes(saved.player?.dir)) player.dir = saved.player.dir;
      const talked = new Set(Array.isArray(saved.talked) ? saved.talked : []);
      npcs.forEach(n => n.talked = talked.has(n.name));
      talkedCount = npcs.filter(n => n.talked).length;
      hotdogs = Number.isFinite(saved.hotdogs) ? Math.max(0, Math.floor(saved.hotdogs)) : 0;
      doneShown = !!saved.doneShown;
      $("dogs").textContent = hotdogs;
      $("dogStat").hidden = hotdogs === 0;
    }
    cam.x = player.x - VW/2; cam.y = player.y - WORLD_VH/2;
    updateHud();
  }

  // ---------------------------------------------------------------- collision
  const HB = 9;   // half the width of someone's feet
  // Ground footprint follows the body, wheels and forks, excluding roof height.
  function footprint(x, y, self){
    const vehicle = (self === player && driving) || vehicles.includes(self);
    if (!vehicle) return { l:x-HB, r:x+HB, t:y-12, b:y };
    const dir = self.dir;
    if (dir === "right") return { l:x-28, r:x+48, t:y-34, b:y+4 };
    if (dir === "left") return { l:x-48, r:x+28, t:y-34, b:y+4 };
    return { l:x-26, r:x+26, t:y-(dir === "up" ? 50 : 34), b:y+(dir === "down" ? 18 : 4) };
  }
  let staffAccess=false;
  function staffGate(x,y,self){
    const door=x===111&&(y===24||y===25)||x===113&&(y===35||y===36);
    if(x===111 && (self?.onBreak || self?.returning))return false;
    return door&&(self!==player||(!staffAccess&&player.x<x*TS));
  }
  function blocked(x, y, self){
    const box = footprint(x, y, self);
    const { l, r, t, b } = box;
    for (let ty = Math.floor(t/TS); ty <= Math.floor((b - .01)/TS); ty++)
      for (let tx = Math.floor(l/TS); tx <= Math.floor((r - .01)/TS); tx++)
        if (isSolid(tx, ty)||staffGate(tx,ty,self)) return true;
    const others = [...npcs.filter(n => n !== self), ...vehicles.filter(v => v !== self && v !== driving)];
    if (self !== player && self !== driving) others.push(player);
    for (const o of others){
      const ob = footprint(o === player ? o.x : o.px, o === player ? o.y : o.py, o);
      if (l < ob.r && r > ob.l && t < ob.b && b > ob.t) return true;
    }
    return false;
  }
  const getX = e => e === player ? e.x : e.px, getY = e => e === player ? e.y : e.py;
  function moveEntity(e, vx, vy, dt){
    const kx = e === player ? "x" : "px", ky = e === player ? "y" : "py";
    // Substeps prevent boosted movement from crossing narrow collision footprints.
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(vx*dt), Math.abs(vy*dt)) / 4));
    for (let i=0; i<steps; i++){
      const nx = e[kx] + vx*dt/steps; if (!blocked(nx, e[ky], e)) e[kx] = nx; else if (e !== player) return false;
      const ny = e[ky] + vy*dt/steps; if (!blocked(e[kx], ny, e)) e[ky] = ny; else if (e !== player) return false;
    }
    return true;
  }
  function faceToward(e, tx, ty){
    const dx = tx - getX(e), dy = ty - getY(e);
    e.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
  }

  // ---------------------------------------------------------------- conversations
  const talk = { who: null, idx: 0, typed: 0, fromFile: false };
  const curLine = () => talk.who.lines[talk.idx];

  function nearestNpc(){
    let best = null, bd = Infinity;
    if (driving) return null;
    for (const n of [...npcs, ...stations]){
      if(n.action==="hotdog"&&!shift.s.ticket)continue;
      // Measure distance to the closest screen across the entire kiosk bank.
      const x=n.action==="order"?Math.max(111.5*TS,Math.min(116.5*TS,player.x)):n.px;
      const d = Math.hypot(x - player.x, n.py - player.y);
      if (d < (n.interactionRange || TALK_RANGE) && d < bd){ bd = d; best = n; }
    }
    return best;
  }

  function showLine(){
    if(talk.who.angry)talk.who.madT=2;
    const line = curLine(), isPlayer = line.who === P.name;
    $("dName").textContent = line.who;
    $("dName").classList.toggle("player", isPlayer);
    $("dRole").textContent = line.who === talk.who.name ? talk.who.role : "";
    const speaker=isPlayer?P:line.who===talk.who.name?talk.who:npcs.find(n=>n.name===line.who);
    const pic=speaker?.portraitLarge||speaker?.portrait;
    const face=$("dFace");
    face.hidden=!!pic||!speaker||speaker.isStation;
    if(!face.hidden){
      const g=face.getContext("2d");
      g.fillStyle="#334859";g.fillRect(0,0,128,128);
      Sprites.person(g,64,258,"down",0,{...speaker.look,closeUp:true,headScale:1,widthScale:5.5,heightScale:5.5});
      face.setAttribute("aria-label",line.who);
    }
    // employees' names show as a name badge
    const speakerLook = isPlayer ? playerLook : (line.who === talk.who.name ? talk.who.look : {});
    const since = isPlayer ? P.employeeSince : (line.who === talk.who.name ? talk.who.since : null);
    $("dName").classList.toggle("badge", !!speakerLook.badge);
    $("dSince").textContent = speakerLook.badge && since ? `SINCE ${since}` : "";
    if (isPlayer) $("dRole").textContent = P.role || "";
    const img = $("dPortrait");
    if (pic){ img.src = pic; img.alt = line.who; img.hidden = false; } else img.hidden = true;
    $("dLine").textContent = "";
    talk.typed = 0;
    Sound.stopFile();
    talk.fromFile = !!(line.sound && Sound.playFile(line.sound));
  }

  function atTruck(){
    return !driving&&Math.abs(player.x/32-(TRUCK.x+1))<2.6&&Math.abs(player.y/32-(TRUCK.y+2.2))<3.4;
  }
  const tables=M.props.filter(p=>p.type==="breakTable");
  function canSit(){
    if(driving||talk.who||jobs.mounted()||home.active())return false;
    return tables.some(p=>shift.near(p.x+.5,p.y+.5,2.1))&&!nearestNpc();
  }
  // Staff cars in the lot. Open a door from the gap beside one and its owner is inside:
  // Borhan and Nick in their driver seats, Omar and Carlos in their passenger seats.
  // side is the way the door swings: +1 east (Altima driver), -1 west (passenger doors).
  const CAR_Y=93,carDoor={open:0,target:0,car:null};
  const CARS=[
    {who:"Borhan",x:99,gap:101,side:1,half:27,L:34,paint:"#dfe1dc",trim:"#b9bcb6",color:"#f0a01c",
      sfx:"SNIFF SNIFF...",intro:"Preston opens the driver's door. The Altima is spotless and smells great. Preston sniffs anyway.",paintDark:"#c9cbc6",title:"Borhan's white Altima",role:"On lunch • White Altima",lines:[
      [["P","Smells like Indian!"],["C","Shut the fuck up, bitch. I'm Persian, and my car smells clean."],["P","*sniff* ...Damn. It actually smells really good in here."],["C","I know. Now close my door."]],
      [["P","Smells like Indian!"],["C","Shut the fuck up, bitch. You're making that up."],["P","...Yeah, it smells like fresh laundry. I got nothing."],["C","Cleanest car in the lot. Close the door, you're letting the AC out."]],
      [["P","Smells like Indian!"],["C","Shut the fuck up, bitch. That's vanilla air freshener."],["P","Okay, okay. Your car's nicer than my Tacoma."],["C","Everybody's car is nicer than your Tacoma, TORTA LOVER."]],
      {grandpa:true,lines:[["P","Smells like Indian!"],["C","Shut the fuck up, bitch. My car smells amazing. You smell like a retirement home."],["P","It's called class, Borhan."],["C","It's called a grandpa outfit. Close my door, gramps."]]}]},
    {who:"Carlos",x:102,gap:101,side:-1,half:31,L:38,paint:"#26292e",trim:"#3a3f46",color:"#d32b2b",slam:true,
      sfx:"!!!",intro:"Preston opens the Mojave's passenger door. Carlos is already glaring.",paintDark:"#111316",title:"Carlos's black Gladiator Mojave",role:"Passenger seat • Black Gladiator",lines:[
      [["C","DON'T OPEN IT THAT WIDE! YOU'RE GONNA DING MY DOOR!"],["P","Bro, I opened it like two inches."],["C","TWO INCHES TOO MANY! CLOSE IT! GENTLY!"]],
      [["P","Damn, the Mojave's looking clean."],["C","DON'T TOUCH THE PAINT! I CAN SEE YOUR FINGERPRINT FROM HERE!"],["P","I didn't touch anything."],["C","YOU BREATHED ON IT! PRESTON!!!"]],
      [["P","Can I eat my torta in here?"],["C","NO FOOD IN THE GLADIATOR! NOT EVEN WATER!"],["P","It's wrapped, bro."],["C","GET THE HELL AWAY FROM MY JEEP!"]],
      {grandpa:true,lines:[["C","ARE THOSE GRANDPA SHOES ON MY RUNNING BOARD?!"],["P","They're suit shoes, bro. They're clean."],["C","I DON'T CARE IF THEY'RE BLESSED! GET 'EM OFF MY JEEP!"]]}]},
    {who:"Omar",x:105,gap:104,side:-1,half:26,L:33,paint:"#8b9298",trim:"#6e757b",color:"#2f74c8",
      sfx:"CREAK...",intro:"Preston opens the Jetta's passenger door. Omar is curled up in the seat.",paintDark:"#6f767c",title:"Omar's gray Jetta",role:"Passenger seat • Gray Jetta",lines:[
      [["P","Kid, why are you in the passenger seat of your own car?"],["C","Bro, I can't reach the pedals and eat at the same time."],["P","So you just... sit there?"],["C","It's called a lunch break, mijito. Close the door."]],
      [["P","Yo, is this your mom's Jetta?"],["C","It's MY Jetta, bro. I bought it myself."],["P","With what, your allowance?"],["C","With the money I didn't spend on pre-workout."]],
      {grandpa:true,lines:[["C","Why are you dressed like my abuelo?"],["P","These are suit shoes, kid. It's called class."],["C","It's called retirement, mijito."],["P","...Scoot over."]]}]},
    {who:"Nick",x:96,gap:98,side:1,half:29,L:38,paint:"#6f767d",trim:"#4d5359",color:"#b3262b",
      sfx:"VROOOM!",intro:"Preston opens the Corvette's door. Nick is in the driver's seat in his cowboy boots, revving it in park.",paintDark:"#565c62",title:"Nick's gray Corvette",role:"Driver's seat • Gray Corvette",lines:[
      [["P","Bro, why is the Corvette running? You're on break."],["C","Warming up the seats for my glutes, bro. Leg day."],["P","It's ninety degrees outside."],["C","LIGHTWEIGHT, BABY!"]],
      [["P","Is that a dumbbell in the passenger seat?"],["C","That's my passenger. Forty-five pounds of loyalty."],["P","Does it at least pay for gas?"],["C","It pays in GAINS, bro."]],
      [["P","How do you even drive this thing in cowboy boots?"],["C","Dual clutch, Preston. The boots stay on."],["P","Bro thinks he's in a country song."],["C","YEAH, BITCH! Now, you wanna upgrade to Executive?"]],
      [["P","Can I get a ride to In-N-Out?"],["C","Two seats, bro. Me and the dumbbell."],["P","You'd pick a dumbbell over me?"],["C","The dumbbell never skips leg day."]],
      {grandpa:true,lines:[["C","Bro, you look like you came here to buy a Buick."],["P","These are suit shoes, Nick. It's called class."],["C","Class is cowboy boots and gym shorts. Learn something."],["P","...Close your own door, then."]]}]},
  ];
  for(const c of CARS){c.hx=(c.x+1)*TS+c.side*c.half;c.hy=(CAR_Y+2)*TS+22;c.next=-1;}
  let shakeT=0,lastStride=-1;
  // Background sound: PA chimes and scanner beeps inside, cars rolling past outside.
  const amb={chime:35+Math.random()*30,scan:2,car:4};
  function ambience(dt){
    if(state!=="play"||home.active())return;
    if(outside()){
      if((amb.car-=dt)<=0){
        amb.car=3+Math.random()*5;
        const px=player.x/TS,py=player.y/TS;
        const near=lotLife?.cars.find(c=>c.wait<=0&&c.speed>1&&c.x!=null&&Math.hypot(c.x-px,c.y-py)<9);
        if(near)Sound.whoosh(.035*(1-Math.hypot(near.x-px,near.y-py)/10));
      }
      return;
    }
    if((amb.chime-=dt)<=0){amb.chime=50+Math.random()*50;Sound.chime();}
    // The register bank sits around x 95–105, y 33–47.
    const px=player.x/TS,py=player.y/TS,lanes=px>88&&px<110&&py>30&&py<50;
    if(lanes&&(amb.scan-=dt)<=0){amb.scan=.8+Math.random()*2.4;Sound.scan();}
  }
  // Whose car is whose: a bobbing name tag with an arrow pointing down at each crew car.
  const LABEL_COLORS={Preston:"#2f7d4a",Nick:"#8a5a2b"};
  for(const c of CARS)LABEL_COLORS[c.who]=c.color;
  function drawCarLabels(t){
    for(const c of M.lot?.crewCars||[]){
      const x=(c.x+1)*TS,tip=c.y*TS-8+Math.round(Math.sin(t*2.4+c.x)*2.5),col=LABEL_COLORS[c.who]||"#23536b";
      ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x-7,tip-11);ctx.lineTo(x+7,tip-11);ctx.lineTo(x,tip);ctx.closePath();ctx.fill();
      ctx.strokeStyle="#ffffffcc";ctx.lineWidth=1.5;ctx.stroke();
      Sprites.nameTag(ctx,c.who.toUpperCase(),x,tip-19,col);
    }
  }
  function nearCar(){
    if(driving||talk.who||jobs.mounted()||home.active())return null;
    const y=player.y/TS;if(y<CAR_Y-.4||y>CAR_Y+3.2)return null;
    const here=CARS.filter(c=>Math.abs(player.x/TS-(c.gap+.5))<.9);
    if(here.length<2)return here[0]||null;
    // One gap serves two doors: go by which way Preston is facing.
    const pick=player.dir==="left"?1:player.dir==="right"?-1:0;
    return here.find(c=>c.side===pick)||here.sort((a,b)=>Math.abs(a.hx-player.x)-Math.abs(b.hx-player.x))[0];
  }
  function openCar(c){
    const b=npcs.find(n=>n.name===c.who)||{look:{}};
    const plain=c.lines.filter(v=>Array.isArray(v)),grandpa=c.lines.find(v=>v.grandpa);
    let lines;
    if(grandpa&&playerLook.dressShoes&&!c.saidGrandpa){c.saidGrandpa=true;lines=grandpa.lines;}
    else{c.next=(c.next+1)%plain.length;lines=plain[c.next];}
    // Step back so the door can swing open, then lean in: the camera moves inside the car.
    player.x=(c.gap+.5)*TS;player.y=(CAR_Y+1.75)*TS;player.dir=c.side>0?"left":"right";player.moving=false;
    carDoor.car=c;carDoor.open=1;carDoor.target=1;
    queuedThoughts=[];Input.reset();
    Sound.beep(196,.06);setTimeout(()=>Sound.beep(147,.05),70);
    carScene.start(c,lines.map(([w,text])=>({who:w==="P"?P.name:c.who,text})),b.look);
  }
  function closeCar(c){
    carDoor.car=c;carDoor.target=0;
    const b=npcs.find(n=>n.name===c.who);if(b)shift.greet(b);
    if(c.slam){carDoor.open=.3;shakeT=.4;toast("Carlos slammed his own door. Gently.");}
    saveProgress();
  }
  function drawCarDoor(t){
    const a=carDoor.open,c=carDoor.car;if(!c||a<.02)return;
    const L=c.L,hx=c.hx,hy=c.hy,s=c.side,x0=s>0?hx-24:hx;
    const owner=npcs.find(p=>p.name===c.who)||{look:{}};
    // The open doorway: dark interior, the seat, and the owner sitting in it.
    ctx.save();
    ctx.beginPath();ctx.rect(x0,hy-L,24,L);ctx.clip();
    ctx.fillStyle="#1f2329";ctx.fillRect(x0,hy-L,24,L);
    ctx.fillStyle=c.slam?"#2d2f33":"#454a53";ctx.fillRect(s>0?hx-21:hx+6,hy-L+6,15,L-8);
    ctx.globalAlpha=Math.min(1,a*1.6);
    Sprites.person(ctx,hx-s*12,hy+10,s>0?"right":"left",0,owner.look);
    ctx.restore();
    // The door panel swings out on its front hinge.
    ctx.save();ctx.translate(hx,hy);ctx.scale(s,1);ctx.rotate(a);
    ctx.fillStyle="#00000040";ctx.fillRect(2,-L+3,7,L);
    ctx.fillStyle=c.paint;ctx.fillRect(0,-L,6,L);
    ctx.fillStyle=c.trim;ctx.fillRect(4,-L,2,L);
    ctx.fillStyle="#3b4148";ctx.fillRect(-3,-L+2,3,L-4);
    ctx.fillStyle="#8fa6b8";ctx.fillRect(1,-L+4,3,13);
    ctx.fillStyle="#5d6268";ctx.fillRect(5,-L+20,2,5);
    ctx.restore();
  }
  function action(){
    if(state==="break"){breakRoom.next();return;}
    if(state==="car"){carScene.next();return;}
    if (state !== "play") return;
    if(home.active()){
      // Stopped on the road: Space gets out of the Tacoma instead of honking.
      if(home.road()&&home.p.speed===0&&!home.p.parking){exitTruck();return;}
      home.use();return;
    }
    if(!talk.who&&!driving&&!staffAccess&&(shift.near(110,24,2)||shift.near(112,35,2))){
      staffAccess=shift.s.badged=true;toast("Employee badge accepted");saveProgress();return;
    }
    if(!talk.who&&!story.active()&&jobs.mounted()){
      jobs.park();toast("Equipment parked • Walk back to it and press F to get back on");Sound.beep(330,.08);return;
    }
    if(canSit()){breakRoom.start();return;}
    {const c=!nearestNpc()&&nearCar();if(c){openCar(c);return;}}
    if(!talk.who&&atTruck()){home.drive(true);return;}
    if (talk.who){
      if (talk.typed < curLine().text.length){ talk.typed = curLine().text.length; return; }
      if (talk.idx < talk.who.lines.length - 1){ talk.idx++; showLine(); Sound.nextLine(); return; }
      closeTalk(); return;
    }
    if (driving){ hopOff(); return; }
    const n = nearestNpc(), v = nearestVehicle();
    if (v && (!n || Math.hypot(v.px - player.x, v.py - player.y) < Math.hypot(n.px - player.x, n.py - player.y))){ hopOn(v); return; }
    if (!n) return;
    if(n.action==="order"&&shift.s.ticket){
      toast("Order "+shift.s.ticket+" • Collect at the left window");return;
    }
    if(n.action==="order"){foodCourt.open();return;}
    if(n.action==="hotdog"){
      $("toast").hidden=true;
      const tray=(shift.s.tray||["combo"]).map(id=>foodCourt.items.get(id)).filter(Boolean);
      n.lines=[{who:n.name,text:"Order "+shift.s.ticket+"! Here's your "+foodCourt.names(tray)+"."},{who:n.name,text:tray.some(it=>it.id==="combo")?"Drinks are at the fountain. Enjoy!":"Enjoy, and have a good shift!"}];
    }
    if(n.conversationVariants?.length){
      let index=Math.floor(Math.random()*n.conversationVariants.length);
      if(index===n.lastConversation && n.conversationVariants.length>1)index=(index+1)%n.conversationVariants.length;
      n.lastConversation=index;n.lines=readConversation({name:n.name,conversation:n.conversationVariants[index]});
    }
    if(n.randomCalloutConversation && n.callouts?.length){
      let index=Math.floor(Math.random()*n.callouts.length);
      if(index===n.lastCallout && n.callouts.length>1)index=(index+1)%n.callouts.length;
      n.lastCallout=index;n.lines=[{who:n.name,text:n.callouts[index]}];
      n.bubble=null;n.calloutTime=0;n.calloutWait=8+Math.random()*8;
    }
    const script=story.lines(n);
    if(script){
      n.originalLines=n.lines;
      n.lines=script.map((text,i)=>({who:i===1?P.name:n.name,text}));
    }
    if(!script&&n.name==="Borhan"&&shift.s.peachFuzz){
      n.originalLines=n.lines;
      n.lines=[...n.lines,{who:"Borhan",text:"That mustache looks good on you, Preston!"},{who:"Preston",text:Math.random()<.5?"Thanks. I named the middle one after you.":"Careful. If I smile too hard I lose the third one."}];
      blush=3;
    }
    const extra=script||n.originalLines?null:shift.extra(n);
    if(extra&&!n.randomCalloutConversation){
      n.originalLines=n.lines;
      n.lines=[...n.lines,{who:n.name,text:extra}];
    }
    queuedThoughts=[];
    talk.who = n; talk.idx = 0;
    faceToward(n, player.x, player.y);
    faceToward(player, n.px, n.py);
    n.moving = false;
    Input.reset();
    showLine();
    $("dialog").hidden = false; $("keyhint").hidden = true;
    Sound.talkStart();
    if (!n.talked && !n.isStation){ n.talked = true; talkedCount++; updateHud(); }
    saveProgress();
  }

  function nearestVehicle(){
    if (driving) return null;
    let best = null, bd = TALK_RANGE + 8;
    for (const v of vehicles){ const d = Math.hypot(v.px - player.x, v.py - player.y); if (d < bd){ bd = d; best = v; } }
    return best;
  }
  function hopOn(v){
    if (blocked(v.px, v.py, v)){ toast("The forklift needs clear space before boarding."); return; }
    Input.reset();
    driving = v; reversing = false;
    player.x = v.px; player.y = v.py; player.dir = v.dir;
    toast(`${P.name} hops on the ${v.name.toLowerCase()}. Press E / TALK again to hop off.`);
  }
  function hopOff(){
    const v = driving;
    // Step off to the side if there's room, otherwise out the back or front.
    const box = footprint(player.x, player.y, player);
    const spots = [[box.l-player.x-HB-2,0], [box.r-player.x+HB+2,0], [0,box.b-player.y+14], [0,box.t-player.y-2]];
    v.px = player.x; v.py = player.y; v.dir = player.dir;
    driving = null;
    const spot = spots.find(([dx, dy]) => !blocked(player.x + dx, player.y + dy, player));
    if (!spot){ driving = v; toast("No room to hop off here!"); return; }
    player.x += spot[0]; player.y += spot[1];
    reversing = false;
    Input.reset();
    saveProgress();
  }

  let toastTimer = null;
  function toast(msg){
    const el = $("toast"); el.textContent = msg; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.hidden = true, 3500);
  }

  function closeTalk(){
    $("dialog").hidden = true;
    const who = talk.who;
    talk.who = null;
    if(who?.resumeFacing)who.dir=who.resumeFacing;
    if(who?.originalLines){who.lines=who.originalLines;delete who.originalLines;}
    if(who&&who.action!=="order")shift.greet(who);
    if(who?.afterConversationThought){
      queuedThoughts=Array.isArray(who.afterConversationThought)?[...who.afterConversationThought]:[who.afterConversationThought];
      thought=queuedThoughts.shift();thoughtT=THOUGHT_SHOW;
    }
    if (who && who.isStation && who.action === "hotdog"){
      const ticket=shift.s.ticket,got=foodCourt.collect(),dogs=got.filter(it=>it.id==="combo").length;
      delete shift.s.ticket;
      Sound.beep(523, 0.08); setTimeout(() => Sound.beep(659, 0.08), 90); setTimeout(() => Sound.beep(784, 0.12), 180);
      if(dogs){
        hotdogs+=dogs;
        $("dogs").textContent = hotdogs; $("dogStat").hidden = false;
        boostT = who.boostSeconds || 15; boostKind = "hotdog";
        toast(got.length>1?foodCourt.names(got)+" • Speed boost!" : `${hotdogs === 1 ? "Hot dog" : hotdogs + " hot dogs"} eaten! ${who.afterwards || ""}`);
      }else if(got.some(it=>it.boost==="energy")){
        boostT = 30; boostKind = "energy";
        toast("Order "+ticket+" • Mocha freeze kicks in. Energy boost!");
      }else toast("Order "+ticket+" • "+foodCourt.names(got)+". Energy restored!");
      errands.collected(got);
    }
    if (who && who.isStation && who.action === "energyDrink"){
      boostT = who.boostSeconds || 30; boostKind = "energy";
      Sound.beep(659, 0.08); setTimeout(() => Sound.beep(784, 0.08), 90); setTimeout(() => Sound.beep(988, 0.14), 180);
      toast(who.afterwards || "Energy boost!");
    }
    Sound.stopFile();
    setState("play");
    if (talkedCount === npcs.length && npcs.length && !doneShown){
      doneShown = true;
      $("doneText").textContent = `All ${npcs.length} people on shift got a hello from ${P.name}. You can keep walking around.`;
      setState("done");
    }
    if(who)story.finishTalk(who);
    saveProgress();
  }

  // Cashiers and runners take walkable routes, including around parked equipment.
  function walkingRoute(n,target){
    if(blocked((target.x+.5)*TS,(target.y+1)*TS-2,n))return null;
    const sx=Math.floor(n.px/TS),sy=Math.floor((n.py-2)/TS);
    const queue=[[sx,sy]],previous=new Map([[sx+","+sy,null]]);
    for(let i=0;i<queue.length;i++){
      const [x,y]=queue[i];
      if(x===target.x && y===target.y){
        const route=[];let key=x+","+y;
        while(previous.get(key)!==null){
          const [rx,ry]=key.split(",").map(Number);route.push({x:(rx+.5)*TS,y:(ry+1)*TS-2});key=previous.get(key);
        }
        return route.reverse();
      }
      for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
        const nx=x+dx,ny=y+dy,key=nx+","+ny;
        if(nx<0||ny<0||nx>=MW||ny>=MH||previous.has(key)||blocked((nx+.5)*TS,(ny+1)*TS-2,n))continue;
        previous.set(key,x+","+y);queue.push([nx,ny]);
      }
    }
    return null;
  }

  function updateDash(n,dt){
    n.dashBubbleT=Math.max(0,n.dashBubbleT-dt);
    n.bubble=n.dashBubbleT>0?"Mig mig!":null;
    n.moving=false;
    if(n.patrolWait>0){n.patrolWait=Math.max(0,n.patrolWait-dt);return;}
    if(!n.dashRoute){
      n.dashRoute=walkingRoute(n,n.patrol[n.patrolIndex]);
      if(!n.dashRoute || !n.dashRoute.length){n.dashRoute=null;n.patrolWait=1;return;}
      n.dashSpeed=n.dashRoute.length*TS/n.dashSeconds;
      n.dashBubbleT=.8;n.bubble="Mig mig!";
      const front=M.frontSoundArea;
      const inFront=(x,y)=>front && x>=front.x*TS && x<(front.x+front.w)*TS &&
        y>=front.y*TS && y<(front.y+front.h)*TS;
      if(inFront(player.x,player.y) && inFront(n.px,n.py))Sound.migMig();
    }
    if(!followRoute(n,dt,n.dashRoute,n.dashSpeed)){n.dashRoute=null;n.patrolWait=.5;return;}
    if(!n.dashRoute.length){n.dashRoute=null;n.patrolIndex=(n.patrolIndex+1)%n.patrol.length;n.patrolWait=n.patrolPause;n.moving=false;}
  }

  function followRoute(n,dt,route,speed){
    let budget=speed*dt;
    while(budget>0 && route.length){
      const target=route[0],dx=target.x-n.px,dy=target.y-n.py,d=Math.hypot(dx,dy);
      if(d<.01){route.shift();continue;}
      const travel=Math.min(budget,d),bx=n.px,by=n.py;
      n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");
      const moved=moveEntity(n,dx/d*travel/dt,dy/d*travel/dt,dt);
      const actual=Math.hypot(n.px-bx,n.py-by);n.anim+=actual;n.moving ||= actual>0;budget-=travel;
      if(!moved)return false;
      if(travel>=d)route.shift();
    }
    return true;
  }

  // Breaks are derived from the saved clock, independent of Preston's job.
  // As with other NPCs, rebuild positions on load instead of saving a path.
  const breakSpot={x:115,y:24};
  function updateBreaks(dt,restoring=false){
    for(const {person:n,start,end} of shift.cashiers){
      const due=shift.s.minutes>=start && shift.s.minutes<end;
      if(n.onBreak!==due){
        n.returning=!!n.onBreak && !due;
        n.onBreak=due;
        n.breakRoute=null;n.retryIn=0;
        if(due && n.chatting)endChat();
        if(due && restoring){
          const x=(breakSpot.x+.5)*TS,y=(breakSpot.y+1)*TS-2;
          if(!blocked(x,y,n)){n.px=x;n.py=y;n.dir="left";n.breakRoute=[];}
        }
      }
      if(!n.onBreak && !n.returning)continue;
      n.moving=false;n.bubble=null;
      if(talk.who===n || !dt || (n.retryIn-=dt)>0)continue;
      if(!n.breakRoute){
        const dest=due?breakSpot:{x:Math.floor(n.hx/TS),y:Math.floor(n.hy/TS)};
        n.breakRoute=walkingRoute(n,dest);
        // A turn interrupted on the last tile can leave us short of its center.
        if(n.breakRoute && !n.breakRoute.length)n.breakRoute.push({x:(dest.x+.5)*TS,y:(dest.y+1)*TS-2});
      }
      if(!n.breakRoute || !followRoute(n,dt,n.breakRoute,210)){
        n.breakRoute=null;n.retryIn=.5;continue;
      }
      if(!n.breakRoute.length){
        n.moving=false;n.returning=false;n.dir="left";
      }
    }
  }

  // Cashiers meet in the gap between their registers, trade lines, then return.
  function updateBanter(dt){
    const a=npcs.find(n=>n.banter), b=a && npcs.find(n=>n.name===a.banter.partner);
    if(!a || !b)return;
    a.banterActor=b.banterActor=true;
    const walkTo=(n,x,y)=>{
      const dx=x-n.px,dy=y-n.py,d=Math.hypot(dx,dy);
      if(d<1)return true;
      n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");
      const bx=n.px,by=n.py,s=Math.min(48,d/dt);
      moveEntity(n,dx/d*s,dy/d*s,dt);
      n.anim+=Math.hypot(n.px-bx,n.py-by);n.moving=n.px!==bx||n.py!==by;
      return Math.hypot(x-n.px,y-n.py)<1;
    };
    if(a.onBreak || b.onBreak || a.returning || b.returning){
      banterPhase="waiting";banterTime=4;
      for(const n of [a,b]){
        if(n.onBreak || n.returning)continue;
        n.moving=false;n.bubble=null;
        if(n!==talk.who && !n.chatting && walkTo(n,n.hx,n.hy))n.dir="left";
      }
      return;
    }
    a.moving=b.moving=false;a.bubble=b.bubble=null;
    if(talk.who===a || talk.who===b)return;
    if(banterPhase==="waiting"){
      banterTime-=dt;if(banterTime<=0)banterPhase="approach";
    }else if(banterPhase==="approach"){
      const x=(a.hx+b.hx)/2,y=(a.hy+b.hy)/2;
      const arrivedA=walkTo(a,x,y+13),arrivedB=walkTo(b,x,y-13);
      if(arrivedA && arrivedB){banterPhase="speaking";banterTime=0;}
    }else if(banterPhase==="speaking"){
      faceToward(a,b.px,b.py);faceToward(b,a.px,a.py);
      banterTime+=dt;
      if(banterTime<3)a.bubble=a.banter.line;
      else if(banterTime<6)b.bubble=a.banter.reply;
      else banterPhase="returning";
    }else{
      const arrivedA=walkTo(a,a.hx,a.hy),arrivedB=walkTo(b,b.hx,b.hy);
      if(arrivedA && arrivedB){banterPhase="waiting";banterTime=12;}
    }
  }

  // Coworkers chatting with each other (js/chatter.js) while Preston is close enough to see.
  const chat={now:null,wait:6,last:{}};
  const LINE_SECONDS=3.2;
  function endChat(){
    for(const n of chat.now?.people||[]){n.chatting=false;n.bubble=null;}
    chat.now=null;chat.wait=10+Math.random()*8;
  }
  function updateChatter(dt){
    const nearPreston=(a,b)=>Math.hypot((a.px+b.px)/2-player.x,(a.py+b.py)/2-player.y)<7*TS;
    if(chat.now){
      const c=chat.now,[a,b]=c.people;
      if(state!=="play"||talk.who===a||talk.who===b||!npcs.includes(a)||!npcs.includes(b)||!nearPreston(a,b)){endChat();return;}
      c.t+=dt;
      const i=Math.floor(c.t/LINE_SECONDS);
      if(i>=c.lines.length){endChat();return;}
      const [who,text]=c.lines[i],speaker=who===a.name?a:b,other=speaker===a?b:a;
      speaker.bubble=text;other.bubble=null;
      faceToward(a,b.px,b.py);faceToward(b,a.px,a.py);
      if(i!==c.line){c.line=i;Sound.voice(speaker.voice);if(speaker.angry)speaker.madT=2;}
      if(a.banterActor||b.banterActor)banterTime=Math.max(banterTime,4);  // hold the cashier walk-over
      return;
    }
    if(state!=="play"||talk.who||(chat.wait-=dt)>0)return;
    const options=[];
    for(const entry of window.Chatter||[]){
      const [a,b]=entry.pair.map(name=>npcs.find(n=>n.name===name));
      if(!a||!b||a.chatting||b.chatting||a.onBreak||b.onBreak||a.returning||b.returning)continue;
      if((a.banterActor||b.banterActor)&&banterPhase!=="waiting")continue;
      if(Math.hypot(a.px-b.px,a.py-b.py)>7*TS||!nearPreston(a,b))continue;
      const list=entry.exchanges.map(e=>Array.isArray(e)?{lines:e}:e).filter(e=>!e.grandpa||playerLook.dressShoes);
      if(list.length)options.push({entry,a,b,list});
    }
    if(!options.length){chat.wait=2;return;}
    const o=options[Math.floor(Math.random()*options.length)],key=o.entry.pair.join("+");
    let k=Math.floor(Math.random()*o.list.length);
    if(o.list.length>1&&k===chat.last[key])k=(k+1)%o.list.length;
    chat.last[key]=k;
    // Suit-shoe jokes land first the first time Preston shows up in them.
    const grandpa=o.list.find(e=>e.grandpa);
    const pick=grandpa&&!chat.last[key+"g"]?(chat.last[key+"g"]=true,grandpa):o.list[k];
    o.a.chatting=o.b.chatting=true;o.a.moving=o.b.moving=false;
    chat.now={people:[o.a,o.b],lines:pick.lines,t:0,line:-1};
  }

  // ---------------------------------------------------------------- update
  function outside(){
    return home.active()?!["inside","gym","diner"].includes(home.p.place):player.y>87*TS||player.x>130*TS||
      (player.x>111*TS&&player.x+player.y>199*TS);
  }
  function step(dt){
    blush=Math.max(0,blush-dt);
    carDoor.open+=(carDoor.target-carDoor.open)*Math.min(1,dt*(carDoor.target?7:9));
    shakeT=Math.max(0,shakeT-dt);
    home.atmosphere(dt,outside());
    updateBreaks(dt);
    if(home.active()){
      home.step(dt);
      if(!home.active()){
        // Step out beside the Tacoma: the gap by the island, then the fire lane.
        for(const [x,y] of [[110,95],[110,94],[110,96],[109,91],[116,86]]){
          if(!blocked((x+.5)*TS,(y+1)*TS-2,player)){
            player.x=(x+.5)*TS;player.y=(y+1)*TS-2;break;
          }
        }
        cam.x=player.x-VW/2;cam.y=player.y-WORLD_VH/2;saveProgress();
      }
      return;
    }
    staffAccess=!!shift.s.badged;
    lotLife?.step(dt);
    const startX=player.x,startY=player.y;
    const k = Input.keys, st = Input.stick;
    let mx = (k.right?1:0) - (k.left?1:0), my = (k.down?1:0) - (k.up?1:0);
    if (st.id !== null && Math.hypot(st.dx, st.dy) > 0.18){ mx = st.dx; my = st.dy; }
    if (talk.who) mx = my = 0;
    const m = Math.hypot(mx, my);
    if (m > 1){ mx /= m; my /= m; }
    player.moving = m > 0.05;
    if (player.moving){
      const dir = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? "right" : "left") : (my > 0 ? "down" : "up");
      // On the forklift, pushing opposite the forks backs it up instead of turning around.
      reversing = !!driving && dir === OPPOSITE[player.dir];
      if (!reversing){
        const oldDir = player.dir;
        player.dir = dir;
        if (driving && blocked(player.x, player.y, player)) player.dir = oldDir;
        if (driving && player.dir!==oldDir) throttle=Math.min(throttle,.35);
      }
      const bx = player.x, by = player.y;
      const boost = boostT > 0 ? (boostKind === "energy" ? 3 : 1.6) : 1;
      // Limit directional changes and acceleration while the truck is loaded.
      const power=driving?(shift.s.battery===0 ? .25 : shift.loaded() ? .7 : 1):shift.s.energy===0 ? .65 : 1;
      if(driving){
        const vertical=["up","down"].includes(player.dir);
        if(vertical)mx=0;else my=0;
        throttle=Math.min(1,throttle+dt*3);
      }
      const pushing=jobs.mounted()&&!story.active();
      const spd = SPEED * power * (driving?throttle:pushing ? .62 : shift.cartCount()?1-.04*shift.cartCount():boost) * (driving ? (driving.speed || 1.5) * (reversing ? .6 : 1) : 1);
      moveEntity(player, mx*spd, my*spd, dt);
      player.anim += Math.hypot(player.x - bx, player.y - by);
      // One footstep per stride (every second walk frame); carts rattle along with them.
      const stride=Math.floor(player.anim/20);
      if(stride!==lastStride){
        lastStride=stride;
        if(!driving&&!pushing&&!home.active())Sound.step(outside());
        if(shift.cartCount()&&stride%2===0)Sound.rattle(shift.cartCount());
      }
    }
    ambience(dt);

    const traveled=Math.hypot(player.x-startX,player.y-startY);
    if(!player.moving)throttle=0;
    if(driving&&player.moving&&throttle>.7&&traveled===0){shift.crash();throttle=0;}
    if(!talk.who){shift.tick(dt,traveled);floor.tick(dt);if(shift.jobsOn())jobs.tick();}
    const wasCold = cold;
    cold = (M.coldRooms || []).some(room =>
      player.x >= room.x*TS && player.x < (room.x+room.w)*TS &&
      player.y-2 >= room.y*TS && player.y-2 < (room.y+room.h)*TS);
    coldTime = cold ? coldTime + dt : 0;
    if(cold !== wasCold){
      queuedThoughts=[];
      thought = cold ? coldThoughts[0] : null;
      thoughtT = cold ? THOUGHT_SHOW : thoughtGap();
      if(cold && !talk.who) toast(`${P.name}: "${coldThoughts[0]}"`);
    }
    const thoughts = cold ? coldThoughts : (P.thoughts || []);
    if (talk.who) thought = null;
    else if (chat.now && !cold){ thought = null; thoughtT = Math.max(thoughtT, 4); }  // let coworkers' bubbles read
    else if (thoughts.length && (thoughtT -= dt) <= 0){
      if (thought){ thought = queuedThoughts.shift() || null; thoughtT = thought ? THOUGHT_SHOW : thoughtGap(); }
      else {
        let i = Math.floor(Math.random() * thoughts.length);
        if (thoughts.length > 1 && i === lastThought) i = (i + 1) % thoughts.length;
        lastThought = i; thought = thoughts[i]; thoughtT = THOUGHT_SHOW;
      }
    }
    if (driving){
      driving.px = player.x; driving.py = player.y; driving.dir = player.dir;
      if (player.moving && reversing){ if ((beepT -= dt) <= 0){ Sound.backupBeep(); beepT = .5; } }
      else beepT = 0;
    }
    if (boostT > 0){ boostT -= dt; if (boostT <= 0){ boostT = 0; boostKind = null; } }
    updateBanter(dt);
    updateChatter(dt);
    for (const n of npcs){
      if(n.angry){
        const conversing=n===talk.who || (talk.who && curLine().who===n.name) ||
          (n.banterActor && banterPhase==="speaking") || (n.chatting && n.bubble);
        n.madT=conversing?2:Math.max(0,n.madT-dt);
      }
      if(n.chatting){n.moving=false;continue;}
      if(n.banterActor)continue;
      if(n.callouts && n.callouts.length){
        if(Math.hypot(n.px-player.x,n.py-player.y)>n.calloutRange){
          n.bubble=null;n.calloutTime=0;
        }else if(talk.who){
          n.bubble=null;n.calloutTime=0;
        }else if(n.calloutTime>0){
          n.calloutTime=Math.max(0,n.calloutTime-dt);
          if(n.calloutTime===0)n.bubble=null;
        }else if((n.calloutWait-=dt)<=0){
          let index=Math.floor(Math.random()*n.callouts.length);
          if(index===n.lastCallout && n.callouts.length>1)index=(index+1)%n.callouts.length;
          n.lastCallout=index;n.bubble=n.callouts[index];n.calloutTime=4;
          n.calloutWait=8+Math.random()*8;
          if(Math.hypot(n.px-player.x,n.py-player.y)<600)Sound.voice(n.voice);
        }
        if(n.calloutTime>0){n.moving=false;continue;}
      }
      if (!n.wander || n === talk.who){ n.moving = false; continue; }
      if (Math.hypot(n.px - player.x, n.py - player.y) < 52){ n.moving = false; faceToward(n, player.x, player.y); continue; }
      if(n.dashSeconds){updateDash(n,dt);continue;}
      if(n.patrol && n.patrol.length>1){
        if(n.patrolWait>0){n.patrolWait=Math.max(0,n.patrolWait-dt);n.moving=false;continue;}
        const target=n.patrol[n.patrolIndex];
        const dx=(target.x+.5)*TS-n.px, dy=(target.y+1)*TS-2-n.py;
        const distance=Math.hypot(dx,dy);
        if(distance<2){n.patrolIndex=(n.patrolIndex+1)%n.patrol.length;n.moving=false;n.patrolWait=n.patrolPause;continue;}
        n.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up");
        const bx=n.px, by=n.py, speed=Math.min(n.walkSpeed,distance/dt);
        const moved=moveEntity(n,dx/distance*speed,dy/distance*speed,dt);
        n.anim+=Math.hypot(n.px-bx,n.py-by);n.moving=n.px!==bx||n.py!==by;
        if(!moved)n.patrolIndex=(n.patrolIndex+1)%n.patrol.length;
        continue;
      }
      n.wt -= dt;
      if (n.wt <= 0){
        if (n.moving || Math.random() < .4){ n.moving = false; n.wt = 1.5 + Math.random()*2.5; }
        else {
          const ax = n.hx - n.px, ay = n.hy - n.py;
          const dirs = Math.hypot(ax, ay) > 56
            ? [Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? "right" : "left") : (ay > 0 ? "down" : "up")]
            : ["up","down","left","right"];
          n.dir = dirs[Math.floor(Math.random()*dirs.length)];
          n.wdx = n.dir === "right" ? 1 : n.dir === "left" ? -1 : 0;
          n.wdy = n.dir === "down" ? 1 : n.dir === "up" ? -1 : 0;
          n.moving = true; n.wt = .5 + Math.random()*1.2;
        }
      }
      if (n.moving){
        const bx = n.px, by = n.py;
        if (!moveEntity(n, n.wdx*n.walkSpeed, n.wdy*n.walkSpeed, dt)){ n.moving = false; n.wt = 1; }
        n.anim += Math.hypot(n.px - bx, n.py - by);
      }
    }

    // typewriter + voice blips
    if (talk.who){
      const text = curLine().text;
      if (talk.typed < text.length){
        const before = Math.floor(talk.typed);
        talk.typed = Math.min(text.length, talk.typed + dt * 48);
        const now = Math.floor(talk.typed);
        if (now !== before){
          $("dLine").textContent = text.slice(0, now);
          if (!talk.fromFile && now % 3 === 0){
            const who = curLine().who;
            const speaker = who === P.name ? P : who === talk.who.name ? talk.who : (npcs.find(n => n.name === who) || talk.who);
            Sound.voice(speaker.voice);
          }
        }
      } else $("dLine").textContent = text;
    }

    // Center the two faces in the open space above the dialogue panel.
    const partner=talk.who;
    const midX=partner?(player.x+partner.px)/2:player.x;
    const midY=partner?(player.y+partner.py)/2-40:player.y-24;
    const lift=partner?WORLD_VH*(VW<400?.14:.18)/conversationZoom():0;
    const tx=midX-VW/2,ty=midY+lift-WORLD_VH/2;
    cam.x += (tx - cam.x) * Math.min(1, dt*8);
    cam.y += (ty - cam.y) * Math.min(1, dt*8);

    const nearbyNpc = nearestNpc(), nearbyVehicle = nearestVehicle();
    const enter = nearbyVehicle && (!nearbyNpc || Math.hypot(nearbyVehicle.px-player.x, nearbyVehicle.py-player.y) < Math.hypot(nearbyNpc.px-player.x, nearbyNpc.py-player.y));
    const sit=canSit();
    const car=!nearbyNpc&&nearCar();
    const available = !!(sit || car || atTruck() || talk.who || driving || nearbyNpc || nearbyVehicle);
    const label = sit ? "SIT" : talk.who ? "NEXT" : driving ? "EXIT" : atTruck() ? "DRIVE" : enter ? "ENTER" : car ? "OPEN" : "TALK";
    $("talkBtn").textContent = label;
    $("talkBtn").setAttribute("aria-label", label);
    $("talkBtn").classList.toggle("ready", available);
  }

  // ---------------------------------------------------------------- draw
  // The store is drawn back-to-front: floor first, then every object and person
  // sorted by how far down the screen their feet/base are. That's what lets
  // Preston walk behind a rack and be hidden by it.
  const MAX_H = 64;
  // Draw sliding glass panels in the same local coordinates as the facade.
  const doors=[0,0];
  function glassDoors(){
    // Top-down sliding doors set into the diagonal storefront band.
    ctx.save();ctx.translate(111*TS,88*TS);ctx.rotate(-Math.PI/4);
    const k=Math.SQRT2;
    [35,153].forEach((x,i)=>{
      const close=shift.near(111+x/TS,86-x/TS,3.2);
      doors[i]+=((close?1:0)-doors[i])*.16;
      const start=x*k,len=62*k,half=len/2,open=doors[i]*half*.92;
      ctx.fillStyle="#2c3236";ctx.fillRect(start-3,-16,len+6,16);
      ctx.fillStyle="#3c4448";ctx.fillRect(start,-14,len,12);
      for(const side of [-1,1]){
        const w=half-open, from=side<0?start:start+len-w;
        ctx.fillStyle="#8fd2ea";ctx.fillRect(from,-10,w,5);
        ctx.fillStyle="#d8eef6";ctx.fillRect(from,-10,w,1);
        ctx.fillStyle="#b9c3c8";ctx.fillRect(side<0?from+w-2:from,-12,2,9);
      }
    });
    ctx.restore();
  }

  // Asphalt paint: stall lines, accessible bays, crosswalks, fire lane curb
  // and drive arrows. Drawn flat on the ground under cars and people.
  function paintLot(x0,x1,y0,y1){
    const L=M.lot;if(!L)return;
    const inView=(x,y,w,h)=>x+w>=x0-1&&x<=x1+1&&y+h>=y0-1&&y<=y1+1;
    const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
    // Curbs: a light concrete lip where sidewalk meets asphalt; the store
    // front is painted red for the fire lane.
    for(let ty=Math.max(1,y0);ty<=Math.min(MH-2,y1);ty++)for(let tx=Math.max(1,x0);tx<=Math.min(MW-2,x1);tx++){
      if(ground(tx,ty)!==2)continue;
      const fire=ty>=86&&ty<=91;
      if(ground(tx,ty+1)===1){R(tx*TS,(ty+1)*TS-4,TS,4,"#d9d5cb");if(fire)R(tx*TS,(ty+1)*TS-3,TS,3,"#c33a32");}
      if(ground(tx,ty-1)===1)R(tx*TS,ty*TS,TS,4,"#d9d5cb");
      if(ground(tx+1,ty)===1)R((tx+1)*TS-4,ty*TS,4,TS,"#d9d5cb");
      if(ground(tx-1,ty)===1)R(tx*TS,ty*TS,4,TS,"#d9d5cb");
    }
    if(y1>=88&&y0<=92){
      ctx.save();ctx.font="bold 15px Arial";ctx.fillStyle="#d8c9c0b0";ctx.textAlign="center";
      for(let x=26;x<110;x+=20)if(x>=x0-3&&x<=x1+3)ctx.fillText("FIRE LANE",x*TS,91.6*TS);
      ctx.restore();
    }
    for(const st of L.stalls){
      if(!inView(st.x,st.y,3,4))continue;
      const x=st.x*TS,y=st.y*TS,line="#ecebe4";
      if(st.accessible){
        R(x+3,y,TS*3-6,TS*4,"#2f5f9e40");
        ctx.save();ctx.translate(x+48,y+64);ctx.fillStyle="#f4f6f8d0";
        ctx.beginPath();ctx.arc(-2,-14,4,0,7);ctx.fill();
        ctx.fillRect(-4,-8,4,12);ctx.fillRect(-4,2,12,3);ctx.fillRect(6,2,3,10);
        ctx.lineWidth=3;ctx.strokeStyle="#f4f6f8d0";ctx.beginPath();ctx.arc(-3,8,9,Math.PI*.5,Math.PI*1.6);ctx.stroke();
        ctx.restore();
        R(x,y,3,TS*4,"#3c78c8");R(x+TS*3-3,y,3,TS*4,"#3c78c8");
        continue;
      }
      R(x,y+(st.dir==="down"?0:6),3,TS*4-6,line);
      R(x+TS*3-3,y+(st.dir==="down"?0:6),3,TS*4-6,line);
    }
    // Back-to-back rows share a painted centre line.
    for(const st of L.stalls){
      if(st.dir!=="down"||!inView(st.x,st.y,3,4))continue;
      if(L.stalls.some(o=>o.dir==="up"&&o.x===st.x&&o.y===st.y+4))R(st.x*TS,(st.y+4)*TS-2,TS*3,3,"#ecebe4");
    }
    for(const c of L.crosswalks){
      if(!inView(c.x,c.y,c.w,c.h))continue;
      if(c.h>c.w)for(let y=c.y;y<c.y+c.h;y++)R(c.x*TS+6,y*TS+6,c.w*TS-12,18,"#f1efe6");
      else for(let x=c.x;x<c.x+c.w;x++)R(x*TS+6,c.y*TS+6,18,c.h*TS-12,"#f1efe6");
    }
    for(const a of L.arrows){
      if(!inView(a.x-2,a.y-2,4,4))continue;
      ctx.save();ctx.translate(a.x*TS,a.y*TS);ctx.rotate({up:0,right:Math.PI/2,down:Math.PI,left:-Math.PI/2}[a.d]);
      ctx.fillStyle="#eeede6d0";ctx.fillRect(-5,-10,10,46);
      ctx.beginPath();ctx.moveTo(-16,-8);ctx.lineTo(0,-30);ctx.lineTo(16,-8);ctx.fill();ctx.restore();
    }
  }

  function conversationZoom(){
    const n=talk.who;
    const fitX=VW/(Math.abs(n.px-player.x)+46);
    const fitY=WORLD_VH*.62/(Math.max(Math.abs(n.py-player.y),Math.abs(n.px-player.x)<30?50:0)+56);
    return Math.min(n.isStation?2.7:4.8,fitX,fitY);
  }
  function render(t){
    if(home.active()&&state!=="title"){
      home.render(ctx,VW,VH,t);
      return;
    }
    const wide=VW/zoom,high=WORLD_VH/zoom;
    const cx=Math.max(0,Math.min(MW*TS-wide,(focus?.x??cam.x+VW/2)-wide/2));
    const cy=Math.max(0,Math.min(MH*TS-high,(focus?.y??cam.y+WORLD_VH/2)-high/2));
    ctx.fillStyle = "#0c0d11"; ctx.fillRect(0, 0, VW, VH);
    ctx.save(); ctx.scale(zoom, DEPTH*zoom); ctx.translate(-cx, -cy);
    if(shakeT>0)ctx.translate((Math.random()-.5)*10*shakeT,(Math.random()-.5)*8*shakeT);

    const x0 = Math.max(0, Math.floor(cx / TS)), x1 = Math.min(MW - 1, Math.floor((cx + wide) / TS));
    const y0 = Math.max(0, Math.floor(cy / TS)), y1 = Math.min(MH - 1, Math.floor((cy + high + MAX_H) / TS));

    // 1) floors (objects sit on concrete)
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++){
      const c = grid[ty][tx];
      const out=ground(tx,ty);
      ctx.drawImage(Tiles.floor(out===1?"lot":out===2?"walk":isObject(c) ? "." : c, tx, ty), tx*TS, ty*TS);
    }
    paintLot(x0,x1,y0,y1);
    // soft shadows on the floor in front of objects
    ctx.fillStyle = "rgba(20,22,28,.16)";
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++){
      const c = grid[ty][tx];
      if (isObject(c) && ty + 1 < MH && !isObject(grid[ty + 1][tx])) ctx.fillRect(tx*TS, (ty + 1)*TS, TS, 6);
    }
    ctx.fillStyle = "#e8c341";
    (M.floorLines || []).forEach(l => ctx.fillRect(Math.round(l.x*TS), Math.round(l.y*TS), Math.round(l.length*TS), 3));

    directions(ctx,TS);
    // 2) collect everything that stands up, then draw in order
    const list = floor.actors.map(actor=>({k:actor.y,actor}));
    list.push({k:(TRUCK.y+4)*TS,truck:true});
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++){
      const c = grid[ty][tx];
      if (!isObject(c)) continue;
      list.push({ k: (ty + 1)*TS, tx, ty, c });
    }
    for (const p of props){
      const bx = p.x*TS, by = (p.y + p.size.h)*TS;
      const propHeight = Tiles.propImage(p.type, p.rotation)?.height || 140;
      if (bx > cx + wide || bx + p.size.w*TS < cx || by < cy || by - propHeight > cy + high) continue;
      list.push({ k: by, prop: p });
    }
    for (const n of npcs) list.push({ k: n.py, npc: n });
    for (const v of vehicles) if (v !== driving) list.push({ k: v.py, veh: v });
    if(lotLife)for(const it of lotLife.items({x0,x1,y0,y1}))list.push({k:it.k,lot:it});
    if(player.dir==="up"&&!focus)floor.train(ctx);
    if(!story.arriving())list.push({ k: player.y, pl: true });
    list.sort((a, b) => a.k - b.k || (a.npc || a.pl ? 1 : 0) - (b.npc || b.pl ? 1 : 0));

    for (const it of list){
      if(it.truck)story.truck(ctx,t);
      else if(it.actor)floor.drawActor(ctx,it.actor);
      else if (it.c==="W"&&(ground(it.tx,it.ty+1)||ground(it.tx+1,it.ty)&&!ground(it.tx,it.ty-1)&&grid[it.ty+1]?.[it.tx]!=="W")){
        // Exterior walls read as a flat roof edge from above: no tall face.
        const x=it.tx*TS,y=it.ty*TS;
        ctx.fillStyle="#d9d6cf";ctx.fillRect(x,y,TS,TS);
        ctx.fillStyle="#efede8";ctx.fillRect(x,y,TS,6);
        ctx.fillStyle="#c62f35";ctx.fillRect(x,y+TS-9,TS,5);
        ctx.fillStyle="#8d8a84";ctx.fillRect(x,y+TS-4,TS,4);
      }
      else if (it.c){
        const o = Tiles.object(it.c, it.tx, it.ty, grid);
        const x = it.tx*TS, y = it.ty*TS;
        ctx.fillStyle="#1b29442b";ctx.fillRect(x+5,y+TS-6,TS,11);
        ctx.drawImage(o.top, x, y - o.H);
        if (o.front) ctx.drawImage(o.front, x, y + TS - o.H);
        if(o.front&&it.c==="R"){
          // Stagger demand by bay. Reveal stock from the left during replenishment.
          const cycle=(stockTime+it.tx*7+it.ty*3)%42;
          const missing=Math.min(1,Math.max(0,(cycle-9)/19),Math.max(0,(40-cycle)/7));
          ctx.fillStyle="#242b34";
          for(const [dy,h] of [[7,17],[29,21]]){
            const count=Math.floor(missing*6);
            ctx.fillRect(x+30-count*5,y+TS-o.H+dy,count*5,h);
          }
        }
      } else if (it.prop){
        // Corrals and the entrance rows show the carts they actually hold.
        const img = Tiles.propImage(it.prop.type==="cartCorral"?"cartCorral:"+shift.carts.count(it.prop):it.prop.type, it.prop.rotation);
        if (img) ctx.drawImage(img, it.prop.x*TS, (it.prop.y + it.prop.size.h)*TS - img.height);
        if(["foodCourtWest","foodCourtTable"].includes(it.prop.type))
          floor.foodService(ctx,it.prop,t,shift.s.ticket,foodCourt,windowStaff.find(n=>n.servesAt==="pickup"));
        if(it.prop.type==="checkoutLane")floor.register(ctx,it.prop,stockTime);
        if(it.prop.type==="cornerVestibule")glassDoors();
        // A staffed service window reveals the employee behind an opaque facade.
        // Clip to its glass opening so the counter still hides the lower body.
        if (img && it.prop.staff && it.prop.staffWindow){
          const n = npcs.find(n => n.name === it.prop.staff), w = it.prop.staffWindow;
          if (n){
            ctx.save(); ctx.beginPath();
            ctx.rect(it.prop.x*TS+w.x, (it.prop.y+it.prop.size.h)*TS-img.height+w.y, w.w, w.h);
            ctx.clip(); Sprites.person(ctx, n.px, n.py+8, n.dir, 0, n.look); ctx.restore();
          }
        }
      } else if (it.npc){
        const e = it.npc, f = e.moving ? Math.floor(e.anim/10) % 4 : 0;
        if (e.angry && e.madT > 0){
          Sprites.person(ctx, e.px + Math.round(Math.sin(t*60)*2), e.py, e.dir, f, { ...e.look, skin: "#e0453a" });
          Sprites.steam(ctx, e.px, e.py, t);
        } else {
          const speaking=e.look.commandGesture && (e===talk.who || e.calloutTime>0);
          const sway=speaking?Math.sin(t*7)*1.2:0;
          const pose=speaking && e.look.theatricalBoss?Math.floor(t*2)%3:0;
          const look=speaking?{...e.look,gesturing:true,bossPose:pose}:e.look;
          const bob=speaking && e.look.theatricalBoss?(pose===2?-1:0):0;
          const speakingNow=talk.who&&curLine().who===e.name;
          Sprites.person(ctx,e.px+sway,e.py+bob,e.dir,f,{...look,closeUp:e===talk.who,
            blink:(t+e.id*.83)%3.8<.13,speaking:speakingNow&&Math.sin(t*24)>0,
            friendlySmile:(shift.s.friends[e.name]||0)>=3||look.friendlySmile,
            floorLight:Math.round(Math.sin(t*.42+e.px/160)*4)/4});
        }
      } else if (it.lot){
        it.lot.draw(ctx);
      } else if (it.veh){
        Sprites.forklift(ctx, it.veh.px, it.veh.py, it.veh.dir, "back");
        Sprites.forklift(ctx, it.veh.px, it.veh.py, it.veh.dir, "front");
        floor.forks(ctx,it.veh);
      } else drawPlayer(t);
    }

    // 3) Preston shows through anything in front of him (faint outline)
    ctx.globalAlpha = .35;
    if(!story.arriving())drawPlayer(t);
    ctx.globalAlpha = 1;

    // The numbered placards are attached to the racks.
    for(const sg of M.signs || []){
      if(sg.kind!=="rackNumber")continue;
      const x=sg.x*TS,y=sg.y*TS;
      if(x>cx-20 && x<cx+wide+20 && y>cy-10 && y<cy+high+60)
        Sprites.rackNumber(ctx,sg.text,sg.x,sg.y);
    }
    const near = state === "play" && !talk.who ? nearestNpc() : null;
    for (const st of stations){
      if(st.marker==="hotdog"&&!shift.s.ticket)continue;
      const x = Math.round(st.px), y = Math.round(st.py) - (st.marker==="kiosk"?22:st.marker==="hotdog"?14:92) + Math.round(Math.sin(t*3) * 3);
      if (st.marker === "whiteMonster") Sprites.energyDrink(ctx, x - 8, y - 13, 2);
      if (st === near&&st.marker!=="hotdog"){
        ctx.fillStyle = "#16171c"; ctx.fillRect(x - 14, y - 30, 28, 18);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 12, y - 28, 24, 14);
        ctx.fillStyle = "#16171c"; ctx.fillRect(x - 8, y - 22, 4, 4); ctx.fillRect(x - 2, y - 22, 4, 4); ctx.fillRect(x + 4, y - 22, 4, 4);
      }
    }
    for (const n of npcs){
      const x = Math.round(n.px), y = Math.round(n.py) - 60;
      if (n === near){
        ctx.fillStyle = "#16171c"; ctx.fillRect(x - 14, y - 12, 28, 18);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 12, y - 10, 24, 14); ctx.fillRect(x - 4, y + 4, 6, 4);
        ctx.fillStyle = "#16171c"; ctx.fillRect(x - 8, y - 4, 4, 4); ctx.fillRect(x - 2, y - 4, 4, 4); ctx.fillRect(x + 4, y - 4, 4, 4);
      }
      if (!talk.who && n.nameTag && (n===near || Math.hypot(player.x-n.px,player.y-n.py)<5*TS)){
        const status=n.onBreak?" • Break":n.returning?" • Returning":"";
        Sprites.nameTag(ctx,n.name+status,x,y-(n===near?23:12)*(n.look.heightScale||1));
      }
      if(n.bubble)Sprites.thought(ctx,n.bubble,x,y-38);
    }
    story.draw(ctx,t);
    drawCarDoor(t);
    drawCarLabels(t);
    {const c=state==="play"&&!nearestNpc()&&nearCar();if(c)Sprites.nameTag(ctx,c.who.toUpperCase()+"'S DOOR",c.hx+c.side*4,CAR_Y*TS+6,"#c68a1f");}
    if(!focus){floor.draw(ctx,t);if(shift.jobsOn())jobs.draw(ctx);errands.draw(ctx,t);}
    for(const [x,y] of [[111,24],[113,35]])if(shift.near(x,y,5))
      Sprites.nameTag(ctx,staffAccess?"STAFF • OPEN":"STAFF • TALK",x*TS,y*TS-12,"#23536b");
    const nearV = state === "play" && !talk.who ? nearestVehicle() : null;
    if (nearV && !nearestNpc()) Sprites.nameTag(ctx, "HOP ON", Math.round(nearV.px), Math.round(nearV.py) - 86, "#c68a1f");
    if (thought) Sprites.thought(ctx, thought, Math.round(player.x), Math.round(player.y) - (driving ? 72 : 54));
    ctx.restore();
    const light=ctx.createRadialGradient(VW/2,VH/2,65,VW/2,VH/2,Math.max(VW,VH)*.68);
    light.addColorStop(0,"#ffefb508");light.addColorStop(1,"#08152945");
    ctx.fillStyle=light;ctx.fillRect(0,0,VW,VH);
    if(!focus)home.sky(ctx,VW,VH,t,outside());
    // After dark the lot poles and storefront throw warm pools of light.
    const night=outside()?home.dark():0;
    if(night>.15&&!focus){
      // Circles in map coordinates, so a pool never shows a square edge.
      ctx.save();ctx.scale(zoom,DEPTH*zoom);ctx.translate(-cx,-cy);ctx.globalCompositeOperation="lighter";
      const pool=(wx,wy,r,a)=>{
        if(wx+r<cx||wx-r>cx+wide||wy+r<cy||wy-r>cy+high)return;
        const glow=ctx.createRadialGradient(wx,wy,0,wx,wy,r);
        glow.addColorStop(0,`rgba(255,226,160,${a})`);glow.addColorStop(.6,`rgba(255,226,160,${a*.35})`);glow.addColorStop(1,"rgba(255,226,160,0)");
        ctx.fillStyle=glow;ctx.beginPath();ctx.arc(wx,wy,r,0,Math.PI*2);ctx.fill();
      };
      for(const p of props){
        if(p.type==="lightPole")pool((p.x+.5)*TS,(p.y+.5)*TS,7*TS,.55*night);
      }
      for(let x=4;x<112;x+=9)pool(x*TS,88.5*TS,5*TS,.32*night);
      pool(116*TS,85*TS,8*TS,.5*night);
      ctx.restore();
    }
  }

  function drawPlayer(t){
    const look={...playerLook,pushingCarts:shift.cartCount()>0,widthScale:driving?1:1.2,heightScale:driving?1:1.24,blush:blush>0,bulky:boostKind==="energy"&&boostT>0,
      blink:t%4<.14,speaking:!!talk.who&&curLine().who===P.name&&Math.sin(t*24)>0,
      floorLight:Math.round(Math.sin(t*.42+player.x/160)*4)/4,headScale:driving?1.3:1.12};
    if (!driving){
      const shiver = cold ? Math.sin(coldTime*35)*.9 : 0;
      // In a conversation, keep Preston's head from covering a partner standing right above or below.
      const p=talk.who,dy=p&&Math.abs(p.px-player.x)<30?player.y-p.py:99;
      const gap=Math.abs(dy)<50?(dy>=0?1:-1)*(50-Math.abs(dy)):0;
      Sprites.person(ctx, player.x+shiver, player.y+gap-(player.moving?Math.sin(player.anim*Math.PI/20)**2*1.8:0), player.dir, player.moving ? Math.floor(player.anim/10) % 4 : 0, look);
      if(cold){
        // A little puff of breath fades as it drifts away from his face.
        const phase = (coldTime % 2.4)/2.4;
        ctx.save();ctx.globalAlpha = (1-phase)*.65;
        ctx.fillStyle="#e2f6ff";ctx.beginPath();
        ctx.ellipse(player.x+6+phase*12,player.y-36-phase*9,2+phase*6,1+phase*3,0,0,Math.PI*2);ctx.fill();ctx.restore();
      }
      return;
    }
    // Forklift, seated Preston, then the front of the forklift with its flashing light.
    const x = Math.round(player.x), y = Math.round(player.y);
    const side = player.dir === "right" ? -3 : player.dir === "left" ? 3 : 0;
    Sprites.forklift(ctx, x, y, player.dir, "back");
    Sprites.person(ctx, x + side, y - 8, player.dir, 0, look);
    Sprites.forklift(ctx, x, y, player.dir, "front", Math.floor(t * 4) % 2 === 0);
    floor.forks(ctx,driving);
  }

  // ---------------------------------------------------------------- full map screen
  const MINI = 8;   // pixels per square on the overview map
  const miniBase = $("baseMap");
  function buildMini(){
    miniBase.width = MW*MINI; miniBase.height = MH*MINI;
    const g = miniBase.getContext("2d");
    for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++){
      const out=ground(tx,ty);
      g.fillStyle = out===1?"#4c535d":out===2?"#b4b0a6":Tiles.MINI[grid[ty][tx]] || "#cdc9c1"; g.fillRect(tx*MINI, ty*MINI, MINI, MINI);
    }
    props.forEach(p => {
      g.fillStyle = p.type.startsWith("car:")?(p.type.split(":")[2]||"#d9dde0"):p.type==="oakIsland"?"#4f7a45":p.type==="lightPole"?"#4c535d":p.type==="redCar"?"#b75247":p.type==="blueCar"?"#75a6ce":p.type==="checkoutLane"?"#b94339":p.type==="cartCorral"?"#607e84":p.type==="foodCourtTable"?"#358480":p.type === "employeeLocker" ? "#8d9598" : p.type === "refrigeratedShelf" ? "#246bdf" : p.type === "groceryShelf" ? "#ff920d" : "#f2b33d";
      g.fillRect(p.x*MINI, p.y*MINI, p.size.w*MINI, p.size.h*MINI);
    });
  }
  const routePicker=$("mapRoute");
  const destinations=[
    ["Food court kiosk",116,52],["Order pickup",110,51],["Checkout",103,45],
    ["Membership",113,68],["Tire Center",121,62],["Produce",40,82],
    ["Bakery",20,81],["Freezers",45,60],["Receiving",7,66],["Stock cooler",9,51],["Rear restroom",5,79],["Break room",114,24],
    ["Electronics",93,81],["Major Appliances",103,82],["Entrance",116,86],["Tacoma",110,95]
  ];
  for(const [name,x,y] of destinations){
    const option=document.createElement("option");
    option.textContent=name;option.value=x+","+y;routePicker.appendChild(option);
  }
  let siteView=false, route=[], lastOrigin="";
  routePicker.onchange=()=>{lastOrigin="";siteView=false;drawMini();};
  function directions(g,unit){
    if(!routePicker.value)return;
    const origin=[Math.floor(player.x/TS),Math.floor((player.y-2)/TS)];
    if(String(origin)!==lastOrigin){
      lastOrigin=String(origin);
      route=floor.walkingPath(origin,routePicker.value.split(",").map(Number));
    }
    g.save();
    if(unit===MINI&&route.length){
      g.beginPath();
      g.moveTo(player.x*unit/TS,player.y*unit/TS);
      for(const [x,y] of route)g.lineTo((x+.5)*unit,(y+.5)*unit);
      g.lineJoin="round";g.lineCap="round";
      g.lineWidth=26;g.strokeStyle="#073753";g.stroke();
      g.lineWidth=14;g.strokeStyle="#57fff1";g.stroke();
      g.restore();return;
    }
    route.forEach(([x,y],i)=>{
      const size=unit*(i===route.length-1 ? .88 : .44);
      const left=(x+.5)*unit-size/2,top=(y+.5)*unit-size/2;
      g.fillStyle="#073753";g.fillRect(left,top,size,size);
      g.fillStyle="#57fff1";g.fillRect(left+1,top+1,size-2,size-2);
    });
    g.restore();
  }
  $("site").onclick=()=>{siteView=true;drawMini();};
  $("indoors").onclick=()=>{siteView=false;drawMini();};
  function drawMini(){
    $("site").setAttribute("aria-pressed",String(siteView));
    $("indoors").setAttribute("aria-pressed",String(!siteView));
    $("cartLegend").textContent=shift.s.job===0||shift.s.job===1?"Carts "+shift.s.carts+"/10":"Carts";
    const c = $("mini"), g = c.getContext("2d");
    const r = $("stage").getBoundingClientRect();
    routePicker.hidden=siteView;
    c.width=siteView?680:miniBase.width;
    c.height=siteView?510:miniBase.height;
    const k=Math.min(Math.min(r.width-40,900)/c.width,(r.height-(siteView?175:220))/c.height);
    c.style.width=Math.floor(c.width*k)+"px"; c.style.height=Math.floor(c.height*k)+"px";
    if(siteView){
      g.save();g.scale(c.width/680,c.height/510);drawSite(g,player,shift);g.restore();return;
    }
    g.drawImage(miniBase, 0, 0);
    directions(g,MINI);
    g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";
    g.font="bold 28px Arial";g.lineWidth=7;g.strokeStyle="#162743";g.fillStyle="white";
    for(const [name,x,y] of [["Receiving",8,66],["Cooler",9,51],["Restroom",5,83],["Water",6,16],["Pharmacy",92,13],["Optical",102,20],["Deli",19,35],["Meat",21,65],["Bakery",20,79],["Produce",38,81],["Grocery",65,16],["Clothing",64,37],["Drinks",61,55],["Freezers",43,60],["Electronics",90,82],["Appliances",105,78],["Membership",115,66],["Checkout",95,47],["Food court",115,57],["Tires",124,43],["Entrance",119,74],["Return",105,88]]){
      g.strokeText(name,x*MINI,y*MINI);g.fillText(name,x*MINI,y*MINI);
    }
    const u = 1 / k, s = MINI / TS;
    const dot = (x, y, col, rad) => { g.fillStyle = "#0c0d11"; g.beginPath(); g.arc(x*s, y*s, rad + 2*u, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x*s, y*s, rad, 0, 7); g.fill(); };
    npcs.forEach(n => dot(n.px, n.py - 16, n.talked ? "#7d8494" : "#f2b33d", Math.max(4, 2.7*u)));
    stations.forEach(st => dot(st.px, st.py - 16, "#c0392b", Math.max(4, 2.7*u)));
    for(const [x,y] of shift.remaining())dot((x+.5)*TS,(y+.5)*TS,"#00dcb0",Math.max(6,3*u));
    const [,tx,ty]=shift.target();
    if(shift.hasTarget())dot((tx+.5)*TS,(ty+.5)*TS,"#ffd131",6*u);
    dot(player.x,player.y-16,"#ff4b3a",5*u);
    // Show the actual parked / driven location, including restored saves.
    vehicles.forEach(v => {
      dot(v.px, v.py, "#55d5ed", Math.max(5, 6*u));
      g.font = `bold ${Math.max(10, 11*u)}px Arial, sans-serif`;
      g.textAlign = "right"; g.textBaseline = "bottom";
      const label = "FORKLIFT", x = v.px*s - 9*u, y = v.py*s - 7*u;
      const w = g.measureText(label).width;
      g.fillStyle = "#172831"; g.fillRect(x-w-3*u, y-13*u, w+6*u, 15*u);
      g.fillStyle = "#83e7f5"; g.fillText(label, x, y);
    });
  }
  function toggleMap(){
    if(home.active())return;
    if (state === "play" && !talk.who){ siteView=outside()&&!shift.s.assignment&&!shift.s.storyOn;drawMini(); setState("map"); }
    else if (state === "map") setState("play");
  }

  // ---------------------------------------------------------------- screens
  function updateHud(){ $("count").textContent = npcs && npcs.length ? `Talked to ${talkedCount}/${npcs.length}` : "Entrance & Exit"; }
  function setState(s){
    state = s;
    $("titleScreen").hidden = s !== "title";
    $("phone").hidden=s!=="phone";
    $("foodCourt").hidden=s!=="foodCourt";
    $("dashKeys").hidden=s!=="play"||!home.road();
    $("record").hidden=s!=="record";
    $("mapScreen").hidden = s !== "map";
    $("doneScreen").hidden = s !== "done";
    $("hud").hidden = s !== "play";
    $("creator").hidden=s!=="creator";
    $("restoreHud").hidden=s!=="play"||!cinematic;
    $("breakScene").hidden=s!=="break";
    $("carScene").hidden=s!=="car";
    $("cinema").hidden=s!=="cinema";
    if(s==="record"){
      $("toggleStory").hidden=home.active();
      $("weather").textContent="Weather · "+home.weather();
      $("toggleStory").textContent=story.active()?"Pause July story":"July story";
      $("checklist").textContent=(story.active()?"JULY • "+story.target()[0]+"\nRegular shift paused\n\n":"")+shift.card();
    }
    if(s==="cinema")$("toast").hidden=true;
    const touch = touchUI.matches;
    $("stage").classList.toggle("playing",s==="play");
    $("talkBtn").hidden = !(touch && s === "play" && (npcs.length || stations.length || vehicles.length));
    $("keyhint").hidden = !(!touch && s === "play" && !talk.who);
    if (s !== "play") Input.reset();
  }
  function start(){ Sound.unlock();radio.unlock(); setState("play"); saveProgress(); requestWake(); }

  $("startBtn").onclick = start;
  $("mapBtn").onclick = toggleMap;
  $("closeMap").onclick = () => setState("play");
  $("keepBtn").onclick = () => setState("play");
  Input.onAction = () => { if (state === "title") start(); else if(state==="cinema")story.next();else action(); };
  Input.onMap = toggleMap;
  Input.isPlaying = () => state === "play" || state === "title";
  Input.isTalking = () => !!talk.who;

  let wake = null;
  async function requestWake(){ try { if ("wakeLock" in navigator && !wake){ wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => wake = null); } } catch(e){} }

  // ---------------------------------------------------------------- sizing
  let wideTrip=false;
  function resize(){
    const r = $("stage").getBoundingClientRect();
    VH=Math.max(360,Math.min(720,Math.round(280*r.height/Math.max(1,r.width))));
    WORLD_VH=VH/DEPTH;
    VW = Math.max(280, Math.min(wideTrip?960:640, Math.round(VH * r.width / Math.max(1, r.height))));
    const resolution = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    canvas.width = Math.round(VW * resolution); canvas.height = Math.round(VH * resolution);
    ctx.setTransform(resolution, 0, 0, resolution, 0, 0);
    const scale = Math.min(r.width / VW, r.height / VH);
    canvas.style.width = Math.floor(VW * scale) + "px";
    canvas.style.height = Math.floor(VH * scale) + "px";
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    if (state === "map") drawMini();
  }
  addEventListener("resize", resize);
  addEventListener("orientationchange", () => setTimeout(resize, 200));
  addEventListener("blur", () => Input.reset());
  addEventListener("pagehide", saveProgress);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden"){ Input.reset(); saveProgress(); } });

  // ---------------------------------------------------------------- loop
  let last = performance.now(), acc = 0;
  const DT = 1/120;
  let lastSave = performance.now();
  function loop(now){
    dress();
    const frame = Math.min(0.05, (now - last) / 1000); last = now;
    if (state === "play"){
      acc += frame; while (acc >= DT){ step(DT); acc -= DT; }
      if (now - lastSave >= 1000){ saveProgress(); lastSave = now; }
    } else acc = 0;
    if(state==="play")stockTime+=frame;
    focus=story.camera(frame);
    zoom+=((focus?.zoom||(talk.who?conversationZoom():shift.s.zoom||1.15))-zoom)*(1-Math.exp(-6*frame));
    const music=state==="play"&&home.road()&&!shift.s.disconnected&&!shift.s.paused&&shift.s.radio!==3;
    radio.tick(music);
    if(music&&shift.s.sing&&(singTime-=frame)<0){
      singTime=.38;
      singNote++;
    }
    const wide=touchUI.matches&&["road","district","window","gym","diner"].includes(home.p.place);
    if(wide!==wideTrip){wideTrip=wide;resize();}
    if(state==="play")displayTrip();
    if(state==="break")breakRoom.tick(frame);
    else if(state==="car")carScene.tick(frame);
    else if(state==="title"&&touchUI.matches)intro(now);
    else render(now / 1000);
    if(state==="play"&&wrist>0){wrist-=frame;drawWrist();}
    if(music&&shift.s.sing&&!home.p.reverse){
      Sprites.person(ctx,VW-33,52,"down",0,{...playerLook,speaking:singNote%2===0,friendlySmile:singNote%2===1});
      ctx.fillStyle="#fff";ctx.font="bold 14px sans-serif";ctx.fillText("♫",VW-58,31+Math.sin(now/130)*3);
    }
    requestAnimationFrame(loop);
  }

  if (P.portrait){ const tp = $("titlePortrait"); tp.src = P.portraitLarge || P.portrait; tp.hidden = false; }
  resize();
  const savedProgress = loadProgress();
  resetGame(savedProgress);
  let throttle=0;
  const shift=createShift({saved:savedProgress?.shift,player,people:npcs,lift:vehicles[0],driving:()=>driving,toast,save:saveProgress});
  const breakRoom=createBreakRoom({setState,playerLook,people:npcs});
  const carScene=createCarScene({setState,playerLook,people:npcs,onEnd:closeCar});
  const floor=createFloor(shift,player,isSolid);
  const lotLife=M.lot?createLotLife({lot:M.lot,player,cart:floor.cart,dark:()=>home.dark(),carts:shift.carts}):null;
  const story=shift.story=createStory({shift,people:npcs,playerLook,save:saveProgress,setState,toast});
  // Older saves may contain an entire edited outfit. Keep only the joke.
  delete shift.s.look;
  // Rotate on shift days so the outfit stays consistent across reloads.
  const dailyLook={shoes:"#1c1d22",...playerLook};
  let dressedDay;
  // Clothes are picked piece by piece (see wardrobe.js). No saved pick = daily rotation.
  shift.s.owned??=[];
  if(!shift.s.wardrobe&&shift.s.outfit&&shift.s.outfit!=="auto"){
    // Older saves chose a whole outfit from the old menu.
    const p=Wardrobe.presets.find(p=>p.id===shift.s.outfit);if(p?.pieces)shift.s.wardrobe={...p.pieces};
  }
  const currentSel=()=>({...(shift.s.wardrobe||Wardrobe.rotation(shift.s.day))});
  function dressed(sel,fuzz){
    return {...dailyLook,western:false,...Wardrobe.compose(sel),peachFuzz:!!fuzz};
  }
  function dress(){
    if(dressedDay===shift.s.day)return;
    dressedDay=shift.s.day;
    Object.assign(playerLook,dressed(currentSel(),shift.s.peachFuzz));
  }
  dress();
  const intro=createIntro(story,playerLook);
  const radio=createRadio(shift.s);
  const home=createStoneOak(shift,story,playerLook,saveProgress,radio);
  updateBreaks(0,true);

  let blush=0,wrist=0,singNote=0,singTime=0;
  const jobs=shift.jobs=createDepartments(shift,player,saveProgress,toast);
  const foodCourt=createFoodCourt({shift,save:saveProgress,toast,setState});
  // Costco errands: bought merchandise goes into the closet and Preston puts it on.
  const errands=shift.errands=createErrands({shift,save:saveProgress,toast,foodCourt,people:()=>npcs,wear:(cat,id)=>{
    shift.s.wardrobe={...currentSel(),[cat]:id};shift.s.outfit="custom";dressedDay=null;dress();
  }});
  const phone=createPhone({shift,home,jobs,errands,radio,save:saveProgress,toast,canvas,setState,look:playerLook});
  phone.watch=()=>{wrist=3;};
  function drawWrist(){
    const show=Math.max(0,Math.min(1,(3-wrist)*3,wrist*3));
    ctx.save();ctx.translate(VW/2,VH+115-(VH*.44+115)*show);ctx.rotate(-.35*(1-show)-.13);
    const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
    r(-240,-51,295,104,"#e2a77c");
    r(49,-46,155,96,"#e2a77c");r(94,-55,130,108,"#e2a77c");
    for(let j=0;j<4;j++){r(200,-54+j*27,85-j*7,25,"#d2926d");r(200,-54+j*27,81-j*7,21,"#e2a77c");}
    r(105,-66,61,16,"#e2a77c");r(151,-65,37,11,"#d2926d");
    r(-540,-55,481,112,playerLook.shirt);
    if(playerLook.stripes)for(let i=0;i<34;i++)r(-535+i*14,-55,3,112,"#fbe6d7");
    ctx.beginPath();ctx.rect(-67,-52,134,105);ctx.clip();
    drawA168(ctx,0,0,.61,shift.s.minutes,shift.s.day);
    ctx.restore();
  }
  function showPhone(){
    if(state==="phone")phone.close();
    else if(state==="play"&&!talk.who)phone.open();
  }
  $("phoneBtn").onclick=showPhone;
  // The task bar opens the Costco task checklist.
  $("task").onclick=()=>{if(state==="play"&&!talk.who&&!shift.jobsOn())phone.open("Tasks");};
  function exitTruck(){
    if(state!=="play"||!home.road())return;
    if(!home.exitTruck()){toast("Brake to a stop before getting out.");return;}
    $("dashKeys").hidden=true;
    $("toast").hidden=true;
    Input.reset();
  }
  $("exitTruck").onclick=exitTruck;
  $("gear").onclick=home.gear;
  $("leftSignal").onclick=()=>City.signal(home.p,-1);
  $("rightSignal").onclick=()=>City.signal(home.p,1);
  let stockTime=shift.s.time,zoom=1,focus=null,returnScreen="title",draft;
  const adjustZoom=delta=>{
    shift.s.zoom=Math.max(.7,Math.min(1.8,(shift.s.zoom||1.15)+delta));
    saveProgress();
  };
  $("in").onclick=()=>adjustZoom(.15);
  $("out").onclick=()=>adjustZoom(-.15);
  addEventListener("wheel",e=>{if(state==="play")adjustZoom(-Math.sign(e.deltaY)*.1);});
  $("nextScene").onclick=story.next;
  $("july").onclick=()=>{home.enter("store",0,0);start();if(!story.active())story.begin();};
  $("toggleStory").onclick=story.begin;
  let cinematic=false;
  function displayTrip(){
    $("stage").classList.toggle("cinematic",cinematic);
    if(touchUI.matches){
      $("stage").classList.toggle("chatting",!!talk.who);
      $("stage").classList.toggle("away",home.active());
    }
    $("restoreHud").hidden=!cinematic;
    $("dashKeys").hidden=!home.road();
    if(home.road()){
      const button=$("exitTruck");
      button.textContent=(touchUI.matches?"":"F • ")+(home.p.distance>0?"Return & exit":"Get out");
      button.setAttribute("aria-label",home.p.speed>0?"Brake to a stop to get out":button.textContent);
    }
    const gear=home.p.reverse?"D":"R";
    $("gear").textContent=touchUI.matches?gear:"V • "+gear;
    $("radioBtn").hidden=!home.road();
    for(const id of ["mapBtn","radar","work"])$(id).hidden=home.active();
    if(home.active()){
      $("count").textContent=home.clock()+"  $"+shift.s.cash;
      $("energy").value=shift.s.energy;
      let prompt=home.prompt();
      if(touchUI.matches)prompt=prompt.replace("Space",home.p.parking?"PARK":"USE").replace("V drive","D to drive").replace("Hold →","Drag right");
      $("task").textContent=prompt;
      $("talkBtn").textContent=home.road()?(home.p.parking?"PARK":home.p.speed===0?"GET OUT":"HORN"):"USE";
      $("talkBtn").setAttribute("aria-label",$("talkBtn").textContent);
    }
    $("keyhint").style.display=home.road()?"none":"";
    $("keyhint").textContent=home.p.place==="window"?"D to pull forward · Space to interact":home.active()?(home.road()?"W accelerate · S brake · A/D steer · F get out · Space horn":"WASD to walk · Space to use"):
      canSit()?"Space to sit with Borhan, Carlos and Omar":atTruck()?"Space to drive to "+City.stops[shift.s.destination??1]+" · F for work":"WASD to walk · Space to talk · M map · H hide HUD";
  }
  $("stone-oak").onclick=()=>{
    if(driving)return;
    home.enter("inside",303,257);start();
  };
  $("stone-oak").hidden=!!driving;
  $("weather").onclick=()=>{
    shift.s.weather=((shift.s.weather||0)+1)%4;
    $("weather").textContent="Weather · "+home.weather();saveProgress();
  };
  $("hideHud").onclick=()=>{cinematic=true;setState("play");};
  $("restoreHud").onclick=()=>{cinematic=false;};
  function preview(){
    const g=$("preview").getContext("2d");
    g.clearRect(0,0,800,430);g.save();g.imageSmoothingEnabled=false;
    g.scale(8.2,8.2);Sprites.person(g,23,51.5,"down",0,draft);g.restore();
    drawA168(g,592,215,1.78,shift.s.minutes,shift.s.day);
    $("fuzz").textContent=draft.peachFuzz?"Mustache • three hairs":"Mustache • clean shaven";
  }
  // ---------------------------------------------------------------- closet
  // A clothing-store menu: tabs for each category, ◀ ▶ to flip through items, a list to tap.
  const closetTabs=[{id:"outfit",label:"Outfits",items:Wardrobe.presets},...Wardrobe.categories];
  let draftSel=null,draftAuto=true,closetTab=1;
  const money=n=>"$"+n.toLocaleString("en-US");
  const swatch=it=>{const l=it.pieces?Wardrobe.compose(it.pieces):it.look||{};return l.vest||l.tie||l.shirt||l.pants||l.shoes||"#4b5966";};
  function closetIndex(){
    const tab=closetTabs[closetTab];
    if(tab.id!=="outfit")return tab.items.findIndex(i=>i.id===draftSel[tab.id]);
    if(draftAuto)return 0;
    return tab.items.findIndex(p=>p.pieces&&Wardrobe.categories.every(c=>p.pieces[c.id]===draftSel[c.id])&&p.pieces.badge===draftSel.badge);
  }
  function renderCloset(){
    const tab=closetTabs[closetTab],i=closetIndex(),it=tab.items[i];
    $("wCash").textContent=money(shift.s.cash);
    $("wTabs").innerHTML=closetTabs.map((t,k)=>`<button data-tab="${k}" aria-pressed="${k===closetTab}">${t.label}</button>`).join("");
    $("wBrand").textContent=it?.brand||tab.label;
    $("wItem").textContent=it?it.name:"Custom look";
    $("wCount").textContent=it?(i+1)+"/"+tab.items.length:"–/"+tab.items.length;
    const owned=shift.s.owned;
    $("wList").innerHTML=tab.items.map((x,k)=>{
      const tag=k===i?"✓":Wardrobe.locked(x,owned)?"Costco":x.price&&!owned.includes(x.id)?money(x.price):x.price?"Owned":"";
      return `<button class="wRow" data-i="${k}" role="option" aria-selected="${k===i}"><i style="background:${swatch(x)}"></i><span>${x.brand?`<em>${x.brand}</em>`:""}${x.name}</span><b class="${tag[0]==="$"?"price":""}">${tag}</b></button>`;
    }).join("");
    $("wList").querySelector?.("[aria-selected=true]")?.scrollIntoView?.({block:"nearest"});
    $("wBadge").checked=draftSel.badge!==false;
    const due=Wardrobe.unpaid(draftSel,owned),total=due.reduce((n,x)=>n+x.price,0);
    $("wTotal").textContent=total?`YoungLA haul: ${due.length} item${due.length>1?"s":""} • ${money(total)} at checkout`:"";
    $("wTotal").classList.toggle("short",total>shift.s.cash);
  }
  function pickCloset(k){
    const tab=closetTabs[closetTab],it=tab.items[(k+tab.items.length)%tab.items.length];
    if(tab.id!=="outfit"&&Wardrobe.locked(it,shift.s.owned)){
      $("wTotal").textContent="Buy it at Costco first • tap the task bar → Tasks";$("wTotal").classList.toggle("short",true);Sound.beep(150,.1);return;
    }
    if(tab.id==="outfit"){draftAuto=!it.pieces;draftSel={...(it.pieces||Wardrobe.rotation(shift.s.day))};}
    else{draftSel[tab.id]=it.id;draftAuto=false;}
    draft=dressed(draftSel,draft.peachFuzz);preview();renderCloset();Sound.beep(660,.03);
  }
  // Arrow keys skip Costco pieces Preston hasn't bought yet.
  function closetStep(d){
    const tab=closetTabs[closetTab],n=tab.items.length;let k=Math.max(0,closetIndex());
    for(let i=0;i<n;i++){k=(k+d+n)%n;if(tab.id==="outfit"||!Wardrobe.locked(tab.items[k],shift.s.owned))break;}
    pickCloset(k);
  }
  function closetTabStep(d){closetTab=(closetTab+d+closetTabs.length)%closetTabs.length;renderCloset();}
  $("wPrev").onclick=()=>closetStep(-1);
  $("wNext").onclick=()=>closetStep(1);
  $("wTabs").onclick=e=>{const k=e.target?.dataset?.tab;if(k!=null){closetTab=+k;renderCloset();}};
  $("wList").onclick=e=>{const b=e.target?.closest?.("[data-i]");if(b)pickCloset(+b.dataset.i);};
  $("wBadge").onchange=()=>{draftSel.badge=$("wBadge").checked;draftAuto=false;draft=dressed(draftSel,draft.peachFuzz);preview();renderCloset();};
  // One tap from the HUD (or O on a keyboard) opens Preston's closet.
  function openCloset(){
    returnScreen=state;draftAuto=!shift.s.wardrobe;draftSel=currentSel();draft={...playerLook};closetTab=0;
    setState("creator");renderCloset();preview();
  }
  $("create").onclick=$("edit").onclick=openCloset;
  $("outfitBtn").onclick=()=>{if(state==="play"&&!talk.who)openCloset();};
  $("fuzz").onclick=()=>{draft.peachFuzz=!draft.peachFuzz;preview();};
  $("cancelLook").onclick=()=>setState(returnScreen);
  function saveLook(){
    // YoungLA pieces are paid for once, at checkout.
    const due=Wardrobe.unpaid(draftSel,shift.s.owned),total=due.reduce((n,x)=>n+x.price,0);
    if(total>shift.s.cash){$("wTotal").textContent="Not enough cash for this YoungLA haul.";$("wTotal").classList.toggle("short",true);Sound.beep(150,.12);return false;}
    if(total){
      shift.s.cash-=total;shift.s.owned.push(...due.map(x=>x.id));
      shift.s.ledger??=[];shift.s.ledger.unshift(["YoungLA • "+due.length+(due.length>1?" items":" item"),-total]);shift.s.ledger=shift.s.ledger.slice(0,32);
      toast("YoungLA haul • -"+money(total)+" • Worth it.");
    }
    shift.s.wardrobe=draftAuto?null:{...draftSel};shift.s.outfit=draftAuto?"auto":"custom";
    shift.s.peachFuzz=draft.peachFuzz;
    dressedDay=null;dress();
    setState(returnScreen);saveProgress(true);return true;
  }
  $("applyLook").onclick=saveLook;
  function work(){
    if(state==="play"&&home.road()){exitTruck();return;}
    if(state!=="play"||talk.who||home.active())return;
    if(story.active()){if(driving)toast("Hop off to help Lou");else story.work();return;}
    if(shift.s.errand){if(driving)toast("Hop off the forklift first.");else errands.work();return;}
    if(!shift.jobsOn()){phone.open("Tasks");return;}
    if(shift.s.assignment){
      const takingBreak=shift.s.assignment.id===8&&shift.s.assignment.stage&&canSit();
      if(driving)toast("Hop off the forklift first.");
      else if(jobs.work()&&takingBreak&&!shift.s.assignment)breakRoom.start();
      return;
    }
    shift.work();
  }
  function badge(){
    if(state==="record")setState("play");
    else if(state==="play"&&!talk.who)setState("record");
  }
  $("work").onclick=work;
  $("badge").onclick=$("resume").onclick=badge;
  addEventListener("keydown",e=>{
    if(state==="break"){if(e.code==="Escape")breakRoom.leave();return;}
    if(state==="car"){if(e.code==="Escape")carScene.shut();return;}
    if(state==="creator"){
      const keys={ArrowLeft:()=>closetStep(-1),KeyA:()=>closetStep(-1),ArrowRight:()=>closetStep(1),KeyD:()=>closetStep(1),
        ArrowUp:()=>closetTabStep(-1),KeyW:()=>closetTabStep(-1),KeyQ:()=>closetTabStep(-1),ArrowDown:()=>closetTabStep(1),KeyS:()=>closetTabStep(1),KeyE:()=>closetTabStep(1),
        Enter:()=>saveLook(),Escape:()=>setState(returnScreen)};
      if(keys[e.code]&&e.target?.tagName!=="INPUT"||e.code==="Escape"||e.code==="Enter"){e.preventDefault?.();keys[e.code]?.();}
      return;
    }
    if(state==="play"&&["Equal","Minus"].includes(e.code))adjustZoom(e.code==="Equal" ? .1 : -.1);
    if(!e.repeat&&(e.code==="KeyP"||e.code==="Escape"&&state==="phone"))showPhone();
    if(state==="play"&&!talk.who&&!e.repeat){
      if(e.code==="KeyT")phone.watch();
      if(home.road()){
        if(e.code==="KeyV")home.gear();
        if(e.code==="KeyZ"||e.code==="KeyX")City.signal(home.p,e.code==="KeyZ"?-1:1);
      }
    }
    if(state==="play"&&home.road()&&!e.repeat&&e.code==="KeyR")radio.cycle();
    if(state==="play"&&!e.repeat&&e.code==="KeyH")cinematic=!cinematic;
    if(!e.repeat&&e.code==="KeyF")work();
    if(!e.repeat&&e.code==="KeyI")badge();
    if(!e.repeat&&e.code==="KeyO"&&state==="play"&&!talk.who)openCloset();
  });
  if(touchUI.matches){
    $("leftSignal").textContent="◀";$("rightSignal").textContent="▶";
    $("leftSignal").setAttribute("aria-label","Signal left");
    $("rightSignal").setAttribute("aria-label","Signal right");
    $("gear").setAttribute("aria-label","Switch between reverse and drive");
    $("welcome").textContent=savedProgress?"Day "+shift.s.day+"  •  "+home.clock()+"  •  $"+shift.s.cash:
      "Drag to move. Tap Work at the gold marker.";
  }
  if (savedProgress) $("startBtn").textContent = home.active()?"Continue":"Continue shift";
  buildMini();
  setState("title");
  $("titleScreen").setAttribute("data-loading","false");
  requestAnimationFrame(loop);

  // Handy for testing in the browser console: Game.debug.teleport(20, 10)
  Game.debug = {
    teleport(x, y){ player.x = (x + .5) * TS; player.y = (y + 1) * TS - 2; cam.x = player.x - VW/2; cam.y = player.y - WORLD_VH/2; },
    where(){ return { x: Math.floor(player.x / TS), y: Math.floor((player.y - 2) / TS) }; },
    phone, foodCourt, breakRoom, jobs, home, story, shift, floor, render, step, lotLife, cars:{list:CARS,open:c=>openCar(typeof c==="string"?CARS.find(x=>x.who===c):c),door:carDoor,near:()=>nearCar(),get scene(){return carScene;}}, get state(){ return state; }, get cold(){ return cold; }, get thought(){ return thought; },
    blocked, footprint, move: moveEntity, get vehicles(){ return vehicles; }, get driving(){ return driving; },
    get people(){ return npcs; }, get player(){ return player; }, get hotdogs(){ return hotdogs; }, get look(){ return playerLook; }, closet:{pick:(tab,id)=>{closetTab=closetTabs.findIndex(t=>t.id===tab);pickCloset(closetTabs[closetTab].items.findIndex(i=>i.id===id));},save:()=>saveLook(),get sel(){return draftSel;}}, talk: () => action(),
  };
})();
