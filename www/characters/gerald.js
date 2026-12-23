// Gerald runs Electronics (Hardlines).
Game.addCharacter({
  name: "Gerald",
  role: "Hardlines",
  portrait: "characters/portraits/gerald-64.png",
  portraitLarge: "characters/portraits/gerald-128.png",
  position: { x: 94, y: 78, facing: "up" },
  look: {
    ...Outfit.staff, hair: "#c6b9ae", skin: Colors.skin[4], bald: true, beard: true,
    headWidthScale: .94,
  },
  voice: { pitch: 240, wave: "triangle" },
  conversation: [
    { who: "Preston", text: "Gerald! What's good in Hardlines?" },
    { who: "Gerald", text: "New TVs just came in. Help me move them before close?" },
    { who: "Preston", text: "With the forklift?" },
    { who: "Gerald", text: "Not inside the store, Preston!" },
  ],
  nameTag: true,
  wander: false,
});
