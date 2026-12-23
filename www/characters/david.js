// Ghetto David checks membership cards at the entrance.
Game.addCharacter({
  name: "Ghetto David",
  role: "Entrance",
  portrait: "characters/portraits/david-64.png",
  portraitLarge: "characters/portraits/david-128.png",
  position: { x: 110, y: 84, facing: "down" },
  look: {
    ...Outfit.staff, hair: Colors.hair[3], skin: Colors.skin[4], cap: "#1d1d22",
    beard: true, friendlySmile: true, headWidthScale: .95,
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
