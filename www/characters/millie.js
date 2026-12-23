// Millie works in the office.
Game.addCharacter({
  name: "Millie",
  role: "Office",
  portrait: "characters/portraits/millie-64.png",
  portraitLarge: "characters/portraits/millie-128.png",
  position: { x: 115, y: 36, facing: "right" },
  look: {
    ...Outfit.manager, hair: Colors.hair[4], skin: "#ebb192", longHair: true,
    waves: true, freckles: true, eyes: "#507665", friendlySmile: true,
  },
  voice: { pitch: 440, wave: "square" },
  conversation: [
    { who: "Preston", text: "Hi Millie!" },
    { who: "Millie", text: "Hi, sweetie. Need change for a register?" },
    { who: "Preston", text: "Nah, just saying hi." },
    { who: "Millie", text: "Well, hi! Now back to work." },
  ],
  nameTag: true,
  wander: false,
  interactionRange: 90,
});
