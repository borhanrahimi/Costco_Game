// Coworkers talking to each other when Preston walks past. Each pair works close
// together; when Preston is nearby, one of their exchanges plays as speech bubbles.
// Add a new pair with two names that stand within a few steps of each other, then
// list exchanges as [speaker, line] pairs. grandpa: true only plays while Preston
// wears his suit shoes.
window.Chatter = [
  { pair: ["Nick", "Amanda"], exchanges: [
    [["Nick", "Amanda! Did you lift today?"], ["Amanda", "I lift membership cards, Nick."], ["Nick", "Lightweight, baby!"]],
    [["Amanda", "Nick, stop flexing at the members."], ["Nick", "They're asking about Executive!"], ["Amanda", "They're asking where the restroom is."]],
    [["Nick", "These boots are clean today, huh?"], ["Amanda", "It's a Costco, not a rodeo."], ["Nick", "Every day's a rodeo, Amanda."]],
    [["Nick", "Yo, there goes Preston."], ["Amanda", "Don't wave. He'll come over."]],
    { grandpa: true, lines: [["Nick", "Bro, Preston's dressed like a youth pastor."], ["Amanda", "Some things never change."]] },
  ]},
  { pair: ["Omar", "Carlos"], exchanges: [
    [["Omar", "Carlos, can I sit in the Gladiator on my break?"], ["Carlos", "NOBODY SITS IN THE GLADIATOR!"], ["Omar", "Dang, mijito."]],
    [["Omar", "Bro, your face is red again."], ["Carlos", "I'M NOT RED! I'M FOCUSED!"]],
    [["Omar", "Did you really run 10 miles this morning?"], ["Carlos", "ELEVEN! AND I'M STILL MAD!"]],
    { grandpa: true, lines: [["Omar", "Why's Preston dressed like my abuelo?"], ["Carlos", "DON'T LET HIM NEAR MY REGISTER IN THOSE SHOES!"]] },
  ]},
  { pair: ["Omar", "Borhan"], exchanges: [
    [["Omar", "Borhan, why does your car smell like vanilla?"], ["Borhan", "Cleanest car in the lot, kid."], ["Omar", "Mine smells like hot Cheetos."]],
    [["Borhan", "Omar, didn't you just take a break?"], ["Omar", "That was my pre-break, bro."]],
    [["Omar", "You think Preston's buying YoungLA again?"], ["Borhan", "With his torta money? Every paycheck."]],
    { grandpa: true, lines: [["Borhan", "Here comes Grandpa Preston."], ["Omar", "Somebody get him a walker."]] },
  ]},
];
