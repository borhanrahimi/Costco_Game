// Ghetto David checks membership cards at the entrance.
// Appearance is a placeholder until a reference is provided.
Game.addCharacter({
  name: "Ghetto David",
  role: "Entrance",
  position: { x: 110, y: 84, facing: "down" },
  look: {
    ...Outfit.staff, hair: Colors.hair[3], skin: Colors.skin[4], cap: "#1d1d22", stubble: true,
  },
  voice: { pitch: 300, wave: "square" },
  conversation: [
    { who: "Preston", text: "David! What's up, man?" },
    { who: "Ghetto David", text: "Card, please. Executive or Gold Star?" },
    { who: "Preston", text: "It's me, bro!" },
    { who: "Ghetto David", text: "Rules are rules. No card, no Costco." },
  ],
  nameTag: true,
  wander: false,
});
