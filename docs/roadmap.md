# Preston’s Shift · Decisions and roadmap

[Project guide](../README.md) · [Gameplay development](gameplay.md)

## Decisions in effect

| Area | Decision | Reason |
| --- | --- | --- |
| Visual style | Keep the game in 2D. Use recognizable fixtures, vehicles and small animations. | Preston and the warehouse should be easy to recognize on a phone. |
| Signs and names | Keep the original signs built into fixtures, including the Membership board and rack numbers. Show department labels on the map without floating banners on the floor. Show compact employee names within five tiles or when talking is available. | The player can find a person or department without large red banners covering the floor. |
| Warehouse | Base the layout on the Sonterra Park Costco in San Antonio. Keep parking east and south, including two rows in the northeast corner. No gas station. | The reference location has parking there. Cart duty covers ten carts. |
| Vehicles | Preston drives the lifted gray Toyota Tacoma. Omar owns the gray Volkswagen Jetta, Carlos the black Jeep Gladiator Mojave and Borhan the white 2013 Nissan Altima. | The crew parks together. Only the Tacoma starts a drive today. |
| Relationships | Borhan, Omar and Carlos are Preston’s best friends. Amanda is his ex and their contact stays work-related. | Keep social invitations and relationship progress consistent with the characters. |
| Break room | Both tables start a replayable conversation with Borhan, Carlos and Omar. Walking through the room leaves the shift running. | A player can visit the fridge or finish another job without triggering a scene. |
| Dialogue | Give employees their own lines. Leave hidden-item hints out of ordinary conversations. | A coworker’s dialogue should make sense for that person and job. |
| Food | Show what Preston paid for on the receipt and pickup tray. His usual In-N-Out order is two Protein Style cheeseburgers, one Animal Style burger and a Double-Double. | Keep the artwork, ticket and handoff consistent. |

## Proposed work

The order below is a suggested sequence. The upgrades are open for discussion and have no release dates.

### 1. Registers

**Playable today.** Register 7 asks the player to identify belt items and choose the correct payment total.

**Next playable change.** Show one basket moving through the lane. Let the player tap an item or use the keyboard to scan it. Move the scanned item to the packing area, beep once and add a line to a running receipt. Let the cashier void the last scan before taking payment.

**Check it.** Scan two identical items, void one and finish payment. The belt, item count, subtotal and receipt should agree. A double tap on one item should never charge twice.

### 2. Membership

**Playable today.** Entrance checks cover photo and expiration. The desk has a lost-card scenario with account lookup, verification and deactivation of the old card.

**Next playable change.** Give the desk a member record and a queue. Add a renewal and a new signup alongside lost-card replacement. Show the result at the entrance so a renewed card works and a replaced card stays inactive.

**Check it.** Try an expired card, renew it, reload and check it again. Verify that a photo mismatch still needs attention even when the account is active.

### 3. Employees, one at a time

Add one person per update as their details become available. Start with the department where they work. JR is the latest addition. He stays in the single restroom at the back of Receiving. Choose **Map → Warehouse → Rear restroom** to visit him.

- Record their name, role, appearance, usual station, relationship to Preston and a few lines in their voice.
- Use the [character guide](../README.md#add-a-new-character) to add their file and register it in the game.
- Choose a reachable spot that leaves the aisle open. Check their name at close range and from across the department.
- Talk to them twice, finish a nearby job and reload an existing save. Check that the employee appears once and the shift still works.
- Record the employee and department here when shipped, then move on to the next person.

### Later · Vehicle interactions

Animate Preston approaching and entering each crew vehicle. Decide separately which cars he can drive. Keep the Tacoma as his own vehicle.

## Maintaining this record

When an upgrade ships, move its behavior into the playable description and link the relevant test or play instructions. When a decision changes, update the table and the [README](../README.md) together. Keep unconfirmed ideas in proposed work.
