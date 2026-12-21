// One bank of six order screens and a separate pickup window on the left.
Game.addStation({
  name:"Food Court Kiosk",position:{x:113,y:51},action:"order",marker:"kiosk",
  conversation:[
    "Choose your items and pay at the kiosk.",
    "Take your ticket to the pickup window on the left."
  ]
});
Game.addStation({
  name:"Food Court Pickup",position:{x:110,y:50},action:"hotdog",marker:"hotdog",
  price:1.50,boostSeconds:15,afterwards:"Hot dog power! Preston walks faster for 15 seconds.",
  conversation:["Your order is ready!"]
});
