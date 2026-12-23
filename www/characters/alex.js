// Alex (Short Alex) keeps the food court tables clean.
Game.addCharacter({
  name: "Alex",
  role: "Food court",
  portrait: "characters/portraits/alex-64.png",
  portraitLarge: "characters/portraits/alex-128.png",
  position: { x: 110, y: 55, facing: "up" },
  look: {
    ...Outfit.kitchen, hair: Colors.hair[0], skin: Colors.skin[3], heightScale: .86, widthScale: .96,
    headWidthScale: .86, friendlySmile: true,
  },
  voice: { pitch: 360, wave: "square" },
  conversation: [
    { who: "Preston", text: "What's up, Alex?" },
    { who: "Alex", text: "Bro, the hot dog line hasn't stopped since ten." },
    { who: "Preston", text: "Save me one?" },
    { who: "Alex", text: "Ticket like everybody else, Preston." },
  ],
  nameTag: true,
  wander: false,
});
