// characters/preston.js — THE MAIN CHARACTER (the one you control)
// Matched to his photo: curly brown hair, round black glasses,
// pink striped button-up shirt and his name badge.
// princess

Game.setPlayer({
  name: "Preston",
  role: "Forklift driver",
  employeeSince: 2023,       // shows on his name badge in conversations

  // His face, made from his photo. Shows next to his lines in conversations
  // and on the title screen. (64 x 64 and 128 x 128 pixel art)
  portrait: "characters/portraits/preston-64.png",
  portraitLarge: "characters/portraits/preston-128.png",

  // His little walking sprite in the store.
  look: {
    hair:    "#4a3020",
    skin:    "#e4b598",
    shirt:   "#e2aa9c",     // pink button-up
    stripes: "#f4dcd4",     // white stripes on the shirt
    vest:    null,
    pants:   "#2d3447",
    casio:   true, // Borhan’s gift
    curly:   true,
    glasses: true,
    badge:   true,
  },

  // His voice when he talks in a conversation.
  voice: { pitch: 300, wave: "square" },

  // Random things he thinks to himself while walking around. One pops up
  // over his head every 8–18 seconds. Add or change lines freely.
 thoughts: [
  "I could really go for a torta right now...",
  "Chula! :(",
  "Where's Liset?",
  "Damn, I look sexy today! Yeah, baby!",
  "Do I smell like fish? ...nah.",
  "I'm gonna hit 90 lbs on incline today.",
  "Where's that bald motherfucker?",
  "When's the next YoungLA drop?",
  "I need another pump cover.",
  "Should I buy more YoungLA or save money? YoungLA.",
  "I'm too pretty to be pushing carts.",
  "My Casio looks expensive. Thanks, Borhan.",
  "I wonder if Nick hit chest today.",
  "Let me go piss Carlos off.",
  "I'm just a princess with a forklift license.",
  "One more torta won't hurt.",
],
});
