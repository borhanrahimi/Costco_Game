// Leslie works at the second office desk.
// Appearance is a placeholder until a reference is provided.
Game.addCharacter({
  name: "Leslie",
  role: "Office",
  position: { x: 117, y: 38, facing: "left" },
  look: {
    ...Outfit.manager, hair: Colors.hair[0], skin: Colors.skin[2], longHair: true,
  },
  voice: { pitch: 340, wave: "square" },
  conversation: [
    { who: "Preston", text: "Hey Leslie, is my schedule up?" },
    { who: "Leslie", text: "Posted by the time clock, like always." },
    { who: "Preston", text: "Am I closing again?" },
    { who: "Leslie", text: "You're always closing, Preston." },
  ],
  nameTag: true,
  wander: false,
  interactionRange: 90,
});
