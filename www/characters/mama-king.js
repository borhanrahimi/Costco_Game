// Mama King is Preston's mom, visiting as a shopping member.
(() => {
 const conversations = [
  [
    { who: "Mama King", text: "Where are my boys?!" },
    { who: "Preston", text: "Your princesses are at the front end!" },
    { who: "Mama King", text: "Okay! I'm gonna go say hi to them." },
    { who: "Preston", text: "Tell Borhan he's bald!" },
    { who: "Mama King", text: "Boy, leave that poor man's hairline alone!" },
  ],
  [
    { who: "Mama King", text: "Preston, did you spend more money on YoungLA?" },
    { who: "Preston", text: "Mom, it was a limited edition!" },
    { who: "Mama King", text: "Your bank account is looking pretty limited too." },
    { who: "Preston", text: "Mom, please..." },
  ],
  [
    { who: "Mama King", text: "Where's Carlos? Is he angry again?" },
    { who: "Preston", text: "He's always angry, Mom." },
    { who: "Mama King", text: "That boy needs a hug." },
    { who: "Preston", text: "Good luck with that." },
  ],
  [
    { who: "Mama King", text: "There's my little princess!" },
    { who: "Preston", text: "MOM! I'm a forklift driver!" },
    { who: "Mama King", text: "Aww, my princess drives a forklift!" },
    { who: "Preston", text: "Please don't tell Borhan." },
    { who: "Mama King", text: "BORHAN! COME HERE!" },
  ],
  [
    { who: "Mama King", text: "Preston, what did you eat today?" },
    { who: "Preston", text: "A torta." },
    { who: "Mama King", text: "And yesterday?" },
    { who: "Preston", text: "Another torta." },
    { who: "Mama King", text: "Lord, give me strength." },
  ],
  [
    { who: "Mama King", text: "Where's that little boy, Omar?" },
    { who: "Preston", text: "Probably running around somewhere." },
    { who: "Mama King", text: "He's such a sweetheart!" },
    { who: "Preston", text: "Mom, he's a grown man." },
    { who: "Mama King", text: "So are you, supposedly." },
  ],
];
  Game.addCharacter({
    name:"Mama King",role:"Member / Preston's mom",
    portrait: "characters/portraits/mama-king-64.png",
    portraitLarge: "characters/portraits/mama-king-128.png",
    position:{x:62,y:60,facing:"down"},
    look:{...Outfit.member,hair:"#bda17c",skin:"#f1cbb3",shirt:"#8a4fb0",pants:"#34465c",longHair:true,waves:true,eyes:"#657465",friendlySmile:true,badge:false},
    voice:{pitch:540,wave:"sine"},
    conversation:conversations[0],conversationVariants:conversations,
    nameTag:true,wander:true,
    patrol:[{x:62,y:60},{x:66,y:60}],patrolPause:7,walkSpeed:34,
  });
})();
