// Mary works at the office desk.
// Appearance is a placeholder until a reference is provided.
Game.addCharacter({
  name: "Mary",
  role: "Office",
  position: { x: 117, y: 33, facing: "left" },
  look: {
    ...Outfit.manager, hair: Colors.hair[1], skin: Colors.skin[1], longHair: true, glasses: true,
  },
  voice: { pitch: 260, wave: "triangle" },
  conversation: [
    { who: "Preston", text: "Morning, Mary." },
    { who: "Mary", text: "Morning, Preston. Did you clock in on time?" },
    { who: "Preston", text: "...Mostly." },
    { who: "Mary", text: "I'll pretend I didn't hear that." },
  ],
  nameTag: true,
  wander: false,
  interactionRange: 90,
});
