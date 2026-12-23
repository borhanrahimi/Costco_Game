// sprites.js — draws the people (with real faces), name tags and the angry steam.
// Each person is 24 x 48 pixels, built from the "look" in their character file.
// Look options: hair, skin, shirt, vest, pants, shoes, cap, tie, apron, stripes,
//               bald, curly, longHair, glasses, beard, moustache, stubble, badge, eyes, lips

window.Sprites = (() => {
  const TS = Game.TS;
  const W = 24, H = 48;              // sprite size; feet are at (12, 46)
  const shade = (c, f) => Tiles.shade(c, f);
  // brighten a color while keeping its hue (good for hair highlights)
  const mul = (hex, f) => { const n = parseInt(hex.slice(1), 16); return "#" + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.min(255, Math.round(v * f + 6)).toString(16).padStart(2, "0")).join(""); };
  const cache = new Map();

  // Heads are drawn 30% larger than the 24 x 48 body so faces read at play zoom.
  // The finished canvas is 32 x 54 with the feet at (16, 52).
  const OW = 32, OH = 54, HEAD = 17;
  function build(dir, frame, L){
    const detail = 4, art = draw(dir, frame, L, detail), grow = L.headScale ?? 1.3;
    const c = document.createElement("canvas"); c.width = OW*detail; c.height = OH*detail;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    // Body below the chin, unchanged.
    g.drawImage(art, 0, HEAD*detail, W*detail, (H-HEAD)*detail, 4*detail, (HEAD+6)*detail, W*detail, (H-HEAD)*detail);
    // Head and hair, scaled about the chin so the neck still joins the collar.
    const hw = W*grow*(L.headWidthScale ?? 1), hh = HEAD*grow;
    g.drawImage(art, 0, 0, W*detail, HEAD*detail, (16-hw/2)*detail, (HEAD+6-hh)*detail, hw*detail, hh*detail);
    return c;
  }
  function draw(dir, frame, L, detail){
    const c = document.createElement("canvas"); c.width = W*detail; c.height = H*detail;
    const g = c.getContext("2d");
    g.scale(detail,detail);
    const flip = dir === "left", side = dir === "left" || dir === "right";
    const r = (x, y, w, h, col) => { if (!col) return; g.fillStyle = col; g.fillRect(flip ? W - x - w : x, y, w, h); };

    const skin = L.skin, skinD = shade(skin, .82), skinDD = shade(skin, .68), skinL = shade(skin, 1.12);
    const hair = L.hair, hairD = shade(hair, .6), hairL = mul(hair, 1.55);
    const shirt = L.shirt, shirtD = shade(shirt, .82), shirtL = shade(shirt, 1.12);
    const top = L.vest || shirt, topD = shade(top, .8);
    const pants = L.pants, pantsD = shade(pants, .75);
    const shoe = L.shoes || "#1c1d22", outline = "#1b1b1f";
    const eye = L.eyes || "#3a2a1e", lip = L.lips || shade(skin, .62);
    const sw = frame === 1 ? 1 : frame === 3 ? -1 : 0;

    // shadow
    g.fillStyle = "rgba(20,22,28,.25)"; g.fillRect(6, 44, 12, 3); g.fillRect(4, 45, 16, 1);

    if (!side){
      const front = dir === "down";
      // ---------- legs + shoes
      const lu = sw > 0 ? 1 : 0, ru = sw < 0 ? 1 : 0;
      r(7, 33, 5, 9 - lu, pants); r(13, 33, 5, 9 - ru, pants);
      r(11, 33, 1, 8, pantsD); r(17, 33, 1, 9 - ru, pantsD);
      r(6, 42 - lu, 6, 3, shoe); r(13, 42 - ru, 6, 3, shoe);
      if (front){ r(7, 42 - lu, 3, 1, "#3a3c44"); r(14, 42 - ru, 3, 1, "#3a3c44"); }
      // ---------- arms (behind torso edges)
      r(2, 20 + sw, 3, 10, top); r(2, 20 + sw, 1, 10, shade(top, .85)); r(2, 30 + sw, 3, 3, skin); r(2, 32 + sw, 3, 1, skinD);
      r(19, 20 - sw, 3, 10, top); r(21, 20 - sw, 1, 10, topD); r(19, 30 - sw, 3, 3, skin); r(19, 32 - sw, 3, 1, skinD);
      if (L.bulky){
        // Monster mode: broad capped shoulders, big biceps and thick forearms.
        r(0, 19 + sw, 6, 8, top); r(0, 21 + sw, 2, 6, topD);
        r(1, 26 + sw, 5, 5, skin); r(0, 28 + sw, 5, 5, skin);
        r(1, 32 + sw, 4, 2, skinD); r(2, 27 + sw, 3, 1, skinL);
        r(18, 19 - sw, 6, 8, top); r(22, 21 - sw, 2, 6, topD);
        r(18, 26 - sw, 5, 5, skin); r(19, 28 - sw, 5, 5, skin);
        r(19, 32 - sw, 4, 2, skinD); r(19, 27 - sw, 3, 1, skinL);
      }
      // ---------- torso
      r(4, 20, 16, 13, shirt); r(5, 19, 14, 1, shirt);
      r(18, 20, 2, 13, shirtD);
      if (L.stripes){ [6, 9, 15, 18].forEach(x => r(x, 20, 1, 13, L.stripes)); }
      r(4, 31, 16, 2, pantsD);                       // belt line
      if (front){
        r(10, 19, 4, 1, skin); r(11, 20, 2, 1, skin);   // neck opening
        if (!L.vest && !L.apron){
          r(8, 19, 2, 3, shirtL); r(14, 19, 2, 3, shirtL);   // collar
          r(12, 21, 1, 10, shirtD); r(12, 23, 1, 1, "#f4f1e8"); r(12, 27, 1, 1, "#f4f1e8");   // buttons
        }
        if (L.tie){ r(11, 20, 2, 2, L.tie); r(11, 22, 2, 8, L.tie); r(12, 22, 1, 8, shade(L.tie, .75)); }
        if (L.apron){ r(7, 22, 10, 10, L.apron); r(7, 22, 10, 1, shade(L.apron, .85)); r(6, 19, 1, 4, L.apron); r(17, 19, 1, 4, L.apron); }
        if (L.vest){
          r(4, 20, 6, 13, L.vest); r(14, 20, 6, 13, L.vest); r(5, 19, 4, 1, L.vest); r(15, 19, 4, 1, L.vest);
          r(9, 21, 1, 12, topD); r(14, 21, 1, 12, topD); r(18, 20, 2, 13, topD);
        }
        if (!L.lanyard && L.badge !== false && (L.badge || L.vest)){
          // name badge: white card, red + blue stripes up top, name line, on a clip
          r(15, 21, 1, 2, "#8a8f99");
          r(13, 23, 6, 5, "#f6f1e3"); r(13, 23, 6, 1, "#c0392b"); r(13, 24, 6, 1, "#2c5ea8");
          r(14, 26, 4, 1, "#3a3c44"); r(18, 23, 1, 5, "#d6d0c2");
        }
      } else {
        if (L.vest){ r(4, 20, 16, 13, L.vest); r(18, 20, 2, 13, topD); r(9, 19, 6, 2, shirtL); }
        else r(8, 19, 8, 2, shirtL);
      }
      // ---------- neck
      r(10, 16, 4, 3, skinD);
      // ---------- head
      r(6, 5, 12, 1, skin); r(5, 6, 14, 10, skin); r(6, 16, 12, 1, skin); r(8, 17, 8, 1, skinD);
      r(17, 6, 2, 10, skinD); r(6, 16, 12, 1, skinD);
      r(4, 9, 1, 4, skin); r(19, 9, 1, 4, skin); r(4, 10, 1, 2, skinDD); r(19, 10, 1, 2, skinDD);   // ears
      if (front){
        // eyes
        r(7, 10, 3, 2, "#f4f2ee"); r(14, 10, 3, 2, "#f4f2ee");
        r(8, 10, 2, 2, eye); r(14, 10, 2, 2, eye); r(8, 10, 1, 1, shade(eye, .5)); r(15, 10, 1, 1, shade(eye, .5));
        r(7, 12, 3, 1, skinD); r(14, 12, 3, 1, skinD);                     // under-eye
        // eyebrows
        r(7, 8, 3, 1, hairD); r(14, 8, 3, 1, hairD); r(6, 9, 1, 1, hairD); r(17, 9, 1, 1, hairD);
        // nose
        r(12, 11, 1, 2, skinD); r(11, 13, 2, 1, skinDD); r(13, 13, 1, 1, skinD);
        // cheeks + mouth
        r(6, 13, 2, 1, "rgba(220,110,100,.28)"); r(16, 13, 2, 1, "rgba(220,110,100,.28)");
        r(10, 15, 4, 1, lip); r(9, 14, 1, 1, skinD); r(14, 14, 1, 1, skinD); r(10, 16, 4, 1, skinL);
        if (L.glasses && !L.roundGlasses){
          const f = L.glasses === true ? "#1b1b1f" : L.glasses;
          r(6, 9, 5, 1, f); r(6, 12, 5, 1, f); r(6, 9, 1, 4, f); r(10, 9, 1, 4, f);
          r(13, 9, 5, 1, f); r(13, 12, 5, 1, f); r(13, 9, 1, 4, f); r(17, 9, 1, 4, f);
          r(11, 10, 2, 1, f); r(5, 10, 1, 1, f); r(18, 10, 1, 1, f);
          r(7, 10, 1, 1, "rgba(255,255,255,.55)"); r(14, 10, 1, 1, "rgba(255,255,255,.55)");
        }
        if (L.trimmedBeard){
          for(const x of [5,17]){
            r(x,13,2,3,"rgba(41,25,22,.42)");
            r(x+.5,14,.5,1.5,hairD);
          }
          r(6,15.5,12,1.5,"rgba(41,25,22,.58)");
          r(8,17,8,1,hair);
        }else if (L.beard){
          r(5, 12, 1, 4, hair); r(18, 12, 1, 4, hair); r(6, 14, 3, 3, hair); r(15, 14, 3, 3, hair); r(8, 16, 8, 2, hair);
          r(10, 14, 4, 1, hair); r(10, 15, 4, 1, lip);
        }
        if (L.stubble && !L.beard){
          [[6,14],[8,16],[10,17],[13,17],[16,14],[17,16]].forEach(([x,y]) => r(x, y, 1, 1, shade(hair, .82)));
        }
      }
      // ---------- hair
      if (!L.bald){
        if (front){
          r(5, 2, 14, 4, hair); r(6, 1, 12, 1, hair); r(4, 4, 2, 7, hair); r(18, 4, 2, 7, hair);
          r(6, 6, 4, 1, hair); r(14, 6, 4, 1, hair); r(9, 6, 2, 1, hairD);
          r(8, 2, 5, 1, hairL); r(15, 3, 2, 1, hairL); r(5, 5, 1, 2, hairD); r(18, 5, 1, 2, hairD);
        } else {
          r(5, 2, 14, 14, hair); r(6, 1, 12, 1, hair); r(4, 4, 1, 9, hair); r(19, 4, 1, 9, hair);
          r(9, 15, 6, 2, skinD); r(8, 3, 6, 1, hairL); r(17, 4, 2, 10, hairD);
        }
        if (L.curly){
          [[6,0],[9,-0],[12,0],[15,0],[4,2],[18,2],[3,4],[20,4],[3,7],[20,7]].forEach(([x,y]) => r(x, Math.max(0,y), 2, 2, hair));
          [[7,1],[11,1],[14,2],[6,4],[10,3],[16,4]].forEach(([x,y]) => r(x, y, 1, 1, hairL));
          [[8,4],[12,3],[17,3],[5,3]].forEach(([x,y]) => r(x, y, 1, 1, hairD));
          if (front){ r(7, 6, 2, 2, hair); r(11, 6, 2, 1, hair); r(15, 6, 2, 2, hair); r(8, 7, 1, 1, hairD); }
          else { r(3, 9, 2, 5, hair); r(19, 9, 2, 5, hair); r(6, 15, 3, 2, hair); r(15, 15, 3, 2, hair); }
        }
        if (L.longHair && !front) r(5, 14, 14, (L.hairLength ?? 16) - 8, hair);
      } else {
        r(8,2,8,1,skin); r(6,3,12,3,skin); r(5,5,14,2,skin);
        r(8,3,4,1,skinL); r(17,4,1,1,skinD); r(18,5,1,3,skinD);
      }
    } else {
      // =================== SIDE VIEW (facing right; left is mirrored) ===================
      // legs
      r(10 + sw, 33, 4, 9, pantsD); r(11 - sw, 33, 4, 9, pants);
      r(10 + sw, 42, 6, 3, shoe); r(11 - sw, 42, 6, 3, shoe); r(13 - sw, 42, 3, 1, "#3a3c44");
      // torso
      r(8, 20, 9, 13, shirt); r(9, 19, 7, 1, shirt); r(8, 20, 1, 13, shirtD);
      if (L.stripes){ [10, 13, 16].forEach(x => r(x, 20, 1, 13, L.stripes)); }
      if (L.vest){ r(8, 20, 7, 13, L.vest); r(8, 20, 1, 13, topD); }
      if (L.apron) r(15, 22, 2, 10, L.apron);
      if (L.tie) r(16, 21, 1, 7, L.tie);
      if (L.badge && !L.vest) r(15, 24, 2, 3, "#f6f1e3");
      if(L.fittedVest && L.vest){
        r(16,21,2,6,top);r(18,22,1,4,top);r(16,26,2,1,topD);
      }
      if (L.vest) r(14, 24, 2, 2, "#f6f1e3");
      r(8, 31, 9, 2, pantsD);
      r(15, 19, 2, 2, shirtL);                                           // collar
      // arm
      r(11 + sw * 2, 21, 4, 9, top); r(11 + sw * 2, 21, 1, 9, topD); r(11 + sw * 2, 30, 4, 3, skin);
      if (L.bulky){
        r(9 + sw, 19, 8, 8, top); r(9 + sw, 22, 2, 6, topD);
        r(10 + sw, 26, 8, 6, skin); r(12 + sw, 31, 7, 4, skin);
        r(13 + sw, 27, 4, 1, skinL); r(14 + sw, 34, 4, 1, skinD);
      }
      // neck + head
      r(11, 16, 4, 3, skinD);
      r(8, 5, 11, 1, skin); r(7, 6, 12, 10, skin); r(8, 16, 10, 1, skin); r(10, 17, 7, 1, skinD);
      r(19, 11, 1, 2, skin); r(19, 13, 1, 1, skinD);                    // nose
      r(11, 9, 2, 4, skinD); r(12, 10, 1, 2, skinDD);                   // ear
      r(15, 10, 2, 2, "#f4f2ee"); r(16, 10, 1, 2, eye);                 // eye
      r(15, 8, 3, 1, hairD);                                             // eyebrow
      r(16, 15, 2, 1, lip); r(15, 14, 1, 1, skinD);
      r(17, 13, 1, 1, "rgba(220,110,100,.25)");
      if (L.glasses && !L.roundGlasses){ const f = L.glasses === true ? "#1b1b1f" : L.glasses; r(14, 9, 4, 1, f); r(14, 12, 4, 1, f); r(14, 9, 1, 4, f); r(17, 9, 1, 4, f); r(12, 10, 2, 1, f); }
      if (L.trimmedBeard){
        r(11,13,2,3,"rgba(41,25,22,.4)");
        r(13,14,2,2,"rgba(41,25,22,.5)");
        r(11,16,7,1,"rgba(41,25,22,.65)");r(13,17,4,1,hair);
      }else if (L.beard){ r(10, 13, 8, 4, hair); r(16, 15, 2, 1, lip); }
      if (L.stubble && !L.beard){ r(13, 16, 1, 1, shade(hair, .82)); r(15, 16, 1, 1, shade(hair, .82)); }
      if (!L.bald){
        r(7, 2, 11, 4, hair); r(8, 1, 9, 1, hair); r(6, 4, 5, 11, hair); r(7, 6, 3, 1, hairD); r(16, 6, 3, 1, hair);
        r(9, 2, 5, 1, hairL); r(6, 12, 2, 3, hairD);
        if (L.curly){
          [[7,0],[11,0],[15,0],[5,2],[18,3],[4,5],[4,9],[5,13],[18,6]].forEach(([x,y]) => r(x, y, 2, 2, hair));
          [[9,1],[13,1],[6,7],[16,2]].forEach(([x,y]) => r(x, y, 1, 1, hairL));
          r(16, 6, 3, 2, hair);
        }
      } else {
        r(10,2,6,1,skin);r(8,3,10,3,skin);r(7,5,12,2,skin);
        r(10,3,3,1,skinL);r(7,5,1,6,skinD);
      }
    }
    if(L.cap){
      const left=side?6:4;
      r(left+3,0,9,1,L.cap);r(left+1,1,side?12:14,2,L.cap);r(left,3,side?14:16,3,L.cap);
      r(left+2,2,3,1,shade(L.cap,1.3));r(left+7,1,.5,5,shade(L.cap,.87));
      if(side)r(16,5,6,2,shade(L.cap,.75));
      else if(dir==="down"){
        r(4,6,16,1,shade(L.cap,.82));r(6,7,12,1,shade(L.cap,.68));
      }
      // Kirkland cap: a white front patch with the red and blue stripes.
      if(L.capPatch&&dir!=="up"){
        const px=side?left+9:left+5;
        r(px,2,side?3:6,3,"#f6f6f2");r(px,2,side?3:6,1,"#c8102e");r(px,4,side?3:6,1,"#005daa");
      }
    }
    if(L.thickBrows && dir!=="up"){
      if(side){r(14,8,4,2,hairD);r(17,9,2,1,hairD);}
      else{r(6,8,5,2,hairD);r(14,8,4,2,hairD);}
    }
    if(L.cowboyBoots){
      // Tall leather shafts, stitched seams, pointed toes and dark heels.
      if(side){
        for(const offset of [sw,-sw]){
          r(10+offset,36,5,8,shoe);r(11+offset,37,1,5,shade(shoe,1.3));
          r(13+offset,42,6,2,shoe);r(18+offset,43,2,1,shade(shoe,1.1));
          r(10+offset,44,3,2,"#423024");r(13+offset,44,6,1,"#573a28");
        }
      }else{
        for(const x of [7,13]){
          const lift=x===7?(sw>0?1:0):(sw<0?1:0);
          r(x,36-lift,5,8,shoe);r(x+1,37-lift,1,5,shade(shoe,1.3));
          r(x-1,42-lift,6,2,shoe);r(x-1,44-lift,6,1,"#423024");
          r(x+2,38-lift,2,1,shade(shoe,.7));
        }
      }
    }
    if(L.sideSwept){
      // Neatly tapered sides and a longer top combed across the forehead.
      r(6,1,12,4,hair);r(7,0,9,2,hair);
      if(dir!=="up"){
        r(6,3,10,3,hair);r(6,5,7,1,hair);r(6,6,3,1,hair);
        r(15,3,2,2,hairD);r(17,3,1,5,hairD);
        r(7,2,8,1,hairL);r(6,4,6,1,shade(hair,1.2));
      }else{r(7,3,9,1,hairL);r(6,12,12,3,shade(hair,.85));}
    }
    if(L.quiff){
      for(const x of [7,10,13,16]){
        r(x,1,2,2,hair);r(x-1,0,2,1,hair);
        r(x-.5,1,1,1,hairL);r(x+.5,2,1,1,hairL);
      }
      if(dir==="down")r(7,6,10,1,skin);
    }
    if(L.longHair){
      // Carry the locks past the seam between the scaled head and the shoulders.
      const length=L.hairLength ?? 16;
      for(const x of side?[5]:[3,18]){
        r(x,6,side?5:3,length,hair);r(x,length+4,3,2,hairD);
        if(L.waves || L.curly){
          const edge=x<12?x-1:x+2;
          for(let y=7;y<length+5;y+=4){
            r(edge,y,2,3,hair); r(edge+.5,y,1,1.5,shade(hair,1.2));
            r(x+1,y+2,1,1.5,hairD);
            if(L.curly){r(edge-1,y+1,4,2,hair);r(edge,y+1,1,1,hairL);}
          }
        }else r(x+1,9,.5,10,shade(hair,1.25));
      }
      if(L.waves && dir!=="up"){
        if(!side){r(10,5,5,2,skin);r(12,4,2,1,skin);}
        for(const [x,y] of [[12,1],[10,2],[8,3],[7,4],[6,5],[15,2],[16,3],[17,4]])
          r(x,y,2,1,shade(hair,1.25));
      }
    }
    if(L.featheredHair){
      // Lift the longer side of the part and flip the ends behind the ears.
      const crown=side?12:9;
      r(crown,0,6,2,hair);r(crown-2,1,8,2,hair);
      for(let i=0;i<4;i++)r(crown+3-i*2,1+i,3,1,hairL);
      if(dir==="down"){
        r(8,6,8,1,skin);r(10,5,5,1,skin);
        r(14,3,1,3,hairD);r(15,5,1,2,hairD);
      }else if(dir==="up")r(6,14,12,4,hair);
      for(const x of side?[5]:[3,18]){
        const left=x<12;
        r(x,5,3,4,hair);r(x,9,2,2,hairD);
        r(x,13,3,4,hair);r(x+(left?-1:1),15,3,1,hairL);
        r(x+(left?-2:2),16,3,1,hair);r(x+(left?1:-1),17,3,1,hairD);
      }
    }
    if(L.ponytail){
      const x=side?4:9;
      r(x,1,6,4,hair);r(x+1,0,4,1,hair);r(x+1,2,1,2,hairL);
      if(dir!=="down"){
        r(x-1,4,5,13,hairD);r(x-2,12,5,9,hair);
        r(x-1,7,1,11,hairL);r(x-1,4,5,1,"#43334a");
      }else{
        r(6,6,12,1,skin);r(3,13,2,8,hair);r(4,19,3,5,hair);
      }
    }
    if(L.friendlySmile && dir!=="up" && !L.speaking){
      const width=(side?5:8)+(L.wideSmile?(side?1:2):0);
      const x=side?19-width:12-width/2;
      r(x,14,width,1,lip);r(x+1,15,width-2,1.25,lip);
      r(x+1,14,width-2,1,"#fff3e4");r(x+2,15,width-4,.5,"#fff3e4");
    }
    if(L.collared && dir!=="up"){
      r(7,18,4,3,shade(shirt,1.15));r(14,18,4,3,shade(shirt,.8));
      r(10,20,1,2,shade(shirt,1.2));r(14,20,1,2,shade(shirt,1.15));
    }
    if(L.buzzCut){
      // Close-cropped scalp and dark stubble, rather than the default full hair.
      r(5,0,14,7,skin);r(6,1,12,3,hair);
      for(let x=6;x<18;x+=2)r(x,4,1,1,hairD);
      if(dir==="up"){r(6,5,12,8,hair);r(8,13,8,2,hairD);}
    }
    if(L.mischievousGrin && dir!=="up"){
      const x=side?14:8;
      r(x,14,side?5:9,3,"#784c3d");r(x+1,14,side?3:7,2,"#fff1d7");
      r(x+2,14,1,2,"#a89075");
      if(!side){r(7,8,3,1,hairD);r(14,8,3,1,hairD);}
    }
    if(L.gesturing){
      // Raised hand and an emphatic pointing finger during his order.
      r(20,20,3,6,top);r(20,16,3,6,skin);r(21,13,2,5,skin);
      r(20,18,4,3,skin);r(21,14,1,2,skinL);
    }
    if(L.gesturing && L.theatricalBoss){
      // Alternate a pinched finger-and-thumb circle, two open palms and
      // a chopping hand. A pursed mouth punctuates the supervisor's order.
      if(dir!=="up"){
        const mx=side?17:11;
        r(mx-1,14,4,3,skin);r(mx,15,3,2,"#a96954");r(mx+1,15,1,1,"#633f35");
      }
      if(L.bossPose===0){
        r(19,17,5,5,skin);r(20,18,2,2,top);
        r(20,14,1,4,skin);r(22,13,1,5,skin);r(23,15,1,4,skin);
      }else if(L.bossPose===1){
        for(const x of [0,20]){
          r(x,22,4,5,top);r(x,16,4,7,skin);r(x+1,14,2,4,skin);
          r(x+1,18,1,3,skinD);
        }
      }else{
        r(19,21,4,5,top);r(20,16,3,7,skin);r(20,14,3,3,skinL);
        r(1,24,4,5,top);r(0,24,3,3,skin);
      }
    }
    if(L.neckerchief){
      r(7,18,11,2,L.neckerchief);r(11,20,4,5,L.neckerchief);
      if(side){r(3,19,8,2,L.neckerchief);r(2,20,5,2,L.neckerchief);}
    }
    if(L.sombrero){
      r(2,5,21,3,shade(L.sombrero,.8));r(1,4,22,2,L.sombrero);
      r(7,1,11,4,L.sombrero);r(9,0,7,2,shade(L.sombrero,1.15));
      r(7,4,11,1,"#bc5736");
    }
    if(dir!=="up"){
      if(L.blink)for(const x of side?[15]:[7,14]){
        r(x,9,3,3,skin);r(x,11,3,1,eye);
      }
      if(L.angryFace){
        for(const x of side?[14]:[6,14]){
          r(x,8,4,1,outline);r(x+(x<10?2:0),9,2,1,outline);
        }
        r(side?15:10,14,5,3,"#722b28");r(side?15:10,14,5,1,"#f9ece4");
      }
      if(L.speaking){r(side?15:10,14,4,3,"#642f29");r(side?16:11,16,2,1,"#ed8279");}
    }
    // Use the extra canvas resolution for eyelids, irises and cheek contours.
    if(dir!=="up"&&!L.roundGlasses&&!L.angryFace){
      for(const x of side?[16]:[8.5,15.5]){
        const pupil=x+(side?.5:x<10?.25:-.25);
        r(x-1.5,10,3,2,skin);
        if(!L.blink){
          r(x-1.5,10,3,2,"#fff6ea");
          // Dark upper lash line and lid crease give the eye a clear shape.
          r(x-1.75,9.5,3.5,.5,"#2a1f1d");r(x+(x<12&&!side?-1.75:1.25),10,.5,.5,"#2a1f1d");
          r(x-1.5,9,3,.25,skinD);
          r(pupil-1,10,2,2,eye);r(pupil-1,11.5,2,.5,shade(eye,.7));
          r(pupil-.5,10,1,1.5,"#160f10");
          r(pupil-.5,10,.5,.5,"#fff");r(pupil+.25,11,.25,.25,"rgba(255,255,255,.7)");
          r(x-1.25,11.75,2.5,.25,"rgba(120,70,60,.35)");
          if(L.closeUp)r(pupil+.5,11.25,.5,.25,shade(eye,1.8));
        }else r(x-1.5,11,3,.5,hairD);
        if(!L.glasses)r(x-1,12,2,.5,skinD);
      }
      if(!side){
        r(11.5,10.5,.5,2.5,skinL);r(11,13,2,.5,skinDD);
        r(6,12.5,1,1.5,skinL);r(17,12.5,1,1.5,skinD);
        // Nostrils, side of the nose, lip line and a jaw/chin contour.
        r(10.75,13,.5,.5,shade(skin,.55));r(12.75,13,.5,.5,shade(skin,.55));r(12.5,11,.5,2,skinD);
        if(!L.speaking&&!L.friendlySmile&&!L.mischievousGrin&&!L.beard){
          r(10,14.75,4,.25,shade(lip,.7));r(10.5,15.5,3,.5,shade(lip,1.1));
        }
        r(5,13,.5,2.5,skinD);r(18.5,13,.5,2.5,skinDD);
        r(6,16,1,.5,skinDD);r(17,16,1,.5,skinDD);r(9,16.5,6,.5,skinD);
      }
      if(L.speaking){
        const x=side?15:10;
        r(x,14,4,.5,"#fff1d8");r(x+.5,16,3,.5,"#ce7369");
      }
    }
    if(L.blush&&dir==="down"){r(6,13,3,2,"#de7971");r(15,13,3,2,"#de7971");}
    if(L.roundGlasses&&dir!=="up"&&!L.angryFace){
      // Thin stepped rims leave the eyes visible behind the lenses.
      for(const x of side?[16]:[8.5,15.5]){
        r(x-2.5,9,5,4,skin);
        r(x-1.75,8,3.5,.75,hairD);
        r(x-1.5,8.75,3,.5,outline);r(x-1.5,12.75,3,.5,outline);
        for(const sign of [-1,1]){
          r(x+sign*2.25-.25,9.75,.5,2.5,outline);
          for(const y of [9.25,12.25])r(x+sign*1.75-.25,y,.5,.5,outline);
        }
        r(x-1.75,10,3.5,1.75,"#fff5e9");
        const pupil=x+(side?.5:x<10?.25:-.25);
        r(pupil-1,9.75,2,2.25,L.eyes || "#71432b");r(pupil-.75,10,1.5,1.75,"#211a19");
        r(pupil-.5,10,.5,.5,"#fff");r(x-1.5,9.5,.75,.5,"#fff");
        if(L.blink){r(x-1.75,9.5,3.5,2.75,skin);r(x-1.5,11,3,.5,hairD);}
      }
      if(side)r(12,10,2,.5,outline);
      else{
        r(11,10,2,1,skin);r(11,10.25,2,.5,outline);
        r(11.5,11,.5,1.5,skinL);
        if(!L.speaking && !L.friendlySmile){
          r(9,14,6,2,skin);r(10,15.25,4,.5,"#8c4c3e");
          for(const x of [9.5,14])r(x,14.75,.5,.5,"#8c4c3e");
          r(10.75,15.75,2.5,.25,"#d2897b");
        }
      }
    }
    if(L.western){
      r(side?8:5,32,side?9:14,1,"#512c1a");
      if(dir!=="up")r(side?15:11,31.5,2,2,"#d7af61");
      for(const [x,lift] of side?[[10+sw,0],[11-sw,0]]:[[7,sw>0?1:0],[13,sw<0?1:0]]){
        r(x,34,1,6,"#567ca5");r(x,39-lift,5,1,"#7792ab");
        r(x,40-lift,5,4,"#784428");r(x+1,40-lift,1,3,"#bd8051");
        r(x-1,43-lift,side?9:7,2,"#99582e");r(x-1,44-lift,side?9:7,1,"#35251c");
        r(x,45-lift,3,1,"#241a19");
      }
    }
    if(L.shorts){
      // Gym shorts stop above the knee.
      const l1=sw>0?1:0,l2=sw<0?1:0;
      if(!side){r(7,38,5,4-l1,skin);r(13,38,5,4-l2,skin);r(7,38,5,1,skinD);r(13,38,5,1,skinD);}
      else{r(10+sw,38,4,4,skinD);r(11-sw,38,4,4,skin);}
    }
    if(L.chestPrint&&!L.vest&&dir!=="up"){
      // A small chest logo on the gym tees.
      if(!side){r(13,22,4,1,L.chestPrint);r(14,23,2,1,L.chestPrint);}
      else r(13,22,3,2,L.chestPrint);
    }
    if(L.socks&&L.shorts){
      // Crew socks above the shoe, with the red and blue Kirkland stripes.
      const [sock,a,b]=L.socks,l1=sw>0?1:0,l2=sw<0?1:0;
      if(!side)for(const [x,l] of [[7,l1],[13,l2]]){r(x,39-l,5,3,sock);r(x,39-l,5,.5,a);r(x,40-l,5,.5,b);}
      else for(const x of [10+sw,11-sw]){r(x,39,4,3,sock);r(x,39,4,.5,a);r(x,40,4,.5,b);}
    }
    if(L.sneakerTrim){
      // Low-top leather court shoes: white upper, red toe and heel, blue side stripe, white sole.
      const [red,blue]=L.sneakerTrim,l1=sw>0?1:0,l2=sw<0?1:0;
      if(!side){
        for(const [x,l] of [[6,l1],[13,l2]]){
          r(x,42-l,6,3,L.shoes);r(x,44-l,6,1,"#cfccc3");r(x+1,42-l,4,1,red);r(x,43-l,6,.6,blue);r(x+2,42-l,2,.5,"#2a2c31");
        }
      }else{
        for(const x of [10+sw,11-sw]){
          r(x,42,7,3,L.shoes);r(x,44,7,1,"#cfccc3");r(x,42,2,2,red);r(x+5,43,2,1,red);r(x+2,43,3,.6,blue);r(x+2,42,2,.5,"#2a2c31");
        }
      }
    }
    if(L.dressShoes){
      // Polished suit shoes with a shine on the toe and a dark leather belt.
      const l1=sw>0?1:0,l2=sw<0?1:0;
      if(!side){
        for(const [x,l] of [[6,l1],[13,l2]]){r(x,42-l,6,3,"#0c0c0f");r(x,44-l,6,1,"#2b1d15");r(x+1,42-l,2,1,"#c9d2dc");}
        r(4,31,16,2,"#1b1714");if(dir==="down")r(11,31,2,2,"#c9b06a");
      }else{
        for(const x of [10+sw,11-sw]){r(x,42,7,3,"#0c0c0f");r(x,44,7,1,"#2b1d15");r(x+4,42,2,1,"#c9d2dc");}
        r(8,31,9,2,"#1b1714");
      }
    }
    if(L.pushingCarts&&side){
      r(10,21,6,8,shirt);r(12,23,9,4,shirt);
      r(12,26,9,1,shirtD);r(13,24,7,.5,shirtL);
      r(20,23,4,4,skin);r(19,23,2,4,"#9ba6b2");r(19,24,2,2,"#303b47");
    }else if(L.casio){
      const x=side?11+sw*2:dir==="up"?2:19, y=side?29:dir==="up"?29+sw:29-sw;
      r(x-1,y,5,2,"#818a94");r(x,y-1,3,3,"#e1e4e5");r(x,y,3,1,"#334247");
    }
    if(L.sweptFade){
      const fade="#58433b";
      if(side){
        // Taper down to the ear and leave the temple clear.
        r(6,7,6,2,fade);r(6,9,5,3,skinDD);
        r(6,12,5,3,skinD);r(7,14,4,1,skin);
        r(10,10,2,3,skin);r(11,10.5,1,1.5,skinDD);
      }else if(dir==="up"){
        r(4,9,16,3,fade);r(4,12,16,1,skinDD);
        r(5,13,14,2,skinDD);r(5,15,14,1,skinD);
      }else{
        r(6,6,12,1,skin);
        for(const x of [4,18]){
          r(x,6,2,2,fade);r(x,8,2,2,skinDD);r(x,10,2,1,skinD);
        }
      }
      for(const x of [8,11,14]){
        r(x,2,2,.5,"#475052");r(x-1,2.5,1,1,hairL);
        r(x-2,3.5,1,1,hairL);
      }
    }
    if(L.fringe && dir!=="up"){
      const start=side?12:6;
      r(start,5,18-start,1,hair);
      for(let x=start;x<18;x+=2){
        r(x,6,1.5,x%4?1.5:1,hair);r(x+.5,4,.5,2,hairL);
      }
    }
    if(L.hoops && dir!=="up"){
      for(const x of side?[11]:[4,19]){
        r(x,12,1,2,"#ca8a35");r(x,13,1,.75,"#ffe39a");
      }
    }
    if(L.freckles && dir!=="up"){
      for(const x of side?[14,15,16]:[7,8,9,14,15,16])r(x,12.75+(x%2)*.5,.5,.5,skinDD);
    }
    if(L.moustache && dir!=="up"){
      r(side?15:9,13.5,side?4:6,1,hair);
      r(side?14:8,14,1,1,hairD);
      if(!side)r(15,14,1,1,hairD);
    }
    if(L.goatee && dir!=="up"){
      const x=side?15.5:12;
      if(side)r(15,13.5,4,.75,hair);
      else{
        r(8.5,13.5,3,.75,hair);r(12.5,13.5,3,.75,hair);
      }
      r(x-2.5,16.5,5,1,hair);r(x-1.5,17.5,3,1,hairD);
      if(!L.speaking)r(x-1,16,2,.5,hair);
    }
    if(L.lanyard && L.badge){
      if(dir==="up")r(9,19,6,1,L.lanyard);
      else if(side){
        r(15,19,1,3,L.lanyard);r(16,22,1,4,L.lanyard);
        r(16,26,2,4,"#fff7eb");r(16,27,2,1,"#c0392b");
      }else{
        for(const sign of [-1,1]){
          for(let i=0;i<4;i++)r(11.5+sign*(3.5-i),19+2*i,1,2,L.lanyard);
        }
        r(9,27,6,4,"#fff7eb");r(9,27,6,1,"#c0392b");
        r(9.5,28.5,1.5,2,"#6289ac");r(12,29,2,1,outline);
      }
    }
    if(L.chain && dir!=="up"){
      for(const sign of side?[1]:[-1,1]){
        for(let i=0;i<4;i++)r(11.5+sign*(4-i),19+i,1,1.5,L.chain);
      }
      r(11,23,2,1,"#fff0ac");
    }
    if(L.wristwatch && dir!=="right"){
      const back=dir==="up";
      const x=side?11+sw*2:back?2:19, y=side?29:back?29+sw:29-sw;
      r(x-.5,y,4,2,L.wristwatch);r(x,y-.5,3,3,L.wristwatch);
      r(x+.5,y,2,2,"#465052");r(x+1,y,.5,1.5,"#efeee6");
    }
    if(L.peachFuzz&&dir!=="up"){
      for(const x of side?[16,18]:[10,12,13])r(x,14,.5,.75,"rgba(83,48,28,.42)");
    }
    return c;
  }

  // fx, fy = the spot between their feet. dir = "up" | "down" | "left" | "right". frame 0-3 = walk cycle.
  function person(g, fx, fy, dir, frame, L){
    // Reflections and display scale do not change the cached drawing.
    const {floorLight,widthScale,heightScale,...art}=L;
    const key = dir + frame + JSON.stringify(art);
    let img = cache.get(key);
    if (!img){
      if(cache.size>=320)cache.delete(cache.keys().next().value);
      img=build(dir,frame,L);cache.set(key,img);
    }
    const sx=L.widthScale || 1, sy=L.heightScale || 1;
    if(L.floorLight){
      g.save();g.translate(fx,fy);g.scale(sx,sy);
      g.globalAlpha*=.13;
      g.save();g.transform(1,0,0,-.38,0,0);g.drawImage(img,-16,-52,OW,OH);g.restore();
      g.globalAlpha*=1.8;g.fillStyle="#102034";
      g.beginPath();g.ellipse(L.floorLight*6,3,12,4,L.floorLight*.3,0,7);g.fill();g.restore();
    }
    g.drawImage(img, Math.round(fx)-16*sx, Math.round(fy)-52*sy, OW*sx, OH*sy);
  }

  function nameTag(g, text, x, y, color = "rgba(21,32,41,.79)"){
    g.save();
    g.font = "600 11px Arial, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    const w=Math.ceil(g.measureText(text).width)+8;
    g.fillStyle=color;
    g.fillRect(Math.round(x-w/2),Math.round(y)-7,w,15);
    g.fillStyle="#fff";g.fillText(text,Math.round(x),Math.round(y)+1);
    g.restore();
  }

  // Thought bubble: rounded cloud with a trail of little puffs down to the head.
  function thought(g, text, x, y){
    g.font = '12px "Silkscreen", monospace'; g.textAlign = "center"; g.textBaseline = "middle";
    const words = text.split(" "), lines = [];
    for (const w of words){
      const cur = lines[lines.length - 1];
      if (cur && g.measureText(cur + " " + w).width <= 170) lines[lines.length - 1] = cur + " " + w;
      else lines.push(w);
    }
    const lh = 15, w = Math.ceil(Math.max(...lines.map(l => g.measureText(l).width))) + 16, h = lines.length * lh + 10;
    const bx = Math.round(x - w/2), by = Math.round(y - 22 - h);
    g.fillStyle = "#16171c";
    g.beginPath(); g.roundRect(bx - 2, by - 2, w + 4, h + 4, 10); g.fill();
    [[x + 6, y - 14, 5], [x + 1, y - 5, 3]].forEach(([px, py, r]) => { g.beginPath(); g.arc(px, py, r + 2, 0, Math.PI*2); g.fill(); });
    g.fillStyle = "#ffffff";
    g.beginPath(); g.roundRect(bx, by, w, h, 8); g.fill();
    [[x + 6, y - 14, 5], [x + 1, y - 5, 3]].forEach(([px, py, r]) => { g.beginPath(); g.arc(px, py, r, 0, Math.PI*2); g.fill(); });
    g.fillStyle = "#3a3c44";
    lines.forEach((l, i) => g.fillText(l, Math.round(x), by + 5 + lh/2 + i * lh + 1));
  }

  // Forklift around a ground point (x, y), drawn in two layers so the driver
  // sits between them: "back" goes under the driver, "front" over his legs.
  // lit = the red light on the roof is flashing on (only while it's being driven).
  function forklift(g, x, y, dir, layer, lit = false){
    x = Math.round(x); y = Math.round(y);
    const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
    const Y = "#f2b33d", YL = "#ffd27a", YD = "#d39a2a", YDD = "#a8741a", STEEL = "#3a3f48", FORK = "#8d939c", TIRE = "#17181c";
    const wheel = (cx, cy) => { g.fillStyle = TIRE; g.beginPath(); g.arc(cx, cy, 6, 0, Math.PI*2); g.fill(); R(cx - 2, cy - 2, 4, 4, "#6b717b"); };
    const roof = (a, w) => {
      R(a, y - 66, w, 5, STEEL); R(a, y - 66, w, 1, "#59606d"); for (let i = a + 6; i < a + w - 3; i += 6) R(i, y - 65, 1, 3, "#23272e");
      const bx = a + Math.floor(w / 2) - 3;                                   // red warning light on top
      if (lit){ g.fillStyle = "rgba(255,60,48,.35)"; g.beginPath(); g.arc(bx + 3, y - 73, 11, 0, Math.PI*2); g.fill(); }
      R(bx - 1, y - 69, 8, 3, "#23272e");
      R(bx, y - 76, 6, 7, lit ? "#ff3b30" : "#7a201c"); R(bx + 1, y - 75, 2, 2, lit ? "#ffd0c8" : "#a8443c");
    };
    if (dir === "left" || dir === "right"){
      g.save();
      if (dir === "left"){ g.translate(x * 2, 0); g.scale(-1, 1); }
      if (layer === "back"){
        R(x - 28, y - 3, 74, 7, "rgba(0,0,0,.2)");
        R(x - 17, y - 62, 3, 46, STEEL); R(x + 12, y - 62, 3, 46, STEEL);          // far guard posts
        R(x - 28, y - 30, 14, 28, YD); R(x - 28, y - 30, 14, 3, Y);              // counterweight
        R(x - 16, y - 24, 36, 22, Y); R(x - 16, y - 24, 36, 3, YL);              // body
        R(x - 11, y - 32, 10, 12, "#22252b");                                     // seat back
        R(x + 20, y - 70, 6, 70, STEEL); R(x + 21, y - 70, 1, 70, "#59606d");    // mast
        R(x + 26, y - 22, 3, 21, "#2c3038"); R(x + 26, y - 4, 22, 3, FORK);      // carriage + forks
        R(x + 26, y - 1, 22, 1, "#5d636b");
      } else {
        R(x - 20, y - 18, 40, 15, Y); R(x - 20, y - 18, 40, 2, YL); R(x - 20, y - 5, 40, 2, YDD);
        R(x - 6, y - 15, 14, 3, "#2a2d33");                                       // step
        R(x - 27, y - 24, 3, 4, "#e2453a");                                       // tail light
        wheel(x - 15, y - 2); wheel(x + 13, y - 2);
        R(x - 17, y - 62, 3, 44, "#2c3038"); R(x + 12, y - 62, 3, 44, "#2c3038"); // near guard posts
        roof(x - 19, 36);
        R(x + 17, y - 30, 3, 8, "#2c3038"); R(x + 15, y - 34, 6, 4, "#16171c");  // steering wheel
      }
      g.restore();
      return;
    }
    const up = dir === "up";
    if (layer === "back"){
      R(x - 24, y - 2, 48, 7, "rgba(0,0,0,.2)");
      if (up){
        R(x - 16, y - 76, 5, 46, STEEL); R(x + 11, y - 76, 5, 46, STEEL);       // mast (ahead, behind driver)
        R(x - 16, y - 76, 32, 4, STEEL); R(x - 16, y - 56, 32, 3, STEEL);
        R(x - 13, y - 50, 5, 18, FORK); R(x + 8, y - 50, 5, 18, FORK);           // forks
        R(x - 13, y - 50, 5, 2, "#b9bfc7"); R(x + 8, y - 50, 5, 2, "#b9bfc7");
        wheel(x - 20, y - 28); wheel(x + 20, y - 28);
        R(x - 18, y - 62, 3, 30, "#2c3038"); R(x + 15, y - 62, 3, 30, "#2c3038"); // front guard posts
        R(x - 19, y - 34, 38, 34, Y); R(x - 19, y - 34, 38, 3, YL);
        R(x - 9, y - 30, 18, 12, "#22252b");                                      // seat
      } else {
        R(x - 18, y - 62, 3, 30, "#2c3038"); R(x + 15, y - 62, 3, 30, "#2c3038"); // rear guard posts
        wheel(x - 20, y - 28); wheel(x + 20, y - 28);
        R(x - 19, y - 36, 38, 14, YD); R(x - 19, y - 36, 38, 3, Y);              // counterweight
        R(x - 19, y - 24, 38, 26, Y); R(x - 19, y - 24, 38, 2, YL);
        R(x - 9, y - 32, 18, 12, "#22252b");                                      // seat back
      }
    } else if (up){
      R(x - 19, y - 20, 38, 22, YD); R(x - 19, y - 20, 38, 3, Y); R(x - 19, y - 1, 38, 3, YDD);   // counterweight
      R(x - 17, y - 14, 4, 3, "#e2453a"); R(x + 13, y - 14, 4, 3, "#e2453a");                      // tail lights
      wheel(x - 20, y - 3); wheel(x + 20, y - 3);
      R(x - 18, y - 62, 3, 44, "#2c3038"); R(x + 15, y - 62, 3, 44, "#2c3038");                    // rear guard posts
      roof(x - 20, 40);
    } else {
      R(x - 19, y - 16, 38, 14, Y); R(x - 19, y - 16, 38, 2, YL); R(x - 19, y - 4, 38, 2, YDD);   // dash
      R(x - 6, y - 20, 12, 3, "#16171c");                                                          // steering wheel
      wheel(x - 20, y - 3); wheel(x + 20, y - 3);
      R(x - 18, y - 70, 5, 72, STEEL); R(x + 13, y - 70, 5, 72, STEEL); R(x - 18, y - 70, 36, 4, STEEL);   // mast in front
      R(x - 18, y - 2, 36, 5, "#2c3038");                                                          // carriage
      R(x - 13, y + 2, 5, 16, FORK); R(x + 8, y + 2, 5, 16, FORK);                                // forks toward camera
      R(x - 13, y + 16, 5, 2, "#b9bfc7"); R(x + 8, y + 16, 5, 2, "#b9bfc7");
      roof(x - 20, 40);
    }
  }

  function steam(g, x, y, t){
    x = Math.round(x); y = Math.round(y);
    for (let i = 0; i < 2; i++){
      const side = i === 0 ? -1 : 1, ph = (t * 1.6 + i * .5) % 1;
      const sx = x + side * (12 + Math.round(ph * 8)), sy = y - 44 - Math.round(ph * 18);
      g.globalAlpha = 1 - ph;
      g.fillStyle = "#f3f3f3"; g.fillRect(sx - 4, sy - 2, 8, 6); g.fillRect(sx - 2, sy - 4, 4, 10);
      g.globalAlpha = 1;
    }
    g.fillStyle = "#d8352a";
    const ax = x + 12, ay = y - 46;
    [[0,0,2,4],[6,0,2,4],[0,6,2,4],[6,6,2,4],[-2,2,4,2],[6,2,4,2],[-2,6,4,2],[6,6,4,2]].forEach(([a,b,w,h]) => g.fillRect(ax + a, ay + b, w, h));
  }

  // A little hot dog (used on the menu board, over the counter, and in the HUD)
  function hotdog(g, x, y, s = 2){
    const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a*s, y + b*s, w*s, h*s); };
    R(0, 2, 14, 4, "#e2b46a"); R(1, 1, 12, 1, "#f0c884"); R(0, 5, 14, 1, "#b88a44");     // bun
    R(-1, 2, 16, 2, "#c4422f"); R(-1, 2, 16, 1, "#e0634f");                               // sausage
    R(2, 2, 2, 1, "#f2d24a"); R(6, 3, 2, 1, "#f2d24a"); R(10, 2, 2, 1, "#f2d24a");       // mustard
  }

  // White energy-drink can used by the employee break-room station.
  function energyDrink(g, x, y, s = 2){
    const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a*s, y + b*s, w*s, h*s); };
    R(1, 1, 7, 13, "#f5f5ef"); R(2, 0, 5, 1, "#aeb8ba"); R(2, 14, 5, 1, "#8e999c");
    R(1, 3, 1, 9, "#cbd2d1"); R(7, 3, 1, 9, "#a9b3b5");
    // Black M with three neon-green claw marks.
    R(3, 4, 1, 7, "#1f2528"); R(5, 4, 1, 7, "#1f2528"); R(4, 6, 1, 3, "#1f2528");
    R(2, 4, 1, 5, "#72b52f"); R(4, 3, 1, 5, "#72b52f"); R(6, 4, 1, 5, "#72b52f");
  }

  function rackNumber(g, text, cx, cy){
    // Coordinates mark the attachment on the rack. Raise the placard
    // above the stock on a green steel upright, like the warehouse signs.
    const x=Math.round(cx*TS), y=Math.round(cy*TS)-44;
    const postX=x+(Number(text)%2?-10:10);
    g.fillStyle="#3d6454";g.fillRect(postX-2,y+8,5,39);
    g.fillStyle="#8aaa87";g.fillRect(postX-2,y+8,1,39);
    for(let bolt=0;bolt<4;bolt++){
      g.fillStyle="#243f35";g.fillRect(postX,y+14+bolt*8,1,2);
    }
    g.fillStyle="#6d8976";g.fillRect(Math.min(x,postX),y+7,Math.abs(x-postX)+2,3);
    g.fillStyle="rgba(0,0,0,.2)";g.fillRect(x-14,y-9,31,23);
    g.fillStyle="#b9c2b7";g.fillRect(x-16,y-12,32,24);
    g.fillStyle="#fffdf1";g.fillRect(x-15,y-11,30,22);
    g.font="bold 15px Arial, sans-serif";
    g.textAlign="center";g.textBaseline="middle";
    g.fillStyle="#c22d23";g.fillText(text,x,y+1);
  }

  return { person, nameTag, thought, forklift, steam, rackNumber, hotdog, energyDrink, W, H };
})();
