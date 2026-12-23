# Preston’s Shift development queue

The daily local run works through this list in order. Resume the first unchecked item. If an earlier run stopped partway through, compare the working tree with the checkpoint before making more changes. Keep any unrelated work intact.

## Playable steps

- [ ] **Cashier breaks.** Stagger Borhan and Carlos’s breaks. Show coverage in the phone schedule and at each register. Check the walk to the break room, conversations, return to work and saved games.
- [ ] **Checkout traffic.** Give the existing shoppers a choice of staffed lanes at the front end. When a cashier goes on break, redirect waiting shoppers to an open lane. Keep Register 7 available for Preston. Check that shoppers follow walkable routes and nobody gets stuck when a lane reopens.
- [ ] **Register 7 scanning.** Build on the existing assignment. Let Preston scan one item at a time by touch or keyboard, with a beep, a visible handoff to the packing area and a running receipt. Check repeated items, accidental double taps and the final payment amount.
- [ ] **Voids and payment.** Let Preston undo the last scan before payment. Check that the item, count, subtotal and receipt agree, including after a reload. Award the existing job payout once.

## Checkpoint

2026-12-22 · Cashier breaks in progress. Implementation and review are assigned separately. The starting revision is `999efe4`. If interrupted, inspect the changes in `www/js/` and `tools/check.js`, then finish and verify the first item.

## Handoff

Keep this checkpoint current with the date, changed behavior, files touched, checks run and next action. Check off a step after implementation and independent review. Record any remaining issues. For a verified build run `npm test`, `npm run bundle` and `./node_modules/.bin/cap copy ios`. Follow [the game guide](gameplay.md) for play checks. Report completion and pause the daily task once all items are checked.
