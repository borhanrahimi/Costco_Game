// characters/borhan.js — Borhan (Cashier, register 3)
// The staff portrait uses the team uniform. On shift he wears his red polo.

Game.addCharacter({
  name: "Borhan",
  role: "Cashier",
  employeeSince: 2021,
  portrait: "characters/portraits/borhan-64.png",
  portraitLarge: "characters/portraits/borhan-128.png",
  // Stand beyond Register 3's scanner end, clear of the conveyor artwork.
  position: { x: 99, y: 39, facing: "left" },

  look: {
    ...Outfit.staff,
    headWidthScale: .9, friendlySmile: true,
    hair: "#211c1d", skin: "#c58b68", eyes: "#402d25",
    quiff: true, sweptFade: true,
    glasses: true, roundGlasses: true,
    moustache: true, beard: true, trimmedBeard: true,
    vest: null, shirt: "#9b1934", collared: true,
    lanyard: "#24222e",
    badge: true,
  },

  voice: { pitch: 520, wave: "square" },

  conversation: [
  { who: "Preston", text: "What's up, bald dude?!" },
  { who: "Borhan", text: "What's up, TORTA LOVER?!" },
  { who: "Preston", text: "Nigga, I love tortas! I could eat them every day!" },
  { who: "Borhan", text: "Yeah, I can tell. I could smell you from the parking lot." },
  { who: "Preston", text: "Man, STFU!" },
  {who: "Borhan", text: "Nigga, you spend your entire Costco paycheck on YoungLA and tortas." },
  { who: "Preston", text: "It's called having priorities, Nigga." },
  { who: "Borhan", text: "YoungLA on the outside, torta on the inside." },
  { who: "Preston", text: "SHUT UP, BALD ASS NIGGA!" },
  { who: "Borhan", text: "Relax, Mr. YoungLA. Your torta is getting cold." },
  { who: "Preston", text: "I'm done with you, Nigga." },
  { who: "Borhan", text: "Thank you for shopping at Costco!" },
],
  nameTag: true,
  wander: false,
  angry: false,
});
