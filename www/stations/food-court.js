// One bank of six order screens and a separate pickup window on the left.
Game.addStation({
  name:"Food Court Kiosk",position:{x:113,y:51},action:"order",marker:"kiosk",
  conversation:[
    "Hot dog and a soda • $1.50",
    {who:"Preston",text:"One combo, please."},
    "Take your ticket to the pickup window on the left."
  ]
});
Game.addStation({
  name:"Food Court Pickup",position:{x:110,y:50},action:"hotdog",marker:"hotdog",
  price:1.50,boostSeconds:15,afterwards:"Hot dog power! Preston walks faster for 15 seconds.",
  conversation:["Here's your combo. Drinks are at the fountain!"]
});
