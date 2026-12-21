// Lisette drives a forklift on night merch.
// Appearance is a placeholder until a reference is provided.
Game.addCharacter({
  name: "Lisette",
  role: "Night merch",
  position: { x: 5, y: 64, facing: "right" },
  look: {
    ...Outfit.forklift, hair: Colors.hair[3], skin: Colors.skin[3], longHair: true,
  },
  voice: { pitch: 500, wave: "square" },
  conversation: [
    { who: "Preston", text: "Hey Lisette." },
    { who: "Lisette", text: "Hey. Don't park your pallet jack in my lane tonight." },
    { who: "Preston", text: "That was one time!" },
    { who: "Lisette", text: "One time too many." },
  ],
  nameTag: true,
  wander: false,
});
