// Andrew Smith checks receipts at the exit door.
Game.addCharacter({
  name: "Andrew Smith",
  role: "Exit door",
  portrait: "characters/portraits/andrew-smith-64.png",
  portraitLarge: "characters/portraits/andrew-smith-128.png",
  position: { x: 117, y: 79, facing: "down" },
  look: {
    ...Outfit.staff, hair: Colors.hair[3], skin: Colors.skin[2],
    fringe: true, headWidthScale: .95, thickBrows: true,
  },
  voice: { pitch: 380, wave: "triangle" },
  conversation: [
    { who: "Preston", text: "Andrew! How's the door?" },
    { who: "Andrew Smith", text: "Receipt, sir." },
    { who: "Preston", text: "Bro, I work here." },
    { who: "Andrew Smith", text: "Receipt, sir." },
  ],
  nameTag: true,
  wander: false,
});
