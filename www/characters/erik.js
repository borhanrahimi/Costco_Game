// Erik supervises the front end with a bossy, theatrical delivery.
Game.addCharacter({
  name: "Erik",
  role: "Supervisor",
  portrait: "characters/portraits/erik-64.png",
  portraitLarge: "characters/portraits/erik-128.png",
  position: { x: 96, y: 51, facing: "up" },
  look: {
    ...Outfit.supervisor,
    eyes: "#526c80", headWidthScale: .97,
    hair: "#8a7057", skin: "#edb59d",
    sideSwept: true, friendlySmile: true, collared: true,
    shirt: "#58657b", badge: true,
    commandGesture: true,
    theatricalBoss: true,
  },
  voice: { pitch: 230, wave: "sawtooth" },
  randomCalloutConversation: true,

conversation: [
  { who: "Erik", text: "Get back to work, kidsss!" },
],

callouts: [
  "Get back to work, kidsss!",
  "You're fired!",
  "Nobody runs the front end better than me. Believe me.",
  "Make Costco great again!",
  "These lines are a disaster. A total disaster!",
  "Preston! Less talking, more working! No more tortas!",
  "Borhan! Stop talking to Carlos!",
  "Omar! Where the hell are you going?",
  "Who's running this register? Unbelievable!",
  "We have the best cashiers. Absolutely tremendous. Beautiful cashiers!",
],
  nameTag: true,
  wander: true,
  patrol: [{x:96,y:51},{x:96,y:45}],
  patrolPause: 6,
  walkSpeed: 42,
});
