// Monique works the Member Pick Up counter beside Missy.
Game.addCharacter({
  name: "Monique",
  role: "MPU",
  portrait: "characters/portraits/monique-64.png",
  portraitLarge: "characters/portraits/monique-128.png",
  position: { x: 116, y: 44, facing: "left" },
  look: {
    ...Outfit.staff, hair: Colors.hair[3], skin: Colors.skin[4], curly: true, longHair: true,
    hoops: true, friendlySmile: true,
  },
  voice: { pitch: 480, wave: "square" },
  conversation: [
    { who: "Preston", text: "Hi Monique!" },
    { who: "Monique", text: "Hey, Preston. You bringing me a cart for this pickup?" },
    { who: "Preston", text: "On it." },
    { who: "Monique", text: "Thank you, baby." },
  ],
  nameTag: true,
  wander: false,
  interactionRange: 90,
});
