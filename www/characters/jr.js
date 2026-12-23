// JR stays in the night-merch restroom at the south end of Receiving.
Game.addCharacter({
  name: "JR",
  role: "On break",
  portrait: "characters/portraits/jr-64.png",
  portraitLarge: "characters/portraits/jr-128.png",
  position: { x: 5, y: 83, facing: "right" },
  look: {
    ...Outfit.staff, skin:"#f1c6a5", hair:"#754c32", shirt:"#334e6a",
    headWidthScale: .92, quiff: true,
    heightScale:1.43, widthScale:1.62, badge:true,
  },
  wander: false, resumeFacing: true,
  conversation: [
    "Occupied!",
    { who:"Preston", text:"JR? You were in here when I clocked in." },
    "And you still haven’t learned to knock."
  ]
});
