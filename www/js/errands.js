// Costco errands: things Preston buys with his own money on shift. Pick one in
// the Tasks checklist (tap the task bar), follow the gold marker and use WORK. Food is paid for
// where it's served; merchandise is grabbed from its table and rung up at
// Borhan's register, then goes straight into the closet and onto Preston.
// Prices: hot dog and chicken are the long-standing Costco prices; the cap and
// socks are placeholders, so change them here if the store tag says otherwise.
window.ErrandList = [
  { id: "hotdog", task: "Pick up a $1.50 hot dog", name: "Hot dog & soda", where: "Food court kiosk", price: 1.50, repeat: true },
  { id: "chicken", task: "Grab a rotisserie chicken", name: "Kirkland rotisserie chicken", where: "Deli • hot case", price: 4.99, repeat: true,
    grab: [29, 56], show: [28.4, 55.2], energy: 45 },
  { id: "sneakers", task: "Get the Costco shoes", name: "Kirkland Signature sneakers", where: "Clothing", price: 19.99,
    grab: [59, 41], show: [60.5, 39.6], wear: ["shoes", "costcoSneakers"],
    cashier: "Kirkland sneakers? Finally something better than YoungLA." },
  { id: "cap", task: "Get the Costco hat", name: "Kirkland Signature cap", where: "Clothing", price: 12.99,
    grab: [64, 41], show: [65.5, 39.6], wear: ["hat", "costcoCap"],
    cashier: "The cap's hard. You still look like a torta lover, though." },
  { id: "socks", task: "Get the Costco socks", name: "Kirkland Signature athletic socks · 6 pairs", where: "Clothing", price: 14.99,
    grab: [55, 45], show: [55.5, 43.6], wear: ["socks", "costcoSocks"],
    cashier: "Six pairs. Maybe your feet will stop smelling like tortas." },
];

// Pictures of each item for the phone list and the store displays, on a 40 × 28 grid.
window.ErrandIcon = (g, id, x, y, s = 1) => {
  const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a * s, y + b * s, w * s, h * s); };
  const RED = "#c8102e", BLUE = "#005daa", WHITE = "#f6f6f2", SOLE = "#dcdad2";
  if (id === "sneakers") {
    // Low-top leather court shoe: white base, red toe and heel overlays, blue side stripe, gum-free white sole.
    for (const [ox, oy] of [[2, 8], [12, 15]]) {
      R(ox, oy + 6, 26, 3, SOLE); R(ox, oy + 8, 26, 1, "#bdbab0");                 // sole
      R(ox + 1, oy + 1, 15, 6, WHITE); R(ox + 15, oy + 3, 10, 4, WHITE);          // upper
      R(ox + 18, oy + 3, 8, 4, RED); R(ox + 22, oy + 2, 3, 1, RED);                // toe cap
      R(ox + 1, oy, 6, 7, RED);                                                      // heel counter
      R(ox + 6, oy + 4, 13, 2, BLUE); R(ox + 12, oy + 3, 6, 1, BLUE);               // side stripe
      R(ox + 8, oy, 6, 2, "#2a2c31"); R(ox + 9, oy + 1, 1, 3, WHITE); R(ox + 12, oy + 1, 1, 3, WHITE); // collar and laces
      R(ox + 3, oy + 2, 2, 1, WHITE);                                                // heel tab
    }
  } else if (id === "cap") {
    R(8, 6, 22, 12, "#1d3566"); R(10, 4, 18, 3, "#1d3566"); R(4, 17, 30, 4, "#172a52"); // crown and brim
    R(14, 8, 10, 6, WHITE); R(14, 8, 10, 2, RED); R(14, 12, 10, 2, BLUE);          // front patch
    R(18, 3, 2, 2, "#284889"); R(9, 9, 2, 6, "#284889");
  } else if (id === "socks") {
    for (const ox of [6, 18]) {
      R(ox, 2, 10, 16, WHITE); R(ox, 18, 15, 6, WHITE); R(ox + 11, 19, 5, 5, "#e6e6e0");
      R(ox, 4, 10, 2, RED); R(ox, 7, 10, 2, BLUE); R(ox, 2, 10, 1, "#d9d9d2"); R(ox, 22, 4, 2, "#cfcfc8");
    }
    R(2, 12, 36, 5, "#1d3566"); R(4, 13, 14, 3, WHITE);                           // package band
  } else if (id === "chicken") {
    R(4, 14, 32, 10, "#1e1f22"); R(3, 22, 34, 3, "#111214");                       // black tray
    R(7, 6, 26, 12, "#b8692b"); R(9, 4, 22, 4, "#c9782f"); R(11, 7, 8, 3, "#e2a04f");
    R(5, 10, 4, 6, "#a85a22"); R(31, 10, 4, 6, "#a85a22");
    R(4, 3, 32, 1, "#dfe9ee88"); R(3, 4, 1, 18, "#dfe9ee88"); R(36, 4, 1, 18, "#dfe9ee88"); // clear lid
    R(14, 18, 12, 3, "#f3e2a8"); R(15, 19, 10, 1, RED);
  } else if (id === "hotdog") {
    R(2, 12, 26, 7, "#e6b765"); R(1, 14, 28, 3, "#a94a2c"); for (let i = 3; i < 27; i += 4) R(i, 13, 2, 1, "#f2c230");
    R(29, 4, 9, 18, "#f4f4f0"); R(29, 9, 9, 6, "#c41f2f"); R(33, 1, 1, 4, "#d9dde0");
  }
};

