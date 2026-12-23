// Dependency-free checks against the same scripts and definitions as index.html.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const www = path.join(__dirname, '../www');
const html = fs.readFileSync(path.join(www, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const listeners = {}, elements = new Map(), saved = new Map();
const context2d = new Proxy({}, { get: (o, k) => o[k] || (() => k === 'measureText' ? {width:20} : k.startsWith('create') ? {addColorStop(){}} : undefined), set: (o,k,v) => (o[k]=v,true) });
function element(id){
  if (!elements.has(id)) elements.set(id, {tagName:'DIV', style:{}, hidden:false, children:[],
    appendChild(child){this.children.push(child);},toDataURL(){return 'data:image/jpeg;base64,dGVzdA==';},
    set textContent(v){this.content=v;this.children=[];},get textContent(){return this.content||'';}, classList:{toggle(){}}, setAttribute(){}, setPointerCapture(){}, addEventListener(type, fn){ (listeners[id+':'+type] ||= []).push(fn); }, getContext:()=>context2d, getBoundingClientRect:()=>({width:1000,height:700,left:0,top:0})});
  return elements.get(id);
}
const sandbox = {console, Math, Set, Map, performance:{now:()=>0}, navigator:{}, matchMedia:()=>({matches:true}), requestAnimationFrame(){}, setTimeout:()=>0, clearTimeout(){}, localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)}, document:{getElementById:element,createElement:()=>element('canvas'+elements.size),addEventListener(type,fn){(listeners['document:'+type] ||= []).push(fn);}}, addEventListener(type,fn){(listeners[type] ||= []).push(fn);}};
sandbox.window=sandbox;
vm.createContext(sandbox);
assert.equal(scripts[0], 'js/core.js');
assert.equal(scripts.at(-1), 'js/game.js');
for (const src of scripts){
  assert(fs.existsSync(path.join(www,src)), `Missing script ${src}`);
  new vm.Script(fs.readFileSync(path.join(www,src),'utf8'), {filename:src}).runInContext(sandbox);
}
const {Game, Tiles, Input} = sandbox;
// The shipped game has the regular shift jobs switched off (Costco tasks only).
assert.equal(Game.features.shiftJobs,false,'Shift jobs ship switched off for now');
// The checks below still cover those jobs, so they stay working for later.
Game.features.shiftJobs=true;
const map=Game.map, width=map.tiles[0].length;
assert(map.tiles.every(row=>row.length===width), 'Map rows differ');
for (const row of map.tiles) for (const tile of row) assert(tile in Tiles.LEGEND, `Unknown tile ${tile}`);
const occupied=new Map();
// Preserve the approved exterior placement, but fail on new fixture overlaps.

for (const prop of map.props){
  assert(prop.type in Tiles.PROPS, `Unknown fixture ${prop.type}`);
  assert(Tiles.propImage(prop.type, prop.rotation), `Missing fixture artwork ${prop.type}`);
  const size=Tiles.PROPS[prop.type], w=prop.rotation===-90?size.h:size.w, h=prop.rotation===-90?size.w:size.h;
  assert(prop.x>=0 && prop.y>=0 && prop.x+w<=width && prop.y+h<=map.tiles.length, `Out of bounds ${prop.type}`);
  if(prop.solid===false) continue;
  for(let y=prop.y;y<prop.y+h;y++) for(let x=prop.x;x<prop.x+w;x++){
    const key=x+','+y;
    assert(!occupied.has(key), `Fixture overlap at ${key}: ${occupied.get(key)} / ${prop.type}`);
    assert(!Tiles.SOLID.has(map.tiles[y][x]), `Fixture overlaps solid tile: ${prop.type} ${key}`);
    occupied.set(key,prop.type);
  }
}
const portraits=new Map();
for(const person of [Game.player,...Game.characters]){
  for(const [key,size] of [['portrait',64],['portraitLarge',128]]){
    const src=person[key];
    assert(src,`Missing ${key} for ${person.name}`);
    const png=fs.readFileSync(path.join(www,src));
    assert.equal(png.toString('ascii',1,4),'PNG',src);
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[size,size],src);
  }
  assert(![...portraits.values()].includes(person.portraitLarge),`Shared portrait for ${person.name}`);
  portraits.set(person.name,person.portraitLarge);
}
for(const person of [...Game.characters,...Game.stations]) for(const line of person.conversation||[]) if(line.sound) assert(fs.existsSync(path.join(www,line.sound)),`Missing sound ${line.sound}`);
const debug=Game.debug;
assert(!debug.blocked(debug.player.x,debug.player.y,debug.player),'Invalid player spawn');
for(const n of debug.people) assert(!debug.blocked(n.px,n.py,n),`Invalid employee spawn ${n.name}`);
for(const v of debug.vehicles) assert(!debug.blocked(v.px,v.py,v),`Invalid vehicle spawn ${v.name}`);
// Flood fill the approved layout; stations may occupy solid counters, so check approach range.
assert(map.lot.tacoma && !map.lot.gas);
assert(map.props.some(p=>p.type.startsWith("car:jetta:")&&p.x===105&&p.y===93));
for(const y of [7,11]){
  assert(map.lot.stalls.some(s=>s.y===y&&s.x>=141&&!s.corral));
  assert(map.props.some(p=>p.y===y&&p.x>=141&&p.type.startsWith("car:")));
}
const start=[map.start.x,map.start.y], reached=new Set([start.join(',')]), queue=[start];
for(let i=0;i<queue.length;i++) for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const [x,y]=[queue[i][0]+dx,queue[i][1]+dy], key=x+','+y;
  if(x<0||y<0||x>=width||y>=map.tiles.length||reached.has(key)||Tiles.SOLID.has(map.tiles[y][x])||occupied.has(key)) continue;
  reached.add(key);queue.push([x,y]);
}
for(const [name,x,y] of [
  ['Receiving',7,66],['Stock cooler',9,51],['Charging',7,64],['Water',6,17],['Rear restroom',5,83],['Paper',22,17],['Seafood',32,55],
  ['Freezers',45,60],['Holiday',62,64],['Housewares',81,60],['Grocery',58,78],
  ['Jewelry',83,76],['Electronics',93,81],['Appliances',103,82]
]) assert(reached.has(x+','+y), `Unreachable department: ${name}`);
// Pharmacy is intentionally closed; Hearing's west entrance stays usable.
assert(!reached.has('95,5'), 'Closed pharmacy interior is reachable');
assert(reached.has('98,14'), 'Pharmacy wall blocks Hearing entrance');
// Deli and Meat stay closed; Bakery, Dairy and Produce are accessible.
assert(reached.has('20,66'), 'Chicken-room connecting door must provide access to Meat');
for(const [name,x,y] of [['Dairy',9,37],['Produce',40,82],['Bakery',20,81],['Deli',20,50],['Rotisserie',21,57]])
  assert(reached.has(x+','+y), `Unreachable cooler: ${name}`);
