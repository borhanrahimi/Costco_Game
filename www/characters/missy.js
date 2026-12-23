// Missy works the Member Pick Up counter.
Game.addCharacter({
  name: "Missy",
  role: "MPU",
  portrait: "characters/portraits/missy-64.png",
  portraitLarge: "characters/portraits/missy-128.png",
  position: { x: 117, y: 44, facing: "left" },
  look: {
    ...Outfit.staff, hair: Colors.hair[2], skin: Colors.skin[0], longHair: true,
    waves: true, fringe: true, eyes: "#527697", friendlySmile: true,
  },
  voice: { pitch: 420, wave: "triangle" },
  conversation: [
    { who: "Preston", text: "Hey Missy, anything for me?" },
    { who: "Missy", text: "Only if you ordered a 98-inch TV." },
    { who: "Preston", text: "I wish." },
    { who: "Missy", text: "Then go collect those carts!" },
  ],
  nameTag: true,
  wander: false,
  interactionRange: 90,
});
