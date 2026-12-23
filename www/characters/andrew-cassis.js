// Andrew Cassis supervises the front end.
Game.addCharacter({
  name: "Andrew Cassis",
  role: "Front end supervisor",
  portrait: "characters/portraits/andrew-cassis-64.png",
  portraitLarge: "characters/portraits/andrew-cassis-128.png",
  position: { x: 95, y: 43, facing: "right" },
  look: {
    ...Outfit.supervisor, hair: Colors.hair[0], skin: Colors.skin[1],
    quiff: true, thickBrows: true, friendlySmile: true,
  },
  voice: { pitch: 320, wave: "square" },
  conversation: [
    { who: "Preston", text: "Andrew, you need anything?" },
    { who: "Andrew Cassis", text: "Yeah. Carts. Lots of carts." },
    { who: "Preston", text: "How many?" },
    { who: "Andrew Cassis", text: "All of them, Preston. The front end is empty." },
  ],
  nameTag: true,
  wander: false,
});