for(let y=43;y<=73;y++)
  assert(reached.has('31,'+y), `Blocked back-department customer aisle at ${y}`);
for(let x=4;x<=15;x++){
  for(const y of [41,42,43])assert.equal(map.tiles[y][x], 'S', 'Dairy / Deli divider wastes floor space');
  assert.equal(map.tiles[44][x], 'Z', 'Dairy and Deli must share one wall');
}
// Meat and Bakery start at the wall that separates them from Receiving (x:13).
for(let x=14;x<=27;x++){
  for(const y of [56,57,58]){
    if(x===17)assert.equal(map.tiles[y][x], 'h');
    else assert.notEqual(map.tiles[y][x], 'Z', 'Deli / Meat divider wastes floor space');
  }
  assert.equal(map.tiles[59][x], x>=26||x===15||x===16?'M':x>=17?'h':'Z', 'Deli and Meat must share one wall with connecting doors');
}
for(let y=60;y<=73;y++)assert.equal(map.tiles[y][28], y>=72?'M':'j', 'Meat frontage must end with an east-side door near Bakery');
assert.equal(map.tiles[74][28], 'M', 'Wall block beside the east Meat door must leave its opening visible');
for(let x=14;x<=27;x++){
  for(const y of [71,72,73])assert.equal(map.tiles[y][x], '.', 'Meat / Bakery divider wastes floor space');
  assert.equal(map.tiles[74][x], 'Z', 'Meat and Bakery must share one wall');
}

for(let x=3;x<=46;x++)assert.equal(map.tiles[87][x], 'W', 'South exterior must use the normal khaki wall');
// Produce cannot lead around the shelf end into the strip behind Bakery.
for(let x=14;x<=28;x++)assert(!reached.has(x+',86'), 'Produce allows walking behind bakery shelves');
// Receiving sits behind Deli, Meat and Bakery; the old northwest dock is sales floor.
for(let y=59;y<=86;y++)assert.equal(map.tiles[y][13], y===67||y===68?'M':'Z', 'Receiving needs its own wall behind Meat and Bakery');
for(const y of [64,70,75])assert.equal(map.tiles[y][2],'D','Receiving dock doors belong on the west wall');
// The stock cooler stays behind Deli, with doors into Receiving and Meat.
assert(map.tiles.slice(45,59).reduce((n,row)=>n+[...row.slice(4,17)].filter(c=>c==='S').length,0)>=150,'Stock cooler must keep its cold floor');
assert(JSON.stringify(map.coldRooms)==='[{"x":4,"y":45,"w":13,"h":14}]','Stock cooler must be the cold room');
for(let x=3;x<=12;x++)assert.equal(map.tiles[59][x], x===6||x===7?'M':'Z', 'Cooler wall must open into Receiving');
for(let y=3;y<=34;y++)assert.equal(map.tiles[y][2],'W','The northwest sales floor has no dock doors');
assert(reached.has('5,83')&&reached.has('7,66')&&reached.has('9,52'),'Receiving and its restroom must be reachable through Deli');
assert(reached.has('30,86'), 'Closing Bakery must preserve Produce access');
for(const type of ['bakeryFascia']){
  const fixture=map.props.find(p=>p.type===type);
  assert.equal(fixture.rotation,-90, 'Bakery frontage must face the east member aisle');
  assert(fixture.x>=27, 'Bakery frontage is hidden away from member aisle');
}
for(let y=36;y<=58;y++)assert.equal(map.tiles[y][17], y===51||y===52?'M':y>=54?'h':'Z', 'Deli must occupy the marked bay beside Dairy');
for(let x=18;x<=27;x++)assert.equal(map.tiles[44][x], '.', 'Crossed-out Deli divider must be removed');
assert(reached.has('23,38'), 'Deli entrance must connect to its north bay');
for(const y of [...Array.from({length:14},(_,i)=>36+i),52,53]){
  assert.equal(map.tiles[y][28],'j','Deli window / case must form one column');
  assert.notEqual(map.tiles[y][27],'N','Separate inner case must be removed');
}
assert(map.props.some(p=>p.type==='whiteStaffDoor'&&p.x===28&&p.y===50&&p.rotation===-90),'Deli entrance needs a white member-facing door');

const rotisserieSign=map.props.find(p=>p.type==='rotisserieFascia');
assert.equal(rotisserieSign.x,28,'Rotisserie sign must be mounted on the frontage wall');
assert.equal(rotisserieSign.rotation,-90);
assert(reached.has('30,56'),'Rotisserie frontage must have a clear member approach');

for(let x=18;x<=27;x++)assert.equal(map.tiles[54][x], x===25||x===26?'M':'h', 'Rotisserie must form the marked small Deli room');

// Bakery stock is visible over a low, solid counter rather than a white wall.
for(let x=14;x<=27;x++)assert.equal(map.tiles[85][x], 'G', 'Bakery south frontage must be low pastry displays');
// Produce's south face uses low fresh-produce bins, with walkable gaps.
for(let x=29;x<=45;x++)assert.notEqual(map.tiles[85][x], 'Z', 'Produce south wall hides stock');
for(const x of [30,33,37,41])assert(reached.has(x+',85'), 'Produce bins block a south approach');
for(let y=75;y<=78;y++){
  assert(reached.has('29,'+y), 'Bakery display must face an accessible member aisle');
  assert.equal(map.tiles[y][28], 'G', 'Bakery display frontage must remain visible and solid');
}


