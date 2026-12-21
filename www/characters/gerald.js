// Gerald runs Electronics (Hardlines).
// Appearance is a placeholder until a reference is provided.
Game.addCharacter({
  name: "Gerald",
  role: "Hardlines",
  position: { x: 94, y: 78, facing: "up" },
  look: {
    ...Outfit.staff, hair: Colors.hair[5], skin: Colors.skin[4], bald: true, beard: true,
  },
  voice: { pitch: 240, wave: "triangle" },
  conversation: [
    { who: "Preston", text: "Gerald! What's good in Hardlines?" },
    { who: "Gerald", text: "New TVs just came in. Help me move them before close?" },
    { who: "Preston", text: "With the forklift?" },
    { who: "Gerald", text: "Not inside the store, Preston!" },
  ],
  nameTag: true,
  wander: false,
});
