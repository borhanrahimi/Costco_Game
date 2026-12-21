// Millie works in the office.
// Appearance is a placeholder until a reference is provided.
Game.addCharacter({
  name: "Millie",
  role: "Office",
  position: { x: 115, y: 36, facing: "right" },
  look: {
    ...Outfit.manager, hair: Colors.hair[4], skin: Colors.skin[1], longHair: true,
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