for(const c of Game.characters){
  const direct=reached.has(c.position.x+','+c.position.y);
  const acrossCounter=c.interactionRange && queue.some(([x,y])=>Math.hypot((x-c.position.x)*32,(y-c.position.y)*32)<c.interactionRange);
  assert(direct || acrossCounter,`Unreachable employee ${c.name}`);
}
for(const s of Game.stations) assert(queue.some(([x,y])=>Math.hypot((x-s.position.x)*32,(y-s.position.y)*32-2)<56),`Unreachable station ${s.name}`);
for(let y=0;y<map.tiles.length;y++) for(let x=0;x<width;x++) if(map.tiles[y][x]==='M') assert(reached.has(x+','+y),`Blocked doorway ${x},${y}`);
// Start and complete every existing employee conversation without editing dialogue.
element('startBtn').onclick();
for(const n of debug.people){
  // Stay close to the intended speaker at shared counters like Member Pick Up.
  debug.player.x=n.px-8;
  debug.player.y=n.py;
  debug.talk(); assert(!element('dialog').hidden,`Cannot talk to ${n.name}`);
  if(n.name==='Carlos')assert(n.madT>0,'Carlos must get angry as soon as conversation starts');
  for(const line of n.lines){
    if(portraits.has(line.who)){
      assert.equal(element('dPortrait').hidden,false,line.who);
      assert.equal(element('dPortrait').src,portraits.get(line.who),line.who);
      assert.equal(element('dFace').hidden,true,line.who);
    }
    debug.talk();debug.talk();
  }
  assert(element('dialog').hidden,`Cannot close conversation with ${n.name}`);
  if(n.name==='JR'){
    assert.equal(n.dir,'right');
    assert.equal(map.tiles[85][3],'t','JR uses the night-merch restroom in Receiving');
    assert(reached.has('5,82') && reached.has('5,79'));
  }
  if(n.name==='Amanda'){
    assert.equal(debug.thought,"TORTA!",'Amanda conversation must trigger first thought');
    debug.step(4.1);
    assert.equal(debug.thought,"Idk how I did TORTA!",'Follow-up must appear after TORTA');
  }
  element('keepBtn').onclick();
}
// Erik uses his callout pool in direct conversations, with his photo visible.
const supervisor=debug.people.find(n=>n.name==='Erik');
debug.teleport(Math.floor(supervisor.px/32)-1,Math.floor(supervisor.py/32));
let previousQuote=supervisor.lines[0].text;
for(let visit=0;visit<3;visit++){
  debug.talk();
  assert(supervisor.callouts.includes(supervisor.lines[0].text),'Erik must quote his callout pool to Preston');
  assert.notEqual(supervisor.lines[0].text,previousQuote,'Erik should vary his direct replies');
  assert.equal(element('dPortrait').hidden,false,'Erik portrait must appear with random dialogue');
  previousQuote=supervisor.lines[0].text;
  debug.talk();debug.talk();element('keepBtn').onclick();
}
const v=debug.vehicles[0];
debug.teleport(Math.floor(v.px/32),Math.floor(v.py/32)+1);
debug.talk();assert.equal(debug.driving,v,'Cannot board forklift');
// The forks and wheels must collide, including when reversing and moving fast.
const oldX=debug.player.x, oldY=debug.player.y;
assert(debug.blocked(102*32, 25*32, debug.player),'Forklift passes through checkout wall');
assert(debug.blocked(debug.people[0].px, debug.people[0].py, debug.player),'Forklift passes through employee');
debug.player.dir='right';
assert.equal(debug.footprint(oldX,oldY,debug.player).r-oldX,48,'Forks missing from footprint');
debug.player.x=95*32;debug.player.y=25*32;
debug.move(debug.player,900,0,1);
assert(debug.player.x<98*32,'Fast movement crosses optical counter or wall');
debug.player.x=oldX;debug.player.y=oldY;debug.player.dir='up';
// Simulate parking elsewhere before exit: vehicle coordinates used to remain stale.
debug.player.x=60*32;debug.player.y=60*32;
debug.talk();assert.equal(debug.driving,null,'Cannot exit forklift');
assert(!debug.blocked(debug.player.x,debug.player.y,debug.player),'Exit overlaps forklift');
assert(saved.size>0,'No progress saved');
const parkedX=v.px, parkedY=v.py;
new vm.Script(fs.readFileSync(path.join(www,'js/game.js'),'utf8')).runInContext(sandbox);
assert.equal(Game.debug.vehicles[0].px,parkedX,'Vehicle parking x not restored');
assert.equal(Game.debug.vehicles[0].py,parkedY,'Vehicle parking y not restored');
element('startBtn').onclick();
Game.debug.player.x=parkedX;Game.debug.player.y=parkedY+32;
Game.debug.talk();assert(Game.debug.driving,'Cannot board restored forklift');
// Fill every dismount candidate with employees and ensure Preston stays aboard.
const rider=Game.debug.player, box=Game.debug.footprint(rider.x,rider.y,rider);
const candidates=[[box.l-11,rider.y],[box.r+11,rider.y],[rider.x,box.b+14],[rider.x,box.t-2]];
const originalPeople=Game.debug.people.slice();
Game.debug.people.push(...candidates.map(([px,py])=>({px,py,dir:'down'})));
Game.debug.talk();assert(Game.debug.driving,'Exited into a blocked location');
Game.debug.people.splice(originalPeople.length);
listeners.pagehide.forEach(fn=>fn());
new vm.Script(fs.readFileSync(path.join(www,'js/game.js'),'utf8')).runInContext(sandbox);
assert(Game.debug.driving,'Driving state not restored');
assert(!Game.debug.blocked(Game.debug.player.x,Game.debug.player.y,Game.debug.player),'Restored rider is blocked');
Input.keys.up=true; listeners.blur.forEach(fn=>fn());assert.equal(Input.keys.up,false,'Blur leaves movement active');
// Omar runs both directions beside the registers and stops for conversation.
const omar=Game.debug.people.find(n=>n.name==='Omar');
assert(omar && omar.look.heightScale<.7,'Omar must be visibly short');
Game.debug.teleport(90,60);
const omarStartY=omar.py, directions=new Set();
const carlos=Game.debug.people.find(n=>n.name==='Carlos'),borhan=Game.debug.people.find(n=>n.name==='Borhan');
const banterSeen=new Set();let cashiersMoved=false, reachedBack=false, returnedToRegisters=false;
assert.equal(omar.look.vest,"#d8352a",'Omar needs his Costco vest');
Game.debug.step(1);
assert.equal(omar.py,omarStartY,'Omar needs a pause before running');
for(let i=0;i<1000;i++){
  Game.debug.step(.02);directions.add(omar.dir);
  for(const cashier of [carlos,borhan]){
    if(cashier.bubble){
      banterSeen.add(cashier.bubble);
      assert(carlos.madT>0,'Carlos must stay angry throughout the cashier conversation');
    }
    assert(!Game.debug.blocked(cashier.px,cashier.py,cashier),'Cashier walked into a fixture or person');
  }
  if(Math.abs(omar.py-190)<1)reachedBack=true;
  if(reachedBack && Math.abs(omar.py-omarStartY)<1)returnedToRegisters=true;
  if(carlos.py!==carlos.hy && borhan.py!==borhan.hy)cashiersMoved=true;
  assert(omar.py>=(5+1)*32-2 && omar.py<=(35+1)*32-2,'Omar left his store route');
  assert(!Game.debug.blocked(omar.px,omar.py,omar),'Omar ran into a fixture');
}
assert(directions.has('up')&&directions.has('down'),'Omar must run back and forth');
assert(reachedBack && returnedToRegisters,'Omar must dash to the back and return');
assert(cashiersMoved,'Carlos and Borhan must walk toward each other');
assert(banterSeen.has(carlos.banter.line)&&banterSeen.has(carlos.banter.reply),'Both cashiers need their ambient lines');
Game.debug.player.x=omar.px-30;Game.debug.player.y=omar.py;
const stoppedY=omar.py;Game.debug.step(.02);
assert.equal(omar.py,stoppedY,'Omar must stop near Preston');
assert.equal(omar.lines[0].text,"What's up, kid?");
assert.equal(omar.lines[1].text,"What's up, mijito?");
// Erik calls out without interaction, uses the configured pool, and avoids repeats.
const erik=Game.debug.people.find(n=>n.name==='Erik');
Game.debug.teleport(90,60);
erik.calloutTime=0;erik.calloutWait=0;Game.debug.step(.02);
assert(erik.callouts.includes(erik.bubble),'Erik needs a random ambient quote');
assert(!erik.moving,'Erik must pause to deliver his callout');
const firstCallout=erik.bubble;
Game.debug.step(4.1);assert.equal(erik.bubble,null,'Erik callout must clear');
erik.calloutWait=0;Game.debug.step(.02);
assert.notEqual(erik.bubble,firstCallout,'Erik must not repeat a callout immediately');
// Omar's call is local to the front, never audible from elsewhere.
const originalMigMig=sandbox.Sound.migMig;let migCalls=0;
sandbox.Sound.migMig=()=>migCalls++;
function startOmarDash(){
  omar.px=omar.hx;omar.py=omar.hy;omar.dashRoute=null;omar.patrolIndex=1;omar.patrolWait=0;
  Game.debug.step(.02);
}
Game.debug.teleport(94,35);startOmarDash();
assert.equal(migCalls,1,'Omar call must be audible at the front');
Game.debug.teleport(70,5);startOmarDash();
assert.equal(migCalls,1,'Omar call must be silent away from the front');
Game.debug.teleport(94,35);
omar.px=74.5*32;omar.py=6*32-2;omar.dashRoute=null;omar.patrolIndex=0;omar.patrolWait=0;
Game.debug.step(.02);
assert.equal(migCalls,1,'Back-of-store departure must be silent at the front');
sandbox.Sound.migMig=originalMigMig;
// Entering the stock cooler triggers a complaint; leaving clears the cold state.
Game.debug.teleport(7,58);Game.debug.step(.02);
assert(Game.debug.cold, 'Preston must feel cold in the stock cooler');
assert(Game.debug.thought && element('toast').textContent.includes(Game.debug.thought), 'Cooler entry needs a visible cold complaint');
Game.debug.step(5);Game.debug.step(20);
assert(Game.debug.thought, 'Staying in the cooler needs another complaint');
Game.debug.teleport(10,62);Game.debug.step(.02);
assert(!Game.debug.cold, 'Preston must warm up after leaving the cooler');
assert.equal(Game.debug.thought,null,'Cold complaint must clear after leaving');
let actions=0;Input.onAction=()=>actions++;
listeners.keydown.forEach(fn=>fn({code:'Space',repeat:true,target:{tagName:'DIV'},preventDefault(){}}));
assert.equal(actions,0,'Held action repeats');
// Exercise a fresh shift independently of the restored driving test.
saved.clear();
new vm.Script(fs.readFileSync(path.join(www,'js/game.js'),'utf8')).runInContext(sandbox);
element('startBtn').onclick();
const sim=Game.debug, shift=sim.shift;
// Borhan eats lunch in his Altima: opening the door starts the "smells like Indian" scene.
sim.teleport(101,94);sim.step(.02);
sim.player.dir='left';
assert.equal(sim.cars.near()?.who,'Borhan','The gap beside the Altima must reach its driver door');
sim.player.dir='right';
assert.equal(sim.cars.near()?.who,'Carlos','The same gap must reach the Gladiator passenger door when facing it');
sim.teleport(104,94);
assert.equal(sim.cars.near()?.who,'Omar','The gap beside the Jetta must reach its passenger door');
sim.teleport(98,94);sim.player.dir='left';
assert.equal(sim.cars.near()?.who,'Nick','The gap beside the Corvette must reach its driver door');
assert(sandbox.Chatter.every(c=>c.pair.every(name=>Game.characters.some(p=>p.name===name))),'Every chatter pair must name existing coworkers');
sim.teleport(101,94);sim.player.dir='left';
sim.cars.open('Borhan');
assert.equal(sim.state,'car','Opening the Altima must move the camera inside the car');
assert(!element('carScene').hidden&&element('dialog').hidden,'The car scene uses its own first-person view');
const scene=sim.cars.scene;
scene.tick(.5);sim.talk();
assert.equal(element('carName').textContent,'Preston');
assert.equal(element('carLine').textContent,'Smells like Indian!','Preston must react to the smell first');
assert(!/[\u3040-\u30ff]/.test(sim.cars.list.map(c=>c.sfx+c.title+c.intro).join('')),'Car scenes must not use Japanese text');
for(let i=0;i<10&&!scene.closing;i++)sim.talk();
assert(scene.closing,'The last line must close the door');
scene.tick(.5);scene.tick(.5);
assert.equal(sim.state,'play','Closing the door must return to the lot');
sim.step(.6);assert(sim.cars.door.open<.1,'Borhan must shut the door after the talk');
for(const who of ['Carlos','Omar']){
  sim.cars.open(who);assert.equal(sim.state,'car');
  for(let i=0;i<10&&!scene.closing;i++)sim.talk();
  scene.tick(.5);scene.tick(.5);
  assert.equal(sim.state,'play',who+' car scene must end');
  sim.step(1);
}
assert.equal(shift.s.cash,10000);
const legacy=sandbox.createShift({saved:{cash:37},people:[]}).s;
assert.equal(legacy.cash,10037);
const restored=sandbox.createShift({saved:JSON.parse(JSON.stringify(legacy)),people:[]}).s;
assert.equal(restored.cash,10037);
assert.equal(restored.ledger.filter(([n])=>n==="Opening deposit").length,1);
const jobAt=(x,y,expected)=>{
  assert(reached.has(x+','+y),'Blocked shift stop '+x+','+y);
  sim.teleport(x,y);element('work').onclick();assert.equal(shift.s.job,expected);
};
sim.render(0);
jobAt(114,91,0);
// Carts are collected only from the lot corrals, then nested at the entrance.
assert(shift.carts.corrals.length>=2,'The lot needs cart corrals');
for(let i=0;i<10&&shift.s.job===0;i++){
  const [,x,y]=shift.target(),before=shift.cartCount();
  const corral=shift.carts.corrals.find(c=>c.x===x&&c.y+8===y);
  assert(corral,'Cart pickups must be at a corral');
  const inCorral=shift.carts.count(corral);
  jobAt(x,y,before+inCorral>=10?1:0);
  assert.equal(shift.cartCount(),Math.min(10,before+inCorral));
  assert.equal(JSON.parse(saved.get("prestons-shift-save-v1")).shift.carts,shift.cartCount());
  sim.render(.4);
}
assert.equal(shift.s.job,1);assert.equal(shift.cartCount(),10);
element("mapBtn").onclick();element("site").onclick();element("indoors").onclick();element("closeMap").onclick();
const frontBefore=shift.s.frontCarts;
jobAt(114,91,2);
assert.equal(shift.cartCount(),0);
assert.equal(shift.s.frontCarts,Math.min(32,frontBefore+10),'Returned carts must be nested at the entrance');
// Members refill corrals and take carts from the front.
const someCorral=shift.carts.corrals[0],inside=shift.carts.count(someCorral);
shift.carts.deposit(someCorral);assert.equal(shift.carts.count(someCorral),Math.min(16,inside+1));
const front=shift.s.frontCarts;shift.carts.take();assert.equal(shift.s.frontCarts,Math.max(0,front-1));
for(const [name,expected] of [['Borhan',3],['Carlos',5]]){
  const n=sim.people.find(n=>n.name===name);
  sim.teleport(98,Math.floor(n.py/32));sim.talk();
  for(let i=0;i<50&&!element('dialog').hidden;i++)sim.talk();
  assert.equal(shift.s.job,expected);
  if(expected===3)jobAt(...shift.target().slice(1),4);
}
sim.teleport(110,81);sim.talk();assert(sim.driving);
for(const [y,expected] of [[76,6],[63,7],[76,8],[63,9],[72,10]]){
  const dir=y*32<sim.player.y?'up':'down';
  Input.keys[dir]=true;
  for(let i=0;i<300&&Math.abs(sim.player.y-(y*32+30))>6;i++)sim.step(1/60);
  Input.keys[dir]=false;sim.step(.02);
  element('work').onclick();assert.equal(shift.s.job,expected);
  sim.render(1);
}
sim.talk();assert(!sim.driving);
jobAt(110,36,-1);assert(shift.s.cash>0&&shift.s.day===2);
element('work').onclick();assert.equal(shift.s.job,0);assert.equal(shift.cartCount(),0);
assert(shift.carts.corrals.reduce((n,c)=>n+shift.carts.count(c),0)>=10,'A new shift needs at least 10 carts in the corrals');
assert(sim.blocked(109*32,95*32,sim.player),'Parked Tacoma should block walking through the car');
element('toast').hidden=true;
let peak=0;
for(let i=0;i<2400;i++){
  shift.tick(.05,0);sim.floor.tick(.05);peak=Math.max(peak,sim.floor.line.length);
}
assert(peak>4,'Rush should grow checkout line');
assert(element('toast').hidden,'Unexpected announcement during two minutes of shopping traffic');
// July side story uses its own checkpoints and keeps the regular shift intact.
element('badge').onclick();element('edit').onclick();
// The closet: full outfits, then single pieces mixed freely.
sim.closet.pick('outfit','grandpa');element('applyLook').onclick();
assert(sim.look.dressShoes&&sim.look.tie,'The grandpa outfit needs suit shoes and a tie');
element('edit').onclick();
sim.closet.pick('outfit','western');
element('fuzz').onclick();element('applyLook').onclick();
assert.equal(JSON.parse(saved.get("prestons-shift-save-v1")).shift.wardrobe.top,"blackWestern");
element('edit').onclick();sim.closet.pick('outfit','gym');element('cancelLook').onclick();
assert.equal(shift.s.wardrobe.top,'blackWestern','Cancel keeps the saved look');
assert(!sim.look.dressShoes&&!sim.look.tie,'Changing out of the grandpa outfit drops the suit shoes and tie');
// Mix pieces: any top with any pants and shoes.
element('edit').onclick();
sim.closet.pick('top','creamDress');sim.closet.pick('bottom','jeans');sim.closet.pick('shoes','suitShoes');sim.closet.pick('extra','none');
element('applyLook').onclick();
assert(sim.look.shirt==='#ece6d4'&&sim.look.pants==='#36577e'&&sim.look.dressShoes&&!sim.look.vest,'Pieces must combine freely');
// YoungLA costs money once; after that it's owned.
const closetCash=shift.s.cash;
element('edit').onclick();sim.closet.pick('top','ylaPumpBlack');sim.closet.pick('bottom','ylaShorts');element('applyLook').onclick();
assert.equal(shift.s.cash,closetCash-87,'YoungLA pieces are paid for at checkout');
assert(sim.look.shorts&&sim.look.chestPrint,'YoungLA shorts and tee must show on Preston');
assert(shift.s.owned.includes('ylaPumpBlack')&&shift.s.owned.includes('ylaShorts'));
element('edit').onclick();sim.closet.pick('top','sageTee');sim.closet.pick('top','ylaPumpBlack');element('applyLook').onclick();
assert.equal(shift.s.cash,closetCash-87,'Owned YoungLA pieces are free to wear again');
const rich=shift.s.cash;shift.s.cash=10;
element('edit').onclick();sim.closet.pick('bottom','ylaJoggers');
assert.equal(sim.closet.save(),false,'Without enough cash the YoungLA haul must not go through');
element('cancelLook').onclick();shift.s.cash=rich;
element('edit').onclick();sim.closet.pick('outfit','western');element('applyLook').onclick();
assert(shift.s.peachFuzz&&Game.player.look.casio);
element('toggleStory').onclick();
assert(sim.story.active());assert(!element('cinema').hidden);
const advanceScene=()=>{
  assert(!element('cinema').hidden);
  assert(sim.story.camera(.1));sim.render(1);element('nextScene').onclick();
};
advanceScene();
for(let i=0;i<6;i++){
  const [,x,y,name]=shift.target();
  if(name){
    const n=sim.people.find(p=>p.name===name);
    sim.teleport(Math.floor(n.px/32)-1,Math.floor(n.py/32));
    sim.talk();
    for(let j=0;j<20&&!element('dialog').hidden;j++)sim.talk();
    if(name==="Amanda")assert.equal(shift.s.friends[name],0,"Amanda is Preston's ex: no friendship");
    else assert(shift.s.friends[name]>=2);
  }else{
    assert(reached.has(x+','+y));sim.teleport(x,y);element('work').onclick();
  }
  advanceScene();assert.equal(shift.s.chapter,i+1);
}
assert(shift.s.julyDone&&!sim.story.active());assert.equal(shift.s.job,0);
new vm.Script(fs.readFileSync(path.join(www,'js/game.js'),'utf8')).runInContext(sandbox);
assert(Game.debug.shift.s.julyDone);
assert.equal(Game.debug.shift.s.peachFuzz,true);
// Walk from the house to the driveway, drive both ways and keep the shift.
element('stone-oak').onclick();
const trip=Game.debug,place=()=>trip.home.p.place;
assert.equal(place(),'inside');trip.render(0);trip.talk();
assert.equal(place(),'yard');trip.render(0);
function travel(key,frames){
  Input.keys[key]=true;
  for(let i=0;i<frames;i++)trip.step(1/60);
  Input.keys[key]=false;
}
travel('down',36);travel('left',78);
trip.talk();assert.equal(place(),'road');trip.render(.2);
assert(element('station').textContent.includes('The Weeknd'));
for(const name of ['Kendrick Lamar','Loud mix','Radio off','The Weeknd']){
  element('radioBtn').onclick();
  assert(element('station').textContent.includes(name));
  trip.render(.3);
}
travel('up',50);
const before=trip.home.p.speed;
travel('down',8);assert(trip.home.p.speed<before);
travel('right',10);assert(trip.home.p.y>268);
trip.shift.s.weather=2;trip.render(2);
for(let i=0;i<60&&place()==='road';i++)travel('up',60);assert.equal(place(),'store');
assert.equal(trip.shift.s.job,0);
trip.talk();assert.equal(place(),'road');
for(let i=0;i<60&&place()==='road';i++)travel('up',60);assert.equal(place(),'yard');
assert(trip.shift.s.peachFuzz);
// The far kiosk accepts an order. Only collection grants food and energy.
trip.home.enter('store',0,0);trip.teleport(116,52);trip.shift.s.energy=52;
trip.talk();assert.equal(trip.state,'foodCourt','The kiosk should open the food court menu');
assert.equal(trip.foodCourt.pay(),false,'An empty order cannot be paid');
const cashBeforeFood=trip.shift.s.cash;
trip.foodCourt.add('combo');trip.foodCourt.add('pepSlice');trip.foodCourt.add('nope');
assert.equal(trip.foodCourt.tray.length,2);
assert.equal(trip.foodCourt.pay(),true);assert.equal(trip.state,'play');
assert.equal(trip.shift.s.cash,Math.round((cashBeforeFood-3.49)*100)/100);
assert.equal(JSON.stringify(trip.shift.s.tray),'["combo","pepSlice"]');
for(const section of sandbox.FoodCourtMenu)for(const item of section.items)assert(item.price>0&&item.name&&item.icon,'Menu item '+item.id);
assert.equal(trip.shift.s.ticket,101);assert.equal(trip.hotdogs,0);
assert.equal(trip.shift.s.energy,52);
new vm.Script(fs.readFileSync(path.join(www,'js/game.js'),'utf8')).runInContext(sandbox);
element('startBtn').onclick();
const pickup=Game.debug;
assert.equal(pickup.shift.s.ticket,101);
pickup.teleport(110,51);pickup.render(2);pickup.talk();
for(let i=0;i<8&&!element('dialog').hidden;i++)pickup.talk();
assert.equal(pickup.hotdogs,1);assert.equal(pickup.shift.s.energy,100);
assert.equal(pickup.shift.s.ticket,undefined);assert.equal(pickup.shift.s.tray,undefined);
for(const option of element("mapRoute").children){
  if(!option.value)continue;
  const steps=pickup.floor.walkingPath([110,51],option.value.split(",").map(Number));
  if(option.value!=="110,51")assert.equal(String(steps.at(-1)),option.value);
  assert(steps.every(step=>reached.has(String(step))));
  assert(reached.has(option.value),"Blocked route "+option.textContent+" "+option.value);
}
pickup.teleport(116,52);pickup.talk();pickup.foodCourt.add('pepSlice');pickup.foodCourt.pay();
const icons=[],drawIcon=sandbox.FoodCourtIcon;
sandbox.FoodCourtIcon=(g,id)=>{icons.push(id);drawIcon(g,id);};
pickup.teleport(110,51);pickup.render(2);pickup.talk();
assert(icons.length&&icons.every(icon=>icon==="slicePep"),"Pizza pickup artwork "+icons);
sandbox.FoodCourtIcon=drawIcon;
for(let i=0;i<8&&!element('dialog').hidden;i++)pickup.talk();
assert.equal(pickup.hotdogs,1);
// Optional jobs can be completed without changing the main shift checklist.
const {jobs,phone,home,shift:career}=pickup;
const apps=element('apps');
const tap=text=>{
  const button=apps.children.find(e=>e.textContent.includes(text)&&e.onclick);
  assert(button,"Missing phone action "+text);button.onclick();
};
for(const page of ["Home","GPS","Bank","Schedule","Music","Messages"])phone.open(page);
tap("Front end");tap("Who wants lunch");
assert.equal(career.s.inbox["Front end • Group"].length,3);
phone.open("Camera");tap("Save photo");assert.equal(phone.page,"Gallery");phone.close();
pickup.teleport(110,24);assert(pickup.blocked(111.5*32,24.9*32,pickup.player));
// Space parks job equipment where Preston stands; F beside it gets back on.
jobs.choose(6);{
  const [,x,y]=jobs.target();pickup.teleport(x,y);element("work").onclick();
  assert(jobs.mounted(),'Pallet jack should be mounted');
  pickup.teleport(x+2,y);pickup.talk();
  assert(!jobs.mounted()&&career.s.assignment.off,'Space should park the pallet jack');
  const [,px,py]=jobs.target();assert.equal(px,x+2);assert.equal(py,y);
  pickup.teleport(px,py);element("work").onclick();
  assert(jobs.mounted()&&!career.s.assignment.off,'F beside the pallet jack should remount it');
  jobs.choose(null);
}
for(let i=0;i<jobs.list.length;i++){
  const cash=career.s.cash;
  jobs.choose(i);
  for(let k=0;k<12&&career.s.assignment;k++){
    const [,x,y]=jobs.target();
    assert(reached.has(x+','+y),'Unreachable '+jobs.target());
    pickup.teleport(x,y);
    pickup.step(.02);pickup.render(.3);
    if(!career.s.assignment)break;
    element("work").onclick();
    if(i<5||i>=9||i===5&&k%2===0){
      assert.equal(phone.page,"Station");
      const [,opts,correct]=jobs.question();
      if(k===0)assert.equal(jobs.answer((correct+1)%opts.length),"Check again");
      tap(opts[correct]);
    }
  }
  if(i===8){
    assert.equal(pickup.state,"break");
    element("breakLeave").onclick();
    assert.equal(pickup.state,"play");
  }
  assert(!career.s.assignment,"Incomplete "+jobs.list[i][0]);
  assert.equal(career.s.cash,cash+8);
}
pickup.teleport(114,24);pickup.step(.02);
assert.equal(pickup.state,"play","Walking past a table should not interrupt a shift");
assert.equal(element("talkBtn").textContent,"SIT");
const beforeBreak=career.s.cash;
for(const y of [20,27]){
  pickup.teleport(114,y);pickup.talk();
  assert.equal(pickup.state,"break");
  pickup.talk();
  assert.equal(element("breakName").textContent,"Borhan");
  const speakers=new Set();
  for(let t=0;t<70&&pickup.state==="break";t++){
    speakers.add(element("breakName").textContent);
    pickup.breakRoom.tick(1);
  }
  assert.equal([...speakers].sort().join(),"Borhan,Break room,Carlos,Nick,Omar,Preston");
  assert.equal(career.s.cash,beforeBreak);
  assert.equal(pickup.state,"play");
}
assert.equal(career.s.job,0);
assert(!pickup.blocked(111.5*32,24.9*32,pickup.player));
home.enter("inside",206,100);pickup.talk();assert.equal(phone.page,"Mirror");phone.close();
for(const dest of [3,5,6]){
  home.navigate(dest);home.drive(false);
  home.gear();assert(home.p.reverse);pickup.render(1);home.gear();
  sandbox.City.signal(home.p,-1);assert.equal(home.p.signal,-1);
  home.p.distance=3599;home.p.speed=65;
  pickup.step(.03);pickup.render(1);
  assert.equal(home.p.place,dest===6?"window":"district");
}
home.p.x=295;pickup.talk();assert.equal(phone.page,"Drive-through");tap("Fries");
assert.equal(home.p.bag,"Fries");
for(let a=0;a<9;a++)for(let b=0;b<9;b++){
  if(!sandbox.City.stops[a]||!sandbox.City.stops[b])continue;
  const trip=sandbox.SATXMap.route(a,b);
  assert(Number.isFinite(trip.total));
  assert.equal(trip.steps.at(-1)?.b??a,b);
}
phone.open("GPS");tap("In-N-Out");phone.close();home.drive(false);
assert.equal(home.p.dest,7);
home.p.distance=3599;home.p.speed=65;pickup.step(.03);pickup.render(1);
assert.equal(home.p.place,"window");
home.p.x=298;pickup.talk();
const balance=career.s.cash;
tap("Double-Double");
assert.equal(career.s.cash,balance-6);
assert.equal(home.p.bag,"Double-Double");
assert.equal(career.s.ledger[0][0],"In-N-Out • Double-Double");
for(const friend of ["Borhan","Omar","Carlos"])assert.equal(career.s.friends[friend],5);
function arriveAt(id){
  home.navigate(id);home.drive(false);
  home.p.distance=3599;home.p.speed=65;pickup.step(.03);pickup.render(1);
}
phone.open("Messages");tap("Best friends");tap("Usual after work?");phone.close();assert(career.s.meetForBurgers);
arriveAt(7);pickup.talk();assert.equal(home.p.place,"diner");pickup.render(1);
function useAt(x,y){Object.assign(home.p,{x,y});pickup.talk();}
useAt(221,151);const cashBefore=career.s.cash;tap("Preston’s usual");
assert.equal(career.s.cash,cashBefore-19);assert(home.p.ticket);
useAt(395,151);assert.equal(home.p.bag,"Preston’s usual");
career.s.energy=34;useAt(121,240);assert.equal(career.s.energy,89);assert(!home.p.bag);assert(home.p.shared);
useAt(305,295);assert(home.road());assert(!career.s.meetForBurgers);
arriveAt(8);assert.equal(home.p.place,"gym");pickup.render(1);
useAt(489,151);assert.equal(career.s.gym.stage,0);
for(const x of [121,305,489])useAt(x,151);
assert.equal(career.s.gym.sessions,1);assert.equal(career.s.gym.minutes,40);
assert.equal(JSON.parse(saved.get("prestons-shift-save-v1")).shift.gym.sessions,1);
useAt(305,295);assert(home.road());
career.s.manualPark=true;home.navigate(0);home.drive(false);
home.p.distance=3599;home.p.speed=65;pickup.step(.03);
assert(home.p.parking);pickup.talk();pickup.step(.02);assert.equal(home.p.place,"store");
// Costco errands: grab merchandise, pay at Borhan's register, wear it right away.
{
  const er=sim.shift.errands,st=sim.shift.s,before=st.cash,work=()=>er.work();
  assert(sandbox.Wardrobe.locked(sandbox.Wardrobe.find('shoes','costcoSneakers'),st.owned.filter(id=>id!=='costcoSneakers')),'Costco sneakers stay locked until bought');
  for(const e of er.list.filter(e=>e.grab))assert(!sim.blocked((e.grab[0]+.5)*32,(e.grab[1]+1)*32-2,sim.player),`Errand spot for ${e.id} must be walkable`);
  er.choose('sneakers');sim.teleport(59,41);work();
  assert.equal(st.errand?.stage,1,'Grabbing the sneakers moves the errand to checkout');
  const [,bx,by]=er.target();sim.teleport(Math.round(bx),Math.round(by)+1);work();
  assert(!st.errand&&st.owned.includes('costcoSneakers'),'Paying at the register finishes the sneaker errand');
  assert.equal(Math.round((before-st.cash)*100),1999,'Sneakers cost $19.99');
  assert(sim.look.sneakerTrim,'Preston wears the sneakers after buying them');
}
// Tasks-only mode: no shift job on the bar, WORK opens the Costco checklist.
{
  Game.features.shiftJobs=false;
  const st=sim.shift.s;delete st.errand;
  sim.shift.tick(1,0);
  assert(/TASKS/.test(element('task').textContent),'The task bar invites picking a Costco task');
  assert(!sim.shift.hasTarget()&&sim.shift.remaining().length===0&&sim.shift.cartCount()===0,'No shift job markers while jobs are off');
  sim.shift.errands.choose('chicken');sim.shift.tick(1,0);
  assert(/rotisserie chicken/.test(element('task').textContent)&&sim.shift.hasTarget(),'An active task shows on the bar with a marker');
  sim.shift.errands.choose(null);
  Game.features.shiftJobs=true;
}
// Cashier breaks use the store clock even when shift jobs are disabled.
{
  Game.features.shiftJobs=false;
  saved.clear();
  const reload=()=>{
    new vm.Script(fs.readFileSync(path.join(www,'js/game.js'),'utf8')).runInContext(sandbox);
    element('startBtn').onclick();
    return Game.debug;
  };
  const store=reload();
  const status=name=>{
    store.phone.open('Schedule');
    const row=apps.children.find(el=>el.textContent.startsWith(name));
    store.phone.close();
    assert(row,`Missing Schedule entry for ${name}`);
    return row.textContent;
  };
  const at=(n,x,y)=>Math.hypot(n.px-(x+.5)*32,n.py-(y+1)*32+2)<1;
  for(const [name,start,sign] of [['Borhan',600,'RELIEF'],['Carlos',645,'BREAK']]){
    const n=store.people.find(p=>p.name===name);
    const partner=store.people.find(p=>p.name===(name==='Borhan'?'Carlos':'Borhan'));
    const lane=map.props.find(p=>p.type==='checkoutLane'&&p.y===Math.floor(n.hy/32)-1);
    const laneLabels=()=>{
      const labels=[];
      const g=Object.create(context2d,{fillText:{value:text=>labels.push(text)}});
      store.floor.register(g,lane,1);
      return labels;
    };
    const walk=()=>{
      for(let i=0;i<350;i++){
        const {px,py}=n;
        store.step(.02);
        assert(Math.hypot(px-n.px,py-n.py)<8,`${name} must walk without teleporting`);
        assert(!store.blocked(n.px,n.py,n),`${name} must avoid fixtures and other people`);
        assert(!partner.onBreak&&!partner.returning,'Breaks must be staggered');
        assert(!n.chatting&&!n.bubble,'No cashier banter while away');
      }
    };
    store.teleport(90,60);
    store.shift.s.minutes=start-.05;
    store.step(.02);
    assert(!n.onBreak,'No early break');
    walk();
    assert(n.onBreak&&at(n,115,24),`${name} must walk to the break room`);
    assert.match(status(name),/on break/i);
    assert(laneLabels().includes(sign),`${name}'s lane needs a ${sign} sign`);
    if(name==='Borhan'){
      const {errands,s}=store.shift;
      errands.choose('cap');store.teleport(64,41);element('work').onclick();
      const [,x,y]=store.shift.target();
      assert.equal(Math.round(x),99);assert.equal(Math.round(y),39,'Relief keeps payment at lane 3');
      store.teleport(98,39);element('work').onclick();
      assert(!s.errand&&s.owned.includes('costcoCap'),'A relief cashier can ring up merchandise');
    }
    store.teleport(114,24);
    store.talk();
    assert(!element('dialog').hidden,'Cashiers must remain reachable on break');
    store.shift.s.minutes=start+30;
    store.step(.2);
    assert(at(n,115,24),'The return trip waits for the conversation to finish');
    for(let i=0;i<50&&!element('dialog').hidden;i++)store.talk();
    assert(element('dialog').hidden);
    store.teleport(90,60);
    store.step(.02);
    assert(!n.onBreak&&n.returning&&laneLabels().includes(sign),'Keep the sign up until the cashier returns');
    assert.match(status(name),/returning/i);
    walk();
    assert(!n.returning&&Math.hypot(n.px-n.hx,n.py-n.hy)<1,`${name} must resume duty at the register`);
    assert.match(status(name),/on duty/i);
    assert(!laneLabels().includes(sign));
  }
  // Restore the current break from the saved time, without new save fields.
  store.shift.s.minutes=626;
  store.shift.errands.choose('socks');
  const resumed=reload();
  const cashier=resumed.people.find(n=>n.name==='Borhan');
  assert(cashier.onBreak&&at(cashier,115,24),'Reloading during a break must restore the cashier in the break room');
  assert.equal(resumed.shift.s.errand.id,'socks');
  Game.features.shiftJobs=true;
}
console.log(`PASS: ${scripts.length} scripts; ${width}×${map.tiles.length} map; ${map.props.length} fixtures; assets, spawns, doors, reachability, dialogue, cashier breaks, forklift exit, saving, input.`);
