# Preston's Shift

A top-down pixel game where Preston, a forklift driver, walks the whole warehouse and talks to everyone on shift. Built with plain HTML, CSS and JavaScript so it runs in a browser, on an iPhone home screen, or as a real iOS app.

## Project guide

- [Decisions and roadmap](docs/roadmap.md) records character details, design choices and proposed work for registers, Membership and new employees.
- [Gameplay development](docs/gameplay.md) covers map edits, food orders and testing.
- [Add a new character](#add-a-new-character) explains how to place an employee and write dialogue.

## Play it on your computer

Open `www/index.html` in Chrome or Safari (double-click it). Arrow keys or WASD to walk, Space to talk, M for the map.

To serve the current files from this project, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory www` and open [the game](http://127.0.0.1:8000). If port 8000 is busy, use `python3 -m http.server 8001 --bind 127.0.0.1 --directory www` and open [port 8001](http://127.0.0.1:8001). Use the same browser and address to keep your save.

### Christmas in July

Choose **Christmas in July** on the title screen or **ID → July story** during play. Preston drives his lifted gray Toyota Tacoma to work with Lou’s Christmas tree in the bed. Follow the gold marker to meet Lou by the Tacoma in the south lot. Use **F / WORK** at marked locations, **Space / TALK** with employees, and **Continue** during scenes. The regular checklist pauses until the story ends or you pause it from ID. The first completion earns $30 and 75 XP.

### Stone Oak and the Tacoma

Choose **Stone Oak • Home** on the title screen. Walk to the bed to sleep until 7 AM or the kitchen to eat. Use **Space / USE** at the exit and beside the Tacoma. Both trips use a driver’s-eye view from the cab. Hold **W / ↑** to accelerate, **S / ↓** to brake, **A / D** to steer and **Space** to honk. On a touchscreen, drag up to drive, down to brake and sideways to steer. To leave work, stand beside the Tacoma (parked nose-in by the exit crosswalk, next to Omar’s gray Volkswagen Jetta, Carlos’s black Jeep Gladiator Mojave and Borhan’s white 2013 Altima) and use **Space / DRIVE**. Your shift pauses while away.

Open **ID → Preston** to see the Casio A168 Borhan gave him. The only appearance option adds three faint mustache hairs. The clock follows game time. Use **ID → Weather** to cycle through automatic weather, clear skies, rain and storms. **H** or **ID → Hide HUD** hides the interface. Press **H** again or tap the small circle to restore it. Zoom the warehouse with the mouse wheel, **+ / −**, or the zoom buttons under **ID**.

### Tacoma radio

The drive is a stylized route through San Antonio, Texas. Press **R** or tap the music button while driving to switch between three presets and radio off. Preston’s first favorite is The Weeknd, followed by Kendrick Lamar and a loud mix. Each plays an original instrumental until you supply tracks. No commercial recordings are bundled.

Open **ID**, cycle **Preset** to the artist or mix you want, then choose **Add music** to select one or more local audio files. They play in order during the drive and stay in that tab until you reload. The game remembers the selected preset.

### Phone and city guide

Open **PHONE / P** while playing. The game pauses while you use the phone. **P** or **Esc** closes it.

- **GPS** sets a destination for the Tacoma. Tap a pin or select a stop to trace the route. The map compresses San Antonio into short drives and walking areas. Pick Stone Oak, Sonterra Park Costco, Loop 1604, the River Walk, Whataburger or In-N-Out on US 281 south of TPC Parkway. Roads and prices are simplified for gameplay. At the River Walk, use the sign to leave. At the drive-through, hold right until the car reaches the window, order with Space or USE, then pull forward.
- At **In-N-Out**, press **Space / USE** before pulling forward to go inside. Order at the left counter, pick up the numbered ticket on the right and eat at either booth. Preston’s usual costs $19 in the game and includes two Protein Style cheeseburgers, one Animal Style burger and a Double-Double.
- **LA Fitness** is on US 281 at Evans Road. Use the treadmill, weights and bike in order. Each interaction advances the clock. **Phone → Schedule** tracks sessions and minutes. Walk to the bottom exit and use it to drive away.
- **Wardrobe & watch** on the title screen or **ID → Wardrobe** during play lets you preview and save pink stripes, a black shirt with jeans and cowboy boots, a navy polo with khakis, or gym clothes. Automatic rotation uses the western outfit on shift days 2, 5, 8 and so on.
- **Bank** starts with a $10,000 in-game deposit. Older saves receive it once on top of the previous balance.
- **Messages → Best friends** opens his group chat with Borhan, Omar and Carlos. Send **Usual after work?** to meet them in the left booth at In-N-Out.
- **Z / X** signal left or right. Signal near the first light (Sonterra Blvd) for Costco or Loop 1604 and near the second (TPC Pkwy) for In-N-Out or the River Walk. Unsignaled junctions keep the GPS destination. The Tacoma slows automatically for red lights, construction and traffic.
- **V** switches between drive and reverse. Use the up arrow in reverse to back up. Manual parking at Costco is optional under GPS. Align the yellow mark with the green zone using left/right, stop and press Space or PARK.
- **Messages** has local, scripted quick replies and a coworker group. **Bank** lists in-game earnings and purchases. **Schedule** shows suggested daily coverage. **Camera** captures the game canvas. **Gallery** stores up to 12 photos in the current browser.
- **Music** controls the simulated Bluetooth player and wordless sing-along. **T** checks the Casio. Approach the mirror between the bed and TV at home to inspect Preston’s mustache.
- **Jobs** selects a warehouse assignment. Walk to the marker and press **F / WORK**. Choose groceries to scan, prepare a recipe, check cards or compare receipts. In Receiving, match manifests to scanned deliveries before staging pallets. Tire Center uses the service desk, racks and bay 2. Membership covers photo checks, renewals and lost cards. Bakery, Produce, Deli, Dairy and Electronics offer short assignments too. Drive the scrubber over all five spills. **Space / TALK** scans Preston’s badge outside the break room and office. Each job earns $8 and 15 XP. Return to the shift list in Jobs to cancel an assignment.

### Take a break with the guys

[Watch the break-room scene](docs/break-room.gif) · 53 seconds

Choose **Map → Warehouse → Break room**. Use **Space / Talk** at the staff door to scan Preston’s badge. Walk beside either round table in the break room and press **Space** or tap **Sit**. Borhan, Carlos and Omar join Preston. The scene plays automatically and pauses the warehouse. Press **Space / Next** to advance, or **Esc / Leave** to return to your shift. You can replay it at either table.

The **Staff break room** job also plays the scene when you finish the break at the table with **Work**. Sitting on your own gives no extra paycheck.

### Finding a department

Press **M** or tap **MAP** and choose **Warehouse**. Pick a destination under **Walking directions**. The turquoise line previews your route. Choose **Back to work** and follow the turquoise squares on the floor. The route updates when you change aisles. Select **Walking directions • Off** to clear it. Gold markers still track your shift.

### Your first shift

The south and east lots follow a real Costco layout: back-to-back stall rows, landscaped islands with light poles, cart corrals, a red fire lane along the storefront, accessible stalls by the doors and two more rows of parking in the northeast corner. Open **M / MAP** and select **Parking lot** to see the ten carts. Teal dots mark loose carts and gold marks the nearest one. Press **F / WORK** next to each cart in any order. The nested row slows Preston down as it grows. At 10/10, follow the gold marker to the return and press **F / WORK** again. **Space / TALK** starts conversations and gets in or out of the Tacoma. **I / ID** pauses play and shows your checklist, gear, rank and friendships. **M / MAP** shows the whole warehouse.

Borhan assigns spill cleanup. Carlos needs two pallets moved north to the water shelf. On the forklift, use **F / LIFT** at the pallet and at the shelf. Reverse to pick up the second load. Recharge at the yellow bay and clock out on foot at the office with **F**. Press **F** again for another shift. An empty battery allows slow travel to the charger. Order the $1.50 combo at any food court kiosk with **Space / TALK**. Walk to the pickup window on the left and press it again to collect your food and restore energy. Your ticket survives a reload.

Run `npm test` for automated checks and `npm run bundle` to refresh the standalone copy in `dist/prestons-shift.html`.


## Project layout

```
prestons-shift/
├── www/                      ← everything the game needs
│   ├── index.html            ← the page; lists every file the game loads
│   ├── css/style.css         ← buttons, dialogue box, menus
│   ├── maps/warehouse.js     ← THE STORE LAYOUT (a grid of letters)
│   ├── characters/           ← ONE FILE PER PERSON
│   │   ├── preston.js        ← the main character (you control him)
│   │   ├── borhan.js, mama-king.js
│   │   ├── portraits/        ← 64×64 and 128×128 dialogue photos
│   │   └── _template.js      ← copy this to make a new character
│   ├── stations/             ← things Preston can use (food-court.js = the $1.50 hot dog)
│   ├── sounds/               ← optional recorded voice clips
│   └── js/                   ← the game engine (you rarely need to touch it)
│       ├── core.js           ← shared Game object, outfits, colors
│       ├── tiles.js          ← how each map letter is drawn
│       ├── sprites.js        ← how people and name tags are drawn
│       ├── sound.js          ← voice blips and sound files
│       ├── input.js          ← keyboard, joystick, TALK button
│       └── game.js           ← movement, conversations, camera, menus
├── design/                   ← your map drawing and reference photos
├── tools/bundle.js           ← packs the game into one shareable file
├── tools/make-portrait.py    ← turns a photo into a pixel-art face
├── capacitor.config.json     ← settings for the iOS app
└── package.json
```

## Add a new character

1. Copy `www/characters/_template.js` and rename it, for example `jose.js`.
2. Change the name, role, position, look, voice and conversation. Add both [portrait sizes](#faces-portraits).
3. In `www/index.html`, add a line with the other characters:
   ```html
   <script src="characters/jose.js"></script>
   ```
4. Save and refresh.

### Moving someone

Change `position: { x, y, facing }` in their file. The map file has the column and row numbers printed along the edges so you can count squares. They must stand on a floor square (`.`, `S` or `M`). If they're inside a wall or shelf, the browser console (right-click → Inspect → Console) prints a warning with their name.

Tip: walk Preston to a spot, open the console and type `Game.debug.where()` to get that square's x and y.

### Conversations

Each item is one tap. `who` is whoever says it:

```js
conversation: [
  { who: "Preston", text: "Bald dude!!" },
  { who: "Borhan",  text: "TORTA LOVER!!" },
],
```

Add `sound: "sounds/clip.m4a"` to a line to play a real recording instead of beeps. See `www/sounds/README.md`.

### Looks

Characters are 24 x 48 pixel sprites with full faces (eyes, eyebrows, nose, mouth, ears) drawn from their look. Start from an outfit in `js/core.js` (`Outfit.staff`, `Outfit.supervisor`, `Outfit.manager`, `Outfit.forklift`, `Outfit.kitchen`, `Outfit.pharmacy`, `Outfit.member`) and override parts: `hair`, `skin`, `shirt`, `vest`, `pants`, `cap`, `tie`, plus `bald`, `curly`, `longHair`, `glasses`, `beard`, `badge` set to `true`, `stripes` (a color for shirt stripes) and `eyes` (eye color).

### Special effects

- `nameTag: true` shows a small name near Preston. Use `false` to hide it.
- `wander: true`: they stroll around a little
- `angry: true`: they turn red and steam while talking

## Name badges

Every employee outfit (`Outfit.staff`, `supervisor`, `manager`, `forklift`, `kitchen`, `pharmacy`) wears a name badge on their chest, and their name shows as a badge in conversations. Add `employeeSince: 2023` to a character file to print "SINCE 2023" on it. Members (`Outfit.member`) don't get one.

## Food court

1. Choose **Food court kiosk** on the map. At the screens, press **Space** or tap **TALK**.
2. Select a slice, drink or other item. Tap again for another portion or use **−** to remove one. Review the pictures, quantities and total before paying.
3. Follow **Order pickup** to the left window. Approach the window and the worker slides your tray forward. Match the ready number to your ticket. Larger orders display three items at a time.
4. Finish the conversation to collect the order. Only the hot dog and soda combo increases the hot dog count.

See [the developer guide](docs/gameplay.md) for menu artwork, saved tickets, walking directions and regression checks.

## Faces (portraits)

Every named character has a square dialogue portrait. Preston’s portrait also appears on the title screen. Use the same framing for everyone so faces stay aligned as speakers change.

- Center the face against a slate blue-gray backdrop (`#455a70`) with soft, even light. Leave a small margin above the hair, keep the eyes about 36% down the frame and include the shoulders and upper chest.
- Staff wear a red Costco vest over a navy polo with a small white wordmark on the viewer’s right. Visiting members wear their own clothes. The dialogue panel supplies the name and role.
- Match the sprite’s hair, glasses, eyes, facial hair and expression to the portrait in the character’s `look`. Keep department uniforms, safety gear and Preston’s wardrobe independent of the photo.

The current portraits are generated artwork. Preston, Omar, Nick, Erik, Carlos and Borhan use photo references. The remaining faces are interpretations of the characters’ game designs.

Export both sizes from the same finished square image. For example, on macOS with a square PNG:

```bash
for size in 64 128; do
  sips -z "$size" "$size" design/jose.png --out "www/characters/portraits/jose-$size.png"
done
```

Use the character filename as the base for both paths in `jose.js`:

```js
portrait: "characters/portraits/jose-64.png",
portraitLarge: "characters/portraits/jose-128.png",
```

Run `npm test` to verify the PNG sizes and the portrait shown for each speaker. Run `npm run bundle` to refresh the standalone game.

## Edit the map

The game is drawn in a 3/4 view: racks, coolers and counters stand up off the floor, and Preston can walk behind them. Racks fill themselves with different products bay by bay (water, paper towels, cereal, detergent, cans, snacks, coffee, wine, pet food, TVs, cases, diapers). All of that art lives in `www/js/tiles.js`.

The active map is a **192-by-114-tile warehouse and parking lot**. Preston starts near the southeast entrance, with services along the east wall. See [the stability review](docs/stability-review.md) for implemented sections, reference gaps and manual checks.

Open `www/maps/warehouse.js`. Each letter is one square:

| Letter | Meaning | Letter | Meaning |
|---|---|---|---|
| `.` | floor | `W` | wall |
| `R` | racking with products | `P` | pallet display |
| `C` | register | `Q` | self checkout |
| `K` | counter | `F` | cooler case |
| `O` | oven / rotisserie | `T` | food court table |
| `V` | TV wall | `E` | electronics table |
| `B` | produce bin | `U` | pumpkin bin |
| `D` | door | `S` | cold floor |
| `M` | door mat | `X` | dock / shop floor |
| `L` | clothing table | `Y` | candy shelf |
| `N` | meat case | `G` | bakery table |
| `H` | food court counter | | |
| `I` | optical display | | |
| `J` | deli rotisserie | | |
| `A` | produce cooler wall | | |
| `~` | outside the building | | |

Keep every row the same length. The map can be any size. Signs, Preston's starting spot, props (the forklift) and the yellow floor lines are listed under the grid.

### Quick personalization

The compact map is generated with simple drawing helpers near the top of `www/maps/warehouse.js`:

```js
fill(20, 20, 8, 3, "R");  // x, y, width, height, tile
hline(20, 25, 12, "F");   // a horizontal freezer run
vline(40, 20, 10, "R");   // a vertical merchandise aisle
```

To move an employee, open their file in `www/characters/` and edit `position`. For example, Borhan stands beside cashier lane 1:

```js
position: { x: 26, y: 54, facing: "right" }
```

Floor tiles (`.`) are walkable. Shelves, registers, counters, walls, and product displays are solid, so put employees on a `.` next to their workstation—not directly inside its tile. After editing, refresh the browser and run `node tools/bundle.js` if you also want to update the shareable file in `dist/`.

## Put it on an iPhone

### Option A — Home-screen app (free, easiest)

1. Push this project to a public GitHub repo.
2. Repo **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main`, folder: `/ (root)`. Save.
3. Your game is at `https://YOUR-USERNAME.github.io/prestons-shift/www/`.
4. On the iPhone, open that link in **Safari** → **Share** → **Add to Home Screen**.

It opens full-screen with its own icon. Every time you push changes, the game updates.

### Option B — Real iOS app (Xcode, on your Mac)

You need Xcode (Mac App Store) and Node.js (nodejs.org).

```bash
cd prestons-shift
npm ci
npm test
npm run ios:sync     # copies the current game into the existing ios/ project
npm run ios:open     # opens the project in Xcode
```

The generated project uses Swift Package Manager and pinned Capacitor 8 packages. Xcode resolves its native dependencies on first open; no CocoaPods installation is needed. Portrait and landscape are both supported.

In Xcode: select the **App** project → **Signing & Capabilities** → choose your Apple ID team. Plug in your iPhone, turn on **Developer Mode** on the phone (Settings → Privacy & Security), pick the phone at the top of Xcode and press **▶ Run**.

After you change game files, run `npm run ios:sync` and press Run again.

With a free Apple ID the app works for 7 days before it needs reinstalling. To put it on Preston's phone for good you need the Apple Developer Program ($99/year) and TestFlight.

## Share as one file

```bash
node tools/bundle.js
```

That writes `dist/prestons-shift.html`, the whole game in one file you can send to anyone.

## Validate changes

Run `npm test` for map, asset, collision, dialogue, vehicle and saving checks. These use lightweight browser stubs; real browser and iPhone visual/touch testing is still required. See [the review and test checklist](docs/stability-review.md).
