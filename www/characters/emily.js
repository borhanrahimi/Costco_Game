// Emily is a Mexican employee at the Membership desk.
Game.addCharacter({
  name: "Emily",
  role: "Membership",
  portrait: "characters/portraits/emily-64.png",
  portraitLarge: "characters/portraits/emily-128.png",
  position: { x: 113, y: 72, facing: "left" },
  look: {
    ...Outfit.staff,
    hair: "#30201d", skin: "#d39774", eyes: "#583526",
    longHair: true, waves: true, friendlySmile: true, hoops: true,
    shirt: "#192544", fittedVest: true, collared: true, widthScale: 1.08, headWidthScale: .92,
  },
  voice: { pitch: 410, wave: "triangle" },
  interactionRange: 110,
  conversation: [
    { who: "Emily", text: "Preston, I can retake your membership photo. One condition." },
    { who: "Preston", text: "What’s that?" },
    { who: "Emily", text: "Leave the forklift outside the frame this time." },
    { who: "Preston", text: "But that’s my good side." },
  ],
  nameTag: true,
  wander: false,
});
