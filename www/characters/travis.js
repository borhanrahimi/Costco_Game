// Travis drives a forklift on night merch.
Game.addCharacter({
  name: "Travis",
  role: "Night merch",
  portrait: "characters/portraits/travis-64.png",
  portraitLarge: "characters/portraits/travis-128.png",
  position: { x: 10, y: 64, facing: "left" },
  look: {
    ...Outfit.forklift, hair: Colors.hair[1], skin: Colors.skin[1], cap: "#2b2f36", stubble: true,
    eyes: "#517891", moustache: true,
  },
  voice: { pitch: 280, wave: "triangle" },
  conversation: [
    { who: "Preston", text: "Travis! You're here early." },
    { who: "Travis", text: "Night merch, bro. Gotta charge the forklift before the freight drops." },
    { who: "Preston", text: "How many pallets tonight?" },
    { who: "Travis", text: "Too many. Lisette's taking half." },
  ],
  nameTag: true,
  wander: false,
});
