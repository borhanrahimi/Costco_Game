// wardrobe.js — Preston's closet. Every piece is chosen on its own (top, bottoms, shoes,
// extras), so any shirt goes with any pants and shoes. Outfits are quick full looks.
// YoungLA pieces cost money the first time; after that they're in the closet for free.
window.Wardrobe = (() => {
  const yla = "YoungLA";
  const categories = [
    { id: "top", label: "Tops", base: { shirt: "#e2aa9c", stripes: null, chestPrint: null }, items: [
      { id: "pinkStripes", name: "Pink striped button-up", look: { shirt: "#e2aa9c", stripes: "#f4dcd4" } },
      { id: "blackWestern", name: "Black western shirt", look: { shirt: "#202127" } },
      { id: "navyPolo", name: "Navy polo", look: { shirt: "#203f63" } },
      { id: "creamDress", name: "Cream dress shirt", look: { shirt: "#ece6d4" } },
      { id: "whiteOxford", name: "White oxford", look: { shirt: "#f1f0ea" } },
      { id: "sageTee", name: "Sage gym tee", look: { shirt: "#688487" } },
      { id: "ylaPumpBlack", brand: yla, name: "Pump cover · black", price: 45, look: { shirt: "#1d1e22", chestPrint: "#e9e9e9" } },
      { id: "ylaPumpBone", brand: yla, name: "Pump cover · bone", price: 45, look: { shirt: "#e3dccb", chestPrint: "#2a2a2e" } },
      { id: "ylaCompOlive", brand: yla, name: "Compression tee · olive", price: 40, look: { shirt: "#5a6343", chestPrint: "#e6e2d0" } },
      { id: "ylaTeeMaroon", brand: yla, name: "Oversized tee · maroon", price: 38, look: { shirt: "#6b2230", chestPrint: "#f0d9c4" } },
      { id: "ylaTeeSky", brand: yla, name: "Oversized tee · sky blue", price: 38, look: { shirt: "#8cb8dc", chestPrint: "#ffffff" } },
      { id: "ylaCompCharcoal", brand: yla, name: "Compression tee · charcoal", price: 40, look: { shirt: "#3a3d44", chestPrint: "#c9ced6" } },
    ] },
    { id: "bottom", label: "Bottoms", base: { pants: "#2d3447", shorts: false }, items: [
      { id: "navyTrousers", name: "Navy trousers", look: { pants: "#2d3447" } },
      { id: "jeans", name: "Blue jeans", look: { pants: "#36577e" } },
      { id: "khakis", name: "Khakis", look: { pants: "#b5966d" } },
      { id: "graySlacks", name: "Gray slacks", look: { pants: "#57534c" } },
      { id: "blackJoggers", name: "Black joggers", look: { pants: "#363943" } },
      { id: "ylaJoggers", brand: yla, name: "Joggers · charcoal", price: 58, look: { pants: "#2b2d33" } },
      { id: "ylaShorts", brand: yla, name: "Gym shorts · black", price: 42, look: { pants: "#1c1d21", shorts: true } },
      { id: "ylaShortsGray", brand: yla, name: "Gym shorts · heather gray", price: 42, look: { pants: "#8a8d93", shorts: true } },
    ] },
    { id: "shoes", label: "Shoes", base: { shoes: "#1c1d22", dressShoes: false, cowboyBoots: false, western: false, sneakerTrim: null }, items: [
      { id: "blackSneakers", name: "Black sneakers", look: { shoes: "#1c1d22" } },
      { id: "whiteSneakers", name: "White sneakers", look: { shoes: "#eff1f3" } },
      { id: "suitShoes", name: "Suit shoes", look: { shoes: "#0d0d10", dressShoes: true } },
      { id: "loafers", name: "Brown loafers", look: { shoes: "#503624" } },
      { id: "boots", name: "Cowboy boots", look: { shoes: "#633a23", cowboyBoots: true } },
      { id: "runners", name: "Orange running shoes", look: { shoes: "#f06a2a" } },
      { id: "costcoSneakers", brand: "Kirkland", errand: "sneakers", name: "Kirkland Signature sneakers", look: { shoes: "#f6f6f2", sneakerTrim: ["#c8102e", "#005daa"] } },
    ] },
    { id: "extra", label: "Extras", base: { vest: null, tie: null }, items: [
      { id: "none", name: "Nothing extra", look: {} },
      { id: "sweaterVest", name: "Sweater vest", look: { vest: "#8a6a45" } },
      { id: "tie", name: "Maroon tie", look: { tie: "#6b2737" } },
      { id: "vestTie", name: "Sweater vest + tie", look: { vest: "#8a6a45", tie: "#6b2737" } },
      { id: "navyTie", name: "Navy tie", look: { tie: "#22385c" } },
    ] },
    // Hats and socks start empty; the Kirkland pieces are bought on a Costco errand.
    { id: "hat", label: "Hats", base: { cap: null, capPatch: false }, items: [
      { id: "none", name: "No hat", look: {} },
      { id: "costcoCap", brand: "Kirkland", errand: "cap", name: "Kirkland Signature cap", look: { cap: "#1d3566", capPatch: true } },
    ] },
    { id: "socks", label: "Socks", base: { socks: null }, items: [
      { id: "plain", name: "Plain socks", look: {} },
      { id: "costcoSocks", brand: "Kirkland", errand: "socks", name: "Kirkland Signature athletic socks", look: { socks: ["#f6f6f2", "#c8102e", "#005daa"] } },
    ] },
  ];
  // Full looks. "auto" follows the daily rotation (classic, grandpa, western).
  const presets = [
    { id: "auto", name: "Automatic rotation" },
    { id: "classic", name: "Pink stripes · trousers", pieces: { top: "pinkStripes", bottom: "navyTrousers", shoes: "blackSneakers", extra: "none", badge: true } },
    { id: "grandpa", name: "Grandpa outfit · suit shoes", pieces: { top: "creamDress", bottom: "graySlacks", shoes: "suitShoes", extra: "vestTie", badge: true } },
    { id: "western", name: "Black shirt · jeans & boots", pieces: { top: "blackWestern", bottom: "jeans", shoes: "boots", extra: "none", badge: true } },
    { id: "navy", name: "Navy polo · khakis", pieces: { top: "navyPolo", bottom: "khakis", shoes: "loafers", extra: "none", badge: true } },
    { id: "gym", name: "Gym tee · joggers", pieces: { top: "sageTee", bottom: "blackJoggers", shoes: "whiteSneakers", extra: "none", badge: false } },
    { id: "yla", name: "YoungLA gym fit", brand: yla, pieces: { top: "ylaPumpBlack", bottom: "ylaJoggers", shoes: "whiteSneakers", extra: "none", badge: false } },
  ];
  const find = (cat, id) => categories.find(c => c.id === cat)?.items.find(i => i.id === id);
  const rotation = day => presets.find(p => p.id === ["classic", "grandpa", "western"][day % 3]).pieces;
  // Turn a selection into sprite look options; each category resets its own keys.
  function compose(sel) {
    const look = { badge: sel.badge !== false };
    for (const c of categories) Object.assign(look, c.base, (find(c.id, sel[c.id]) || c.items[0]).look);
    return look;
  }
  // Pieces in a selection that still need to be bought.
  function unpaid(sel, owned) {
    return categories.map(c => find(c.id, sel[c.id])).filter(i => i && i.price && !owned.includes(i.id));
  }
  // Errand pieces can only be worn once Preston has bought them at Costco.
  const locked = (item, owned) => !!item?.errand && !owned.includes(item.id);
  return { categories, presets, find, rotation, compose, unpaid, locked };
})();
