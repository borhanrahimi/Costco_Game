// Flat 2D car art shared by the parking lot, the overhead drive and the
// side-view stops. Top-down cars face up and are centred on (0,0).
// Preston: lifted gray Toyota Tacoma. Omar: gray VW Jetta.
// Borhan: white 2013 Nissan Altima. Carlos: black Jeep Gladiator Mojave.
// Nick: gray mid-engine Corvette.
window.CarArt = (() => {
  const MODELS = {
    jetta:     { kind:"sedan", paint:"#8b9298", trim:"#2a2f35", w:30, l:64, badge:"vw" },
    altima:    { kind:"sedan", paint:"#eceee9", trim:"#30363c", w:31, l:66, badge:"nissan" },
    tacoma:    { kind:"pickup", paint:"#8d9499", trim:"#22272c", w:36, l:90, badge:"toyota", lifted:true },
    gladiator: { kind:"pickup", paint:"#1d2024", trim:"#0d0f12", w:35, l:88, badge:"jeep" },
    corvette:  { kind:"sports", paint:"#6f767d", trim:"#15181b", w:33, l:68, badge:"vette" },
    sedan:     { kind:"sedan", paint:"#426791", trim:"#2a2f35", w:30, l:64 },
    suv:       { kind:"suv", paint:"#a7afb6", trim:"#2a2f35", w:33, l:70 },
    pickup:    { kind:"pickup", paint:"#ab3a38", trim:"#2a2f35", w:34, l:84 },
  };
  const shade = (hex, k) => {
    const n = parseInt(hex.slice(1, 7), 16);
    const f = c => Math.max(0, Math.min(255, Math.round(c * k)));
    return "#" + [n >> 16 & 255, n >> 8 & 255, n & 255].map(c => f(c).toString(16).padStart(2, "0")).join("");
  };

  function top(g, x, y, opts = {}){
    const m = { ...MODELS[opts.model || "sedan"], ...(opts.paint ? { paint: opts.paint } : {}) };
    const s = opts.scale || 1, W = m.w, L = m.l, hw = W / 2, hl = L / 2;
    const paint = m.paint, light = shade(paint, 1.13), dark = shade(paint, .72);
    g.save(); g.translate(x, y); g.rotate(opts.angle || 0); g.scale(s, s);
    const rr = (a, b, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(a, b, w, h, r); g.fill(); };
    const rect = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
    const poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
    // Ground shadow and tyres that peek past the body.
    if (!opts.noShadow) rr(-hw + 2, -hl + 4, W + 3, L, 9, "rgba(10,14,20,.38)");
    const tyre = m.lifted ? 8 : m.kind === "pickup" ? 5 : m.kind === "sports" ? 4 : 3;
    for (const sy of [-hl + L * .2, hl - L * .2]) for (const sx of [-1, 1])
      rr(sx < 0 ? -hw - tyre + 2 : hw - 2, sy - 7, tyre, 14, 2, "#111418");
    // Body with a soft side-to-side roll so it reads as rounded sheet metal.
    const body = g.createLinearGradient(-hw, 0, hw, 0);
    body.addColorStop(0, dark); body.addColorStop(.18, paint); body.addColorStop(.5, light);
    body.addColorStop(.82, paint); body.addColorStop(1, dark);
    if (m.kind === "pickup"){
      // Jeep Gladiator: squared front, black fender flares and a five-foot bed.
      rr(-hw - 2, -hl + 8, W + 4, 18, 3, "#121416");
      rr(-hw - 2, hl - 25, W + 4, 18, 3, "#121416");
      rr(-hw, -hl, W, L, m.badge === "jeep" ? 4 : [9, 9, 5, 5], body);
      rect(-hw + 3, -hl, W - 6, 3, "#0b0c0e");                       // bumper
      if (m.badge === "jeep") for (let i = 0; i < 7; i++) rect(-12 + i * 4, -hl + 3, 2, 3, "#3b4046"); // seven-slot grille
      else rect(-10, -hl + 3, 20, 3, "#3b4046");
      if (m.badge === "toyota"){ rect(-hw + 6, -hl + 10, W - 12, 2, "#2a2f34"); rect(-3, -hl + 2, 6, 3, "#c9ced2"); } // hood scoop, emblem
      for (const sx of [-hw + 3, hw - 8]) rr(sx, -hl + 2, 5, 4, 2, opts.lights ? "#fff6c8" : "#d9dfe0");
      rect(-hw + 4, -hl + 9, W - 8, 13, light);                       // hood
      rect(-3, -hl + 10, 6, 11, shade(paint, .85));                  // hood bulge
      if (m.badge === "jeep"){ rect(-hw + 5, -hl + 12, 4, 3, "#f07a1d"); rect(hw - 9, -hl + 12, 4, 3, "#f07a1d"); } // Mojave accents
      poly("#1c2a35", -hw + 4, -hl + 25, hw - 4, -hl + 25, hw - 5, -hl + 31, -hw + 5, -hl + 31);
      rr(-hw + 4, -hl + 31, W - 8, 24, 2, m.badge === "jeep" ? m.trim : light); // Jeep: black hardtop
      if (m.badge !== "jeep") poly("#1f2d38", -hw + 5, -hl + 50, hw - 5, -hl + 50, hw - 6, -hl + 55, -hw + 6, -hl + 55);
      rect(-hw + 4, -hl + 31, 2, 24, "#2c3238"); rect(hw - 6, -hl + 31, 2, 24, "#2c3238");
      rect(-hw + 3, -hl + 56, W - 6, 2, "#0b0c0e");
      rr(-hw + 4, -hl + 59, W - 8, L - 64, 2, "#25282c");            // bed liner
      for (let i = 0; i < 4; i++) rect(-hw + 7 + i * 7, -hl + 61, 2, L - 68, "#1a1c1f");
      if (m.badge !== "jeep"){
        rect(-hw + 2, -hl + 58, 2, L - 62, light); rect(hw - 4, -hl + 58, 2, L - 62, dark); // bed rails
        rect(-hw + 4, hl - 7, W - 8, 3, shade(paint, .85)); rect(-4, hl - 6, 8, 1, "#c9ced2"); // tailgate + handle
        rect(-hw + 6, -hl + 12, W - 12, 1, shade(paint, .82)); rect(-hw + 6, -hl + 20, W - 12, 1, shade(paint, .9)); // hood creases
      }
      rect(-hw + 3, hl - 4, W - 6, 4, "#0b0c0e");
      for (const sx of [-hw + 2, hw - 6]) rect(sx, hl - 6, 4, 4, opts.brake ? "#ff2a1d" : "#9d2722");
      for (const sx of [-hw - 3, hw]) rect(sx, -hl + 27, 3, 4, "#0f1113"); // mirrors
    } else if (m.kind === "sports"){
      // Mid-engine Corvette: low pointed nose, cockpit pushed forward, glass engine
      // cover behind the seats and wide rear haunches with side intakes.
      poly(body, -hw + 6, -hl, hw - 6, -hl, hw - 1, -hl + 12, hw, hl - 8, hw - 3, hl, -hw + 3, hl, -hw, hl - 8, -hw + 1, -hl + 12);
      rect(-hw + 6, -hl, W - 12, 2, m.trim);                                   // front splitter
      for (const sx of [-1, 1])                                                // slim swept headlights
        poly(opts.lights ? "#fffbe0" : "#dfe6e8", sx * (hw - 2), -hl + 10, sx * (hw - 9), -hl + 3, sx * (hw - 11), -hl + 5, sx * (hw - 4), -hl + 12);
      rr(-hw + 6, -hl + 5, W - 12, 17, 4, light);                              // frunk lid
      rect(-5, -hl + 12, 10, 3, shade(paint, .6));                            // hood vent
      rect(-1, -hl + 3, 2, 2, "#d23b2b");                                     // crossed-flags badge
      const ws = -hl + 23;
      const glassFill = g.createLinearGradient(0, ws, 0, ws + 9);
      glassFill.addColorStop(0, "#5a7b8d"); glassFill.addColorStop(1, "#1a2834");
      poly(glassFill, -hw + 5, ws + 8, hw - 5, ws + 8, hw - 9, ws, -hw + 9, ws);  // windshield
      rect(-hw + 9, ws + 1, 5, 1, "rgba(255,255,255,.45)");
      rr(-hw + 6, ws + 8, W - 12, 11, 3, m.trim);                             // black targa roof
      for (const sx of [-hw - 2, hw]) rect(sx, ws + 3, 2, 3, dark);            // mirrors
      for (const sx of [-hw, hw - 3]) rect(sx, ws + 13, 3, 11, m.trim);        // side intakes
      rr(-hw + 7, ws + 20, W - 14, 13, 2, "#26343f");                         // engine glass
      for (let i = 0; i < 4; i++) rect(-hw + 9, ws + 22 + i * 3, W - 18, 1, "#131c24");
      rr(-hw + 4, hl - 14, W - 8, 9, 2, light);                               // rear deck
      rect(-hw + 3, hl - 6, W - 6, 2, m.trim);                                // spoiler
      for (const sx of [-1, 1]) rect(sx < 0 ? -hw + 2 : hw - 10, hl - 3, 8, 2, opts.brake ? "#ff2a1d" : "#a32a28");
      for (const ex of [-6, -3, 1, 4]) rect(ex, hl - 1, 2, 2, "#9aa1a6");     // quad exhaust
    } else {
      const nose = m.kind === "suv" ? 12 : 16, glass = m.kind === "suv" ? 7 : 9;
      rr(-hw, -hl, W, L, [10, 10, 8, 8], body);
      rr(-hw + 1, -hl + 1, W - 2, 4, 3, light);
      // Headlights, grille and tail lamps.
      for (const sx of [-1, 1]){
        poly(opts.lights ? "#fffbe0" : "#dfe6e8", sx * (hw - 2), -hl + 4, sx * (hw - 9), -hl + 2, sx * (hw - 8), -hl + 6, sx * (hw - 2), -hl + 8);
        rect(sx < 0 ? -hw + 1 : hw - 7, hl - 5, 6, 3, opts.brake ? "#ff2a1d" : opts.reverse ? "#f5f1e6" : "#a32a28");
      }
      rect(-8, -hl + 1, 16, 2, m.trim);
      if (m.badge === "vw"){ g.strokeStyle = "#dfe4e7"; g.lineWidth = 1; g.beginPath(); g.arc(0, -hl + 6, 2.4, 0, 7); g.stroke(); }
      if (m.badge === "nissan"){ rect(-5, -hl + 1, 10, 2, "#c9ced2"); poly("#c9ced2", -6, -hl + 3, 0, -hl + 8, 6, -hl + 3); }
      // Hood crease lines.
      rect(-7, -hl + 6, 1, nose - 4, shade(paint, .9)); rect(6, -hl + 6, 1, nose - 4, shade(paint, .9));
      // Windshield, roof, rear glass.
      const ws = -hl + nose + 2;
      const glassFill = g.createLinearGradient(0, ws, 0, ws + glass + 4);
      glassFill.addColorStop(0, "#5a7b8d"); glassFill.addColorStop(1, "#1a2834");
      poly(glassFill, -hw + 5, ws + glass, hw - 5, ws + glass, hw - 8, ws, -hw + 8, ws);
      rect(-hw + 9, ws + 1, 6, 1, "rgba(255,255,255,.45)");
      const roofTop = ws + glass, roofLen = m.kind === "suv" ? 30 : 22;
      rr(-hw + 5, roofTop, W - 10, roofLen, 3, opts.roof || light);
      rect(-hw + 4, roofTop + 2, 1.5, roofLen - 4, "#1a2834"); rect(hw - 5.5, roofTop + 2, 1.5, roofLen - 4, "#1a2834");
      const rg = roofTop + roofLen;
      poly("#1f2d38", -hw + 5, rg, hw - 5, rg, hw - 7, rg + 7, -hw + 7, rg + 7);
      rect(-hw + 8, rg + 2, W - 16, 1, "rgba(255,255,255,.25)");
      for (const sx of [-hw - 2, hw]) rect(sx, ws + 1, 2, 4, dark); // mirrors
      if (m.badge === "vw"){ g.strokeStyle = "#dfe4e7"; g.lineWidth = .8; g.beginPath(); g.arc(0, hl - 5, 1.8, 0, 7); g.stroke(); }
    }
    if (opts.signal){
      const sx = opts.signal < 0 ? -hw : hw - 4;
      rect(sx, -hl + 2, 4, 4, "#ffb31a"); rect(sx, hl - 6, 4, 4, "#ffb31a");
    }
    if (opts.tree && m.kind === "pickup"){ g.translate(0, hl - 22); g.scale(.62, .62); }
    if (opts.tree){
      // Christmas tree strapped along the roof, or lying in a pickup bed.
      for (let i = 0; i < 5; i++){
        const w = 7 + i * 2.6, yy = -18 + i * 8;
        poly(i % 2 ? "#267455" : "#185637", 0, yy - 10, w, yy + 6, -w, yy + 6);
      }
      rect(-1.5, 22, 3, 10, "#704324");
      rect(-hw + 2, -6, W - 4, 2, "#e8b04a"); rect(-hw + 2, 12, W - 4, 2, "#e8b04a");
    }
    g.restore();
  }

  // Side view, facing right, wheels resting on y=0. About 178px long.
  function side(g, opts = {}){
    const m = MODELS[opts.model || "jetta"], paint = opts.paint || m.paint;
    const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const circle = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const shape = (c, ...p) => { g.fillStyle = c; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
    const metal = g.createLinearGradient(0, -58, 0, -10);
    metal.addColorStop(0, shade(paint, 1.25)); metal.addColorStop(.35, paint);
    metal.addColorStop(.7, shade(paint, .88)); metal.addColorStop(1, shade(paint, .62));
    // Ground shadow.
    g.save(); g.scale(1.15, .12); circle(0, 0, 90, "rgba(8,18,26,.55)"); g.restore();
    // Lower body: low nose on the right, short trunk deck on the left.
    shape(metal, -88, -40, -86, -50, -62, -54, -36, -55, 40, -55, 72, -50, 88, -44, 90, -30, 88, -16, -88, -16);
    // Greenhouse: sloped windshield, long roof, fastback C-pillar.
    shape(shade(paint, 1.08), -64, -54, -44, -79, -30, -84, 18, -84, 30, -80, 52, -55);
    const glass = g.createLinearGradient(0, -82, 0, -56);
    glass.addColorStop(0, "#5d7f92"); glass.addColorStop(1, "#1b2a36");
    shape(glass, -57, -56, -42, -76, -31, -80, -6, -80, -6, -56);
    shape(glass, -2, -56, -2, -80, 17, -80, 27, -77, 45, -56);
    rect(-5, -81, 4, 26, "#1c242b");                                 // B-pillar
    rect(-62, -56, 112, 2, "#20272e");                               // belt line chrome
    rect(-60, -53, 108, 1, "#d7dde0");
    // Door seams, handles and a character line.
    rect(-6, -54, 1, 36, shade(paint, .7)); rect(46, -52, 1, 30, shade(paint, .7));
    rect(-28, -50, 8, 2, "#c8cfd3"); rect(22, -50, 8, 2, "#c8cfd3");
    rect(-84, -42, 168, 1, shade(paint, 1.3));
    // Lamps and bumpers.
    shape(opts.lights ? "#fffad5" : "#e5ebef", 76, -49, 88, -45, 88, -40, 74, -43);
    rect(84, -33, 6, 6, "#1d2329"); rect(80, -24, 9, 5, "#2a3138");
    rect(-88, -48, 9, 7, opts.brake ? "#ff281a" : "#b3292b");
    rect(-90, -26, 8, 8, "#2a3138");
    // Roundel badge on the grille.
    g.strokeStyle = "#d8dee2"; g.lineWidth = 1.2; g.beginPath(); g.arc(84, -37, 3, 0, 7); g.stroke();
    // Wheels: dark arches, tyres, five-spoke alloys.
    for (const x of [-55, 56]){
      circle(x, -16, 19, "#141a20");
      g.save(); g.translate(x, -15); g.rotate((opts.distance || 0) / 16);
      circle(0, 0, 15, "#15191e"); circle(0, 0, 10.5, "#a9b3ba"); circle(0, 0, 9, "#596169");
      for (let i = 0; i < 5; i++){ g.rotate(Math.PI * 2 / 5); rect(-1.6, -9, 3.2, 8, "#c9d1d6"); }
      circle(0, 0, 2.5, "#2d343a"); g.restore();
    }
    rect(-34, -18, 68, 3, "#20262c");                                // rocker
    if (opts.driver){
      g.save(); g.beginPath(); g.rect(-2, -80, 46, 24); g.clip();
      Sprites.person(g, 14, -38, "right", 0, opts.driver); g.restore();
    }
    for (const x of [-48, 4]) shape("rgba(220,240,250,.16)", x, -78, x + 10, -78, x + 18, -58, x + 8, -58);
    if (opts.lights){ g.fillStyle = "#ffefab33"; g.beginPath(); g.moveTo(88, -46); g.lineTo(250, -30); g.lineTo(250, 10); g.lineTo(88, -38); g.fill(); }
    if (opts.tree){
      // Lou's tree strapped flat on the roof, trunk to the rear.
      rect(-60, -90, 6, 6, "#704324");
      for (let i = 0; i < 6; i++){
        const x = -54 + i * 16, h = 18 - i * 2.2;
        shape(i % 2 ? "#267455" : "#185637", x, -86, x + 22, -86 - h * .2, x + 22, -86 - h * .6, x, -86 - h);
      }
      for (const x of [-30, 10]) rect(x, -100, 2, 18, "#e8b04a");
      rect(40, -94, 5, 5, "#ffd467");
    }
  }
  return { MODELS, top, side };
})();
