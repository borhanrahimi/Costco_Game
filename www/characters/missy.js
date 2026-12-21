// Missy works the Member Pick Up counter.
// Appearance is a placeholder until a reference is provided.
Game.addCharacter({
  name: "Missy",
  role: "MPU",
  position: { x: 117, y: 44, facing: "left" },
  look: {
    ...Outfit.staff, hair: Colors.hair[2], skin: Colors.skin[0], longHair: true,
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
