# Preston’s Shift · Decisions and roadmap

[Project guide](../README.md) · [Gameplay development](gameplay.md)

## Decisions in effect

| Area | Decision | Reason |
| --- | --- | --- |
| Visual style | Keep the game in 2D. Use recognizable fixtures, vehicles and small animations. | Preston and the warehouse should be easy to recognize on a phone. |
| Signs and names | Keep the original signs built into fixtures, including the Membership board and rack numbers. Show department labels on the map without floating banners on the floor. Show compact employee names within five tiles or when talking is available. | The player can find a person or department without large red banners covering the floor. |
| Warehouse | Base the layout on the Sonterra Park Costco in San Antonio. Keep parking east and south, including two rows in the northeast corner. No gas station. | The reference location has parking there. Cart duty covers ten carts. |
| Vehicles | Preston drives the lifted gray Toyota Tacoma. Omar owns the gray Volkswagen Jetta, Carlos the black Jeep Gladiator Mojave and Borhan the white 2013 Nissan Altima. | The crew parks together. Only the Tacoma starts a drive today. |
| Wardrobe | Preston picks tops, bottoms, shoes and extras separately in a store-style closet, plus full outfits. YoungLA gym pieces cost cash once and stay owned. With nothing saved, the outfit rotates daily. | Any piece goes with any other, and YoungLA fits Preston's character. |
| Car scenes | Opening a crew car's door shows the owner seated inside and Preston leaning in, both facing the camera. Borhan is at the Altima's driver door; Omar and Carlos are in their passenger seats. Lines advance only when the player presses Next. English sound effects only. | The player reads at their own pace and sees both faces. |
| Borhan | Borhan is Persian. His Altima is always clean and smells good, so Preston's "Smells like Indian!" is made up. | Keep his car scene and future lines consistent with this. |
| Relationships | Borhan, Omar and Carlos are Preston’s best friends. Amanda is his ex and their contact stays work-related. | Keep social invitations and relationship progress consistent with the characters. |
| Break room | Both tables start a replayable conversation with Borhan, Carlos and Omar. Walking through the room leaves the shift running. | A player can visit the fridge or finish another job without triggering a scene. |
| Dialogue | Give employees their own lines. Leave hidden-item hints out of ordinary conversations. | A coworker’s dialogue should make sense for that person and job. |
| Food | Show what Preston paid for on the receipt and pickup tray. His usual In-N-Out order is two Protein Style cheeseburgers, one Animal Style burger and a Double-Double. | Keep the artwork, ticket and handoff consistent. |

## Proposed work

The order below is a suggested sequence. The upgrades are open for discussion and have no release dates.

### Next up · Fix the Receiving layout

**Today.** The shared stock cooler is back behind Deli. Receiving is a strip along the west wall behind Meat and Bakery, south of the cooler, with dock doors, chargers, forklifts, racks and the night-merch restroom. The northwest corner is water, paper and cleaning.

**Still wrong.** Receiving is not yet where it is in the real store. Before moving it again, confirm:
- which wall the dock doors are on and how many there are;
- what sits on each side of Receiving (cooler, Meat, Bakery, night-merch restroom);
- where the stock cooler's doors open.

**Check it.** Walk from Deli into the cooler and on into Receiving. Run the truck-unload and pallet-jack jobs, visit JR in the restroom and check the minimap labels.

### Next up · Fix the characters

**Today.** Sergio, Alex, Missy, Monique, Mary, Leslie, Jeffrey, Millie, Travis, Lisette, Gerald, Andrew Cassis, Andrew Smith and Ghetto David are in the store. Their appearance and dialogue are placeholders; each file in `www/characters/` says so.

**Next change.** Go through them one at a time. For each person, confirm their look (hair, skin, glasses, height, outfit), where they stand and a few real lines in their voice. Add a portrait when there is a photo to match.

**Check it.** Talk to each person twice and see their face in the dialogue box, at close range and in the conversation zoom.

### 1. Registers

**Playable today.** Register 7 asks the player to identify belt items and choose the correct payment total.

**Next playable change.** Show one basket moving through the lane. Let the player tap an item or use the keyboard to scan it. Move the scanned item to the packing area, beep once and add a line to a running receipt. Let the cashier void the last scan before taking payment.

**Check it.** Scan two identical items, void one and finish payment. The belt, item count, subtotal and receipt should agree. A double tap on one item should never charge twice.

### 2. Membership

**Playable today.** Entrance checks cover photo and expiration. The desk has a lost-card scenario with account lookup, verification and deactivation of the old card.

**Next playable change.** Give the desk a member record and a queue. Add a renewal and a new signup alongside lost-card replacement. Show the result at the entrance so a renewed card works and a replaced card stays inactive.

**Check it.** Try an expired card, renew it, reload and check it again. Verify that a photo mismatch still needs attention even when the account is active.

### 3. Employees, one at a time

Add one person per update as their details become available. Start with the department where they work. JR stays in the night-merch restroom at the south end of Receiving. Choose **Map → Warehouse → Rear restroom** to visit him.

- Record their name, role, appearance, usual station, relationship to Preston and a few lines in their voice.
- Use the [character guide](../README.md#add-a-new-character) to add their file and register it in the game.
- Choose a reachable spot that leaves the aisle open. Check their name at close range and from across the department.
- Talk to them twice, finish a nearby job and reload an existing save. Check that the employee appears once and the shift still works.
- Record the employee and department here when shipped, then move on to the next person.

### Later · Vehicle interactions

**Playable today.** Walk to a crew car's door in the lot and press Space to open it: Borhan's Altima, Carlos's Gladiator or Omar's Jetta.

**Next change.** Decide whether Preston can ride along with a friend after a shift. Keep the Tacoma as the only car he drives.

### Later · Invite-only access

**Goal.** Only invited friends can play. Anyone without an invite never reaches the game, even if they find the link or the file.

**iPhone (recommended first).** Ship through TestFlight. Apple only installs the build for people you invite by email or with a capped public link you can switch off. Add up to 100 internal testers or 10,000 external testers, and remove anyone at any time. This needs an Apple Developer account and no server.

**Web version.** Do not share `dist/prestons-shift.html` directly, because anyone can forward a file. Host the game behind a sign-in layer instead:

- Put the site behind an access gate such as Cloudflare Access, using its free tier for small groups, or a small server with its own login. Allow only listed email addresses, or send one-time invite links that expire.
- Check access on the server before sending any game files. A password check written in the game's own JavaScript is not security, because anyone can read it.
- Keep a list of invited players with a way to revoke an invite. Give each friend a personal invite so one forwarded link cannot let in strangers.

**Decide before building.** Choose TestFlight only, the web only or both. Choose who can send invites. Choose whether invites expire.

## Maintaining this record

When an upgrade ships, move its behavior into the playable description and link the relevant test or play instructions. When a decision changes, update the table and the [README](../README.md) together. Keep unconfirmed ideas in proposed work.
