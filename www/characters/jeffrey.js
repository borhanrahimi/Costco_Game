// Jeffrey works in the office.
Game.addCharacter({
  name: "Jeffrey",
  role: "Office",
  portrait: "characters/portraits/jeffrey-64.png",
  portraitLarge: "characters/portraits/jeffrey-128.png",
  position: { x: 114, y: 31, facing: "down" },
  look: {
    ...Outfit.manager, hair: Colors.hair[5], skin: Colors.skin[0], glasses: true,
    sideSwept: true, eyes: "#50758c", friendlySmile: true,
  },
  voice: { pitch: 520, wave: "triangle" },
  conversation: [
    { who: "Preston", text: "Hey Jeffrey." },
    { who: "Jeffrey", text: "Preston. Any damages I should know about?" },
    { who: "Preston", text: "Not today." },
    { who: "Jeffrey", text: "That's what I like to hear." },
  ],
  nameTag: true,
  wander: false,
  interactionRange: 90,
});
