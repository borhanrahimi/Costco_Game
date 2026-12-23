# Working on the 2D game

Edit files under `www/`. The browser reads those files directly. The standalone HTML and iOS web assets are generated copies.

## Warehouse and directions

- `maps/warehouse.js` defines the tile grid, fixtures and lot. Coordinates count from zero in the upper left. Each tile is 32 world pixels.
- `js/game.js` combines solid tiles and fixture footprints in `isSolid`. Add a named destination to `destinations` using the square where Preston should stand. A register or counter itself may be solid.
- `js/floor.js` finds a shortest path through adjacent walkable tiles. Background shoppers reuse cached paths. Preston gets a fresh route when he enters another tile or changes destination. People and moving vehicles can still get in the way.
- `js/site.js` draws the parking overview. Check the east and south rows, cart return and parked cars after moving fixtures. The walking route appears on the Warehouse tab.

## Add a menu item

1. Add an entry to a section in `js/food-court-menu.js`. Give it a stable ID, name, description, price, icon key and energy value. Paid tickets store IDs, so preserve old IDs when changing display names.
2. Add art to `FoodCourtIcon` using its rectangle helper. One logical pixel covers two canvas pixels on a 60 × 40 canvas. The kiosk, receipt and pickup trays share this renderer.
3. Check the kiosk and pickup coordinates in `stations/food-court.js`. The internal pickup action is still called `hotdog` and handles the entire menu.
4. Review `js/game.js` for handoff text, counters and boosts. Payment saves the ticket number and ordered IDs in shift state. Collection clears both. Older numbered tickets without item data use the original combo.

## Add a Costco task

The Costco tasks are the only missions for now. Tap the task bar at the top of the screen to open the checklist. With no task active, WORK opens it too. The regular shift jobs and the phone's Jobs app are switched off by `Game.features.shiftJobs` in `js/core.js`. Set it to `true` to bring them back. Their code, saves and checks are unchanged.

1. Add an entry to `ErrandList` in `js/errands.js` with an ID, the checklist wording (`task`), the item name, a location label and a price. `grab` is the floor square where Preston picks the item up. `show` is where its display card floats.
2. Draw it in `ErrandIcon` on the 40 × 28 grid. The phone list and the store display share the drawing.
3. For something wearable, set `wear` to a closet category and item ID. Then add that item to `js/wardrobe.js` with `errand` set to the errand ID, so it stays locked until bought. Its `cashier` line is what Borhan says at the register.
4. Food is paid for where it is picked up, like the chicken. Merchandise is paid for at Borhan's register.

## Before sharing

Run these commands from the project root after installing dependencies with `npm ci`.

```sh
npm test
npm run bundle
./node_modules/.bin/cap copy ios
```

The last command updates the iOS project. Use Xcode for a device build.

Check a pizza-only order and a mixed order with four items. Reload after paying at the same browser address, collect once and confirm only combos increase the hot dog count. Test directions from the entrance to Receiving and back to the food court. Check both phone orientations and desktop keyboard controls.
