// Andrew Cassis supervises the front end.
// Appearance is a placeholder until a reference is provided.
Game.addCharacter({
  name: "Andrew Cassis",
  role: "Front end supervisor",
  position: { x: 95, y: 43, facing: "right" },
  look: {
    ...Outfit.supervisor, hair: Colors.hair[0], skin: Colors.skin[1],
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
