// tiles.js — draws the store: floors, racks full of products, coolers, registers…
// The game uses a 3/4 view: things stand up off the floor, so you see their top AND their front.
// Every map letter has a floor look or an object look (with a height in pixels).

window.Tiles = (() => {
  const TS = Game.TS;   // 32 pixels per square

  // Dedicated fixtures: s sink, t toilet, d desk, p stall partition, f open cooler.
  const SOLID = new Set(["W","R","P","C","K","I","J","A","F","T","V","D","B","O","E","U","Q","L","Y","~","N","G","H"]);

  const LEGEND = {
    ".": "floor",            "S": "cold floor (cooler)", "M": "door mat",
    "X": "dock / shop floor","~": "outside (parking lot)","W": "wall",
    "R": "racking with products", "P": "pallet display", "C": "register",
    "Q": "self checkout",    "K": "counter",             "F": "cooler / freezer case",
    "O": "oven / rotisserie","T": "table",               "V": "TV wall",
    "E": "electronics table","B": "produce bin",         "U": "pumpkin bin",
    "L": "clothing table",   "Y": "candy shelf",         "D": "door",
    "N": "meat case",        "G": "bakery table",        "H": "food court counter",
    "I": "optical display",   "J": "deli rotisserie",    "A": "produce cooler wall",
  };

  // How tall each object stands (pixels). Floors are 0.
  const HEIGHT = { R:56, F:40, K:22, I:42, J:48, A:46, C:18, Q:34, P:26, L:14, Y:40, B:14, U:18, E:16, V:46, O:36, T:12, W:46, D:46, N:46, G:24, H:24 };
  HEIGHT.Z=72;LEGEND.Z="white insulated dairy wall";SOLID.add("Z");
  HEIGHT.h=72;LEGEND.h="stainless steel production wall";SOLID.add("h");
  LEGEND.j="deli window and refrigerated case frontage";SOLID.add("j");
  Object.assign(HEIGHT, { s:24, t:18, d:22, p:30, f:20 });
  Object.assign(LEGEND, { s:"sink and mirror", t:"toilet", d:"office desk", p:"stall partition", f:"open refrigerated case" });
  LEGEND.a = "main entrance / exit aisle";
  LEGEND.u = "restroom ceramic tile"; LEGEND.v = "break room vinyl plank";
  LEGEND.r = "continuous merchandise shelving";
  SOLID.add("r");
  // Collision-only diagonal wall; the connected facade supplies its artwork.
  SOLID.add("w");
  LEGEND.w = "diagonal facade wall";
  SOLID.add("q");SOLID.add("e");
  LEGEND.q="self checkout";LEGEND.e="major appliances";
  for (const c of ["s", "t", "d", "p", "f"]) SOLID.add(c);

  // repeatable "random" number 0..1 from any whole number (so the store looks the same every time)
  function hash(n){
    n = Math.round(n) | 0;
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
  }
  const pick = (arr, seed) => arr[Math.floor(hash(seed) * arr.length) % arr.length];

  // ---------- small color helpers ----------
  function shade(hex, f){
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (f < 1){ r *= f; g *= f; b *= f; } else { r += (255 - r) * (f - 1); g += (255 - g) * (f - 1); b += (255 - b) * (f - 1); }
    return "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  }

  function canvas(w, h, fn){
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d"); fn(g, (x,y,ww,hh,col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); });
    return c;
  }

  // =========================================================== PRODUCTS
  // Each draws stock into a box on a shelf (x, y, w, h). seed varies the colors.
  const PRODUCTS = {
    water(R, x, y, w, h, s){        // cases of bottled water
      R(x, y, w, h, "#9fd3ee");
      for (let yy = y + 2; yy < y + h - 1; yy += 6) for (let xx = x + 1; xx < x + w - 1; xx += 3){ R(xx, yy, 2, 5, "#5fb3df"); R(xx, yy, 2, 1, "#2a6f97"); }
      R(x, y, w, 1, "rgba(255,255,255,.7)");
      for (let yy = y + 5; yy < y + h; yy += 6) R(x, yy, w, 1, "#2a6f97");
    },
    paper(R, x, y, w, h, s){        // paper towels / toilet paper bundles
      R(x, y, w, h, "#f4f6f8");
      for (let xx = x + 1; xx < x + w - 2; xx += 5){ R(xx, y + 1, 4, h - 2, "#ffffff"); R(xx + 3, y + 1, 1, h - 2, "#d9dde3"); }
      R(x, y + Math.floor(h / 2) - 2, w, 4, pick(["#2c5ea8", "#3a8a4a", "#c0392b"], s));
      R(x + 3, y + Math.floor(h / 2) - 1, 6, 2, "#ffffff");
    },
    cereal(R, x, y, w, h, s){       // tall boxes
      const cols = ["#e8c341", "#c0392b", "#2c5ea8", "#e2742c", "#6a4c93", "#3a8a4a"];
      for (let xx = x; xx < x + w; xx += 6){
        const c = pick(cols, s + xx);
        R(xx, y + 1, 5, h - 1, c); R(xx, y + 1, 5, 1, shade(c, 1.4)); R(xx + 1, y + 4, 3, 3, "#ffffff"); R(xx + 4, y + 1, 1, h - 1, shade(c, .7));
      }
    },
    detergent(R, x, y, w, h, s){    // jugs
      const c = pick(["#e2742c", "#2c5ea8", "#3a8a4a"], s);
      R(x, y + h - 3, w, 3, shade(c, .6));
      for (let xx = x + 1; xx < x + w - 4; xx += 7){
        R(xx, y + 4, 6, h - 5, c); R(xx + 1, y + 2, 3, 2, "#f4f4f4"); R(xx, y + 4, 1, h - 5, shade(c, 1.35)); R(xx + 2, y + 8, 3, 4, "#ffffff");
      }
    },
    cans(R, x, y, w, h, s){         // canned food trays
      const top = pick(["#c0392b", "#3a8a4a", "#e8c341", "#d9dde3"], s);
      R(x, y, w, h, "#8a8f99");
      for (let yy = y + 1; yy < y + h - 3; yy += 6) for (let xx = x + 1; xx < x + w - 1; xx += 4){
        R(xx, yy, 3, 5, "#b8bec8"); R(xx, yy + 1, 3, 2, top); R(xx, yy, 3, 1, "#e6e9ed");
      }
      R(x, y + h - 2, w, 2, "#6a4a2a");
    },
    chips(R, x, y, w, h, s){        // snack bags
      const cols = ["#e8c341", "#c0392b", "#2c5ea8", "#e2742c", "#3a8a4a", "#7a3b6e"];
      for (let xx = x; xx < x + w; xx += 5){
        const c = pick(cols, s + xx * 3);
        R(xx, y + 2, 5, h - 2, c); R(xx + 1, y + 1, 3, 1, c); R(xx + 1, y + 5, 3, 3, shade(c, 1.5)); R(xx + 4, y + 2, 1, h - 2, shade(c, .7));
      }
    },
    coffee(R, x, y, w, h, s){       // big coffee tubs
      for (let xx = x + 1; xx < x + w - 5; xx += 8){
        R(xx, y + 3, 7, h - 3, "#b3261e"); R(xx, y + 2, 7, 2, "#e8c341"); R(xx + 1, y + 7, 5, 3, "#f4e7c8"); R(xx + 6, y + 3, 1, h - 3, "#7d1a14");
      }
    },
    wine(R, x, y, w, h, s){         // bottles
      R(x, y + h - 2, w, 2, "#5a3a22");
      for (let xx = x + 1; xx < x + w - 1; xx += 3){
        const c = hash(s + xx) > .5 ? "#24502c" : "#5a1e2a";
        R(xx, y + 5, 2, h - 7, c); R(xx, y + 1, 1, 4, c); R(xx, y + 9, 2, 3, "#e6dcc4");
      }
    },
    petfood(R, x, y, w, h, s){      // big bags
      const band = pick(["#c0392b", "#2c5ea8", "#3a8a4a"], s);
      for (let xx = x; xx < x + w; xx += 11){
        R(xx, y + 1, 10, h - 1, "#d9b77a"); R(xx, y + 4, 10, 4, band); R(xx + 2, y + 10, 5, 4, "#b98d4e"); R(xx + 9, y + 1, 1, h - 1, "#a5824a");
      }
    },
    tvs(R, x, y, w, h, s){          // TV boxes
      R(x, y, w, h, "#16171c");
      for (let xx = x + 1; xx < x + w - 2; xx += 16){
        R(xx, y + 2, 14, h - 3, "#22252b");
        R(xx + 1, y + 4, 12, h - 8, pick(["#2a6f97", "#2b8a74", "#6a4c93", "#c46b4a"], s + xx));
        R(xx + 1, y + 4, 12, 2, "rgba(255,255,255,.3)");
      }
    },
    cartons(R, x, y, w, h, s){      // plain brown cases with labels
      for (let xx = x; xx < x + w; xx += 8){
        const c = pick(["#b08454", "#9a6f45", "#c9a26e"], s + xx);
        R(xx, y + 1, 8, h - 1, c); R(xx, y + 1, 8, 1, shade(c, 1.3)); R(xx + 7, y + 1, 1, h - 1, shade(c, .7));
        R(xx + 2, y + 4, 4, 3, "#f4f1e8"); R(xx + 3, y + 5, 2, 1, "#555");
      }
    },
    diapers(R, x, y, w, h, s){      // big soft packs
      for (let xx = x; xx < x + w; xx += 10){
        R(xx, y + 1, 9, h - 1, "#e6eef8"); R(xx, y + 1, 9, 5, "#8ab4e0"); R(xx + 2, y + 8, 5, 4, "#f2c94c"); R(xx + 8, y + 1, 1, h - 1, "#b4c8de");
      }
    },
  };
  const PRODUCT_NAMES = Object.keys(PRODUCTS);
  // Explicit stock for the north run. Keep these out of the random product list
  // so the established south racks retain their existing contents.
  PRODUCTS.soda = (R,x,y,w,h,seed) => {
    const colors=["#bb3437","#376b9b","#43855f"];
    R(x,y,w,h,colors[seed%colors.length]);
    for(let yy=y+2;yy<y+h-3;yy+=8)for(let xx=x+2;xx<x+w-3;xx+=6){
      R(xx,yy,4,6,colors[(seed+Math.floor(xx/6))%colors.length]);
      R(xx,yy,4,1,"#d6dfd2");R(xx,yy+3,4,1,"#f3eddb");
    }
    R(x,y+h-2,w,2,"#6b4b36");
  };
  PRODUCTS.energy = (R,x,y,w,h,seed) => {
    R(x,y,w,h,"#363f43");
    for(let yy=y+2;yy<y+h-3;yy+=9)for(let xx=x+1;xx<x+w-3;xx+=5){
      R(xx,yy,4,7,seed%2?"#e0e4d8":"#203941");R(xx,yy,4,1,"#a9beb6");
      R(xx+1,yy+2,2,4,seed%2?"#63989b":"#a5ce52");
    }
    R(x,y+h-2,w,2,"#826345");
  };

  // =========================================================== FLOORS
  const floorCache = new Map();
  function floor(c, tx, ty){
    const v = Math.floor(hash(tx * 73 + ty * 151) * 4);
    const joint = (tx % 4 === 0 ? 1 : 0) + (ty % 4 === 0 ? 2 : 0);
    const stripe = c === "~" ? (tx % 3 === 0 ? 1 : 0) : 0;
    const lit = c==="." && tx%4===2 && ty%3===1;
    const key = c + v + joint + stripe + (c==="walk"?":"+(tx%2)+(ty%2):lit?":lit":"");
    if (floorCache.has(key)) return floorCache.get(key);
    const img = canvas(TS, TS, (g, R) => {
      const seed = v * 977 + joint;
      if(c==="lot"){
        // Sealed asphalt: dark, fine aggregate, the odd oil spot and crack.
        R(0,0,TS,TS,["#3f444b","#3d4249","#40454c","#3e434a"][v]);
        for(let i=0;i<46;i++)R(Math.floor(hash(seed+i)*31),Math.floor(hash(seed+i+80)*31),1,1,i%3?"#4a5058":"#33373d");
        if(v===2&&joint===0){g.fillStyle="#2c30352e";g.beginPath();g.ellipse(16,18,7,4,0,0,7);g.fill();}
        if(v===3&&joint===1){R(6,10,7,1,"#30343a");R(12,11,6,1,"#30343a");R(17,12,5,1,"#30343a");}
        return;
      }
      if(c==="u"){
        // 12-inch gray porcelain with white grout; a drain every few squares.
        R(0,0,TS,TS,"#c9cfd2");
        for(const a of [0,16])for(const b of [0,16]){R(a+1,b+1,14,14,(a+b+tx+ty)%32?"#d3d8db":"#cdd3d6");R(a+2,b+2,5,1,"#e1e5e7");}
        if((tx*7+ty*3)%23===0){g.fillStyle="#8e979c";g.beginPath();g.arc(16,16,4,0,7);g.fill();for(let i=-2;i<=2;i+=2)R(13,16+i,7,1,"#6c757a");}
        return;
      }
      if(c==="v"){
        // Warm wood-look vinyl planks, staggered joints.
        R(0,0,TS,TS,"#b48a5e");
        for(let i=0;i<4;i++){
          const y=i*8,shift=((ty*4+i)*13)%32;
          R(0,y,TS,7,["#b98f62","#ae8458","#bf966a","#b3895c"][(i+ty)%4]);R(0,y+7,TS,1,"#8f6a45");
          R((shift+tx*9)%32,y,1,7,"#8f6a45");R((shift+tx*9+5)%32,y+2,6,1,"#c9a379");
        }
        return;
      }
      if(c==="walk"){
        // Broom-finished concrete sidewalk with control joints every 2 squares.
        R(0,0,TS,TS,"#c4c0b6");
        for(let i=0;i<22;i++)R(Math.floor(hash(seed+i*5)*31),Math.floor(hash(seed+i*9+3)*31),2,1,i%2?"#cbc7bd":"#b9b5ab");
        if(tx%2===0)R(0,0,1,TS,"#a9a59b");
        if(ty%2===0)R(0,0,TS,1,"#a9a59b");
        return;
      }
      if (c === "~"){              // parking lot
        R(0, 0, TS, TS, "#2e3035");
        for (let i = 0; i < 10; i++) R(Math.floor(hash(seed + i) * 31), Math.floor(hash(seed + i + 50) * 31), 1, 1, "#383b41");
        if (stripe) R(0, 0, 2, TS, "#d9d6cf");
        return;
      }
      if (c === "M"){              // rubber mat
        R(0, 0, TS, TS, "#2f3238");
        for (let y = 2; y < TS; y += 4) R(0, y, TS, 1, "#24262b");
        R(0, 0, TS, 1, "#3d4148");
        return;
      }
      const base = c === "a" ? "#d8d4ca" : c === "S" ? "#bccad0" : c === "X" ? "#a39f97" : "#cdc9c1";
      R(0, 0, TS, TS, base);
      // polished-concrete mottling
      for (let i = 0; i < 14; i++){
        const px = Math.floor(hash(seed + i * 3) * 31), py = Math.floor(hash(seed + i * 7 + 1) * 31);
        R(px, py, 2, 1, i % 2 ? shade(base, .96) : shade(base, 1.04));
      }
      if (v === 0) R(4, 6, 10, 3, shade(base, 1.03));            // soft sheen
      if (v === 3) R(18, 20, 7, 1, shade(base, .93));            // little scuff
      // Long, soft reflections from the dense rows of ceiling fixtures.
      if (lit){
        const glow=g.createRadialGradient(16,16,1,16,16,16);
        glow.addColorStop(0,"#fffef370");glow.addColorStop(1,"#fffef300");
        R(0,0,TS,TS,glow);
        for(const x of [13,17]){
          R(x,7,2,17,"#fffef42b");R(x,10,1,10,"#ffffff42");
        }
      }
      // A pale edge opposite the cut keeps slab joints legible under the lights.
      if (joint & 1){R(0,0,1,TS,shade(base,.9));R(1,0,1,TS,"#ffffff20");}
      if (joint & 2){R(0,0,TS,1,shade(base,.9));R(0,1,TS,1,"#ffffff20");}
      if (c === "X" && (tx + ty) % 9 === 0) R(8, 14, 14, 2, "#8f8b83");
    });
    floorCache.set(key, img);
    return img;
  }

  // =========================================================== OBJECTS
  // For object tiles we draw a TOP (32x32, shifted up by the height) and,
  // on the bottom row of an object, a FRONT face (32 x height).
  const objCache = new Map();
  const at = (grid, x, y) => (grid[y] && grid[y][x]) || "~";

  function productFor(tx, ty, level){
    const bay = Math.floor(tx / 3);
    return PRODUCT_NAMES[Math.floor(hash(bay * 31 + ty * 17 + level * 101) * PRODUCT_NAMES.length) % PRODUCT_NAMES.length];
  }

  function rackFront(p1, p2, upL, upR, seed){
    const key = "Rf" + p1 + p2 + upL + upR + seed;
    if (objCache.has(key)) return objCache.get(key);
    const H = HEIGHT.R;
    const img = canvas(TS, H, (g, R) => {
      R(0, 0, TS, H, "#262a32");                                   // dark inside of the rack
      PRODUCTS[p2](R, 0, 7, TS, 17, seed * 3 + 7);                  // upper shelf
      R(0, 24, TS, 4, "#e2742c"); R(0, 24, TS, 1, "#f5a05c"); R(0, 27, TS, 1, "#a5521c");   // orange beam
      PRODUCTS[p1](R, 0, 29, TS, 21, seed * 5 + 3);                 // floor-level pallet of stock
      R(0, 50, TS, 4, "#a37a4c"); R(0, 51, TS, 1, "#7d5a34"); R(4, 52, 5, 2, "#3a2a1a"); R(20, 52, 5, 2, "#3a2a1a");   // pallet
      R(0, 54, TS, 2, "#1e2026");
      R(0, 2, TS, 4, "#e2742c"); R(0, 2, TS, 1, "#f5a05c"); R(0, 5, TS, 1, "#a5521c");      // top beam
      R(0, 0, TS, 2, "#3a3f48");
      for (let i = 0; i < 2; i++){                                  // shrink-wrap shine
        const sx = Math.floor(hash(seed + i * 9) * 26);
        R(sx, 30 + i * 8, 4, 1, "rgba(255,255,255,.35)");
      }
      // Recess the stock under each beam, with a picking label per bay.
      for(const y of [6,28]){
        R(0,y,TS,2,"#15162655");R(0,y+2,TS,2,"#15162628");
      }
      if(upL){
        R(6,23,13,7,"#18233180");R(6,22,12,7,"#fff9e9");
        R(7,23,10,1,"#374550");R(7,25,4,3,"#bc322d");
        for(const x of [12,14,15,17])R(x,25,1,3,"#32343b");
      }
      for(const x of [0,29]){
        if(!(x===0?upL:upR))continue;
        R(x,0,3,H,"#39766e");R(x,0,1,H,"#73ae99");
        for(let y=3;y<H;y+=5)R(x+1,y,1,2,"#234d45");
        for(const y of [3,25])R(x+1,y,1,1,"#d6dbce");
        // Yellow impact guard and bolted steel foot.
        R(x,H-11,3,10,"#f8b834");R(x+2,H-11,1,10,"#ac6719");
        R(x,H-8,3,2,"#343739");R(x,H-2,3,2,"#38484c");
      }
    });
    objCache.set(key, img);
    return img;
  }

  function rackTop(edgeT, edgeB, upL, upR, seed){
    const key = "Rt" + edgeT + edgeB + upL + upR + (seed % 6);
    if (objCache.has(key)) return objCache.get(key);
    const img = canvas(TS, TS, (g, R) => {
      R(0, 0, TS, TS, "#2a2f38");
      // overstock cartons seen from above
      const s = seed % 6;
      const boxes = s < 2 ? [[1,1,14,14],[17,1,14,14],[1,17,14,14],[17,17,14,14]] : s < 4 ? [[1,1,30,14],[1,17,14,14],[17,17,14,14]] : [[1,1,14,30],[17,1,14,14],[17,17,14,14]];
      boxes.forEach(([x, y, w, h], i) => {
        const c = pick(["#b08454", "#9a6f45", "#c9a26e", "#d9c6a0"], seed + i * 13);
        R(x, y, w, h, c); R(x, y, w, 1, shade(c, 1.25)); R(x + w - 1, y, 1, h, shade(c, .75)); R(x, y + h - 1, w, 1, shade(c, .75));
        if (w > h) R(x, y + Math.floor(h / 2) - 1, w, 2, "#e0cfa3"); else R(x + Math.floor(w / 2) - 1, y, 2, h, "#e0cfa3");
        if (hash(s+i)>.5){
          R(x+2,y+2,6,4,"#f4f1e8");R(x+3,y+3,4,1,"#57504c");
          R(x+3,y+4,2,1,"#928c77");
        }
        if(w>h)for(const dx of [5,w-6])R(x+dx,y,1,h,"#467264");
        if(h>w)for(const dy of [5,h-6])R(x,y+dy,w,1,"#467264");
      });
      if (hash(seed + 77) > .55){ R(2, 3, 12, 1, "rgba(255,255,255,.4)"); R(19, 22, 9, 1, "rgba(255,255,255,.35)"); }
      if (edgeT){ R(0, 0, TS, 2, "#e2742c"); R(0, 0, TS, 1, "#f5a05c"); }
      if (edgeB){ R(0, 30, TS, 2, "#e2742c"); }
      if (upL){ R(0, 0, 3, 3, "#39766e"); R(0, 29, 3, 3, "#39766e"); }
      if (upR){ R(29, 0, 3, 3, "#39766e"); R(29, 29, 3, 3, "#39766e"); }
    });
    objCache.set(key, img);
    return img;
  }

  function simpleObj(c, part, variant, edgeFlags){
    const key = c + part + variant + edgeFlags;
    if (objCache.has(key)) return objCache.get(key);
    const H = HEIGHT[c] || 0;
    const isTop = part === "top";
    const img = canvas(TS, isTop ? TS : H, (g, R) => {
      const v = variant;
      switch (c){
        case "h": {
          const height=isTop?TS:H;
          const steel=g.createLinearGradient(0,0,TS,0);
          steel.addColorStop(0,"#899b9f");steel.addColorStop(.25,"#d8e0de");
          steel.addColorStop(.55,"#b9c7c9");steel.addColorStop(1,"#859a9f");
          g.fillStyle=steel;g.fillRect(0,0,TS,height);
          R(0,0,1,height,"#e9eeea");R(30,0,2,height,"#617c82");
          for(let y=5;y<height;y+=6)R(3,y,26,1,"rgba(240,246,243,.15)");
          if(!isTop)R(0,H-5,TS,5,"#6b8287");
          break;
        }
        case "Z":
          R(0,0,TS,isTop?TS:H,"#e9eeea");
          R(1,0,2,isTop?TS:H,"#ffffff");
          R(30,0,2,isTop?TS:H,"#bdc8c6");
          if(!isTop){
            R(0,H-18,TS,18,"#a9b8ba");
            for(let y=H-16;y<H;y+=4)for(let x=2;x<TS;x+=6)
              R(x,y,2,1,"#d5dfdc");
          }
          break;
        case "W":
          if (isTop){
            // Unbroken cap: individual tiles no longer read as separate blocks.
            const cap=g.createLinearGradient(0,0,0,TS);
            cap.addColorStop(0,"#dfd2ba");cap.addColorStop(1,"#cbb89c");
            g.fillStyle=cap;g.fillRect(0,0,TS,TS);
          }
          else {
            const face=g.createLinearGradient(0,0,0,H);
            face.addColorStop(0,"#d8c7aa");face.addColorStop(1,"#b3a085");
            g.fillStyle=face;g.fillRect(0,0,TS,H);
            for(let y=9;y<H;y+=10) R(0,y,TS,.5,"rgba(246,236,215,.25)");
            R(0,0,TS,2,"#b23b3e");R(0,28,TS,4,"#8b725b");
          }
          break;
        case "D":
          if (isTop){ R(0, 0, TS, TS, "#3b3f47"); }
          else {
            R(0, 0, TS, H, "#4a505c"); R(2, 4, 28, H - 6, "#8fb6c9"); R(2, 4, 28, 6, "#b9d5e2");
            R(15, 4, 2, H - 6, "#4a505c"); R(6, 14, 3, 1, "rgba(255,255,255,.6)"); R(20, 22, 4, 1, "rgba(255,255,255,.5)");
          }
          break;
        case "F": {
          if (isTop){
            // chest cooler seen from above: white rim, glass lids, product inside
            R(0, 0, TS, TS, "#e9edf0"); R(0, 0, TS, 1, "#ffffff");
            R(2, 2, 28, 28, "#7fb8d0");
            const it2 = ["#c0392b", "#f2c94c", "#f6f6f3", "#e59a9a", "#3a8a4a", "#2c5ea8", "#e2742c", "#b08454"];
            for (let y = 3; y < 29; y += 6) for (let x = 3; x < 29; x += 7){ const c3 = pick(it2, v * 17 + x * 3 + y * 11); R(x, y, 6, 5, c3); R(x, y, 6, 1, shade(c3, 1.3)); }
            R(2, 15, 28, 2, "#d6dde2"); R(3, 3, 12, 1, "rgba(255,255,255,.6)"); R(18, 19, 8, 1, "rgba(255,255,255,.5)");
          }
          else {
            R(0, 0, TS, H, "#e9edf0"); R(0, 0, TS, 4, "#2c5ea8"); R(0, 1, TS, 1, "#9fd1ff");
            R(1, 5, 30, 30, "#a9d8ec");
            const items = ["#c0392b", "#f2c94c", "#f6f6f3", "#e59a9a", "#3a8a4a", "#2c5ea8", "#e2742c"];
            for (let y = 7; y < 34; y += 9){ R(1, y + 7, 30, 1, "#d6e2e8"); for (let x = 2; x < 30; x += 4) R(x, y, 3, 6, pick(items, v * 31 + x * 7 + y)); }
            R(1, 5, 30, 2, "rgba(255,255,255,.55)"); R(15, 5, 2, 30, "#d6dde2"); R(13, 14, 1, 8, "#8a939c"); R(18, 14, 1, 8, "#8a939c");
            R(0, 35, TS, 5, "#4a505c");
          }
          break;
        }
        case "s":
          if (isTop){
            R(0, 0, TS, TS, "#e2e5e5"); R(5, 9, 22, 17, "#ffffff");
            R(8, 12, 16, 11, "#aabfc6"); R(11, 14, 10, 7, "#d0e0e3");
            R(14, 4, 4, 9, "#788990"); R(12, 4, 8, 3, "#c9d4d7");
          } else {
            R(0, 0, TS, H, "#d9dedf"); R(2, 2, 28, 12, "#a8c4ce");
            R(4, 4, 24, 2, "#edf5f7"); R(0, 16, TS, 4, "#f5f6f5");
            R(2, 20, 28, 4, "#87959b");
          }
          break;
        case "t":
          if (isTop){
            R(7, 2, 18, 8, "#f7f7f3"); R(8, 3, 16, 2, "#ffffff");
            R(6, 12, 20, 15, "#f7f7f3"); R(9, 14, 14, 10, "#899ba2");
            R(11, 16, 10, 6, "#c4d8de"); R(10, 27, 12, 3, "#d7dddd");
          } else { R(8, 0, 16, 7, "#f7f7f3"); R(10, 7, 12, 9, "#e5e8e6"); R(8, 16, 16, 2, "#b5bfc1"); }
          break;
        case "p":
          if (isTop){ R(14, 0, 4, TS, "#b7c3c7"); R(14, 0, 1, TS, "#edf0f0"); }
          else { R(14, 0, 4, H - 4, "#aebdc1"); R(14, H - 4, 2, 4, "#65747b"); }
          break;
        case "d":
          if (isTop){
            R(0, 0, TS, TS, "#b69b76"); R(0, 0, TS, 2, "#d4bc98");
            R(7, 3, 18, 12, "#262c32"); R(9, 5, 14, 8, "#75aebf");
            R(8, 19, 16, 5, "#e3e6e6"); R(26, 19, 3, 4, "#303940");
            R(2, 21, 4, 7, "#f7f3e8");
          } else { R(0, 0, TS, 3, "#b69b76"); R(2, 3, 3, H - 3, "#616971"); R(25, 3, 5, H - 3, "#80888d"); }
          break;
        case "f":
          if (isTop){
            R(0, 0, TS, TS, "#c2ccd0"); R(0, 0, TS, 3, "#f4f7f6");
            R(3, 4, 26, 25, "#718b95");
            for (let y = 5; y < 27; y += 7) for (let x = 4; x < 28; x += 8){
              R(x, y, 7, 6, "#eef0e8"); R(x + 1, y + 1, 5, 3, pick(["#d79b7d", "#b24f46", "#e5bb65", "#73965d"], v + x + y));
            }
          } else { R(0, 0, TS, H, "#d0d7da"); R(0, 0, TS, 3, "#f4f6f5"); R(0, 4, TS, 3, "#c52929"); R(0, H - 4, TS, 4, "#657178"); }
          break;
        case "K":
          if (isTop){ R(0, 0, TS, TS, "#dfe3e8"); R(0, 0, TS, 2, "#f1f3f5"); for (let i = 0; i < 6; i++) R(Math.floor(hash(v + i) * 30), Math.floor(hash(v + i + 9) * 30), 2, 1, "#cfd4da"); }
          else { R(0, 0, TS, H, "#b9bfc7"); R(0, 0, TS, 3, "#e8ebee"); R(0, 3, TS, 1, "#8f95a0"); R(15, 4, 1, H - 8, "#9aa1ab"); R(0, H - 4, TS, 4, "#3a3f48"); }
          break;
        case "I":   // Costco Optical: red wall, illuminated frame board and white counter
          if (isTop){
            R(0, 0, TS, TS, "#f5f5f2"); R(0, 0, TS, 3, "#ffffff");
            R(2, 5, 28, 22, "#e7e8e5");
            // Glasses laid out on the white display surface.
            for (let y = 7; y < 25; y += 6) for (let x = 4; x < 27; x += 8){
              R(x, y, 5, 2, "#34383d"); R(x + 1, y + 1, 1, 1, "#dce7ec"); R(x + 3, y + 1, 1, 1, "#dce7ec");
            }
            R(11, 3, 10, 7, "#22262a"); R(12, 4, 8, 5, "#75b7d0");
          } else {
            // Red branded upper wall and bright frame display below.
            R(0, 0, TS, H, "#f3f3ef"); R(0, 0, TS, 9, "#d51f2a");
            R(2, 2, 28, 2, "#ffffff");
            R(2, 11, 28, 24, "#ffffff"); R(2, 11, 28, 2, "#ecece8");
            for (let y = 15; y < 33; y += 5) for (let x = 4; x < 28; x += 7){
              const fc = (x + y + v) % 3 === 0 ? "#b3261e" : "#252a2f";
              R(x, y, 5, 2, fc); R(x + 1, y + 1, 1, 1, "#d8e5e8"); R(x + 3, y + 1, 1, 1, "#d8e5e8");
            }
            R(0, 35, TS, 4, "#d51f2a"); R(0, H - 3, TS, 3, "#aeb4b9");
          }
          break;
        case "J":   // Kirkland rotisserie hot-chicken case
          if (isTop){
            R(0, 0, TS, TS, "#8d9398"); R(0, 0, TS, 3, "#d6dadd");
            R(2, 4, 28, 25, "#4a3b2b"); R(3, 5, 26, 23, "#f0b34f");
            // Packaged chickens beneath the glass.
            for (let y = 7; y < 27; y += 9) for (let x = 4; x < 28; x += 8){
              R(x, y, 7, 7, "#18191b"); R(x + 1, y + 1, 5, 4, "#9c552b");
              R(x + 2, y + 1, 3, 2, "#d88a45"); R(x + 1, y + 5, 5, 1, "#c52b22");
            }
            R(2, 4, 28, 2, "rgba(255,255,255,.65)");
          } else {
            R(0, 0, TS, H, "#70777d"); R(0, 0, TS, 5, "#b8bec2");
            // Alternating red hot-food placards across the canopy.
            R(2, 6, 28, 8, v % 2 ? "#c92822" : "#f2f0e9");
            R(5, 9, 22, 2, v % 2 ? "#ffffff" : "#282c30");
            R(1, 16, 30, 27, "#33271e"); R(2, 17, 28, 25, "#e6a13c");
            R(2, 17, 28, 3, "#ffd57a");
            for (let x = 3; x < 29; x += 7){
              R(x, 24, 6, 13, "#151719"); R(x + 1, 25, 4, 7, "#a95b2d");
              R(x + 2, 25, 2, 4, "#e49a50"); R(x + 1, 34, 4, 2, "#c92822");
            }
            R(0, 42, TS, 4, "#858b90"); R(0, H - 3, TS, 3, "#44494d");
          }
          break;
        case "A":   // white produce-cooler portal wall and stocked cold shelving
          if (isTop){
            R(0, 0, TS, TS, "#f1f2ef"); R(0, 0, TS, 3, "#ffffff");
            R(5, 4, 22, 25, "#606970");
            for (let y = 6; y < 28; y += 7){ R(6, y, 20, 5, pick(["#55a052", "#d39b35", "#b84838", "#6a88ae"], v + y)); R(6, y + 5, 20, 1, "#c7cbcc"); }
          } else {
            R(0, 0, TS, H, "#f4f5f2"); R(0, 0, TS, 3, "#ffffff");
            R(5, 6, 24, 34, "#4f575d");
            for (let y = 8; y < 38; y += 8){
              R(6, y, 22, 6, pick(["#5aa35a", "#d8a33c", "#bf5041", "#6f91b8"], v + y));
              R(6, y + 6, 22, 2, "#d1d5d6");
            }
            R(2, 18, 4, 25, "#b3261e"); R(1, 18, 6, 4, "#d4473d");
            R(0, H - 4, TS, 4, "#7b8287");
          }
          break;
        case "C":
          if (isTop){
            // Costco-style long black belt in a broad gray metal checkout deck.
            R(0, 0, TS, TS, "#777e86"); R(0, 0, TS, 2, "#b8bec4");
            R(5, 0, 21, TS, "#181b1f"); R(7, 1, 17, TS - 2, "#292d32");
            for (let y = 3; y < TS; y += 6) R(7, y, 17, 1, "#363b41");
            R(4, 0, 2, TS, "#aeb4ba"); R(25, 0, 2, TS, "#555c64");
            if (edgeFlags & 1){
              // Scanner, customer display, card reader and red lane accent.
              R(2, 2, 8, 11, "#3c4248"); R(3, 3, 6, 5, "#72c9d2");
              R(27, 3, 4, 10, "#24282d"); R(27, 4, 3, 5, "#8fd7df");
              R(0, 15, 5, 12, "#a9251c"); R(1, 16, 3, 10, "#d84637");
            }
          } else {
            // Open industrial base with bulk cases stored below, as in the photo.
            R(0, 0, TS, H, "#555c64"); R(0, 0, TS, 3, "#aeb4ba");
            R(3, 4, 26, H - 7, "#20242a");
            R(5, 7, 10, 7, "#2c5ea8"); R(16, 7, 11, 7, "#244b80");
            R(6, 8, 8, 2, "#e8e9e7"); R(18, 8, 7, 2, "#e8e9e7");
            R(0, H - 3, TS, 3, "#34393f");
            R(2, H - 4, 3, 4, "#1a1d20"); R(27, H - 4, 3, 4, "#1a1d20");
          }
          break;
        case "Q":
          if (isTop){
            // Wide stainless bagging deck around the dark kiosk body.
            R(0, 0, TS, TS, "#373c41");
            R(1, 3, 9, 25, "#aeb5ba"); R(2, 4, 7, 23, "#d5d9dc");
            R(22, 5, 9, 20, "#aeb5ba"); R(23, 6, 7, 18, "#d5d9dc");
            R(10, 2, 12, 28, "#25292d");
            R(12, 16, 8, 8, "#0d1012"); R(13, 18, 6, 4, "#e52d25");
            R(14, 18, 4, 1, "#ff8a7f");
          }
          else {
            // Tall dark-gray Costco kiosk with angled screen and payment terminal.
            R(3, 7, 26, H - 7, "#3f4449"); R(3, 7, 26, 3, "#686e74");
            R(7, 0, 18, 15, "#171a1d"); R(8, 1, 16, 12, "#b9d8cc");
            R(10, 3, 12, 7, "#d9eee5");
            // Pixel OPEN indicator.
            R(11, 5, 2, 3, "#4b9c72"); R(14, 5, 1, 3, "#4b9c72");
            R(16, 5, 2, 3, "#4b9c72"); R(19, 5, 2, 3, "#4b9c72");
            R(23, 5, 5, 9, "#202429"); R(24, 6, 3, 4, "#648aa0");
            R(11, 17, 10, 8, "#111416"); R(12, 19, 8, 4, "#d92d25");
            R(13, 19, 6, 1, "#ff9188");
            R(3, H - 5, 26, 5, "#292d31");
            // Small cardboard case and black trash bin beside the station.
            R(0, H - 10, 7, 10, "#a77a49"); R(1, H - 8, 5, 2, "#e3d0ad");
            R(27, H - 11, 5, 11, "#17191c"); R(26, H - 12, 7, 2, "#2b2f33");
          }
          break;
        case "P": {
          const prod = PRODUCT_NAMES[v % PRODUCT_NAMES.length];
          if (isTop){ const c2 = pick(["#3f7fbf", "#d9534f", "#f0ad4e", "#5cb85c", "#ece6da", "#7a5ca8", "#b08454"], v); R(1, 1, 30, 30, c2); R(1, 1, 30, 2, shade(c2, 1.3)); R(15, 1, 2, 30, shade(c2, .8)); R(3, 6, 10, 1, "rgba(255,255,255,.45)"); }
          else { PRODUCTS[prod](R, 1, 0, 30, H - 5, v * 7); R(0, H - 5, TS, 5, "#a37a4c"); R(0, H - 4, TS, 1, "#7d5a34"); R(5, H - 3, 5, 2, "#3a2a1a"); R(21, H - 3, 5, 2, "#3a2a1a"); R(4, 3, 6, 1, "rgba(255,255,255,.5)"); }
          break;
        }
        case "L":
          if (isTop){
            R(0, 0, TS, TS, "#3a3f48"); R(1, 1, 30, 30, "#6b5a48");
            const cl = ["#3f5f8a", "#c0392b", "#2b8a74", "#e8c341", "#ece6da", "#6a4c93", "#2d3447", "#d9a0b0"];
            for (let x = 2; x < 30; x += 7) for (let y = 2; y < 30; y += 9){ const c2 = pick(cl, v * 13 + x + y * 5); R(x, y, 6, 8, c2); R(x, y + 3, 6, 1, shade(c2, .8)); R(x, y, 6, 1, shade(c2, 1.3)); }
          } else { R(0, 0, TS, H, "#2c2f36"); R(0, 0, TS, 2, "#4a4036"); R(2, H - 3, 2, 3, "#1a1b1f"); R(28, H - 3, 2, 3, "#1a1b1f"); }
          break;
        case "Y":
          if (isTop){ R(0, 0, TS, TS, "#5a2e52"); R(0, 0, TS, 2, "#e2742c"); }
          else { R(0, 0, TS, H, "#3a1f36"); PRODUCTS.chips(R, 1, 2, 30, 16, v * 3 + 1); R(0, 18, TS, 2, "#e2742c"); PRODUCTS.chips(R, 1, 21, 30, 15, v * 5 + 2); R(0, H - 4, TS, 4, "#1e1020"); }
          break;
        case "B":
          if (isTop){
            R(0, 0, TS, TS, "#7a4e2a"); R(2, 2, 28, 28, "#5a3820");
            const col = pick(["#5cb85c", "#d9534f", "#f2c94c", "#f08a32", "#8e44ad", "#a3c94a"], v);
            for (let x = 3; x < 28; x += 5) for (let y = 3; y < 28; y += 5){ R(x, y, 4, 4, col); R(x, y, 2, 1, shade(col, 1.5)); R(x + 3, y + 3, 1, 1, shade(col, .6)); }
          } else { R(0, 0, TS, H, "#8a5a32"); for (let y = 2; y < H; y += 4) R(0, y, TS, 1, "#6b4426"); R(10, 3, 12, 6, "#f4f1e8"); R(12, 5, 8, 1, "#c0392b"); }
          break;
        case "U":
          if (isTop){
            R(0, 0, TS, TS, "#7a4e2a"); R(2, 2, 28, 28, "#5a3820");
            [[3, 3], [16, 4], [5, 16], [17, 17]].forEach(([a, b]) => { R(a, b + 1, 11, 9, "#e86f1c"); R(a + 1, b, 9, 11, "#e86f1c"); R(a + 5, b + 1, 1, 9, "#b8510f"); R(a + 2, b + 2, 2, 2, "#ff9a4a"); R(a + 5, b - 1, 2, 2, "#3d6b2e"); });
          } else { R(0, 0, TS, H, "#c46b2a"); R(0, 0, TS, 2, "#e08a4a"); R(0, 8, TS, 3, "#2d2a26"); R(0, H - 3, TS, 3, "#7a3e14"); }
          break;
        case "E":
          if (isTop){ R(0, 0, TS, TS, "#6b717d"); R(0, 0, TS, 2, "#858b97"); R(3, 5, 12, 9, "#1d1f24"); R(4, 6, 10, 7, "#5fa8d3"); R(3, 14, 12, 3, "#b9bfc7"); R(18, 6, 10, 14, "#1d1f24"); R(19, 7, 8, 12, "#7cc0e8"); R(5, 21, 8, 6, "#d9dde3"); }
          else { R(0, 0, TS, H, "#4a505c"); R(0, 0, TS, 2, "#858b97"); R(0, H - 3, TS, 3, "#22252b"); }
          break;
        case "V":
          if (isTop){ R(0, 0, TS, TS, "#16171c"); }
          else {
            R(0, 0, TS, H, "#16171c");
            const sc = pick(["#2a6f97", "#2b8a74", "#6a4c93", "#c46b4a", "#3f7fbf"], v);
            R(2, 4, 28, 18, "#0b0c0e"); R(3, 5, 26, 16, sc); R(3, 15, 26, 6, shade(sc, .7)); R(3, 5, 26, 3, shade(sc, 1.4));
            R(2, 25, 28, 16, "#0b0c0e"); R(3, 26, 26, 14, pick(["#e2742c", "#3a8a4a", "#2c5ea8", "#c0392b"], v + 3)); R(3, 26, 26, 3, "rgba(255,255,255,.3)");
          }
          break;
        case "O":
          if (isTop){ R(0, 0, TS, TS, "#9aa1ab"); R(0, 0, TS, 2, "#c3c8cf"); R(4, 10, 24, 12, "#7d848f"); }
          else {
            R(0, 0, TS, H, "#8f95a0"); R(0, 0, TS, 2, "#c3c8cf"); R(3, 5, 26, 20, "#2a1a10"); R(4, 6, 24, 18, "#f08a32"); R(4, 6, 24, 4, "#ffc46b");
            for (let x = 6; x < 26; x += 7){ R(x, 12, 5, 4, "#b4652a"); R(x + 1, 12, 3, 1, "#e0a060"); }
            R(0, H - 5, TS, 5, "#3a3f48");
          }
          break;
        case "N":   // open meat case: packages of steaks, chicken, ground beef
          if (isTop){
            R(0, 0, TS, TS, "#e9edf0"); R(2, 2, 28, 28, "#cfd8de");
            const meat = ["#c0392b", "#d9534f", "#e59a9a", "#b8442a", "#f0c4b0", "#a8322a"];
            for (let y = 3; y < 29; y += 7) for (let x = 3; x < 29; x += 9){
              const m2 = pick(meat, v * 13 + x * 5 + y * 3);
              R(x, y, 8, 6, "#f4f6f8"); R(x + 1, y + 1, 6, 4, m2); R(x + 1, y + 1, 6, 1, shade(m2, 1.3)); R(x + 5, y + 4, 3, 2, "#f2c94c");
            }
          } else {
            // Red wall band and windows into the stainless butcher prep room.
            R(0, 0, TS, H, "#e9ecec"); R(0, 0, TS, 8, "#c82027");
            R(1, 10, 30, 16, "#5d676c"); R(3, 12, 26, 12, "#aebdc0");
            R(4, 13, 11, 10, "#849499"); R(17, 13, 11, 10, "#849499");
            R(15, 11, 2, 14, "#d7dcdd");
            // Prep racks and small butcher silhouettes visible through glass.
            for (let x = 5; x < 28; x += 6){ R(x, 16, 4, 1, "#dce2e3"); R(x, 20, 4, 1, "#dce2e3"); }
            if (v % 3 === 0){ R(20, 14, 3, 5, "#ecebea"); R(20, 13, 3, 2, "#c8322b"); }
            // Long refrigerated meat case with red trim and packaged cuts.
            R(0, 27, TS, 3, "#b8bec1"); R(0, 30, TS, 11, "#d3e0e2");
            R(1, 31, 30, 8, "#9fb3b6");
            for (let x = 2; x < 29; x += 7){ R(x, 32, 6, 5, "#f2f3ef"); R(x + 1, 33, 4, 3, pick(["#b83232", "#d45a58", "#9f292a"], v + x)); }
            R(0, 39, TS, 3, "#c82027"); R(0, H - 4, TS, 4, "#555b60");
          }
          break;
        case "G":   // bakery table: muffins, croissants, bread, pies
          if (isTop){
            R(0, 0, TS, TS, "#5a4436"); R(1, 1, 30, 30, "#8a6a4a");
            const kind = v % 4;
            for (let y = 2; y < 30; y += 9) for (let x = 2; x < 30; x += 10){
              R(x, y, 9, 8, "rgba(255,255,255,.55)");                     // clear clamshell
              if (kind === 0){ R(x + 1, y + 1, 3, 3, "#6b3a1e"); R(x + 5, y + 1, 3, 3, "#c9883e"); R(x + 1, y + 4, 3, 3, "#c9883e"); R(x + 5, y + 4, 3, 3, "#6b3a1e"); }
              else if (kind === 1){ R(x + 1, y + 2, 7, 4, "#d9a04a"); R(x + 2, y + 2, 1, 4, "#b8782a"); R(x + 5, y + 2, 1, 4, "#b8782a"); }
              else if (kind === 2){ R(x + 1, y + 1, 7, 6, "#c98d4e"); R(x + 2, y + 2, 5, 4, "#a0522d"); R(x + 3, y + 3, 3, 1, "#f2c94c"); }
              else { R(x + 1, y + 2, 7, 5, "#e6c08a"); R(x + 1, y + 2, 7, 1, "#c9883e"); R(x + 3, y + 3, 1, 3, "#b8782a"); R(x + 6, y + 3, 1, 3, "#b8782a"); }
              R(x, y, 9, 1, "rgba(255,255,255,.8)");
            }
          } else {
            // Costco's orange beam / green upright bakery worktables with cartons below.
            R(0, 0, TS, 4, "#e76d22"); R(0, 4, TS, 3, "#9a4617");
            R(2, 7, 4, H - 7, "#2f8076"); R(26, 7, 4, H - 7, "#2f8076");
            R(6, 10, 20, 10, "#a87c4e"); R(7, 11, 8, 8, "#c89b68"); R(16, 11, 9, 8, "#b98550");
            R(0, H - 4, TS, 4, "#e76d22");
          }
          break;
        case "H":   // Costco food court: stainless equipment on a long white counter
          if (isTop){
            R(0, 0, TS, TS, "#c3c8cf"); R(0, 0, TS, 2, "#e6e9ed");
            const part = v % 3;
            if (part === 0){       // hot dog roller grill
              R(2, 4, 28, 22, "#3a3f48"); R(3, 5, 26, 20, "#5a606b");
              for (let y = 6; y < 24; y += 4){ R(4, y, 24, 1, "#8f95a0"); R(5 + (y % 8), y - 1, 9, 3, "#b8442a"); R(16 + (y % 6), y - 1, 9, 3, "#c65a3a"); R(6 + (y % 8), y - 1, 6, 1, "#e07a5a"); }
            } else if (part === 1){ // soda fountain + cups
              R(3, 3, 26, 14, "#2c2f36"); R(5, 5, 6, 9, "#c0392b"); R(13, 5, 6, 9, "#2c5ea8"); R(21, 5, 6, 9, "#3a8a4a");
              for (let x = 4; x < 28; x += 7){ R(x, 20, 5, 6, "#f4f4f2"); R(x, 21, 5, 1, "#c0392b"); }
            } else {               // register + napkins
              R(4, 4, 12, 10, "#2c2f36"); R(5, 5, 10, 6, "#5fd0c2"); R(20, 6, 8, 8, "#f4f4f2"); R(20, 18, 8, 6, "#e8c341"); R(22, 20, 4, 2, "#c0392b");
            }
          } else {
            // Bright white service face and stainless ledge from the reference.
            R(0, 0, TS, H, "#eef1f2"); R(0, 0, TS, 4, "#ffffff");
            R(0, 4, TS, 3, "#aeb5bb"); R(0, 7, TS, 1, "#717980");
            R(0, 9, TS, H - 13, "#e4e8ea");
            R(2, 11, TS - 4, 2, "rgba(255,255,255,.8)");
            R(0, H - 4, TS, 4, "#9a7758"); R(0, H - 4, TS, 1, "#c5a486");
          }
          break;
        case "T":
          if (isTop){ R(0, 0, TS, TS, "#cdc9c1"); R(2, 4, 28, 22, "#c0392b"); R(2, 4, 28, 3, "#e0574a"); R(4, 27, 8, 4, "#4a505c"); R(20, 27, 8, 4, "#4a505c"); }
          else { R(2, 0, 28, H, "#8e271d"); R(4, H - 4, 3, 4, "#2c2f36"); R(25, H - 4, 3, 4, "#2c2f36"); }
          break;
      }
    });
    objCache.set(key, img);
    return img;
  }

  // Returns how to draw object tile (tx,ty): { top, front, H } (front only on bottom row)
  function object(c, tx, ty, grid){
    const H = HEIGHT[c] || 0;
    const below = at(grid, tx, ty + 1), above = at(grid, tx, ty - 1);
    const left = at(grid, tx - 1, ty), right = at(grid, tx + 1, ty);
    const bottom = below !== c;
    const v = Math.floor(hash(tx * 131 + ty * 71) * 997);
    if (c === "R"){
      const upL = left !== "R" || tx % 3 === 0, upR = right !== "R";
      const seed = Math.floor(tx / 3) * 7 + ty * 13;
      return {
        H,
        top: rackTop(above !== "R", below !== "R", upL, upR, Math.floor(hash(tx * 17 + ty * 29) * 997)),
        front: bottom ? rackFront(productFor(tx, ty, 0), productFor(tx, ty, 1), upL, upR, seed % 9) : null,
      };
    }
    const variant = c === "P" ? Math.floor(hash(Math.floor(tx / 2) * 19 + Math.floor(ty / 2) * 23) * 997) % 12
                  : c === "H" ? tx % 3
                  : c === "B" || c === "L" ? Math.floor(hash(Math.floor(tx / 2) * 7 + Math.floor(ty / 2) * 5) * 997) % 12
                  : v % 8;
    const flags = c === "C" ? (above !== "C" ? 1 : 0) : 0;
    return { H, top: simpleObj(c, "top", variant, flags), front: bottom ? simpleObj(c, "front", variant, flags) : null };
  }

  // ---------- big props (forklift) ----------
  const PROPS = { forklift: { w: 2, h: 3 }, column: { w: 1, h: 1 }, cartCorral: { w: 8, h: 2 } };
  for (let n = 0; n <= 16; n++) PROPS["cartCorral:" + n] = PROPS.cartCorral;
  Object.assign(PROPS, { stoneColumn: { w:1, h:1 }, bollard: { w:1, h:1 }, canopy: { w:18, h:1 }, tireRack: { w:2, h:2 } });
  PROPS.entranceFacade = { w:34, h:1 };
  PROPS.foodCourtFront = { w:14, h:2 };
  PROPS.foodCourtWest = { w:5, h:8 };
  PROPS.membershipCounter = { w:12, h:1 };
  PROPS.checkoutLane = { w:6, h:1 };
  PROPS.merchandiseRun = { w:13, h:20 };
  PROPS.cornerVestibule = { w:10, h:8 };
  PROPS.basketStack = { w:2, h:2 };
  PROPS.selfCheckout = { w:2, h:1 };
  PROPS.majorAppliance = { w:2, h:2 };
  Object.assign(PROPS,{tvDisplay:{w:3,h:1},tvShelf:{w:6,h:1},washerDisplay:{w:2,h:2},jewelryCounter:{w:6,h:1},employeeLocker:{w:1,h:1},opticalCounter:{w:4,h:1},opticalDisplay:{w:1,h:1},hearingDesk:{w:3,h:1},hearingDisplay:{w:1,h:1},foodKioskBank:{w:6,h:1},foodCourtTable:{w:3,h:2}});
  Object.assign(PROPS, { cornerDoor: { w:1, h:1 }, cornerWall: { w:1, h:1 } });
  Object.assign(PROPS, { cornerEntrance: { w:1, h:1 }, cornerExit: { w:1, h:1 } });
  Object.assign(PROPS, { pharmacyPrep: { w:3, h:1 }, pharmacyShelf: { w:3, h:1 }, pharmacyCounter: { w:5, h:1 }, pharmacyFacade: { w:20, h:1 } });
  Object.assign(PROPS, { hearingBooths: { w:3, h:1 }, hearingServiceWest: { w:1, h:3 } });
  PROPS.tireServiceCounter = { w:1, h:2 };
  PROPS.candyShelf = { w:1, h:3 };
  PROPS.medicineShelf = { w:1, h:3 };
  PROPS.groceryShelf = { w:3, h:1 };
  PROPS.clothingTable = { w:3, h:2 };
  PROPS.endcapPallet = { w:2, h:2 };
  PROPS.milkShelf = { w:3, h:1 };
  PROPS.smallOpenCooler = { w:6, h:1 };
  PROPS.meatIslandCooler = { w:6, h:1 };
  PROPS.dairyEntrance = { w:4, h:1 };
  PROPS.produceEntrance = { w:4, h:1 };
  PROPS.bakeryFascia = { w:6, h:1 };
  PROPS.bakeryPastryTable = { w:4, h:1 };
  PROPS.bakeryTrayRack = { w:2, h:1 };
  PROPS.bakeryOven = { w:4, h:2 };
  PROPS.produceRack = { w:3, h:1 };
  PROPS.produceSideRack = { w:1, h:3 };
  PROPS.producePallet = { w:2, h:1 };
  for(const type of ["dairyMilkRack","dairyEggRack","dairyYogurtRack"])PROPS[type]={w:3,h:1};
  PROPS.dairySideRack={w:1,h:3};
  PROPS.eggShelf = { w:3, h:1 };
  PROPS.deliShelf = { w:3, h:1 };
  PROPS.rotisserieOven = { w:3, h:1 };
  PROPS.rotisserieHotCase = { w:3, h:1 };
  PROPS.rotisserieFascia = { w:6, h:1 };
  PROPS.whiteStaffDoor = { w:2, h:1 };
  PROPS.deliWindowCase = { w:1, h:1 };
  PROPS.meatWindowCase = { w:1, h:1 };
  PROPS.meatFascia = { w:6, h:1 };
  PROPS.deliPrepTable = { w:6, h:1 };
  PROPS.deliPrepSink = { w:3, h:1 };
  PROPS.packagingShelf = { w:3, h:1 };
  PROPS.leftoverFridge = { w:2, h:2 };
  PROPS.cleanDishRack = { w:1, h:3 };
  PROPS.rotisserieBackdrop = { w:12, h:1 };
  PROPS.meatShelf = { w:3, h:1 };
  PROPS.meatPrepTable = { w:6, h:1 };
  PROPS.coolerMeatBoxes = { w:2, h:1 };
  PROPS.coolerProduceBoxes = { w:2, h:1 };
  PROPS.stockCoolerUnit = { w:3, h:1 };
  for(const type of ["meatWrapper","meatBandSaw","meatGrinder"])PROPS[type]={w:2,h:2};
  PROPS.domesticShelf = { w:1, h:3 };
  PROPS.seasonalShelf = { w:1, h:3 };
  PROPS.refrigeratedShelf = { w:2, h:24 };
  PROPS.emergencyExit = { w:2, h:1 };
  PROPS.proteinPallet = { w:2, h:2 };
  for(const type of ["waterPallet","tissuePallet","towelPallet"])PROPS[type]={ w:2, h:2 };
  const wallShelfTypes = ["chipsShelf","sodaShelf","energyShelf","cleaningShelf"];
  for(const type of wallShelfTypes) PROPS[type]={w:3,h:1};
  const medicinePallets = {
    vitaminPallet:{label:"VITAMINS",color:"#66934e",bottles:true},
    allergyPallet:{label:"ALLERGY",color:"#8a64a5",bottles:false},
    painPallet:{label:"PAIN RELIEF",color:"#477bb2",bottles:true},
    coldPallet:{label:"COLD / FLU",color:"#b84e46",bottles:false},
    digestionPallet:{label:"DIGESTION",color:"#cf8a43",bottles:true},
    firstAidPallet:{label:"FIRST AID",color:"#458c83",bottles:false},
  };
  for(const type of Object.keys(medicinePallets)) PROPS[type]={w:2,h:2};
  const propCache = new Map();
  const carPaint={blueCar:"#426791",redCar:"#ab3a38",silverCar:"#a7afb6",pearlCar:"#e4e2db",slateCar:"#424d5c"};
  for(const type of [...Object.keys(carPaint),"oakIsland"])PROPS[type]={w:2,h:4};
  Object.assign(PROPS,{lightPole:{w:1,h:1}});
  function propImage(type, rotation = 0){
    if(rotation === -90){
      const key=type+":north-up";
      if(propCache.has(key)) return propCache.get(key);
      if(type==="membershipCounter"){
        // East wall: keep the desk on the aisle side and print signage upright.
        const desk=canvas(120,384,(g,R)=>{
          R(0,0,120,384,"#e4e6e1");
          for(let y=0;y<384;y+=48){
            R(0,y,120,1,"#c5ccc9");R(0,y+1,120,1,"#f7faf4");
          }
          R(114,0,6,384,"#b1bdbd");R(113,0,1,384,"#fff");
          R(0,0,120,4,"#a9b2b1");R(0,380,120,4,"#899696");
          // Continuous brushed-metal fascia and a red laminate worktop.
          R(0,58,56,322,"#b4bfbd");R(2,58,51,322,"#f9f8ef");
          R(6,58,4,322,"#97a6ac");R(14,58,4,322,"#b2bec0");
          R(21,58,33,322,"#ad1e31");R(24,58,29,320,"#ce3041");
          R(24,58,1,320,"#f98275");R(54,58,4,320,"#34414e39");
          g.textAlign="center";g.textBaseline="middle";
          for(let i=0;i<4;i++){
            const y=63+i*79;
            R(0,y,54,1,"#28304145");
            // Station number, swivel chair, terminal, keyboard and receipt printer.
            R(84,y+6,23,16,"#243e57");g.fillStyle="#fff";
            g.font="bold 12px Arial";g.fillText("0"+(i+1),95,y+14);
            R(75,y+35,24,22,"#b9c2c2");R(73,y+32,24,22,"#333e48");
            R(75,y+34,18,18,"#536270");R(94,y+31,5,24,"#1f2e3c");
            R(28,y+20,32,23,"#25293460");R(40,y+34,5,10,"#414e59");
            R(34,y+43,17,3,"#232d38");R(26,y+16,32,22,"#222d38");
            R(28,y+18,28,17,"#e3f6ff");R(28,y+18,28,4,"#386288");
            R(30,y+24,8,9,"#86adbf");R(32,y+25,4,4,"#ebbd94");
            R(31,y+30,6,3,"#b12c40");R(40,y+25,13,2,"#658799");
            R(40,y+29,9,1,"#658799");R(52,y+31,3,2,"#239474");
            R(31,y+48,22,8,"#303844");
            for(let k=0;k<3;k++)R(33,y+49+k*2,18,1,"#81909b");
            R(28,y+61,15,12,"#323b46");R(31,y+59,9,7,"#fffef5");
            R(32,y+61,7,1,"#848e94");R(31,y+67,10,1,"#111b26");
          }
          R(6,11,109,43,"#363f5044");R(4,8,109,43,"#b41930");
          R(4,8,109,2,"#ef5a56");g.fillStyle="#fff";
          g.font="bold 14px Arial";g.fillText("MEMBERSHIP",58,21);
          for(const x of [16,47,78]){
            R(x,32,23,14,x===47?"#222934":"#fffdf3");
            R(x+2,34,14,3,"#e43945");R(x+2,38,12,1,"#5485b3");
            R(x+2,42,18,1,"#af9655");
          }
        });
        propCache.set(key,desk);return desk;
      }
      const original=propImage(type);
      if(!original) return null;
      // Keep these aisle racks within their one-tile width; rotating the
      // wall artwork otherwise turns its tall front into an oversized width.
      const narrow=["groceryShelf","meatFascia","bakeryFascia","bakeryPastryTable","rotisserieHotCase","rotisserieFascia","rotisserieOven","whiteStaffDoor","deliPrepSink","deliPrepTable"].includes(type);
      const rotated=canvas(narrow?TS:original.height,original.width,g=>{
        if(narrow) g.scale(TS/original.height,1);
        g.translate(0,original.width); g.rotate(-Math.PI/2); g.drawImage(original,0,0);
      });
      propCache.set(key,rotated); return rotated;
    }
    if (propCache.has(type)) return propCache.get(type);
    let img = null;
    if(type === "coolerMeatBoxes" || type === "coolerProduceBoxes"){
      img=canvas(64,76,(g,R)=>{
        R(2,70,60,6,"rgba(0,0,0,.18)");
        R(2,63,60,8,"#8f7450");R(4,64,56,2,"#c5a678");
        for(const x of [5,28,51])R(x,68,8,4,"#584e40");
        for(let row=0;row<3;row++)for(let col=0;col<2;col++){
          const x=3+col*29,y=5+row*19;
          R(x,y,28,20,"#a47b4d");R(x+1,y+1,26,17,"#bf9967");
          R(x+1,y+1,26,3,"#d3b17e");R(x+12,y+1,4,17,"#dfc69a");
          R(x+3,y+7,21,8,"#f0ecd9");
          R(x+4,y+8,3,6,type==="coolerMeatBoxes"?"#a7474d":"#638648");
          g.fillStyle="#4b544a";g.font="bold 4px Arial, sans-serif";
          g.fillText(type==="coolerMeatBoxes"?"MEAT":"PRODUCE",x+8,y+12);
          R(x+20,y+4,4,2,"#665239");
        }
      });
    }
    if(type === "stockCoolerUnit"){
      img=canvas(96,74,(g,R)=>{
        R(0,4,96,42,"#91aeb5");R(2,6,92,36,"#d3e1df");
        for(const x of [23,57]){
          R(x-13,10,27,27,"#748f99");
          g.strokeStyle="#c3d7d8";g.lineWidth=2;g.beginPath();g.arc(x,23,11,0,Math.PI*2);g.stroke();
          R(x-9,22,19,3,"#bed2d2");R(x-1,14,3,19,"#bed2d2");
        }
        R(77,13,15,11,"#254b50");g.fillStyle="#c3f2e3";g.font="bold 6px monospace";g.fillText("34 F",78,21);
        R(5,42,86,4,"#5f818b");
        // Cool air spilling below the evaporator.
        for(const x of [17,44,70]){
          R(x,49,16,3,"rgba(213,245,255,.45)");R(x+3,57,19,3,"rgba(213,245,255,.25)");
        }
        g.fillStyle="#dceff0";g.font="bold 7px Arial, sans-serif";g.textAlign="center";g.fillText("COLD STORAGE",48,71);
      });
    }
    if(type === "meatIslandCooler"){
      img=canvas(192,64,(g,R)=>{
        // Low open refrigerated island, with trays visible from above.
        R(2,57,188,7,"rgba(0,0,0,.2)");
        R(0,7,192,52,"#c0cbc8");R(3,9,186,30,"#596b69");
        R(6,12,180,25,"#263c3a");
        for(let row=0;row<2;row++)for(let pack=0;pack<12;pack++){
          const x=8+pack*14,y=13+row*12;
          R(x,y,13,11,"#6a9aaa");R(x+1,y+1,11,9,"#f0e4cd");
          const color=["#b95750","#cc7758","#dcaa7b","#a9474a"][(pack+row)%4];
          R(x+2,y+2,9,6,color);
          R(x+3,y+3,3,1,"#efbbaa");R(x+7,y+4,3,1,"#edc0a6");
          R(x+1,y+1,1,8,"rgba(255,255,255,.65)");
          R(x+7,y+6,4,3,"#fff9e5");
        }
        // Raised stainless rear rim with small product price cards.
        R(0,5,192,7,"#b9c7c6");R(1,5,190,2,"#edf2e9");
        for(const x of [27,88,149]){
          R(x,0,18,9,"#fffcf0");R(x+3,2,12,1,"#889186");
          R(x+6,5,8,2,"#394b43");
        }
        // Clear front guard, red bumper and diamond-plate cabinet base.
        R(3,32,186,8,"rgba(200,232,230,.3)");
        R(3,32,186,2,"#edf5ed");R(0,40,192,4,"#c52b30");
        R(1,40,190,1,"#f16d62");R(2,44,188,14,"#d9ded5");
        R(2,52,188,8,"#9fadae");
        for(let y=54;y<60;y+=3)for(let x=4;x<188;x+=6)R(x,y,3,1,"#dce5df");
        R(0,10,5,32,"#dce4dd");R(187,10,5,32,"#dce4dd");
        R(5,60,182,3,"#536765");
      });
    }
    if(type === "smallOpenCooler"){
      img=canvas(192,88,(g,R)=>{
        // Open multi-deck case: white canopy, lit stock and diamond-plate base.
        R(1,82,190,6,"rgba(0,0,0,.2)");
        R(0,0,192,83,"#c4cdca");R(5,12,182,55,"#172526");
        R(1,0,190,12,"#e8ede6");R(2,1,188,2,"#ffffff");
        R(6,12,180,2,"#f9ffe9");
        for(let bay=0;bay<6;bay++){
          const left=7+bay*30;
          for(const y of [17,43]){
            const color=["#a5433c","#376386","#4c7052","#e2d7b0","#a88548","#e4e5d8"][(bay+(y>20?2:0))%6];
            for(let layer=0;layer<2;layer++)for(let pack=0;pack<2;pack++){
              const x=left+pack*13,py=y+layer*10;
              R(x,py,12,9,color);R(x+1,py+1,10,1,"rgba(255,255,255,.35)");
              R(x+2,py+2,8,5,"#eee9cf");R(x+4,py+3,4,3,"#c39b63");
              R(x+1,py+7,10,1,"#263c35");
            }
          }
          R(left,37,28,3,"#b9c6bd");R(left+10,37,8,3,"#fff9e5");
          // Small shelf-edge prices, without a department sign.
          R(left+7,3,15,7,"#fffdf2");R(left+9,5,10,1,"#768077");
          R(left+12,7,6,1,"#35413c");
        }
        R(4,64,184,4,"#bd282c");R(5,64,182,1,"#f16c5d");
        R(2,68,188,15,"#a4b2b1");R(2,68,188,2,"#e4eae2");
        for(let y=73;y<83;y+=4)for(let x=5;x<187;x+=6)R(x,y,3,1,"#dce5df");
        for(const x of [0,186]){
          R(x,1,6,68,"#d9e0db");R(x+1,2,2,65,"#f7f8ee");
        }
        R(5,83,182,3,"#536765");
      });
    }
    if(type === "bakeryFascia" || type === "rotisserieFascia" || type === "meatFascia"){
      img=canvas(192,64,(g,R)=>{
        g.scale(192/576,1);
        R(0,0,576,53,"#c91f2b");R(0,1,576,2,"#f56664");
        R(0,51,576,5,"#c0c9c4");R(5,57,566,4,"#fffde9");
        R(123,6,330,41,"#f7f1db");R(126,9,186,35,"#202b2e");
        g.textAlign="center";g.fillStyle="#fff9e7";
        g.font="bold 21px Arial, sans-serif";g.fillText("KIRKLAND",219,29);
        g.fillStyle="#e64a42";g.font="italic 13px cursive";g.fillText("Signature",219,42);
        g.fillStyle="#253032";g.font="bold "+(type==="rotisserieFascia"?17:27)+"px Georgia, serif";g.fillText(type==="rotisserieFascia"?"ROTISSERIE":type==="meatFascia"?"MEAT":"BAKERY",382,36);
        g.fillStyle="#fff8e9";g.font="bold 17px Arial, sans-serif";
        g.fillText(type==="rotisserieFascia"?"HOT":type==="meatFascia"?"USDA":"CAKES",62,34);g.fillText(type==="rotisserieFascia"?"CHICKEN":type==="meatFascia"?"CHOICE":"COOKIES",514,34);
      });
    }
    if(type === "bakeryPastryTable"){
      img=canvas(128,80,(g,R)=>{
        // Orange warehouse beams, perforated green legs and white tubs below.
        R(2,75,124,5,"rgba(0,0,0,.18)");
        R(0,40,128,5,"#ed7924");R(0,40,128,1,"#ffb04c");
        R(3,45,4,31,"#347c6c");R(121,45,4,31,"#347c6c");
        for(let x=10;x<119;x+=18){
          R(x,49,14,20,"#eeeae0");R(x-1,48,16,3,"#fffdf0");
          R(x+2,56,10,7,["#bc6f44","#768a61","#bfaa68"][Math.floor(x/18)%3]);
          R(x+4,58,6,3,"#f9f3dd");
        }
        R(0,70,128,5,"#dd691f");R(1,36,126,4,"#e5e6dc");
        for(let col=0;col<6;col++)for(let layer=0;layer<3;layer++){
          const x=3+col*20,y=29-layer*8;
          R(x,y,19,9,"#302d25");R(x+1,y+1,17,6,"#d9a158");
          for(let i=0;i<3;i++){
            R(x+2+i*5,y+2,4,4,col%2?"#bf843c":"#80502c");
            R(x+3+i*5,y+2,2,1,"#f1c882");
          }
          R(x,y,19,1,"#f4f2df");R(x+1,y+1,1,6,"#c4d1c5");
          R(x+10,y+5,7,2,"#f7f4e6");
        }
        R(54,39,21,13,"#fffdf0");
        g.font="bold 8px Arial, sans-serif";g.textAlign="center";g.fillStyle="#27342f";g.fillText("9.99",64,49);
      });
    }
    if(type === "cleanDishRack"){
      img=canvas(32,144,(g,R)=>{
        R(2,138,30,6,"rgba(0,0,0,.18)");
        R(1,3,3,133,"#a5bcbf");R(28,3,3,133,"#a5bcbf");
        R(1,3,1,133,"#edf2e9");R(28,3,1,133,"#edf2e9");
        for(const y of [10,43,76,109]){
          R(4,y+20,24,3,"#819fa4");R(4,y+20,24,1,"#ecf1e7");
          if(y===10||y===76){
            // Clean sheet pans stand upright in the drying slots.
            for(const x of [6,12,18,24]){
              R(x,y,3,19,"#aabfc0");R(x,y,1,18,"#f2f4ea");
              R(x+1,y+3,1,13,"#728f96");
            }
          }else{
            for(const dy of [0,5,10]){
              R(6,y+dy+2,18,7,"#a3b9bc");R(5,y+dy+1,20,2,"#e6eee4");
              R(8,y+dy+3,14,3,"#c7d6d1");
            }
          }
        }
        R(4,134,24,3,"#79979d");
      });
    }
    if(type === "packagingShelf"){
      img=canvas(96,106,(g,R)=>{
        R(3,100,92,6,"rgba(0,0,0,.18)");
        R(0,0,96,100,"#254d3d");R(4,4,88,92,"#3b6551");
        for(const y of [9,36,63]){
          for(let col=0;col<4;col++){
            const x=7+col*21;
            if(col%2===0){
              for(let layer=0;layer<4;layer++){
                R(x,y+14-layer*3,17,5,"#edf0e6");
                R(x+1,y+14-layer*3,15,1,"#ffffff");
                R(x+2,y+16-layer*3,13,1,"#aebeb4");
              }
            }else{
              R(x,y+2,17,21,"#b58e5d");R(x,y+2,17,2,"#d8ba87");
              R(x+3,y+8,11,8,"#f0e7d2");R(x+5,y+11,7,1,"#6a795f");
            }
          }
          R(0,y+24,96,4,"#438764");R(0,y+24,96,1,"#8bb095");
        }
        for(const x of [0,92]){R(x,0,4,101,"#347b56");R(x,0,1,101,"#84a88b");}
        R(0,0,96,5,"#44895f");
        g.font="bold 7px Arial, sans-serif";g.textAlign="center";g.fillStyle="#f4f1dc";
        g.fillText("PACKAGING",48,99);
      });
    }
    if(type === "leftoverFridge"){
      img=canvas(64,116,(g,R)=>{
        R(3,109,60,6,"rgba(0,0,0,.18)");
        R(0,0,64,110,"#8ba0a4");R(3,3,58,103,"#d6dfda");
        R(5,7,54,94,"#b8c8c7");R(7,9,50,87,"#e4e9de");
        R(7,41,50,3,"#829b9e");R(50,17,3,17,"#667f85");R(50,52,3,29,"#667f85");
        R(13,54,29,19,"#fff9de");
        g.font="bold 6px Arial, sans-serif";g.textAlign="center";g.fillStyle="#3d6055";
        g.fillText("LEFTOVERS",28,62);g.fillText("DATE / LABEL",28,69);
        R(7,99,50,7,"#7d9699");
        for(let x=12;x<54;x+=5)R(x,101,2,3,"#4f7079");
        R(5,108,9,4,"#304d52");R(50,108,9,4,"#304d52");
      });
    }
    if(type === "deliPrepTable" || type === "meatPrepTable"){
      img=canvas(192,62,(g,R)=>{
        R(3,56,189,6,"rgba(0,0,0,.18)");
        for(const x of [5,91,181]){R(x,28,5,29,"#8fa5a7");R(x,28,2,29,"#e0e9e2");}
        R(7,48,178,5,"#aebfbe");R(8,48,176,1,"#e4ebe4");
        R(0,5,192,28,"#b6c7c6");R(2,7,188,21,"#dce4dc");
        R(0,5,192,2,"#f3f5e9");R(0,29,192,5,"#829b9f");
        // Cutting boards, ingredient pans and a knife on the stainless surface.
        for(const x of [18,98]){
          R(x,10,45,15,"#f1eee0");R(x,24,45,2,"#b4bdac");
          R(x+8,13,12,6,type==="meatPrepTable"?"#b95156":"#86a25b");R(x+24,15,10,5,type==="meatPrepTable"?"#d48b88":"#cf9b68");
          R(x+36,12,2,10,"#9aaeb0");R(x+36,20,2,5,"#344e4e");
        }
        for(const x of [72,157]){R(x,10,19,14,"#708b90");R(x+2,12,15,9,"#a9bd7c");R(x+2,12,15,1,"#ecf0dc");}
      });
    }
    if(["meatWrapper","meatBandSaw","meatGrinder"].includes(type)){
      img=canvas(64,96,(g,R)=>{
        R(3,90,58,6,"rgba(0,0,0,.2)");
        // Stainless cabinet, raised work surface and rubber feet.
        R(5,49,54,39,"#8eaaaE");R(8,52,48,33,"#becdca");
        R(9,54,2,29,"#edf2e9");R(32,54,1,29,"#879e9f");
        R(0,43,64,9,"#dae3dc");R(1,43,62,2,"#f7f8ef");
        R(7,87,7,5,"#344c50");R(50,87,7,5,"#344c50");
        if(type==="meatWrapper"){
          // Film roll feeds a broad wrapping bed and heated sealing strip.
          R(7,17,4,26,"#718b90");R(53,17,4,26,"#718b90");
          R(9,14,46,13,"#dce8e3");R(11,16,42,3,"#fffdf1");
          R(10,26,44,18,"rgba(224,247,245,.55)");
          R(15,32,33,10,"#f4eedf");R(18,33,24,6,"#bd6265");
          R(6,45,51,3,"#bd6042");
        }else if(type==="meatBandSaw"){
          // Tall enclosed drive housing and thin vertical blade over the bed.
          R(42,3,17,42,"#8da5a8");R(44,5,13,22,"#d7e0da");
          R(17,3,37,9,"#c5d3ce");R(18,5,29,2,"#eef3e9");
          R(21,12,1,31,"#f7f8f0");R(20,42,4,2,"#415c61");
          R(6,34,12,7,"#b75a5e");R(8,34,8,1,"#edaaa0");
          R(33,30,25,3,"#799398");
        }else{
          // Feed hopper, motor and horizontal grinder outlet with catch tray.
          R(27,21,29,22,"#94acaf");R(30,23,23,15,"#c8d6d2");
          for(let x=34;x<53;x+=4)R(x,26,1,10,"#6c898e");
          R(29,8,23,7,"#dce4db");R(32,15,17,9,"#a8bfbd");
          R(12,27,22,11,"#b8cbca");R(9,26,7,14,"#e0e8de");
          for(const y of [29,33,37])R(10,y,3,1,"#455f63");
          R(3,41,25,6,"#788f93");R(5,41,21,3,"#d99892");
        }
        R(42,56,5,4,"#439875");R(49,56,5,4,"#bf4549");
        R(10,65,43,10,"#eeeede");g.fillStyle="#344f54";
        g.font="bold 6px Arial, sans-serif";g.textAlign="center";
        g.fillText({meatWrapper:"WRAP / SEAL",meatBandSaw:"BAND SAW",meatGrinder:"GRINDER"}[type],31,72);
      });
    }
    if(type === "deliPrepSink"){
      img=canvas(96,80,(g,R)=>{
        R(3,73,92,6,"rgba(0,0,0,.18)");
        R(3,24,90,49,"#a7bbbd");R(5,26,86,39,"#d0dcd6");
        R(0,18,96,27,"#c9d7d2");R(1,18,94,2,"#f2f5e8");
        for(const x of [7,42]){
          R(x,22,30,18,"#728f94");R(x+3,24,24,13,"#9db7b9");
          R(x+13,31,4,3,"#4d7076");
        }
        R(30,3,4,21,"#8ba8ac");R(31,2,22,4,"#e0e9df");R(50,4,4,12,"#a2bec0");
        R(76,23,11,13,"#e0eee0");R(79,19,5,5,"#519b9b");
        R(6,67,5,8,"#6a878c");R(85,67,5,8,"#6a878c");
      });
    }
    if(type === "meatWindowCase"){
      img=canvas(32,32,(g,R)=>{
        // Stainless framed glass on the room side; bright strip lights,
        // rolling tray racks and white cutting surfaces seen through it.
        R(0,0,18,32,"#718488");R(2,2,14,28,"#354e55");
        R(3,3,12,26,"#90aaad");R(4,4,10,2,"#f4ffff");
        for(const y of [10,15,20,25]){R(5,y,8,1,"#e1e8e5");}
        R(5,8,1,20,"#c8d5d4");R(12,8,1,20,"#c8d5d4");
        R(3,3,2,25,"rgba(234,255,255,.36)");
        R(16,0,2,32,"#e3e8e5");
        // Member-facing refrigerated case on a substantial block base.
        R(18,0,14,32,"#9ca9aa");R(20,1,10,30,"#354345");
        for(let y=2;y<30;y+=9){
          R(20,y,9,7,"#f4eee1");R(21,y+1,7,4,"#bb4a50");
          R(22,y+1,1,3,"#eba8a0");R(25,y+2,2,1,"#edb0a6");
          R(25,y+5,4,2,"#fffdf3");
        }
        R(19,0,2,32,"rgba(218,249,250,.4)");
        R(29,0,1,32,"#e7eeeb");R(30,0,2,32,"#c7242d");
        R(27,0,3,32,"rgba(211,239,242,.22)");
        // Pale concrete blocks with staggered joints under the red case trim.
        R(30,0,2,32,"#b9b9ae");
        for(const y of [0,8,16,24]){R(30,y,2,1,"#7a837f");R(31,y+4,1,1,"#e3e3d6");}
        R(0,0,30,1,"#eef2eb");R(0,31,30,1,"#5e7479");
      });
    }
    if(type === "deliWindowCase"){
      // East-facing windows and refrigerated case share one floor column.
      img=canvas(32,32,(g,R)=>{
        R(0,0,32,32,"#a7b9ba");
        // Framed viewing window reveals stainless prep equipment behind glass.
        R(1,1,16,30,"#395961");R(3,3,12,26,"#94b9b7");
        R(4,8,10,2,"#e5ece2");R(5,12,8,5,"#ccd5c9");
        R(4,23,10,3,"#657e80");R(4,4,2,22,"rgba(244,255,244,.55)");
        R(16,0,2,32,"#eff0e4");
        // Lit packaged salads, meals and sandwiches under a sloped glass guard.
        R(18,1,12,30,"#243e3d");
        for(let y=3;y<30;y+=9){
          R(19,y,10,7,"#eee9d2");R(20,y+1,8,4,"#7d9b58");
          R(21,y+2,3,2,"#e8c780");R(25,y+1,2,2,"#bf7655");
          R(20,y+5,6,1,"#fffdf1");
        }
        R(29,0,2,32,"#c92e32");R(31,0,1,32,"#d7e1dc");
        R(0,0,32,1,"#ecf1e8");R(0,31,32,1,"#6b8385");
      });
    }
    if(type === "whiteStaffDoor"){
      img=canvas(64,104,(g,R)=>{
        // White swing doors held open so the staff connection stays usable.
        R(0,0,64,7,"#bac7c8");R(1,1,62,2,"#edf2ec");
        for(const x of [0,50]){
          R(x,7,14,94,"#98aeb0");R(x+2,9,10,89,"#f5f5eb");
          R(x+3,27,8,27,"#728b90");R(x+4,28,6,24,"#b8d1cf");
          R(x+2,80,10,17,"#c1ccca");R(x+8,61,2,12,"#7c9295");
        }
      });
    }
    if(type === "bakeryOven"){
      img=canvas(128,124,(g,R)=>{
        // Full-size stainless double-deck bakery oven with a vented hood.
        R(3,117,125,7,"rgba(0,0,0,.2)");
        R(0,0,128,120,"#899b9d");R(3,3,122,114,"#c5cfcb");
        R(1,1,126,16,"#e1e6df");R(3,17,122,6,"#71888b");
        for(let x=8;x<121;x+=7)R(x,5,3,9,"#718284");
        for(const y of [28,68]){
          R(7,y,91,35,"#647b7e");R(10,y+3,85,28,"#1e2c2e");
          R(14,y+7,77,18,"#4b3627");
          for(let x=18;x<89;x+=14){
            R(x,y+13,11,8,"#bb8040");R(x+1,y+11,9,4,"#e1b36c");
          }
          R(12,y+28,81,3,"#d5dfdb");R(12,y+3,2,24,"#b5c9c7");
          R(25,y+31,57,3,"#eef0e7");
        }
        R(102,28,19,75,"#8fa4a5");R(105,32,13,13,"#203837");
        g.font="bold 7px monospace";g.textAlign="center";g.fillStyle="#e7a55b";g.fillText("375",112,41);
        for(const y of [53,70,87]){R(108,y,8,8,"#354b4c");R(110,y+1,4,2,"#e3e6dc");}
        R(5,108,118,7,"#6c8184");R(9,116,12,5,"#374d50");R(107,116,12,5,"#374d50");
      });
    }
    if(type === "bakeryTrayRack"){
      img=canvas(64,100,(g,R)=>{
        R(5,94,54,5,"rgba(0,0,0,.18)");
        R(4,5,3,85,"#b7c6c5");R(57,5,3,85,"#b7c6c5");
        R(4,4,56,4,"#e3e9e3");
        for(let y=14;y<86;y+=10){
          R(8,y,48,6,"#535c58");R(9,y,46,2,"#e0e5da");
          for(let x=12;x<53;x+=10){R(x,y-3,8,4,"#c7964e");R(x+1,y-3,6,1,"#edc880");}
        }
        for(const x of [8,50]){R(x,89,6,7,"#25302f");R(x+1,90,4,3,"#8b9a96");}
      });
    }
    if(["produceRack","produceSideRack","producePallet","dairyMilkRack","dairyEggRack","dairyYogurtRack","dairySideRack"].includes(type)){
      const rack=type!=="producePallet", side=type==="produceSideRack"||type==="dairySideRack";
      const w=side?32:rack?96:64, h=side?152:rack?112:60;
      img=canvas(w,h,(g,R)=>{
        const colors=["#8eae46","#774b92","#d5b67d","#426e42","#c5c944"];
        R(2,h-6,w-2,6,"rgba(0,0,0,.18)");
        // Blue warehouse pallets underneath stacked open produce cartons.
        R(2,h-14,w-4,9,"#1269a0");R(3,h-14,w-6,2,"#3198c7");
        for(let x=6;x<w-3;x+=15)R(x,h-8,7,4,"#194967");
        const rows=rack?(side?5:3):2, cols=side?1:rack?4:3;
        const boxW=Math.floor((w-8)/cols);
        for(let row=0;row<rows;row++){
          const y=h-16-(row+1)* (rack?27:18);
          for(let col=0;col<cols;col++){
            const x=4+col*boxW, color=colors[(row+col)%colors.length];
            const boxH=rack?23:16;
            R(x,y,boxW-1,boxH,color);R(x,y,boxW-1,2,"#d5bf92");
            R(x+2,y+3,boxW-5,4,"#253c28");
            for(let i=0;i<3;i++){
              R(x+3+i*Math.max(3,Math.floor((boxW-7)/3)),y+4,3,3,["#97bc50","#e9cd66","#c16647"][(row+col)%3]);
            }
            R(x+3,y+boxH-7,boxW-7,5,"#f1edd8");
            R(x+5,y+boxH-5,Math.max(2,boxW-12),1,"#4b6542");
            R(x+boxW-5,y+9,2,3,"#293b29");
            if(type.startsWith("dairy")){
              R(x,y,boxW-1,boxH,"#c4b28e");
              R(x+1,y+1,boxW-3,boxH-2,"#3e5552");
              if(type==="dairyMilkRack"){
                for(const dx of [3,11]){
                  R(x+dx,y+6,7,14,"#f5f4e9");R(x+dx+2,y+3,4,4,"#e5e7dc");
                  R(x+dx+2,y+2,4,2,col%2?"#4d88b6":"#c74c48");
                  R(x+dx+1,y+12,5,5,col%2?"#4d88b6":"#c74c48");
                }
              }else if(type==="dairyEggRack"){
                for(const dy of [4,12]){
                  R(x+2,y+dy,boxW-5,7,"#baac88");
                  for(let dx=3;dx<boxW-4;dx+=4)R(x+dx,y+dy+1,3,4,"#f2e8ce");
                  R(x+2,y+dy+6,boxW-5,1,"#8d805c");
                }
              }else{
                for(const dy of [4,13])for(const dx of [3,11]){
                  R(x+dx,y+dy,7,7,"#e9ece0");R(x+dx-1,y+dy,9,2,"#f9f9ec");
                  R(x+dx+1,y+dy+3,5,3,["#8b67a2","#b25758","#71936a"][(row+col)%3]);
                }
              }
            }
          }
          if(rack){
            R(0,y+24,w,4,"#ed7822");R(0,y+24,w,1,"#ffac4b");
            R(w/2-5,y+25,10,3,"#fff8df");
          }
        }
        if(rack){
          for(const x of [0,w-4]){
            R(x,0,4,h-7,"#286e60");R(x,0,1,h-7,"#6b9e83");
            for(let y=5;y<h-10;y+=8)R(x+1,y,2,2,"#173e39");
          }
          R(0,0,w,5,"#ec7722");R(0,0,w,1,"#ffab52");
        }
      });
    }
    if(type === "dairyEntrance" || type === "produceEntrance"){
      img=canvas(128,112,(g,R)=>{
        // Red header on a stainless portal, with transparent PVC strips.
        R(0,0,128,28,"#c51f26");R(2,1,124,2,"#ef635b");
        g.font="bold 22px Arial, sans-serif";g.textAlign="center";
        g.fillStyle="#fffdf1";
        g.font="bold "+(type==="produceEntrance"?13:22)+"px Arial, sans-serif";
        g.fillText(type==="produceEntrance"?"FRESH PRODUCE":"DAIRY",64,23);
        R(0,28,128,6,"#a9b8b9");R(2,28,124,2,"#f1f5ee");
        for(let x=8;x<120;x+=10){
          R(x,34,9,69,"rgba(184,221,220,.22)");
          R(x,34,1,69,"rgba(245,255,248,.6)");
          R(x+7,34,1,69,"rgba(89,134,144,.4)");
        }
        for(const x of [0,122]){
          R(x,31,6,81,"#849c9d");R(x+1,32,2,78,"#e2eae4");
        }
        for(const x of [8,110]){
          R(x-2,105,14,6,"#89222a");R(x,77,9,31,"#cf252e");
          R(x+1,74,7,6,"#e23c3e");R(x+2,79,2,24,"#f16459");
        }
      });
    }
    if(type === "rotisserieBackdrop"){
      img=canvas(384,80,(g,R)=>{
        R(0,0,384,80,"#7c8d90");
        for(let panel=0;panel<12;panel++){
          const x=panel*32;
          R(x+1,2,30,74,"#b9c7c8");R(x+3,3,5,72,"#d9e1de");
          R(x+24,3,5,72,"#96a8ac");R(x+30,2,1,74,"#647b80");
        }
        R(0,0,384,12,"#c62727");R(0,0,384,2,"#f16956");
        R(0,75,384,5,"#596f73");
      });
    }
    if(type === "deliShelf" || type === "rotisserieOven" || type === "rotisserieHotCase"){
      const oven=type==="rotisserieOven";
      img=canvas(96,88,(g,R)=>{
        // Stainless cabinet and reflective trim, with a red service header.
        R(0,0,96,85,"#8e9c9b");R(2,2,92,81,"#ccd4d0");
        R(4,4,88,13,"#be2926");R(5,4,86,2,"#f06147");
        g.font="bold 7px Arial, sans-serif";g.textAlign="center";
        g.fillStyle="#fff9e6";g.fillText(oven?"ROTISSERIE":"CHICKEN   •   CAUTION HOT",48,13);
        R(4,20,88,51,"#253332");
        for(const y of [25,48]){
          R(6,y-3,84,3,"#ffe3a0");R(6,y,84,17,"#614631");
          for(let pack=0;pack<5;pack++){
            const x=8+pack*16;
            R(x,y+6,14,11,oven?"#b8ada0":"#202b2a");
            R(x+2,y+3,10,9,"#b76a2a");R(x+4,y+1,7,9,"#dba04b");
            R(x+1,y+7,4,5,"#d18b35");R(x+9,y+6,4,5,"#a55a26");
            if(!oven){
              R(x,y,14,2,"#ce302b");R(x+2,y+1,1,12,"rgba(255,245,211,.45)");
              R(x+4,y+11,7,3,"#f3dfb5");
            }
          }
          R(5,y+17,86,4,"#bfc9c0");R(6,y+17,84,1,"#f3e4b9");
        }
        for(const x of [2,46,91]){
          R(x,19,3,54,"#dae1d9");
          if(oven)R(x+3,37,2,13,"#738480");
        }
        R(5,72,86,10,"#aebbb5");R(8,73,1,8,"#edf1e5");
        R(1,83,94,5,"#526560");
        R(38,74,21,6,"#fff4d6");g.font="bold 5px Arial, sans-serif";
        g.fillStyle="#a92b26";g.fillText(oven?"HOT":"4.99",48,79);
      });
    }
    if(["milkShelf","eggShelf","meatShelf"].includes(type)){
      img=canvas(96,64,(g,R)=>{
        R(0,0,96,61,"#718a89");R(3,3,90,55,"#293d40");
        for(const y of [7,32]){
          for(let i=0;i<8;i++){
            const x=5+i*11;
            if(type==="milkShelf"){
              R(x,y+4,9,17,"#f2f4e5");R(x+2,y,6,5,"#e8eee3");
              R(x+3,y,4,2,i%2?"#ce5755":"#4583aa");
              R(x+1,y+10,7,7,i%2?"#ce5755":"#4583aa");
              R(x+2,y+12,5,2,"#fff9ec");
            }else if(type === "eggShelf"){
              for(const dy of [4,11]){
                R(x,y+dy,10,7,"#b8af8c");R(x,y+dy+5,10,2,"#888567");
                for(let egg=0;egg<3;egg++)R(x+1+egg*3,y+dy+1,2,3,"#f4e6bd");
              }
              R(x+3,y+6,4,9,"#e1dac1");
            }else{
              // Wrapped deli packs or butcher trays on the cold-room racks.
              for(const dy of [2,12]){
                R(x,y+dy,10,9,"#ece9da");
                R(x+1,y+dy+1,8,6,type==="meatShelf"?"#b65356":"#d4ac72");
                R(x+2,y+dy+2,5,1,type==="meatShelf"?"#e1a29a":"#edcf94");
                R(x+6,y+dy+3,3,3,"#fff7e5");
                R(x+1,y+dy+6,8,1,"rgba(255,255,255,.5)");
              }
            }
          }
          R(2,y+22,92,3,"#b7c5bd");
        }
        R(0,0,3,64,"#adc2ba");R(93,0,3,64,"#6d8580");
        R(34,55,28,8,"#fff9e8");g.font="bold 6px Arial, sans-serif";
        g.textAlign="center";g.fillStyle="#3e5654";
        g.fillText({milkShelf:"MILK",eggShelf:"EGGS",deliShelf:"DELI",meatShelf:"MEAT"}[type],48,61);
      });
    }
    if(type === "domesticShelf" || type === "seasonalShelf"){
      const domestic=type==="domesticShelf";
      // Identical upright gondola frame and footprint to the candy shelves.
      img=canvas(32,120,(g,R)=>{
        R(0,0,32,118,"#a5521c");R(2,2,28,114,"#392a35");
        for(let bay=0;bay<3;bay++){
          const top=bay*32;
          R(2,top+2,28,3,"#e2742c");R(2,top+2,28,1,"#f5a05c");
          for(const y of [top+7,top+21]){
            if(domestic){
              for(let stack=0;stack<3;stack++){
                const x=4+stack*8;
                for(let layer=0;layer<3;layer++){
                  R(x,y+layer*3,7,3,["#e8e0c9","#a7c3c2","#b0a2b6"][(stack+bay)%3]);
                  R(x+1,y+layer*3,5,1,"#f5efdf");
                }
                R(x+3,y+1,1,8,"#c3ae87");R(x+2,y+4,3,3,"#fff5de");
              }
            }else{
              for(let box=0;box<3;box++){
                const x=4+box*8;
                R(x,y,7,10,(box+bay)%2?"#3d6b50":"#ab4b43");
                R(x+3,y,1,10,"#e5c478");R(x,y+4,7,1,"#e5c478");
                R(x+1,y+6,5,3,"#eee9d6");
              }
            }
            R(2,y+11,28,3,"#e2742c");R(2,y+11,28,1,"#f5a05c");
            R(2,y+13,28,1,"#a5521c");
          }
        }
        R(0,0,2,118,"#f5a05c");R(30,0,2,118,"#a5521c");
        R(1,115,30,4,"#7a3c14");
      });
    }
    if(type === "endcapPallet"){
      img=canvas(64,94,(g,R)=>{
        R(2,86,61,7,"rgba(0,0,0,.2)");
        R(2,77,60,12,"#345e86");R(3,78,58,3,"#6491b0");
        for(const x of [7,27,47]) R(x,84,10,5,"#1d3c57");
        for(let row=0;row<3;row++)for(let col=0;col<2;col++){
          const x=4+col*28,y=20+row*19;
          R(x,y,27,19,"#a75929");R(x+1,y+1,25,16,"#e6b65b");
          R(x+2,y+12,23,5,"#ba4c36");
          for(let pack=0;pack<3;pack++){
            R(x+3+pack*7,y+3,5,8,["#e8d386","#83a260","#dc8952"][pack]);
            R(x+4+pack*7,y+5,3,3,"#f9eed3");
          }
          R(x+9,y+13,9,3,"#fff0ce");
        }
        // Visible carton lids behind the placard, with folded display trays.
        for(const x of [4,32]){
          R(x,15,27,5,"#edc982");R(x,15,27,1,"#ffdea1");
          R(x+12,15,3,5,"#dba85f");R(x+26,15,1,5,"#986737");
          for(const y of [20,39,58]){
            R(x,y,27,2,"#54251c49");R(x+2,y+12,23,1,"#f19966");
            R(x+24,y+2,2,15,"#531f1b30");
          }
        }
        g.save();g.translate(-16,20); // Mount on the front carton below the rack posts.
        R(34,2,30,16,"#1e242845");R(33,0,30,16,"#fffbed");
        R(33,0,30,2,"#be3026");g.textAlign="center";g.fillStyle="#242931";
        g.font="bold 5px Arial, sans-serif";g.fillText("SNACK MIX",48,7);
        g.font="bold 9px Arial, sans-serif";g.fillText("9.99",48,15);g.restore();
      });
    }
    if(type === "clothingTable"){
      img=canvas(96,108,(g,R)=>{
        // Orange warehouse beams, green uprights and reserve cartons below.
        R(2,99,93,8,"rgba(0,0,0,.2)");
        R(2,73,92,29,"#354a40");
        R(5,95,86,8,"#315c87");R(8,99,8,4,"#234366");R(77,99,8,4,"#234366");
        for(const x of [6,35,64]){
          R(x,76,26,19,"#b58c52");R(x+1,77,24,3,"#d1ad72");
          R(x+12,77,2,17,"#ddc095");R(x+3,86,8,6,"#f1dd8e");
          R(x+4,88,6,1,"#615741");
        }
        R(1,24,94,52,"#a78b62");R(3,26,90,47,"#d1bd93");
        R(0,73,96,7,"#db681f");R(1,73,94,2,"#f6a044");
        R(1,98,94,4,"#9a4c20");
        for(const x of [1,90]){
          R(x,71,5,35,"#476e59");R(x,71,1,35,"#91a88b");
          for(let y=81;y<103;y+=6)R(x+2,y,1,2,"#233e32");
        }
        // Dense, uneven piles of folded tees, denim and patterned sweaters.
        const colors=["#273e55","#c17983","#9ea98d","#eee0b4","#414551","#b6d6c8"];
        for(let row=0;row<2;row++)for(let col=0;col<4;col++){
          const x=5+col*22,base=43+row*25,count=4+(col+row)%3;
          for(let layer=0;layer<count;layer++){
            const y=base-layer*3,dx=(layer+col)%3-1;
            const color=colors[(col+row*3+Math.floor(layer/3))%colors.length];
            R(x+dx,y,19,9,"#313b38");R(x+dx,y,18,7,color);
            R(x+dx+1,y+6,16,1,"rgba(255,255,255,.28)");
            if((row+col)%3===0){
              for(let stripe=0;stripe<3;stripe++)R(x+dx+2+stripe*6,y+1,2,4,"#c9d1bf");
            }
          }
          R(x+13,base-(count-1)*3+2,4,3,"#f5e8d3");
        }
        // Upright white price signs rise above the clothing piles.
        for(const x of [20,67]){
          R(x+7,16,2,13,"#7c8980");R(x-1,1,20,17,"#b4bcb0");
          R(x,2,18,15,"#fffcf0");R(x+3,5,12,1,"#737c72");
          g.font="bold 6px Arial, sans-serif";g.textAlign="center";
          g.fillStyle="#303a34";g.fillText(x===20?"14.99":"19.99",x+9,13);
        }
      });
    }
    if(type === "refrigeratedShelf"){
      // Back-to-back glass cases face both walking aisles. A narrow
      // insulated spine joins the two sides within the same solid footprint.
      img=canvas(64,816,(g,R)=>{
        R(3,49,61,767,"rgba(0,0,0,.18)");
        R(0,0,64,768,"#b5beb8");R(27,0,10,768,"#f0f0e8");
        R(29,0,6,768,"#fafaf3");
        for(let bay=0;bay<24;bay++){
          const top=bay*32;
          R(28,top,8,1,"#d4d8d1");
          // Mirror the trim and handles so each bank opens toward its aisle.
          for(const side of [0,1]){
            const left=side===0?0:37;
            R(left,top,27,32,"#aab3b0");
            R(left+1,top+1,25,30,"#252e2d");
            R(left+3,top+3,21,26,"#182d2d");
            for(const shelf of [top+5,top+17]){
              for(let i=0;i<3;i++){
                const x=left+4+i*6;
                const color=["#dfb05c","#78a8b6","#8eac67","#e1ddc3","#b56342"][(i+bay+side)%5];
                R(x,shelf,5,9,color);R(x+1,shelf+2,3,4,"#f3f0da");
                R(x+2,shelf+3,1,2,color);
              }
              R(left+3,shelf+9,21,2,"#c3c9bc");
              R(left+10,shelf+9,5,1,"#fff8da");
            }
            R(left+3,top+3,1,26,"#dcecd2");
            R(left+7,top+3,2,25,"rgba(221,243,238,.17)");
            R(left+(side===0?4:21),top+11,2,12,"#e1e6e0");
            // Individual price cards above each glass door.
            R(left+10,top+1,10,5,"#fffef6");
            R(left+12,top+3,6,1,"#39413e");
          }
        }
        // Glass-door end banks complete all four faces of the cold cases.
        for(const end of [0,768]){
          R(0,end,64,42,"#b5beb8");
          for(const left of [2,33]){
            R(left,end+2,29,36,"#252e2d");
            R(left+2,end+4,25,31,"#182d2d");
            for(const shelf of [end+7,end+21]){
              for(let i=0;i<3;i++){
                const x=left+4+i*7;
                const color=["#dfb05c","#78a8b6","#8eac67"][i];
                R(x,shelf,6,10,color);R(x+1,shelf+3,4,4,"#f3f0da");
              }
              R(left+2,shelf+10,25,2,"#c3c9bc");
            }
            R(left+3,end+4,1,30,"#dcecd2");
            R(left+7,end+4,3,30,"rgba(221,243,238,.2)");
            R(left+23,end+13,2,13,"#e1e6e0");
            R(left+9,end+1,11,5,"#fffef6");
            R(left+11,end+3,7,1,"#39413e");
          }
          R(0,end+38,64,4,"#929d99");R(1,end+38,62,1,"#c7cfca");
        }
        R(0,810,64,6,"#586661");
      });
    }
    if(type === "candyShelf"){
      // North–south candy gondola with the orange warehouse-rack frame.
      img=canvas(32,120,(g,R)=>{
        R(0,0,32,118,"#a5521c");R(2,2,28,114,"#392a35");
        for(let bay=0;bay<3;bay++){
          const top=bay*32;
          R(2,top+2,28,3,"#e2742c");R(2,top+2,28,1,"#f5a05c");
          for(const y of [top+7,top+21]){
            for(let i=0;i<4;i++){
              const x=4+i*6,color=["#e6c33f","#d54450","#729e46","#8870b5","#418fac"][(i+bay*2+(y>top+10?1:0))%5];
              R(x,y,5,11,color);R(x+1,y+3,3,3,"#fff0cb");R(x,y+9,5,2,"#b9a99a");
            }
            R(2,y+11,28,3,"#e2742c");R(2,y+11,28,1,"#f5a05c");R(2,y+13,28,1,"#a5521c");
          }
        }
        R(0,0,2,118,"#f5a05c");R(30,0,2,118,"#a5521c");
        R(1,115,30,4,"#7a3c14");
      });
    }
    if(type === "medicineShelf"){
      // Narrow gondola runs north–south without rotating bottle artwork,
      // framed in the orange of the warehouse racks.
      img=canvas(32,120,(g,R)=>{
        R(0,0,32,118,"#a5521c");R(2,2,28,114,"#e6eae1");
        for(let bay=0;bay<3;bay++){
          const top=bay*32;
          R(3,top+3,26,8,"#cbd5ce");
          for(const y of [top+12,top+26]){
            for(let i=0;i<4;i++){
              const x=4+i*6;
              R(x,y,5,10,i%2?"#f9f6e8":"#b7813f");R(x,y,5,2,"#fffef4");
              R(x+1,y+4,3,4,["#4b91a0","#b84b53","#709a54","#8e70ab"][(i+bay)%4]);
            }
            R(2,y+11,28,2,"#e2742c");R(2,y+11,28,1,"#f5a05c");
          }
        }
        R(0,0,2,118,"#f5a05c");R(30,0,2,118,"#a5521c");
        R(1,115,30,4,"#7a3c14");
      });
    }
    if(type === "tireServiceCounter"){
      img=canvas(32,108,(g,R)=>{
        // West-facing service desk just inside the Tire Center entrance.
        R(1,101,30,6,"rgba(0,0,0,.18)");R(3,35,26,67,"#d1d7d0");
        R(5,39,22,58,"#eef0e7");R(2,30,28,7,"#c32f34");
        R(2,30,28,2,"#ed6760");R(3,37,4,61,"#a3222a");
        R(27,38,2,60,"#99aaa0");R(3,99,26,3,"#536a60");
        // Register, card reader and service paperwork on the worktop.
        R(10,8,18,16,"#2c4149");R(12,10,14,10,"#9cc7c8");
        R(17,24,4,6,"#6d8980");R(12,29,15,2,"#456361");
        R(9,41,15,9,"#f8f1d9");R(11,44,11,1,"#667d78");R(11,47,8,1,"#b94443");
        R(12,54,13,9,"#304a4e");R(14,56,9,3,"#9abfb9");
        // Tire graphic and small service placard on the white cabinet front.
        g.fillStyle="#263331";g.beginPath();g.ellipse(17,77,8,10,0,0,Math.PI*2);g.fill();
        g.fillStyle="#99ada5";g.beginPath();g.ellipse(17,77,4,5,0,0,Math.PI*2);g.fill();
        R(9,90,17,6,"#b32d32");g.font="bold 4px Arial, sans-serif";g.textAlign="center";g.fillStyle="#fff8e8";g.fillText("SERVICE",17,95);
      });
    }
    if(medicinePallets[type]){
      const stock=medicinePallets[type];
      img=canvas(64,92,(g,R)=>{
        // Same pallet footprint as protein displays, filled with distinct OTC
        // cartons/bottles. Reusable art varies by category without brands.
        R(1,85,62,6,"rgba(0,0,0,.2)");R(2,76,62,10,"#927047");R(2,76,62,3,"#c6a374");
        for(const x of [5,25,45]){R(x,81,12,4,"#493b2b");R(x,85,12,2,"#b28c59");}
        for(const y of [13,34,55]){
          R(3,y+18,61,3,stock.color);R(3,y+18,61,1,shade(stock.color,1.25));
          if(stock.bottles){
            for(const x of [6,17,28,39,50]){
              R(x,y+4,9,14,"#f3efe1");R(x+1,y+1,7,4,"#d2dcd2");
              R(x,y+9,9,7,stock.color);R(x+2,y+11,5,2,"#fff9e7");
              R(x+1,y+5,1,4,"#ffffff");
            }
          }else{
            for(const x of [5,19,33,47]){
              R(x,y+2,13,16,"#f1ecdb");R(x,y+2,13,4,stock.color);
              R(x+2,y+8,9,2,stock.color);R(x+3,y+12,7,1,"#9caaa0");
              if(type==="firstAidPallet"){R(x+5,y+7,3,8,stock.color);R(x+3,y+10,7,3,stock.color);}
              R(x+12,y+6,1,12,"#b9c1b3");
            }
          }
        }
        R(5,65,55,10,"#faf4e4");R(5,65,55,2,stock.color);
        g.font="bold 6px Arial, sans-serif";g.textAlign="center";g.fillStyle=stock.color;g.fillText(stock.label,32,73);
        R(7,16,1,45,"rgba(255,255,255,.4)");R(52,17,2,44,"rgba(255,255,255,.25)");
      });
    }
    if(type === "proteinPallet"){
      img=canvas(64,92,(g,R)=>{
        // Stacked shrink-wrapped protein shake cases on a wooden pallet.
        R(1,85,62,6,"rgba(0,0,0,.2)");
        R(2,76,62,10,"#927047");R(2,76,62,3,"#c6a374");
        for(const x of [5,25,45]){R(x,81,12,4,"#493b2b");R(x,85,12,2,"#b28c59");}
        for(const y of [17,36,55])for(const x of [5,33]){
          const caseWidth=x===33?31:26; // Right edge sits flush against the wall.
          R(x,y,caseWidth,21,"#e6dfcf");R(x,y+17,caseWidth,4,"#8a3940");
          for(const dx of [3,9,15,21]){
            R(x+dx,y+4,4,13,"#d6cdb6");R(x+dx,y+2,4,3,"#8b4941");
            R(x+dx,y+8,4,6,"#f8f2df");R(x+dx+1,y+10,2,3,"#9c454b");
          }
          R(x+1,y+1,24,1,"#f7f1de");
        }
        R(4,9,60,9,"#cfbaa0");R(4,9,60,2,"#f0dfc5");
        for(const x of [9,20,31,42,53]){R(x,12,5,3,"#8d4c46");R(x+1,12,3,1,"#bf7664");}
        // Shared tray label makes the contents legible at game scale.
        R(9,61,46,13,"#f5eedf");R(9,61,46,2,"#ae4047");
        g.textAlign="center";g.fillStyle="#783d40";g.font="bold 7px Arial, sans-serif";g.fillText("PROTEIN",32,70);
        R(7,19,1,56,"rgba(255,255,255,.4)");R(51,20,2,54,"rgba(255,255,255,.25)");
        R(5,39,54,1,"rgba(255,255,255,.35)");R(5,58,54,1,"rgba(255,255,255,.35)");
      });
    }
    if(["waterPallet","tissuePallet","towelPallet"].includes(type)){
      img=canvas(64,92,(g,R)=>{
        // Kirkland Signature pallets: shrink-wrapped water cases, bath tissue
        // and paper towels, each with its white-and-red Kirkland label.
        R(1,85,62,6,"rgba(0,0,0,.2)");
        R(2,76,62,10,"#927047");R(2,76,62,3,"#c6a374");
        for(const x of [5,25,45]){R(x,81,12,4,"#493b2b");R(x,85,12,2,"#b28c59");}
        if(type==="waterPallet"){
          // Four layers of 40-bottle cases: clear bottles, blue caps, cardboard trays.
          for(const y of [12,28,44,60])for(const x of [4,33]){
            R(x,y,27,16,"#cfe6f2");R(x,y+12,27,4,"#c9a877");
            for(let dx=1;dx<26;dx+=4){R(x+dx,y+1,3,11,"#a9d3ea");R(x+dx,y,3,2,"#2f6fb8");R(x+dx+1,y+3,1,7,"#e9f6fb");}
            R(x+3,y+6,21,3,"#f5f5f0");R(x+3,y+6,21,1,"#c8102e");
          }
        }else{
          // Stacked 30-roll packs (tissue) or 12-roll packs (towels).
          const tall=type==="towelPallet";
          for(const y of tall?[10,32,54]:[10,26,42,58])for(const x of [4,33]){
            const h=tall?21:15;
            R(x,y,27,h,"#f7f7f4");R(x,y,27,2,"#ffffff");R(x+26,y,1,h,"#d9dde0");
            for(let dx=4;dx<26;dx+=7)R(x+dx,y+2,1,h-3,"#e3e6e8");
            R(x+2,y+h-7,23,5,tall?"#2a6db0":"#5aa7d8");R(x+2,y+h-7,23,1,"#c8102e");
          }
        }
        R(9,62,46,12,"#f5eedf");R(9,62,46,2,"#c8102e");
        g.textAlign="center";g.fillStyle="#1d3f72";g.font="bold 6px Arial, sans-serif";
        g.fillText({waterPallet:"KS WATER 40PK",tissuePallet:"BATH TISSUE",towelPallet:"PAPER TOWELS"}[type],32,71);
        R(7,12,1,62,"rgba(255,255,255,.35)");R(52,13,2,61,"rgba(255,255,255,.2)");
      });
    }
    if(wallShelfTypes.includes(type) || type === "groceryShelf"){
      // Reuse the exact top/front art used by the south-wall R tiles:
      // same height, orange beams, green posts, overstock boxes and pallets.
      const product={chipsShelf:"chips",sodaShelf:"soda",energyShelf:"energy",cleaningShelf:"detergent",groceryShelf:"chips"}[type];
      img=canvas(PROPS[type].w*TS,TS+HEIGHT.R,g=>{
        for(let tile=0;tile<PROPS[type].w;tile++){
          g.drawImage(rackTop(true,true,tile===0,false,tile+3),tile*TS,0);
          g.drawImage(rackFront(product,product,tile===0,false,tile+3),tile*TS,TS);
        }
      });
    }
    if(type === "emergencyExit"){
      img=canvas(64,88,(g,R)=>{
        // Paired steel emergency doors with panic bars and vision panels.
        // The map wall behind this decorative fixture keeps the exit closed.
        R(1,82,62,5,"rgba(0,0,0,.18)");R(0,22,64,62,"#777e78");
        R(3,24,58,57,"#bdc7be");
        for(const x of [4,33]){
          R(x,25,27,54,"#d7ded2");R(x+2,26,23,2,"#f1f4e7");
          R(x+8,31,11,19,"#566f71");R(x+10,33,7,14,"#a1bfc0");
          R(x+2,58,23,4,"#536965");R(x+3,58,21,1,"#c3d0c8");
          R(x+2,73,23,4,"#a4b0a7");
        }
        R(31,24,2,57,"#697d74");R(0,81,64,3,"#87988c");
        R(3,2,58,17,"#246b4d");R(4,3,56,2,"#5b9e75");
        g.textAlign="center";g.fillStyle="#f7fff1";g.font="bold 10px Arial, sans-serif";g.fillText("EXIT",32,14);
        R(7,19,50,3,"#c9d0bd");
        R(6,65,52,7,"#b62c33");g.font="bold 4px Arial, sans-serif";g.fillStyle="#fff5e5";g.fillText("EMERGENCY EXIT",32,70);
      });
    }
    if(type === "pharmacyFacade"){
      const width=PROPS.pharmacyFacade.w*TS;
      img=canvas(width,140,(g,R)=>{
        const serviceWidth=width-4*TS; // Plain wall at the Hearing connection.
        // Close references: broad white fascia, bright red Rx sign, framed
        // a viewing window followed by the red service counter.
        R(0,134,width,6,"rgba(0,0,0,.2)");
        R(0,2,width,133,"#dadbd2");R(3,6,width-6,125,"#f5f3e9");
        R(0,2,width,3,"#ac8d64");R(0,5,width,2,"#e7d3af");
        R(width-3,6,3,127,"#a8afa8");
        R(13,11,serviceWidth-26,31,"#dc3029");R(14,11,serviceWidth-28,3,"#f65443");
        R(14,39,serviceWidth-28,3,"#aa241f");
        g.textAlign="left";g.font="bold 26px Georgia, serif";g.fillStyle="#fff9ec";g.fillText("℞",26,35);
        g.font="bold 21px Arial, sans-serif";g.fillText("PHARMACY",63,34);
        g.font="bold 5px Arial, sans-serif";g.fillText("DEPARTMENT",63,40);
        // Service windows stop before the solid wall joining Hearing.
        for(const [bay,label] of [[0,"PRESCRIPTION PICK-UP / DROP-OFF"],[1,""],[2,""],[3,""]]){
          const x=10+bay*123, w=118;
          g.font="bold 6px Arial, sans-serif";g.textAlign="center";g.fillStyle="#ae3431";g.fillText(label,x+w/2,53);
          R(x,59,w,49,"#9ba9a5");R(x+3,62,w-6,44,"#d5ddd2");
          // Lit interior shelving is visible through the glass, behind terminals.
          R(x+6,65,w-12,3,"#fff9df");
          for(const sy of [72,84,96]){
            R(x+6,sy+8,w-12,2,"#9aa89e");
            for(let i=0;i<13;i++){
              const bx=x+7+i*8, color=["#eae7d3","#c59a52","#6396a6","#b3728d"][((i+bay)%4)];
              R(bx,sy,5,8,color);R(bx,sy,5,2,"#fffdf0");R(bx+1,sy+4,3,2,"#f7f4e3");
            }
          }
          // Supplies and dispensing equipment sit INSIDE the viewing bays;
          // the public side remains a plain window without a service ledge.
          if(bay>0){
            R(x+7,97,103,3,"#f7f4e8");R(x+7,100,103,6,"#aebdb4");
            for(const cx of [9,30,51,72,93]){
              R(x+cx,101,18,5,"#e6e9df");R(x+cx+7,102,4,1,"#697f7c");
            }
            if(bay===1){
              // Label printer, amber prescription bottles, and counting tray.
              R(x+12,89,19,8,"#d8ded8");R(x+15,91,12,3,"#526e74");
              R(x+21,95,8,4,"#fff9e8");
              for(const bx of [39,47,55]){R(x+bx,90,5,7,"#bb8337");R(x+bx,88,5,2,"#faf9e9");}
              R(x+78,94,23,3,"#6a9b9a");R(x+81,92,17,2,"#e4eee2");
            }else if(bay===2){
              // Workstation, keyboard and stacked supply cartons.
              R(x+13,84,23,12,"#334c54");R(x+16,86,17,7,"#99c5c8");
              R(x+23,96,3,2,"#596f73");R(x+40,95,19,2,"#617a7b");
              for(const bx of [72,87]){R(x+bx,86,12,11,"#e0c594");R(x+bx+2,89,8,3,"#f8f1dc");}
            }else{
              // Small refrigerated medicine cabinet and packed pickup bins.
              R(x+10,72,24,25,"#e7eee5");R(x+12,74,20,19,"#8eb0b0");
              R(x+14,80,16,1,"#dbe9dc");R(x+14,87,16,1,"#dbe9dc");R(x+29,82,1,6,"#4e6c6d");
              for(const bx of [45,66,87]){R(x+bx,90,17,7,"#708f9a");R(x+bx+2,87,13,5,"#f3e8c9");R(x+bx+5,89,7,1,"#a1ac9d");}
            }
          }
          // Decorative pharmacy staff, seen through the glass. They reuse the
          // employee sprite art but are not interactive NPCs or dialogue targets.
          if(bay>0){
            const staffLooks=[
              { ...Outfit.pharmacy, skin:Colors.skin[3], hair:Colors.hair[0], glasses:true },
              { ...Outfit.pharmacy, skin:Colors.skin[1], hair:Colors.hair[3], longHair:true },
              { ...Outfit.pharmacy, skin:Colors.skin[4], hair:Colors.hair[1] },
            ];
            g.save();g.beginPath();g.rect(x+3,62,w-6,44);g.clip();
            Sprites.person(g,x+(bay===2?84:48),116,bay===2?"left":"right",0,staffLooks[bay-1]);
            g.restore();
          }
          // Thin aluminum outer frames and white vertical mullions.
          R(x,58,w,2,"#aeb8ae");R(x,60,3,48,"#ffffff");
          R(x+w-3,60,3,48,"#f9f9ef");R(x+w-5,62,2,44,"#9dada7");
          R(x+56,62,3,44,"#f5f7ef");R(x+59,62,1,44,"#9baaa7");
          R(x+7,64,1,38,"rgba(255,255,255,.4)");
          if(bay===0){
            R(x+76,86,25,17,"#293c42");R(x+79,89,19,10,"#648d9b");
            R(x+86,103,4,5,"#7b8f8e");R(x+101,98,9,10,"#2d4045");
            R(x+103,100,5,3,"#abc6c3");
          }
          // Small notices posted above each service bay.
          R(x+7,54,13,3,"#e0dace");R(x+8,55,10,1,"#aaa899");
        }
        // From Hearing: plain wall → clear viewing window → service counter.
        // The viewing bay has a white sill, without a red ledge or equipment.
        for(const bay of [1,2,3]){
          const x=10+bay*123;
          R(x,108,118,3,"#ffffff");R(x,111,118,2,"#b8c3b7");
          R(x,113,118,19,"#f5f3e9");
        }
        R(0,108,128,8,"#b42d30");R(0,108,128,2,"#ee5148");
        R(0,115,128,2,"#842728");R(3,117,125,15,"#eeece2");
        for(let x=3;x<124;x+=63){R(x,117,2,15,"#bfc4ba");R(x+3,118,57,2,"#fffdf4");}
        R(0,132,width,3,"#313b38");
        // Red countertop dividers and a pickup information placard.
        R(123,91,4,17,"#b32d30");R(123,91,4,2,"#e6574c");
        R(22,88,16,19,"#ba2b2f");
        for(const y of [92,96,100])R(25,y,10,1,"#fff4de");
        // The four tiles beside Hearing are a full-height plain wall, not a
        // service counter. Its solid footprint remains part of this fixture.
        R(serviceWidth,6,width-serviceWidth-3,126,"#f5f3e9");
        R(serviceWidth,6,2,126,"#d2d5ca");
        R(serviceWidth+2,7,width-serviceWidth-5,2,"#fffdf3");
        R(serviceWidth,132,width-serviceWidth,3,"#313b38");
      });
    }
    if(type === "pharmacyPrep"){
      img=canvas(96,60,(g,R)=>{
        R(2,54,92,5,"rgba(0,0,0,.18)");R(3,32,90,23,"#c1cec6");
        R(5,35,86,18,"#eef0e5");R(1,27,94,7,"#8eaaa9");R(2,27,92,2,"#faf9ee");
        for(const x of [5,34,63]){R(x,35,1,18,"#a9b9ae");R(x+11,39,6,2,"#6e8783");}
        R(58,7,24,17,"#2f484f");R(61,10,18,10,"#91c5c9");R(68,24,4,4,"#688480");
        R(42,25,15,2,"#556f71");R(8,18,20,9,"#d8e0d7");R(11,20,14,3,"#627c80");
        for(const x of [31,38]){R(x,18,5,9,"#bd8b43");R(x,16,5,2,"#fffbed");}
      });
    }
    if(type === "pharmacyShelf"){
      img=canvas(96,84,(g,R)=>{
        // White prescription shelving, with three orderly rows of bottles.
        R(2,78,92,5,"rgba(0,0,0,.18)");
        R(2,5,92,74,"#bfc8c8"); R(6,8,84,65,"#e8eee8");
        for(const y of [11,31,51]){
          for(let i=0;i<9;i++){
            const x=9+i*9;
            R(x,y+3,6,13,i%3===0?"#c28538":"#faf7e8");
            R(x,y+1,6,3,"#f9fbfa");R(x+1,y+8,4,4,i%2?"#568b99":"#b94340");
          }
          R(6,y+17,84,3,"#a8b8b9");R(6,y+17,84,1,"#ffffff");
        }
        R(2,5,3,73,"#f5f6ee");R(91,5,3,73,"#8d9c9d");
        R(3,75,90,4,"#65777c");
      });
    }
    if(type === "pharmacyCounter"){
      img=canvas(160,62,(g,R)=>{
        // Horizontal service counter: matching white top and red Costco trim.
        R(2,56,156,5,"rgba(0,0,0,.18)");
        R(2,29,156,28,"#d7ded9");R(5,33,150,20,"#eef0e7");
        R(2,29,156,5,"#bd3038");R(2,53,156,4,"#77898c");
        R(1,22,158,8,"#a9b9bb");R(2,22,156,3,"#fafaf0");
        R(112,5,25,16,"#293a42");R(115,8,19,10,"#9acbd0");
        R(122,21,4,5,"#647c83");R(116,26,17,2,"#4d656d");
        R(142,16,11,12,"#334951");R(144,18,7,5,"#b0d8cf");
        R(14,35,20,15,"#f8f8ee");R(22,37,4,11,"#347c72");R(18,41,12,3,"#347c72");
        R(44,38,55,3,"#819b9f");R(44,44,35,2,"#a3b4b3");
        R(45,18,22,4,"#f7f4e5");R(47,19,13,1,"#4b7890");
      });
    }
    if(type === "tvShelf"){
      img=canvas(192,96,(g,R)=>{
        R(4,88,184,6,"rgba(0,0,0,.2)");
        // Long horizontal orange warehouse shelf with four televisions.
        R(3,67,186,7,"#d56522");R(3,67,186,2,"#f39a45");
        R(8,74,6,16,"#bd4b18");R(178,74,6,16,"#bd4b18");
        const screens=[{x:7,w:30,h:42},{x:40,w:48,h:55},{x:91,w:35,h:46},{x:129,w:56,h:52}];
        for(const tv of screens){
          const top=64-tv.h;R(tv.x,top,tv.w,tv.h,"#26323c");R(tv.x+3,top+3,tv.w-6,tv.h-8,"#4d91a8");
          const sky=g.createLinearGradient(0,top+4,0,60);sky.addColorStop(0,"#62aac2");sky.addColorStop(1,"#d0e8dc");
          g.fillStyle=sky;g.fillRect(tv.x+4,top+4,tv.w-8,tv.h-10);
          g.fillStyle="#719b83";g.beginPath();g.moveTo(tv.x+4,top+tv.h-6);g.lineTo(tv.x+tv.w*.35,top+tv.h*.55);g.lineTo(tv.x+tv.w*.6,top+tv.h-12);g.lineTo(tv.x+tv.w-4,top+tv.h*.62);g.lineTo(tv.x+tv.w-4,top+tv.h-6);g.fill();
          R(tv.x+Math.floor(tv.w/2)-2,64,4,5,"#414b52");R(tv.x+Math.floor(tv.w/2)-8,68,16,3,"#535e64");
        }
        R(3,74,186,4,"#65736f");
      });
    }
    if(type === "foodKioskBank"){
      img=canvas(192,56,(g,R)=>{
        R(2,51,188,5,"#33393966");
        for(let i=0;i<6;i++){
          const x=i*32;
          R(x+4,48,24,5,"#53616a");R(x+9,26,14,23,"#39444a");
          R(x+10,27,3,21,"#617076");R(x+6,1,21,29,"#19232c");
          R(x+8,3,17,24,"#f4f2e7");R(x+8,3,17,4,"#c8232e");
          for(let j=0;j<4;j++){
            const a=x+9+j%2*8,b=9+Math.floor(j/2)*7;
            R(a,b,6,4,["#e3a432","#cb6934","#89a54e","#dfbc81"][j]);R(a,b+4,5,1,"#697178");
          }
          R(x+9,23,15,3,"#175997");R(x+18,31,11,12,"#19242b");
          R(x+20,33,7,4,"#8ec2cc");R(x+20,39,7,2,"#aabeab");
          R(x+11,34,6,2,"#171f24");R(x+12,36,5,5,"#f8f5e8");
        }
      });
    }
    if(type === "foodCourtTable"){
      img=canvas(96,78,(g,R)=>{
        const oval=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill();};
        oval(48,59,44,16,"#353a4038");
        for(const [x,y] of [[48,11],[13,38],[83,38],[48,62]]){
          R(x-3,y,6,12,"#616c73");R(x-2,y,2,11,"#b9c2c4");
          R(Math.min(x,48),y+9,Math.abs(x-48),3,"#707d84");
          oval(x,y+3,10,7,"#8b2430");oval(x,y,10,6,"#d02b32");R(x-6,y-4,10,1,"#fa7975");
        }
        R(45,20,6,38,"#636e74");
        R(21,21,54,34,"#8d928d");R(21,18,54,34,"#e9e8de");R(22,18,52,2,"#ffffff");
        R(41,22,14,9,"#89969b");R(42,21,12,6,"#faf8ed");R(44,23,8,2,"#4a555d");
      });
    }
    if(type === "hearingBooths"){
      img=canvas(96,100,(g,R)=>{
        // Two white testing booths with narrow glazed doors, from the reference.
        R(1,94,94,5,"rgba(0,0,0,.18)");
        R(1,27,94,69,"#e5e7de");R(2,28,92,5,"#ffffff");
        R(2,36,92,2,"#b9c2b9");
        for(const x of [4,53]){
          R(x,39,39,54,"#faf8ed");R(x,39,39,3,"#ffffff");
          R(x+5,45,27,47,"#a6afa8");R(x+7,47,23,44,"#e0d9bd");
          R(x+10,51,16,25,"#465a60");R(x+12,53,12,21,"#a2b9b8");
          R(x+11,62,14,1,"#dce4db");R(x+25,80,2,5,"#606e6e");
          R(x+2,89,33,3,"#c0c4b7");
        }
        R(44,40,6,53,"#b9c2b9");R(45,41,4,50,"#f1efe5");
        R(1,93,94,3,"#73807b");
        // Broad overhead banner remains part of the depth-sorted fixture.
        R(0,3,96,21,"#bd1d2a");R(0,3,96,2,"#e43a41");
        R(0,22,96,2,"#8c1925");
        g.font="bold 7px Arial, sans-serif";g.textAlign="center";g.fillStyle="#fff9ef";
        g.fillText("HEARING AID CENTER",48,16);
        R(31,29,34,6,"#d0e4e1");
        g.font="bold 4px Arial, sans-serif";g.fillStyle="#3a6e85";g.fillText("FREE HEARING TEST",48,34);
      });
    }
    if(type === "hearingServiceWest"){
      // Draw directly in the map's west-facing orientation; rotating a complete
      // upright sprite would rotate the cabinet height into the floor footprint.
      img=canvas(32,124,(g,R)=>{
        R(1,117,30,6,"rgba(0,0,0,.18)");
        R(3,24,26,96,"#e9ece3");R(4,25,24,3,"#ffffff");
        R(3,28,4,90,"#bf3038");R(3,28,2,90,"#e55555");
        R(8,34,18,57,"#a8bfbe");R(10,36,14,53,"#e6efdf");
        for(const y of [40,57,74]){
          R(10,y+10,14,2,"#a8b5aa");
          R(12,y,9,6,"#fffbed");R(14,y+2,4,2,"#698585");
          R(12,y+7,3,2,"#a59d7b");
        }
        R(8,92,19,23,"#f8f7ef");R(16,93,1,22,"#bac4b9");
        R(12,96,2,2,"#64726c");R(20,96,2,2,"#64726c");
        R(5,116,24,4,"#98a6a0");
        R(10,10,18,13,"#293a42");R(12,12,14,8,"#9ac2cb");
        R(17,23,4,6,"#6c817e");R(14,29,11,2,"#4b605d");
        R(10,101,14,8,"#eeeece");R(12,103,10,2,"#b33b3d");
      });
    }
    if(type === "hearingDisplay"){
      img=canvas(32,38,(g,R)=>{
        R(3,33,27,4,"rgba(0,0,0,.18)");R(3,20,27,14,"#e9ece3");
        R(5,12,23,11,"#dcebea");R(7,14,19,7,"#f5f3e9");
        R(4,10,25,4,"#a9c4c7");R(8,16,5,3,"#59666b");
        R(19,15,4,5,"#59666b");R(10,17,10,1,"#315c94");R(3,22,27,2,"#c32930");R(6,27,21,1,"#aab6ad");
      });
    }
    if(type === "hearingDesk"){
      img=canvas(96,58,(g,R)=>{
        R(4,51,88,5,"rgba(0,0,0,.18)");
        // Compact red consultation counter with a checkout terminal.
        R(5,31,86,9,"#b51e29");R(5,31,86,3,"#e33b42");
        R(10,40,7,13,"#75151d");R(79,40,7,13,"#75151d");
        R(58,12,27,19,"#30383d");R(61,15,21,13,"#9fc0c5");
        R(68,31,5,6,"#596267");R(62,36,17,3,"#4a5358");
        R(17,26,24,4,"#f3f1e8");R(20,27,11,1,"#315c94");
        R(34,27,5,1,"#c32930");
        R(35,43,26,6,"#687378");R(39,49,18,7,"#4f595d");
      });
    }
    if(type === "opticalDisplay"){
      img=canvas(32,38,(g,R)=>{
        R(3,33,27,4,"rgba(0,0,0,.18)");R(3,20,27,14,"#b51e29");
        R(5,12,23,11,"#dcebea");R(7,14,19,7,"#f5f3e9");
        R(4,10,25,4,"#a9c4c7");R(6,11,21,1,"#ffffff");
        for(const x of [9,19]){g.strokeStyle="#3b4449";g.lineWidth=1;g.strokeRect(x-3,16,6,3);}
        R(12,17,4,1,"#3b4449");R(6,24,21,2,"#e33b42");
      });
    }
    if(type === "opticalCounter"){
      img=canvas(128,50,(g,R)=>{
        R(3,43,122,5,"rgba(0,0,0,.2)");
        R(2,17,124,27,"#a71924");R(2,17,124,4,"#e33b42");
        R(7,22,114,17,"#c82932");R(7,39,114,4,"#78131b");
        R(9,12,110,7,"#f1f1ec");R(9,12,110,2,"#ffffff");
        R(82,4,27,10,"#30383d");R(85,6,21,6,"#8fb5be");
        R(91,14,4,5,"#596267");R(18,26,39,7,"#f5f2e8");
        R(21,28,16,2,"#2d5a91");R(40,28,14,2,"#ffffff");
      });
    }
    if(type === "employeeLocker"){
      img=canvas(32,54,(g,R)=>{
        // One compact square gray locker; map placement forms the full row.
        R(3,49,27,4,"rgba(0,0,0,.18)");R(3,19,27,31,"#81898c");
        R(5,21,23,27,"#aeb4b4");R(5,21,23,3,"#c7ccca");
        R(10,27,13,1,"#747d80");R(10,30,13,1,"#747d80");
        R(23,35,2,6,"#60696c");R(24,36,1,2,"#e1e3df");
      });
    }
    if(["tvDisplay","washerDisplay","jewelryCounter"].includes(type)){
      const w=type==="tvDisplay"?96:type==="washerDisplay"?64:192;
      img=canvas(w,88,g=>{
        const round=(x,y,ww,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,ww,h,r);g.fill();};
        const steel=g.createLinearGradient(0,0,w,0);steel.addColorStop(0,"#869295");steel.addColorStop(.4,"#edf0e8");steel.addColorStop(1,"#a0acae");
        round(3,79,w-6,7,3,"rgba(0,0,0,.18)");
        if(type==="tvDisplay"){
          round(5,58,86,23,4,steel);round(41,40,14,23,3,"#333e47");round(28,58,40,4,2,"#303a42");
          round(2,3,92,51,5,"#27333f");
          const sky=g.createLinearGradient(0,6,0,50);sky.addColorStop(0,"#438ba7");sky.addColorStop(1,"#c0e4da");round(6,7,84,43,2,sky);
          g.fillStyle="#67988b";g.beginPath();g.moveTo(6,50);g.lineTo(31,24);g.lineTo(52,43);g.lineTo(71,30);g.lineTo(90,50);g.fill();
          g.fillStyle="#eff1c3";g.beginPath();g.arc(72,18,6,0,Math.PI*2);g.fill();
        }else if(type==="washerDisplay"){
          round(7,13,50,68,6,"#d9dfdc");round(9,15,46,62,4,"#f2f3ed");round(10,16,44,13,3,steel);
          g.fillStyle="#6e858b";g.beginPath();g.arc(20,22,4,0,Math.PI*2);g.fill();round(33,19,15,5,1,"#3c606a");
          for(const [r,c] of [[18,"#a1b0b2"],[15,"#536d7c"],[12,"#8faeb9"]]){g.fillStyle=c;g.beginPath();g.arc(32,52,r,0,Math.PI*2);g.fill();}
          g.strokeStyle="rgba(255,255,255,.65)";g.lineWidth=2;g.beginPath();g.arc(32,52,11,3.5,5.5);g.stroke();
        }else{
          round(3,47,186,34,5,"#eee5d1");round(5,18,182,34,4,"#b5d0d2");round(8,21,176,27,2,"#e0eeea");
          for(let x=14;x<182;x+=29){round(x,26,22,17,3,"#f7f3e8");g.strokeStyle="#bb9953";g.lineWidth=1.5;g.beginPath();g.ellipse(x+11,34,6,4,0,0,Math.PI*2);g.stroke();}
          round(3,47,186,4,2,steel);for(const x of [64,128])round(x,19,2,60,1,"#a5b8b6");
          round(8,72,176,3,1,"#c4b89e");
        }
      });
    }
    if(type === "selfCheckout" || type === "majorAppliance"){
      img=canvas(64,type==="selfCheckout"?100:104,g=>{
        const round=(x,y,w,h,r,color)=>{g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();};
        const metal=g.createLinearGradient(0,0,64,0);metal.addColorStop(0,"#747f85");metal.addColorStop(.35,"#d3d9d8");metal.addColorStop(.7,"#a2adae");metal.addColorStop(1,"#67747b");
        if(type==="selfCheckout"){
          round(1,92,62,8,4,"#14203055");
          round(4,67,55,28,3,"#304557");round(6,72,51,18,2,"#226299");
          round(1,53,62,21,4,metal);round(6,56,22,14,2,"#222e34");
          round(9,59,16,8,1,"#752333");round(9,62,16,2,1,"#ff5b50");
          for(let x=34;x<60;x+=4)round(x,55,2,16,1,"#d7e4e9");
          round(17,42,6,15,1,"#5a6974");round(2,23,36,27,3,"#1a2930");
          round(5,26,30,20,1,"#edf3ec");round(5,26,30,5,1,"#20548a");
          g.font="bold 8px Arial";g.textAlign="center";g.fillStyle="#174885";g.fillText("SCAN",20,41);
          round(44,38,14,19,2,"#16232e");round(46,40,10,6,1,"#91c9df");
          for(let y=48;y<55;y+=3)round(47,y,8,1,0,"#f2f3e8");
          round(21,77,22,5,1,"#14263b");round(24,80,16,7,1,"#f1efdf");
          round(40,32,3,22,1,"#455264");round(39,27,6,8,2,"#64dd9e");
        }else{
          round(3,94,58,7,3,"rgba(0,0,0,.18)");
          round(5,9,27,87,4,metal);round(7,11,23,23,2,"#dce0db");
          round(8,37,21,55,2,"#bdc8c7");round(26,42,2,21,1,"#f3f4ed");round(26,17,2,11,1,"#f3f4ed");
          round(35,49,26,47,4,"#eceee8");round(38,52,20,7,2,"#c5ccca");
          g.fillStyle="#687c85";g.beginPath();g.arc(48,76,10,0,Math.PI*2);g.fill();
          g.fillStyle="#a4c2cb";g.beginPath();g.arc(48,76,7,0,Math.PI*2);g.fill();
          round(39,53,4,4,2,"#798b90");round(49,54,7,2,1,"#637f83");
        }
      });
    }
    if(type === "cornerVestibule"){
      img=canvas(288,352,(g)=>{
        // Flat, top-down storefront along the diagonal corner: roof edge,
        // red band, two door openings, entry mats and the Costco logo.
        const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
        const k=Math.SQRT2,len=256*k;
        g.save();g.translate(0,352);g.rotate(-Math.PI/4);
        // Entry canopy shadow and walk-off mats outside each door.
        rect(0,0,len,30,"rgba(28,30,34,.16)");
        for(const x of [35,153]){
          rect(x*k+6,2,62*k-12,34,"#2d3136");
          for(let i=0;i<8;i++)rect(x*k+10,6+i*4,62*k-20,1,"#3b4046");
        }
        // Wall band: gray roof cap, red Costco stripe, white fascia.
        rect(0,-22,len,22,"#e9e7e1");rect(0,-22,len,4,"#b9b6ae");
        rect(0,-8,len,5,"#d6262f");rect(0,-3,len,3,"#8a8882");
        for(const x of [35,153])rect(x*k-3,-22,62*k+6,22,"#2c3236");
        // Logo panel between the doors.
        const mid=(97+153)/2*k;
        rect(mid-44,-21,88,15,"#ffffff");
        g.textAlign="center";g.font="bold italic 10px Arial";g.fillStyle="#d6262f";g.fillText("COSTCO",mid-6,-11);
        g.font="bold italic 5px Arial";g.fillStyle="#1d5aa8";g.fillText("WHOLESALE",mid+18,-8);
        for(let i=0;i<3;i++)rect(mid-40,-15+i*2.5,10,1.2,"#1d5aa8");
        g.font="bold 8px Arial";g.fillStyle="#f2efe6";
        g.fillText("ENTRANCE",(35+31)*k,24);g.fillText("EXIT",(153+31)*k,24);
        g.restore();
      });
    }
    if (type === "merchandiseRun"){
      img=canvas(416,680,(g)=>{
        // A single connected fixture, sheared to follow the corner approach.
        g.translate(4,40); g.transform(1,0,.55,1,0,0);
        const box=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();};
        box(4,3,35,636,5,"rgba(0,0,0,.18)");
        const steel=g.createLinearGradient(0,0,32,0);
        steel.addColorStop(0,"#66746e");steel.addColorStop(.3,"#b0b9ad");steel.addColorStop(1,"#3d4945");
        box(0,0,32,636,4,steel);
        box(3,3,26,630,3,"#333c39");
        const colors=["#e8dfc6","#b74534","#356d8c","#e4be53","#6b9250","#f1eee0"];
        for(let bay=0;bay<10;bay++){
          for(let shelf=0;shelf<2;shelf++) for(let item=0;item<4;item++){
            const y=bay*63+5+item*14;
            const x=4+shelf*13;
            box(x,y,11,12,2,colors[(bay+shelf+item)%colors.length]);
            box(x+2,y+3,7,3,1,"rgba(255,255,255,.65)");
          }
          box(0,bay*63,32,3,1,"#418579");
          box(1,bay*63+2,2,3,1,"#8ab2a1");
        }
        for(const x of [0,15,29]){
          const beam=g.createLinearGradient(x,0,x+3,0);
          beam.addColorStop(0,"#f6a453");beam.addColorStop(1,"#c85820");
          box(x,0,3,636,1.5,beam);
        }
        box(0,633,32,3,1,"#418579");
      });
    }
    if (type === "checkoutLane"){
      img=canvas(192,88,(g,R)=>{
        const round=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();};
        const steel=g.createLinearGradient(0,32,0,59);
        for(const [a,c] of [[0,"#f5f6ef"],[.24,"#b1bbbe"],[.66,"#e1e7e5"],[1,"#68767c"]])steel.addColorStop(a,c);
        round(3,77,188,10,5,"#141e2b55");
        R(8,56,176,27,"#27313a");R(6,53,180,24,"#c02832");
        R(8,59,177,3,"#801822");R(8,75,176,2,"#92222c");
        // Reused shipping cartons in the open packing cubby.
        R(130,59,51,19,"#352e2b");
        for(const x of [133,156]){
          R(x,63,21,14,"#b38552");R(x,63,21,3,"#ebc17f");R(x+7,65,7,3,"#624330");
          R(x+2,71,17,4,x===133?"#356344":"#b83b2c");
        }
        R(10,63,76,11,"#eae9de");
        for(let i=0;i<3;i++)R(12,65+i*3,18-i*3,2,"#195b98");
        g.font="italic 900 10px Arial";g.fillStyle="#c32331";g.fillText("COSTCO",31,72);
        R(91,61,34,17,"#69737a");for(let i=0;i<4;i++)R(96,64+3*i,23,1,"#344048");
        round(1,31,190,28,6,steel);
        round(5,34,92,20,3,"#181c20");R(8,36,86,1,"#3f464c");
        for(const x of [6,94])R(x,36,2,16,"#66727b");
        for(let x=134;x<185;x+=5){R(x,35,2,18,"#a0aaaf");R(x,35,1,18,"#fbfbf6");}
        // Dual scanner glass, raised receipt printer and pivoting pin pad.
        R(99,33,30,21,"#46545c");R(101,35,26,17,"#202a34");
        R(103,37,22,13,"#592931");R(105,39,3,9,"#92525a");R(103,43,22,1,"#ff544e");
        round(100,21,28,15,2,"#25313b");R(104,24,20,9,"#12171e");R(106,29,16,2,"#e44f47");
        R(134,25,17,12,"#434f56");R(136,27,13,2,"#1c252c");R(137,19,11,9,"#fffef2");
        for(let i=0;i<3;i++)R(139,21+i*2,7,1,"#9da8aa");
        R(88,49,5,13,"#44505a");round(82,49,17,20,2,"#2c343e");
        R(84,51,13,6,"#96cfe5");
        for(let i=0;i<3;i++)for(let j=0;j<3;j++)R(85+4*i,59+j*3,3,2,j===2?["#f85a52","#edb844","#36be77"][i]:"#c8cfd3");
        // Pole-mounted customer total sits above the takeaway rollers.
        R(166,13,4,22,"#57616b");R(167,15,1,19,"#b4bfc1");
        round(148,8,42,17,3,"#202932");R(151,11,36,11,"#102621");
        R(3,55,79,2,"#f5f3eb");R(99,55,90,2,"#f5f3eb");
      });
    } else if (type === "foodCourtWest"){
      // Rotate the north-up 8x5 artwork for the original west-facing footprint.
      const original=propImage("foodCourtFront");
      img=canvas(160,256,(g) => {
        g.translate(160,0); g.rotate(Math.PI/2); g.drawImage(original,0,0);
      });
    } else if (type === "forklift"){
      img = canvas(64, 120, (g, R) => {
        // drawn in 3/4 view, facing up; image bottom sits on the prop's bottom edge
        R(6, 104, 54, 10, "rgba(0,0,0,.2)");
        R(12, 0, 7, 44, "#7d838f"); R(44, 0, 7, 44, "#7d838f"); R(12, 0, 7, 2, "#b9bfc7"); R(44, 0, 7, 2, "#b9bfc7");      // forks
        R(6, 30, 52, 10, "#3a3f48"); R(6, 30, 52, 2, "#59606d"); R(10, 4, 4, 30, "#3a3f48"); R(50, 4, 4, 30, "#3a3f48"); // mast
        R(4, 40, 56, 62, "#f2b33d"); R(4, 40, 56, 5, "#ffd27a"); R(4, 95, 56, 7, "#c68a1f");                              // body
        R(10, 48, 44, 34, "#22252b"); R(14, 52, 36, 26, "#30343c"); R(22, 60, 20, 16, "#16171c"); R(24, 62, 16, 4, "#3a3f48"); // cage + seat
        R(10, 48, 4, 34, "#3a3f48"); R(50, 48, 4, 34, "#3a3f48");
        R(8, 84, 48, 12, "#d39a2a"); R(28, 42, 8, 3, "#ff6a3a");
        R(0, 44, 6, 16, "#111"); R(58, 44, 6, 16, "#111"); R(0, 82, 6, 16, "#111"); R(58, 82, 6, 16, "#111");             // wheels
        R(4, 102, 56, 12, "#c68a1f"); R(4, 112, 56, 2, "#7a5410");                                                         // front face
      });
    } else if (type === "column"){
      img = canvas(32, 104, (g, R) => {
        R(8, 98, 18, 4, "rgba(0,0,0,.16)");
        R(11, 16, 12, 82, "#e9edef"); R(11, 16, 3, 82, "#ffffff"); R(21, 16, 2, 82, "#bcc4c8");
        R(8, 12, 18, 6, "#f4f6f7"); R(10, 18, 14, 3, "#cbd1d4");
        // Bright hanging warehouse lamp.
        R(5, 5, 24, 8, "#f5f2df"); R(8, 2, 18, 5, "#ffffff"); R(11, 0, 12, 3, "#b8c0c4");
        R(2, 13, 28, 2, "rgba(255,255,230,.28)");
      });
    } else if (type === "membershipCounter"){
      img = canvas(384, 120, (g, R) => {
        // White partition behind the desk, as in the membership reference.
        R(0,0,384,84,"#e8e9e4"); R(0,0,384,3,"#cbbd9b");
        for(let x=4;x<384;x+=48) R(x,4,1,77,"#d5d9d5");
        // Large red wall board, with small membership-card panels.
        R(96,6,192,40,"#bd1830"); R(96,6,192,3,"#e3414b");
        g.textAlign="center"; g.textBaseline="middle";
        g.font="bold 21px Arial, sans-serif"; g.fillStyle="#ffffff"; g.fillText("MEMBERSHIP",192,19);
        for(let x=111;x<280;x+=41){
          R(x,31,32,10,x%2?"#f8f6e9":"#30343b");
          R(x+3,33,16,2,"#c32930"); R(x+3,37,25,1,"#64788e");
        }
        // Multiple terminals, receipt printers and card readers.
        for(const x of [30,108,204,294]){
          R(x,64,24,17,"#272e33"); R(x+2,66,20,11,"#7f9da6");
          R(x+10,80,4,6,"#555f65"); R(x+5,85,15,2,"#343d43");
          R(x+28,78,11,9,"#424a4e"); R(x+30,76,7,4,"#f9f8ef");
        }
        // White wraparound desk, red countertop edge and horizontal gray bands.
        R(0,87,384,5,"#c12835"); R(0,92,384,28,"#f5f5ef");
        R(0,100,384,4,"#adb5b6"); R(0,113,384,4,"#a2abad");
        for(let x=0;x<384;x+=64) R(x,92,1,28,"#d0d5d2");
        R(0,118,384,2,"#737f82");
        R(0,92,4,28,"#d6dcd9"); R(380,92,4,28,"#b6c0be");
      });
    } else if (["cornerDoor","cornerWall","cornerEntrance","cornerExit"].includes(type)){
      img = canvas(32, 144, (g, R) => {
        // Narrow modules follow the diagonal corner instead of a flat facade.
        const metal=g.createLinearGradient(0,0,32,0);
        metal.addColorStop(0,"#bfc4c0"); metal.addColorStop(.4,"#f7f6ef"); metal.addColorStop(1,"#d6d9d4");
        g.fillStyle=metal; g.fillRect(0,0,32,76);
        for(let x=2;x<32;x+=6){ R(x,0,1,76,"#bec3c1"); R(x+1,0,1,76,"#ffffff"); }
        // Covered vestibule: red steel truss, shaded soffit and a downlight.
        R(0,64,32,2,"#b72e36");R(0,76,32,3,"#a62831");
        g.strokeStyle="#c84349";g.lineWidth=2;g.beginPath();g.moveTo(0,76);g.lineTo(16,65);g.lineTo(32,76);g.stroke();
        R(0,79,32,6,"#746957");
        R(12,80,8,2,"#f9f4da");
        if(type !== "cornerWall"){
          const recess=g.createLinearGradient(0,85,0,144);
          recess.addColorStop(0,"#10191d"); recess.addColorStop(1,"#414b47");
          g.fillStyle=recess; g.fillRect(0,85,32,59); R(0,86,32,4,"#858880");
          R(1,91,2,53,"#a0a49e"); R(29,91,2,53,"#7f8783");
          // Rolled-up overhead shutter, deep interior and receding ceiling lights.
          for(let y=86;y<94;y+=2) R(3,y,26,1,"#b4b7b0");
          for(let i=0;i<4;i++){
            R(8+i*2,99+i*7,3,1,"#f7f2d9");
            R(22-i*2,99+i*7,3,1,"#f7f2d9");
          }
          R(5,100,1,33,"rgba(219,236,230,.17)");
          R(7,105,20,1,"rgba(208,218,206,.14)");
          // Deep doorway shadow and threshold, while the ground tile stays walkable.
          R(3,138,26,6,"#414644");
          if(type === "cornerEntrance" || type === "cornerExit"){
            R(1,77,30,8,"#faf4e7");
            g.textAlign="center";g.textBaseline="middle";
            g.font="bold 5px Arial";g.fillStyle="#a9232c";
            g.fillText(type === "cornerEntrance" ? "ENTRANCE" : "EXIT",16,81);
          }
        } else {
          R(0,85,32,59,"#c8b294");
          for(let y=88;y<144;y+=10) for(let x=0;x<32;x+=16){ R(x,y,15,9,"#d1bfa3"); R(x,y,15,1,"#e0d0b6"); }
          R(0,114,32,7,"#84654b");
          R(0,127,32,17,"#666b68");
          // Membership-hours notice mounted on masonry between the doorways.
          R(5,96,22,28,"#f6f1e6");R(6,97,20,2,"#a93437");
          g.textAlign="center";g.font="bold 3px Arial";g.fillStyle="#515954";
          g.fillText("MEMBERS ONLY",16,103);
          for(let y=106;y<120;y+=3) R(8,y,16,1,"#9b9d92");
        }
        // Red canopy framing and small downlight.
        R(0,80,32,3,"#c3353c"); R(12,85,8,3,"#f8f3d9");
        R(0,88,32,8,"rgba(0,0,0,.15)");
      });
    } else if (type === "foodCourtFront"){
      img=canvas(256,160,(g,R)=>{
        const oval=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill();};
        const text=(str,x,y,size,c)=>{g.textAlign="center";g.textBaseline="middle";g.fillStyle=c;g.font="bold "+size+"px Arial";g.fillText(str,x,y);};
        const stainless=g.createLinearGradient(0,0,256,0);
        ["#929fa3","#edf0ea","#849095","#f7faf8","#9aa4a6"].forEach((c,i)=>stainless.addColorStop(i/4,c));
        R(0,0,256,160,"#c5c7c0");
        for(let y=0;y<160;y+=10)for(let x=0;x<256;x+=16)R(x,y,15,9,"#ebece6");
        R(0,0,256,4,"#be2230");R(0,68,256,4,"#35404a");
        for(let i=0;i<4;i++){
          const x=2+63*i;
          R(x,6,62,60,"#bd2630");R(x+2,8,58,56,"#fffdf1");
          R(x+4,10,54,29,["#503025","#315f7b","#6d3924","#82b5c5"][i]);
          if(i===0){
            oval(x+31,24,22,13,"#cd7229");oval(x+31,24,19,11,"#ffcb56");
            for(const [a,b] of [[20,24],[36,18],[31,27],[42,26],[26,18]])oval(x+a,b,3,2.5,"#b63722");
          }else if(i===1){
            R(x+7,16,12,19,"#e7e9dd");R(x+8,20,10,9,"#ce2634");R(x+13,11,2,6,"#fff");
            oval(x+37,26,18,9,"#efaa50");oval(x+37,25,17,5,"#9a3820");
            for(let n=0;n<30;n++)R(x+22+n,24+Math.sin(n*.7)*2,2,2,"#ffdb44");
          }else if(i===2){
            oval(x+31,25,23,10,"#d48637");oval(x+31,23,22,8,"#edb859");
            for(let a=0;a<8;a++)R(x+12+a*5,20+a%3*3,3,2,"#bf7025");
            oval(x+49,25,5,6,"#fff0cf");
          }else{
            R(x+21,22,21,14,"#b32331");R(x+20,21,23,3,"#fffcf0");
            for(let a=0;a<4;a++)oval(x+31+a%2,20-a*3,11-a*2,4,"#fff4d9");
          }
          text(["PIZZA SLICE","HOT DOG + SODA","CHICKEN BAKE","ICE CREAM"][i],x+31,45,6.7,"#222d34");
          text(["$1.99","$1.50","$3.99","$1.99"][i],x+31,56,13,"#17447b");
        }
        // Tiled service wall, warming cabinet, pass and soda fountain.
        R(3,74,250,57,stainless);R(6,78,245,50,"#303a3c");
        R(6,78,57,12,"#faf7e8");text("PICK UP",34,84,9,"#be1e2c");
        R(66,78,62,48,"#693d24");R(67,79,60,3,"#ffea9c");
        for(let y=90;y<124;y+=13){
          oval(97,y,24,5,"#efb450");
          for(let i=0;i<6;i++)R(80+i*6,y-2+i%2*2,4,2,"#be482a");
          R(66,y+4,62,2,"#b3bab9");
        }
        R(95,78,3,48,"#bac3c5");R(69,84,4,39,"#ffffff33");
        for(let i=0;i<3;i++){
          R(132,80+i*15,50,14,"#89969a");R(134,84+i*15,39,7,"#273436");
          R(137,89+i*15,32,1,"#e18f52");R(177,84+i*15,2,3,"#bdf44f");
        }
        R(186,78,65,49,"#162533");
        for(let i=0;i<6;i++){
          const x=189+i*10;
          R(x,82,8,16,["#c12234","#2865b4","#98b437","#dd8239","#376651","#bc2539"][i]);
          R(x+1,88,6,2,"white");R(x+2,99,4,7,"#a3b0b2");R(x+3,106,2,6,"#829094");
        }
        R(189,119,59,3,"#839098");
        R(0,125,256,14,stainless);R(0,126,256,2,"#ffffff");R(0,139,256,3,"#b5282c");
        R(0,156,256,4,"#77838a");
      });
    } else if (type === "entranceFacade"){
      img = canvas(1088, 160, (g, R) => {
        // Tan block masonry with the brown horizontal band in the reference.
        R(0,0,1088,160,"#c5b397");
        for(let y=0;y<160;y+=12) for(let x=(y/12%2)*16;x<1088;x+=32){
          R(x,y,31,11,pick(["#c7b69d","#d3c1a6","#beac91"],x+y));
          R(x,y,31,1,"#e0d0b7");
        }
        R(0,116,1088,8,"#82644a"); R(0,0,1088,5,"#c32b32");
        // Deep shaded door recesses: five tiles wide and aligned with map openings.
        for(const x of [224,704]){
          R(x,104,160,56,"#24282a"); R(x+3,107,154,4,"#777b78");
          R(x+3,112,5,48,"#9b9f9c"); R(x+152,112,5,48,"#9b9f9c");
        }
        // Ribbed white central facade panel above the door openings.
        R(192,0,704,99,"#eceeeb");
        for(let x=196;x<896;x+=12){ R(x,2,1,93,"#bfc4c2"); R(x+2,2,1,93,"#ffffff"); }
        R(192,96,704,6,"#74756d");
        g.textAlign="center"; g.textBaseline="middle";
        g.font="bold italic 48px Arial, sans-serif"; g.fillStyle="#cc2830"; g.fillText("COSTCO",544,38);
        g.font="bold italic 22px Arial, sans-serif"; g.fillStyle="#28528c"; g.fillText("WHOLESALE",565,73);
        for(let y=65;y<79;y+=5) R(407,y,52,3,"#28528c");
        // Small red-on-white signs fixed above the entrance and exit.
        g.font="bold 12px Arial, sans-serif";
        for(const [label,x] of [["ENTRANCE",304],["EXIT",784]]){
          R(x-45,91,90,15,"#eee7d8"); g.fillStyle="#a9242c"; g.fillText(label,x,99);
        }
        R(475,110,86,41,"#ece8dd");
        g.font="bold 8px Arial, sans-serif"; g.fillStyle="#354044";
        g.fillText("MEMBERS ONLY",518,120); g.fillText("WAREHOUSE HOURS",518,132);
        R(485,140,66,2,"#a5a399");
      });
    } else if (type === "stoneColumn"){
      img = canvas(32, 112, (g, R) => {
        R(2, 102, 28, 8, "rgba(0,0,0,.2)"); R(4, 4, 24, 100, "#b8a185");
        for(let y=8;y<100;y+=12) for(let x=4;x<28;x+=12){
          R(x,y,11,10,pick(["#c8b49a","#ddcbb2","#b9a58b"],x+y));
          R(x,y,11,2,"#e7d8c2");
        }
        R(2,0,28,7,"#e3d0b5"); R(2,100,28,5,"#a18d73");
        // Fine limestone grain, mortar and a sunlit face with a shaded return.
        for(let i=0;i<220;i++){
          R(5+Math.floor(hash(i*13)*22),8+Math.floor(hash(i*17)*89),1,1,i%2?"rgba(255,250,230,.23)":"rgba(85,65,43,.12)");
        }
        R(4,7,2,93,"rgba(255,248,220,.4)"); R(24,7,4,93,"rgba(80,57,34,.24)");
        R(9,27,14,7,"#554c40"); R(10,28,12,4,"#c8c5ab");
      });
    } else if (type === "bollard"){
      // Steel safety post seen from above: round so any rotation reads the same.
      img = canvas(32, 32, (g) => {
        const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
        disk(19,19,9,"rgba(15,20,26,.28)");disk(16,16,9,"#9b1820");disk(16,16,8,"#c8252e");
        g.strokeStyle="#f3f1ea";g.lineWidth=2;g.beginPath();g.arc(16,16,6,0,7);g.stroke();
        disk(16,16,4,"#e2464e");disk(14,14,1.6,"#ff9aa0");
      });
    } else if (type === "canopy"){
      img = canvas(576, 100, (g, R) => {
        R(0,28,576,44,"#d8d4c9"); R(0,28,576,5,"#f6f2e8");
        for(let x=0;x<576;x+=32) R(x,34,1,36,"#b4b2aa");
        R(0,72,576,6,"#a5252c"); R(0,78,576,4,"#762129");
        // Red triangular steel braces under the canopy edge.
        for(let x=0;x<576;x+=96){
          R(x,82,96,4,"#bf3540");
          for(let i=0;i<44;i+=4){ R(x+i,82-i/2,5,3,"#bd303a"); R(x+88-i,82-i/2,5,3,"#bd303a"); }
        }
      });
    } else if (type === "tireRack"){
      img = canvas(64, 104, (g, R) => {
        R(1,8,4,94,"#39766e"); R(59,8,4,94,"#39766e");
        for(const y of [14,48,82]){
          for(const x of [9,32]){
            R(x,y,20,28,"#171b1e"); R(x+3,y+2,14,24,"#30363b"); R(x+7,y+6,6,16,"#111416");
            for(let yy=y+3;yy<y+26;yy+=5) R(x+1,yy,2,2,"#4d555b");
          }
          R(0,y+28,64,4,"#e77b2b");
        }
      });
    } else if (type === "basketStack"){
      img=canvas(64,80,g=>{
        const rounded=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();};
        rounded(6,68,52,8,4,"rgba(0,0,0,.18)");
        for(let i=5;i>=0;i--){
          const y=14+i*8;
          rounded(9,y,46,25,5,"#ae2c35");
          rounded(7,y,50,5,2,"#e45a5d");
          for(let x=15;x<51;x+=7) rounded(x,y+8,3,12,1,"#78252d");
        }
        g.strokeStyle="#4e585b";g.lineWidth=3;g.beginPath();g.roundRect(14,4,36,20,6);g.stroke();
      });
    } else if (type === "cartCorral" || type.startsWith("cartCorral:")){
      // A corral of up to 16 carts nested into one another, closed end first.
      const n = type.includes(":") ? Number(type.split(":")[1]) : 16;
      img = canvas(256, 92, (g, R) => {
        R(5, 82, 246, 6, "rgba(0,0,0,.16)");
        // Painted bay and galvanized rails: closed at the left, open at the right.
        R(6, 14, 244, 66, "rgba(255,255,255,.05)");
        R(2, 10, 4, 72, "#aeb8bd"); R(2, 10, 252, 3, "#e5eaec"); R(2, 78, 252, 3, "#c9d0d3");
        R(2, 44, 252, 2, "#bfc7cb");
        for (let i = 0; i < n; i++){
          const x = 8 + i * 14;
          // Basket with wire mesh; each one slides into the one ahead.
          R(x, 22, 24, 40, "#5f6a70"); R(x + 1, 23, 22, 38, "#79858b");
          for (let y = 27; y < 60; y += 6) R(x + 2, y, 20, 1, "#b7c1c5");
          for (let dx = 4; dx < 22; dx += 5) R(x + dx, 24, 1, 36, "#a3adb2");
          R(x + 3, 25, 17, 8, "#9aa5aa");                        // child-seat flap
          R(x, 20, 24, 3, "#d5dde0");                            // basket rim
          R(x - 1, 15, 26, 5, "#c5272f"); R(x + 1, 16, 22, 2, "#ee4950");   // red handle
          R(x + 2, 62, 20, 3, "#9aa3a8");                        // bottom tray
          R(x + 2, 62, 2, 13, "#778187"); R(x + 20, 62, 2, 13, "#778187");
          R(x, 74, 6, 5, "#23272a"); R(x + 18, 74, 6, 5, "#23272a");
          R(x + 23, 22, 1, 40, "rgba(0,0,0,.18)");               // shade on the nested edge
        }
        if (!n){
          g.fillStyle = "#e9edef"; g.font = "bold 9px Arial"; g.textAlign = "center";
          g.fillText("CART RETURN", 128, 50);
        }
      });
    }
    if(type.startsWith("car:")){
      // Lot cars use the same top-down art as the overhead drive.
      const [,model,paint,dir]=type.split(":"),m=CarArt.MODELS[model],k=1.75;
      const H=Math.max(136,Math.ceil(64+m.l*k/2+10));
      img=canvas(64,H,(g)=>CarArt.top(g,32,H-64,{model,paint:paint||undefined,scale:k,angle:dir==="down"?Math.PI:0}));
    }
    // ---- Staff rooms ----
    const room=(w,h,rise,fn)=>canvas(w*32,h*32+rise,(g,R)=>fn(g,R,rise));
    if(type==="toiletStalls3"||type==="toiletStalls2"){
      const n=type==="toiletStalls3"?3:2;
      img=room(n*2,2,26,(g,R,u)=>{
        // Beige powder-coated partitions with doors swung open, toilets seen from above.
        R(0,u-26,n*64,26,"#e9e6dd");R(0,u-26,n*64,4,"#f6f4ee");R(0,u-4,n*64,4,"#c7c3b8");   // back wall tile band
        for(let i=0;i<n;i++){
          const x=i*64;
          g.fillStyle="#f5f6f6";g.beginPath();g.ellipse(x+32,u+16,10,13,0,0,7);g.fill();
          g.fillStyle="#dfe3e5";g.beginPath();g.ellipse(x+32,u+17,6,9,0,0,7);g.fill();
          g.fillStyle="#b9d1dc";g.beginPath();g.ellipse(x+32,u+18,4,6,0,0,7);g.fill();
          R(x+22,u+1,20,8,"#f1f2f2");R(x+22,u+8,20,2,"#c9ccce");                         // tank
          R(x+48,u+20,9,9,"#d7d9db");R(x+50,u+22,5,5,"#f4f4f4");                       // paper roll
          R(x,u-6,4,70,"#b9a98d");R(x+1,u-6,1,70,"#d4c6aa");                          // partition
          R(x+4,u+58,30,4,"#c9b99c");R(x+34,u+40,4,22,"#c9b99c");                     // open door
          R(x+30,u+58,4,4,"#7d7f80");
        }
        R(n*64-4,u-6,4,70,"#b9a98d");
        if(n===3){R(130,u+48,60,14,"#2f5f9e33");g.font="bold 9px Arial";g.fillStyle="#2f5f9e";g.textAlign="center";g.fillText("♿",160,u+58);}
      });
    }
    if(type==="urinals"){
      img=room(2,1,30,(g,R,u)=>{
        R(0,u-30,64,30,"#e9e6dd");R(0,u-30,64,4,"#f6f4ee");
        for(const x of [8,40]){R(x,u-20,16,26,"#f5f6f6");R(x+2,u-14,12,18,"#dfe3e5");R(x+6,u-26,4,8,"#b7bec2");R(x+3,u+2,10,3,"#b9d1dc");}
        R(30,u-24,4,44,"#b9a98d");                                                    // privacy screen
      });
    }
    if(type==="sinkCounter"){
      // Two sinks on a dark quartz counter along the east wall, mirror above.
      img=room(1,3,12,(g,R,u)=>{
        R(24,u-12,8,104,"#9fb7c2");R(26,u-10,4,100,"#c4d7df");R(27,u-6,1,30,"#eef5f8");
        R(2,u-4,24,96,"#4b4f54");R(2,u-4,24,3,"#6a6f75");R(2,u+89,24,3,"#33363a");
        for(const y of [u+22,u+64]){g.fillStyle="#f1f3f4";g.beginPath();g.ellipse(13,y,9,12,0,0,7);g.fill();
          g.fillStyle="#cfd6d9";g.beginPath();g.ellipse(13,y+1,6,8,0,0,7);g.fill();R(20,y-2,6,4,"#c0c7cb");}
        R(8,u+40,10,8,"#e7eaec");R(10,u+42,6,4,"#9aa3a8");
      });
    }
    if(type==="dryerBin"){
      img=room(1,1,30,(g,R,u)=>{
        R(6,u-26,20,14,"#d7dadc");R(8,u-24,16,6,"#b7bdc1");R(12,u-14,8,3,"#5f666b");     // hand dryer
        R(6,u+2,20,26,"#8d9498");R(8,u+4,16,4,"#5c6266");                               // trash can
      });
    }
    if(type==="changingTable"){
      img=room(1,1,22,(g,R,u)=>{R(2,u-18,28,34,"#e8e2d4");R(4,u-16,24,28,"#d2c9b5");R(10,u-12,12,4,"#6c8fb3");R(2,u+16,28,3,"#b9b09c");});
    }
    if(type==="kitchenette"){
      img=room(4,1,40,(g,R,u)=>{
        R(0,u-40,128,22,"#7f5a3c");R(2,u-38,124,18,"#93694a");                           // upper cabinets
        for(const x of [2,33,64,95])R(x+13,u-31,4,4,"#d7c39a");
        R(0,u-16,128,48,"#e4e0d6");R(0,u-16,128,5,"#f4f2ec");R(0,u+20,128,12,"#8a6243");   // counter + base
        R(8,u-12,30,20,"#2b2f34");R(10,u-10,22,14,"#4a6474");R(33,u-10,3,14,"#c9d0d3");    // microwave
        R(44,u-10,30,20,"#c9cfd2");R(48,u-6,22,12,"#9aa5ab");R(56,u-12,6,6,"#b9c1c5");    // sink
        R(84,u-12,16,22,"#1f2226");R(87,u-2,10,10,"#7a4a2a");R(86,u-14,12,3,"#c0392b");   // coffee maker
        R(106,u-10,16,16,"#f2f2ef");R(108,u-8,12,4,"#d6262f");                            // paper towels
      });
    }
    if(type==="breakFridge"){
      img=room(1,2,40,(g,R,u)=>{R(1,u-38,30,100,"#dfe3e4");R(3,u-36,26,98,"#eef1f2");R(3,u-6,26,2,"#b7bec2");R(24,u-30,3,18,"#9aa3a8");R(24,u+4,3,30,"#9aa3a8");});
    }
    const vend=(face,rows,label)=>room(1,2,46,(g,R,u)=>{
      R(0,u-46,32,110,"#1c2733");R(2,u-44,22,74,face);
      for(let j=0;j<rows;j++)for(let i=0;i<3;i++)R(4+i*7,u-40+j*12,5,8,["#d6262f","#f2c21b","#2f8fd6","#43a34b","#e67e22"][(i+j*2)%5]);
      R(25,u-40,5,20,"#9aa5ab");R(26,u-16,3,8,"#2c3e50");R(4,u+34,20,10,"#0e141a");
      g.save();g.translate(29,u+50);g.rotate(-Math.PI/2);g.font="bold 6px Arial";g.fillStyle="#fff";g.fillText(label,0,0);g.restore();
    });
    if(type==="vendingSnack")img=vend("#2a3a48",6,"SNACKS");
    if(type==="vendingDrink")img=vend("#7a1f24",5,"COLD DRINKS");
    if(type==="breakTable"){
      img=room(2,2,10,(g,R,u)=>{
        const chair=(x,y)=>{g.fillStyle="#2f5f7a";g.beginPath();g.roundRect(x-7,y-7,14,14,3);g.fill();g.fillStyle="#3f7896";g.fillRect(x-5,y-5,10,4);};
        chair(32,u+3);chair(32,u+60);chair(5,u+32);chair(59,u+32);
        g.fillStyle="#1a202833";g.beginPath();g.arc(35,u+36,20,0,7);g.fill();
        g.fillStyle="#d9d3c4";g.beginPath();g.arc(32,u+32,20,0,7);g.fill();
        g.fillStyle="#e8e3d6";g.beginPath();g.arc(30,u+29,14,0,7);g.fill();
        R(38,u+24,6,8,"#f4f4f2");R(39,u+25,4,2,"#c0392b");                                // a cup
      });
    }
    if(type==="breakCouch"){
      img=room(3,1,22,(g,R,u)=>{R(0,u-20,96,14,"#3f4b5c");R(0,u-6,96,30,"#55657a");R(0,u-6,8,30,"#3f4b5c");R(88,u-6,8,30,"#3f4b5c");
        for(const x of [10,40,68])R(x,u-2,26,20,"#62748b");});
    }
    if(type==="recycleBins"){
      img=room(1,1,18,(g,R,u)=>{R(2,u-14,13,42,"#2f7fc1");R(17,u-14,13,42,"#3f8f45");R(4,u-12,9,3,"#1c4f7a");R(19,u-12,9,3,"#245a2a");});
    }
    if(type==="lightPole"){
      // Seen from above: concrete base, pole cap and a twin shoebox head.
      img=canvas(32,32,(g,R)=>{
        g.fillStyle="#1018203a";g.beginPath();g.ellipse(19,22,9,4,0,0,7);g.fill();
        g.fillStyle="#b9b5aa";g.beginPath();g.arc(16,16,6,0,7);g.fill();
        g.fillStyle="#5b6266";g.beginPath();g.arc(16,16,3,0,7);g.fill();
        R(4,14,24,4,"#4a5156");R(2,13,7,6,"#353b40");R(23,13,7,6,"#353b40");
        R(3,14,5,4,"#e8eef0");R(24,14,5,4,"#e8eef0");
      });
    }
    if(type==="oakIsland"){
      img=canvas(64,165,(g,R)=>{
        const disk=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
        R(0,37,64,128,"#b9b4a9");R(4,41,56,120,"#777c4d");
        for(let j=0;j<36;j++)R(6+j*17%48,42+j*43%112,4,3,j%2?"#a59a6a":"#65563e");
        for(let j=0;j<4;j++)disk(32,83+j*10,24,"#1a282a3b");
        R(27,41,9,59,"#604431");R(28,47,3,50,"#886041");
        for(let j=0;j<13;j++)disk(32+Math.sin(j*2)*14,44+Math.cos(j*2)*22,17,["#224c3b","#346144","#47754a","#678451"][j%4]);
        for(let j=0;j<7;j++)disk(12+j*13%41,135+j*5%16,8,j%2?"#52673f":"#809154");
      });
    }
    if(carPaint[type]){
      const paint=carPaint[type];
      img=canvas(64,136,(g,R)=>{
        R(3,8,61,128,"#26313b66");R(2,5,59,124,"#232b31");
        R(4,2,55,120,paint);R(7,17,49,78,"#1c3546");
        R(10,19,43,11,"#7194aa");R(10,35,43,40,paint);
        R(13,36,37,2,"#ffffff66");R(10,80,43,12,"#496779");
        for(const x of [7,43]){R(x,4,13,5,"#ff7037");R(x,114,13,6,"#ffefb3");}
        R(21,121,20,5,"#deddd6");
        R(5,10,2,99,"#ffffff40");R(54,14,3,96,"#12172142");
        R(8,96,45,2,"#101b2b55");R(10,100,41,2,"#ffffff50");
        R(17,114,28,5,"#222c32");R(20,115,21,1,"#cad6d9");
        for(const x of [0,55])R(x,81,7,6,paint);
        for(let i=0;i<5;i++)R(12+i*7,82,3,7,"#badcf033");
      });
    }
    propCache.set(type, img);
    return img;
  }

  // Colors for the small overview map.
  const MINI = { "~":"#2e3035", ".":"#cdc9c1", S:"#bccad0", Z:"#e9eeea", M:"#2f3238", X:"#a39f97", W:"#4a505c", R:"#2f5687", P:"#b08454",
    C:"#22252b", Q:"#5fd0c2", K:"#b9bfc7", I:"#d51f2a", J:"#e6a13c", A:"#f4f5f2", F:"#9fd1e6", O:"#f08a32", T:"#c0392b", V:"#16171c", E:"#6b717d", B:"#5cb85c",
    U:"#e86f1c", D:"#8fb6c9", L:"#d6aabe", Y:"#e650a0", N:"#d9534f", G:"#c9883e", H:"#b3261e" };
  Object.assign(MINI, { s:"#d0e0e3", t:"#ffffff", d:"#b69b76", p:"#aebdc1", f:"#c2ccd0" });
  MINI.h = "#b9c7c9";MINI.j="#9fc4bd";
  MINI.a = "#d8d4ca";
  MINI.q="#83b9aa";MINI.e="#a9bdc4";

  return { SOLID, LEGEND, HEIGHT, PROPS, hash, shade, floor, object, propImage, MINI };
})();
