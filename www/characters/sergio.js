// Sergio runs Optical from behind the counter.
Game.addCharacter({
  name: "Sergio",
  role: "Optical",
  portrait: "characters/portraits/sergio-64.png",
  portraitLarge: "characters/portraits/sergio-128.png",
  position: { x: 100, y: 21, facing: "up" },
  look: {
    ...Outfit.staff, hair: Colors.hair[3], skin: Colors.skin[2], glasses: true, moustache: true,
    sideSwept: true,
  },
  voice: { pitch: 300, wave: "triangle" },
  conversation: [
    { who: "Preston", text: "Sergio! How's Optical?" },
    { who: "Sergio", text: "Clear as day, my friend. Want me to check those frames?" },
    { who: "Preston", text: "They're fine. I just can't see the pallets." },
    { who: "Sergio", text: "That's not the glasses. That's the forklift." },
  ],
  nameTag: true,
  wander: false,
  interactionRange: 120,
});
