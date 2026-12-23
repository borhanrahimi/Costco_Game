# Preston’s Shift development queue

The daily local run works through this list in order. Resume the first unchecked item. If an earlier run stopped partway through, compare the working tree with the checkpoint before making more changes. Keep any unrelated work intact.

## Playable steps

- [x] **Cashier breaks.** Stagger Borhan and Carlos’s breaks. Show coverage in the phone schedule and at each register. Check the walk to the break room, conversations, return to work and saved games.
- [ ] **Checkout traffic.** Give the existing shoppers a choice of staffed lanes at the front end. When a cashier goes on break, redirect waiting shoppers to an open lane. Keep Register 7 available for Preston. Check that shoppers follow walkable routes and nobody gets stuck when a lane reopens.
- [ ] **Register 7 scanning.** Build on the existing assignment. Let Preston scan one item at a time by touch or keyboard, with a beep, a visible handoff to the packing area and a running receipt. Check repeated items, accidental double taps and the final payment amount.
- [ ] **Voids and payment.** Let Preston undo the last scan before payment. Check that the item, count, subtotal and receipt agree, including after a reload. Award the existing job payout once.

- [ ] **Membership.** Connect renewals and card replacement to entrance checks. Verify old cards stay inactive after reload.
- [ ] **Warehouse life.** Add one customer help request during rush hour with a clear destination and a completion check.
- [ ] **Crew conversations.** Let the crew remember a completed shift event in later dialogue. Keep conversations consistent with the relationship guide.
- [ ] **After work.** Add a short optional running activity with Carlos and test the return to Preston’s normal shift.
- [ ] **Mobile polish.** Review the new activities in portrait and landscape, correct touch or layout issues and test older saves.

## Checkpoint

2026-12-23 · Cashier breaks implemented and reviewed on 9038d86. Changed game, floor, shift, errands, phone and story scripts and tools/check.js. Automated checks and Chrome phone preview passed. Lane 3 has relief from 10:00 and lane 4 closes from 10:45. Breaks last 30 game minutes including outbound travel. Allow roughly ten more minutes to walk back. Next up is checkout traffic. Preserve local changes.

## Local team

The per-user launchd job com.prestonsshift.team runs on feature/san-antonio-realism. It starts one step around 8 a.m. Central, checks interrupted work every 15 minutes and respects reported usage reset times. Keep the Mac logged in and awake. Reports and run state live in dist/team/. Pause future runs with `touch dist/team/paused` and resume by deleting that marker. The installed runner is a separate copy in ~/Library/Application Support/PrestonsShiftTeam/. The earlier inaccessible chat schedule stays paused.

## Handoff

Keep this checkpoint current with the date, changed behavior, files touched, checks run and next action. Check off a step after implementation and independent review. Record any remaining issues. For a verified build run `npm test`, `npm run bundle` and `./node_modules/.bin/cap copy ios`. Follow [the game guide](gameplay.md) for play checks. Report completion once all items are checked. The runner idles automatically when the queue is empty.
