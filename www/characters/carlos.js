// characters/carlos.js — Carlos (Cashier, register 4)
// Matched to his photo: medium-length wavy dark brown hair, big smile.
// Short fuse: turns red and steams as soon as you talk to him.

Game.addCharacter({
  name: "Carlos",
  role: "Cashier",
  employeeSince: 2021,
  portrait: "characters/portraits/carlos-64.png",
  portraitLarge: "characters/portraits/carlos-128.png",
  // Register 4, right next to Borhan, same spot past the scanner end.
  position: { x: 99, y: 41, facing: "left" },

  look: {
    ...Outfit.staff,
    headWidthScale: .89, friendlySmile: true, wideSmile: true,
    hair: "#201916", skin: "#c48757", eyes: "#382018",
    thickBrows: true, featheredHair: true,
    shirt: "#192339", collared: true, wristwatch: "#202125",
    badge: true,
  },

  voice: { pitch: 440, wave: "sawtooth" },

  conversation: [
  { who: "Preston", text: "Yo, Carlos!" },
  { who: "Carlos", text: "STFU, BITCH!" },
  { who: "Preston", text: "Damn, bro. I just said hi..." },
  { who: "Carlos", text: "AND THAT'S ALREADY TOO MUCH!" },
  { who: "Preston", text: "Did you skip your run this morning?" },
  { who: "Carlos", text: "I RAN 10 MILES, BITCH!" },
  { who: "Preston", text: "Maybe you should've run 11." },
  { who: "Carlos", text: "YOU'RE PISSING ME OFF!" },
  { who: "Preston", text: "Bro, your face is turning red." },
  { who: "Carlos", text: "GET THE HELL AWAY FROM MY REGISTER!" },
  { who: "Preston", text: "Alright, have a good day, princess." },
  { who: "Carlos", text: "PRESTON!!!" },
],

  nameTag: true,
  wander: false,
  banter: {
  partner: "Borhan",
  line: "Bald-headed Nigga!",
  reply: "Angry little Nigga!",
  angry: true,
},
  angry: true,
});