window.createErrands = ({ shift, save, toast, foodCourt, people, wear }) => {
  const s = shift.s;
  s.errandsDone ??= {};
  s.errandDay ??= {};            // food tasks tick off for the day they were done
  s.owned ??= [];
  const byId = id => ErrandList.find(e => e.id === id);
  const money = n => "$" + n.toFixed(2);
  const owned = e => e.wear && s.owned.includes(e.wear[1]);
  const cashier = () => people().find(n => n.name === "Borhan");
  function choose(id) {
    if (id == null) { delete s.errand; save(); return; }
    s.errand = { id, stage: 0 }; save();
    const e = byId(id);
    toast("Task • " + e.task + " • " + money(e.price) + " • Follow the gold marker");
  }
  function target() {
    const a = s.errand, e = a && byId(a.id);
    if (!e) return null;
    if (e.id === "hotdog") return s.ticket ? ["Pick up your order from Alex", 110, 50] : ["Order a $1.50 hot dog at the kiosk", 113, 52];
    if (a.stage === 0) return ["Grab the " + e.name.split(" · ")[0], ...e.grab];
    if (e.wear) {
      const b = cashier();
      const where = b?.onBreak || b?.returning ? "lane 3 • Relief" : "Borhan's register";
      return ["Pay " + money(e.price) + " at " + where, b ? b.hx / 32 - .5 : 99, b ? b.hy / 32 - .8 : 39];
    }
    return null;
  }
  function pay(e, label) {
    if (s.cash < e.price) { toast("Card declined • " + e.name + " is " + money(e.price)); Sound.beep(150, .12); return false; }
    s.cash = Math.round((s.cash - e.price) * 100) / 100;
    s.ledger ??= []; s.ledger.unshift([label + " • " + e.name, -e.price]); s.ledger = s.ledger.slice(0, 32);
    s.errandsDone[e.id] = (s.errandsDone[e.id] || 0) + 1;
    s.errandDay[e.id] = s.day;
    return true;
  }
  function finish() { delete s.errand; s.xp += 5; save(); }
  // Returns true when WORK was used for the errand.
  function work() {
    const a = s.errand, e = a && byId(a.id);
    if (!e) return false;
    const [label, x, y] = target();
    if (!shift.near(x, y, e.id === "hotdog" ? 2.4 : 1.9)) { toast("Follow the gold marker • " + label); return true; }
    if (e.id === "hotdog") {
      if (s.ticket) { toast("TALK at the window • Alex has order " + s.ticket); return true; }
      foodCourt.open(); foodCourt.add("combo"); return true;
    }
    if (a.stage === 0 && e.id === "chicken") {
      // The deli rings it up at the hot case; Preston eats it on break.
      if (!pay(e, "Costco deli")) return true;
      s.energy = Math.min(100, s.energy + e.energy);
      Sound.beep(660, .08); setTimeout(() => Sound.beep(880, .1), 90);
      toast("Rotisserie chicken • " + money(e.price) + " • Still warm. Energy +" + e.energy);
      finish(); return true;
    }
    if (a.stage === 0) {
      a.stage = 1; save(); Sound.beep(560, .07);
      toast("Got the " + e.name.split(" · ")[0] + " • Pay at Borhan's register");
      return true;
    }
    if (!pay(e, "Costco")) return true;
    s.owned.includes(e.wear[1]) || s.owned.push(e.wear[1]);
    wear(...e.wear);
    Sound.beep(1850, .07, "square", .02); setTimeout(() => Sound.beep(988, .12), 120);
    const b = cashier();
    toast(b?.onBreak || b?.returning ? "Lane 3 • Paid " + money(e.price) : "Borhan • " + e.cashier);
    finish(); return true;
  }
  // The food court reports what Preston picked up; a combo completes the hot dog errand.
  function collected(items) {
    if (s.errand?.id !== "hotdog" || !items.some(it => it.id === "combo")) return;
    s.errandsDone.hotdog = (s.errandsDone.hotdog || 0) + 1;
    s.errandDay.hotdog = s.day;
    finish(); toast("Errand done • The legendary $1.50 hot dog • Speed boost!");
  }
  // Show the item waiting on its table or in the case while the errand is active.
  function draw(g, t) {
    const a = s.errand, e = a && byId(a.id);
    if (!e || !e.grab || a.stage !== 0) return;
    // A display card centred on the table (or the hot case), bobbing gently.
    const [x, y] = e.show, cx = x * 32, cy = y * 32 + Math.sin(t * 3) * 2, k = 1.5;
    g.save();
    g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(cx - 33, cy - 19, 68, 48);
    g.fillStyle = "#c8102e"; g.fillRect(cx - 35, cy - 23, 70, 48);
    g.fillStyle = "#f6f6f2"; g.fillRect(cx - 32, cy - 20, 64, 42);
    ErrandIcon(g, e.id, cx - 20 * k, cy - 14 * k + 1, k);
    g.restore();
  }
  // Checked: clothes once owned, food once done today.
  const checked = e => e.wear ? owned(e) : s.errandDay[e.id] === s.day;
  return { list: ErrandList, checked, choose, target, work, collected, draw, owned, money, byId };
};
