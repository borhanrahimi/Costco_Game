// Mama King is Preston's mom, visiting as a shopping member.
(() => {
  const conversations = [
    [
      {who:"Mama King",text:"I heard you singing all the way from the parking lot."},
      {who:"Preston",text:"That was the radio."},
      {who:"Mama King",text:"The radio doesn't stop to ask me for gas money."},
    ],
    [
      {who:"Mama King",text:"Can I borrow your truck for one little thing?"},
      {who:"Preston",text:"How little?"},
      {who:"Mama King",text:"A dining room. The chairs stack."},
    ],
    [
      {who:"Mama King",text:"Preston! Did you eat something besides a hot dog today?"},
      {who:"Preston",text:"I had two hot dogs. That's variety."},
      {who:"Mama King",text:"I'm buying you vegetables. This isn't a negotiation."},
      {who:"Preston",text:"Mom, please. My coworkers can hear you."},
    ],
    [
      {who:"Mama King",text:"There's my baby! Come give your mom a hug."},
      {who:"Preston",text:"Mom! I'm at work. I drive heavy machinery."},
      {who:"Mama King",text:"And I still have pictures of you in dinosaur pajamas."},
      {who:"Preston",text:"Okay, okay. One hug. No pictures."},
    ],
    [
      {who:"Mama King",text:"where are my Niggas?"},
      {who:"Preston",text:"Your princess are at the front end! "},
      {who:"Mama King",text:"Ok! I'll go to say hi to them"},
      {who:"Preston",text:"Ok Mom! Tell Borhan that he's bold!"},
      {who: "Mama King", text:"Ni*gga..."}
    ],
  ];
  Game.addCharacter({
    name:"Mama King",role:"Member / Preston's mom",
    position:{x:62,y:60,facing:"down"},
    look:{...Outfit.member,hair:"#bda17c",skin:"#f1cbb3",shirt:"#8a4fb0",pants:"#34465c",longHair:true,friendlySmile:true,badge:false},
    voice:{pitch:540,wave:"sine"},
    conversation:conversations[0],conversationVariants:conversations,
    nameTag:true,wander:true,
    patrol:[{x:62,y:60},{x:66,y:60}],patrolPause:7,walkSpeed:34,
  });
})();
