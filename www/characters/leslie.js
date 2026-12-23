// Leslie works at the second office desk.
Game.addCharacter({
  name: "Leslie",
  role: "Office",
  portrait: "characters/portraits/leslie-64.png",
  portraitLarge: "characters/portraits/leslie-128.png",
  position: { x: 117, y: 38, facing: "left" },
  look: {
    ...Outfit.manager, hair: Colors.hair[0], skin: Colors.skin[2], longHair: true,
    fringe: true, lips: "#b05d55",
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
