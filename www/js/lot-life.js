// Background life in the Costco lot: shoppers pushing carts between the
// doors and their cars, and cars cruising the drive aisles. Purely visual:
// nothing here blocks Preston, but cars and shoppers stop for him.
window.createLotLife = ({ lot, player, cart, dark, carts }) => {
  const TS = 32, rnd = Math.random;
  const lanes = [
    // South drive aisle (two-way), the one-way fire lane, the tire-center
    // drive and the east-lot aisles. Endpoints sit off the map edges.
    [[194, 102.8], [-3, 102.8]], [[-3, 104.9], [194, 104.9]],
    [[118, 90.9], [-3, 90.9]],
    [[136.8, 91], [136.8, -3]], [[134.6, -3], [134.6, 91]],
    [[194, 17.7], [137, 17.7]], [[137, 19.4], [194, 19.4]],
    [[194, 32.7], [137, 32.7]], [[137, 34.4], [194, 34.4]],
    [[194, 47.7], [137, 47.7]], [[137, 49.4], [194, 49.4]],
    [[194, 62.7], [137, 62.7]], [[137, 64.4], [194, 64.4]],
    [[194, 77.2], [137, 77.2]],
  ];
  const models = [["sedan", "#426791"], ["suv", "#e4e2db"], ["pickup", "#ab3a38"], ["sedan", "#c9ccc8"],
    ["suv", "#2b3036"], ["sedan", "#7d1f24"], ["pickup", "#e8e6df"], ["suv", "#5d6c4e"]];
  const looks = [
    { hair: "#2a1b12", skin: "#d9a27a", shirt: "#5e8f5a", pants: "#3f5f8a" },
    { hair: "#c9a36b", skin: "#f0c8a8", shirt: "#c0392b", pants: "#2f3542", longHair: true },
    { hair: "#111", skin: "#8d5a3b", shirt: "#2f6fb0", pants: "#4b4b4b" },
    { hair: "#6b4a2b", skin: "#e0b08f", shirt: "#e8e2d4", pants: "#5a6f3a" },
    { hair: "#3a2a1e", skin: "#c58c63", shirt: "#7b4ea3", pants: "#2c3e50", longHair: true },
    { hair: "#d8d4c9", skin: "#e8c2a2", shirt: "#3a7889", pants: "#6d5d4b", glasses: true },
  ];
  const cars = [], shoppers = [];
  const len = p => Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
  function newCar(c, delay){
    const lane = lanes[Math.floor(rnd() * lanes.length)], [model, paint] = models[Math.floor(rnd() * models.length)];
    Object.assign(c, { lane, model, paint, s: 0, speed: 3.2, wait: delay ?? rnd() * 8, total: len(lane) });
    return c;
  }
  // Start mid-route so the lot is already busy when the shift begins.
  for (let i = 0; i < 11; i++){ const c = newCar({}, 0); c.s = rnd() * c.total * .9; cars.push(c); }
  // Shopper paths: doors → crosswalk → aisle → the gap beside a parked car.
  const targets = lot.stalls.filter(s => !s.corral && ((s.y === 97 && s.dir === "up") || (s.y === 107 && s.dir === "down")));
  function newShopper(p, delay){
    const st = targets[Math.floor(rnd() * targets.length)];
    const gx = st.x + 3, gy = st.y === 97 ? 98.6 : 108.6;
    const path = [[116.6, 88.6], [115.6, 92.5], [115.6, 102], [gx, 102], [gx, gy]];
    const leaving = rnd() < .55;                         // walking out to the car
    // Members leave with a cart and park it in a corral; arriving members
    // walk in empty-handed and take a cart from the rows by the entrance.
    Object.assign(p, { path: leaving ? path : path.slice().reverse(), i: 0, wait: delay ?? rnd() * 6,
      look: { ...Outfit.member, ...looks[Math.floor(rnd() * looks.length)] }, walk: 0, fade: 0, dir: "down",
      x: 0, y: 0, cart: leaving, leaving, returning: null, took: false, done: 0 });
    [p.x, p.y] = p.path[0];
    return p;
  }
  for (let i = 0; i < 6; i++) shoppers.push(newShopper({}, i * 1.8));

  const playerTile = () => [player.x / TS, player.y / TS - .4];
  function step(dt){
    const [px, py] = playerTile();
    for (const c of cars){
      if (c.wait > 0){ c.wait -= dt; continue; }
      const [[ax, ay], [bx, by]] = c.lane, ux = (bx - ax) / c.total, uy = (by - ay) / c.total;
      const x = ax + ux * c.s, y = ay + uy * c.s;
      // Stop for Preston, a shopper, or the car ahead in the same lane.
      let room = Infinity;
      const ahead = (ox, oy, w) => {
        const f = (ox - x) * ux + (oy - y) * uy, side = Math.abs((ox - x) * uy - (oy - y) * ux);
        if (f > 0 && side < w) room = Math.min(room, f);
      };
      ahead(px, py, 1.3);
      for (const s of shoppers) if (s.wait <= 0) ahead(s.x, s.y, 1.3);
      for (const o of cars) if (o !== c && o.lane === c.lane && o.wait <= 0 && o.s > c.s) room = Math.min(room, o.s - c.s - 1.5);
      const target = room < 3.2 ? 0 : room < 6 ? 1.6 : 3.2;
      c.speed += (target - c.speed) * Math.min(1, dt * (target < c.speed ? 6 : 1.5));
      c.braking = target < c.speed - .2;
      c.s += c.speed * dt;
      c.x = x; c.y = y; c.ux = ux; c.uy = uy;
      if (c.s >= c.total) newCar(c, 3 + rnd() * 9);
    }
    for (const p of shoppers){
      if (p.wait > 0){ p.wait -= dt; continue; }
      const t = p.path[p.i + 1];
      if (!t){                                            // loading the car or stepping inside
        const south = carts?.corrals.filter(c => c.y === 93) || [];
        if (p.leaving && p.cart && !p.returning && south.length){
          // Load the trunk, then push the empty cart to the nearest corral.
          p.done += dt;
          if (p.done > 1.6){
            const c = south.reduce((a, b) => Math.abs(b.x - p.x) < Math.abs(a.x - p.x) ? b : a);
            p.returning = c; p.done = 0; p.i = 0;
            p.path = [[p.x, p.y], [p.x, 102.2], [c.x + 1, 102.2], [c.x + 1, c.y + 8.6]];
          }
          continue;
        }
        if (p.returning && p.cart){ carts.deposit(p.returning); p.cart = false; }
        if (!p.leaving && !p.took){ carts?.take(); p.took = true; }
        p.done += dt; if (p.done > 1.6) newShopper(p, 2 + rnd() * 6); continue;
      }
      p.fade = Math.min(1, p.fade + dt * 2);
      const dx = t[0] - p.x, dy = t[1] - p.y, d = Math.hypot(dx, dy);
      if (Math.hypot(px - p.x, py - p.y) < .9){ p.walk = 0; continue; }
      const v = 1.7 * dt;
      if (d <= v){ p.x = t[0]; p.y = t[1]; p.i++; }
      else { p.x += dx / d * v; p.y += dy / d * v; }
      p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
      p.walk += dt * 8;
    }
  }
  // Sort entries for the store's back-to-front draw list.
  function items(view){
    const out = [];
    const inView = (x, y) => x > view.x0 - 4 && x < view.x1 + 4 && y > view.y0 - 4 && y < view.y1 + 6;
    for (const c of cars){
      if (c.wait > 0 || c.x == null || !inView(c.x, c.y)) continue;
      const vertical = Math.abs(c.uy) > .5;
      out.push({ k: (c.y + (vertical ? 1.8 : .5)) * TS, draw: g => {
        const edge = Math.min(c.s, c.total - c.s), alpha = Math.min(1, edge / 3);
        g.save(); g.globalAlpha = alpha;
        CarArt.top(g, c.x * TS, c.y * TS, { model: c.model, paint: c.paint, scale: 1.75, brake: c.braking || c.speed < .3,
          angle: Math.atan2(c.ux, -c.uy), lights: dark() > .2 });
        g.restore();
      } });
    }
    for (const p of shoppers){
      if (p.wait > 0 || !inView(p.x, p.y)) continue;
      const fx = p.x * TS, fy = p.y * TS + 14, frame = Math.floor(p.walk) % 4;
      const end = p.path[p.i + 1] ? 1 : Math.max(0, 1 - p.done / 1.6);
      out.push({ k: fy, draw: g => {
        g.save(); g.globalAlpha = Math.min(p.fade, end);
        const side = p.dir === "left" ? -1 : p.dir === "right" ? 1 : 0;
        if (p.cart && p.dir === "up") cart(g, fx, fy - 14, 0);
        Sprites.person(g, fx, fy, p.dir, frame, p.look);
        if (p.cart && p.dir === "down") cart(g, fx, fy + 16, 0);
        if (p.cart && side) cart(g, fx + side * 24, fy, side);
        g.restore();
      } });
    }
    return out;
  }
  return { step, items, cars, shoppers };
};
