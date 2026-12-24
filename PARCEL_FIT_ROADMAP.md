# Parcel Fit release plan

Goal: make updates dependable, expand the campaign from 85 to 500 puzzles, and let players compare progress and puzzle solutions with real players. Release numbers below are proposals.

## 1.0.2 — Required updates and save protection

Both local Android bundles contain the remote version check. The current code in src/main.ts and src/update.ts only blocks below the website's minimumVersion. It does not query Play. An offline launch, failure or 4.5-second timeout can skip the dialog. The previous incident has no recorded cause.

- Add a native Capacitor bridge to Google Play In-App Updates. Compare Android version codes. Check at launch, when returning from Play and after connectivity returns. Debounce repeated checks. Save a puzzle in progress before interrupting it. Prioritize the update over ads and consent dialogs.
- When Play confirms a newer build is available to this device, require the update before continuing. Use Play's immediate flow where supported. Otherwise show Update on Google Play, Check again and Exit. If canceled, keep the gate visible. Resume interrupted installations. Never assume tapping Update succeeded.
- Cache a confirmed requirement across restarts. Recheck on launch and allow a verified rollback to clear a withdrawn requirement. Keep offline play available when no mandatory update was previously confirmed. Provide a recovery path if Play is unavailable. Avoid locking someone out during staged rollouts.
- Keep the legacy website manifest for 1.0.1. Raise its minimum only after confirming full availability for supported devices. Verify the deployed response separately from the Git commit. Older installations cannot acquire native detection until they update once.
- Release gate: use two Play-distributed test builds with increasing codes. Verify cancellation, Android Back, interrupted installs, no update, staged availability, offline recovery, return from Play, and successful update with stars and partial boards intact. Test the existing 1.0.1 website flow separately before enforcing the new minimum.
- Review the published privacy policy, Play target ages, ads configuration and consent withdrawal before online features. Include a privacy options entry when required.

## 1.1 — First 100 levels and daily play

Keep all 85 released boards, IDs and delivery order intact. Add 15 designed levels to pilot the new mechanics. Give each puzzle a permanent ID and layout revision. Migrate indexed saves with a backup. Preserve stars, medals, postcards, unlocks, attempts and unfinished moves. Players who finished 85 should open 86.

- Organize the map into 20 routes of 25 deliveries with five-stop groups, a Continue button, route progress and a filter for missing stars. Preserve earned legacy collectibles. Use new difficulty curves per route rather than labeling all new puzzles Expert.
- Start with two mechanics. In **Fragile Freight**, marked parcels must stay upright. In **Cold Chain**, marked parcels must occupy refrigerated spaces. Use icons and patterns as well as color. Teach each rule alone before combining it.
- Add a shared daily puzzle, personal best, weekly stamp card and a cosmetic reward for any five days played. Missing a day should not erase rewards. Keep daily puzzles separate from campaign progression.

## 1.2 through 1.5 — Publish 100 new puzzles per release

| Campaign | New focus | Example |
| --- | --- | --- |
| 101–200 | Space and shape | Wheel wells, narrow aisles, L-shaped bays, offset pillars |
| 201–300 | Cargo rules | Upright glass, chilled zones, matching destination labels |
| 301–400 | Planning | Two compartments, parcels that must touch, separated cargo |
| 401–500 | Master routes | Combine familiar rules, alternative perfect solutions, final depot challenge |

Each route introduces a rule, gives practice, varies the layout, mixes familiar rules and ends with a signature delivery. Include relaxing puzzles between difficult ones. Make speed challenges optional.

### Quality gate for every puzzle

1. Build candidates from complete legal packings. Store a known solution. Keep the existing six-parcel limit until small screens and solver performance justify more.
2. Apply each rule to placement, completion, solver, hints, undo and saved games. Independently solve from an empty tray without reading the stored answer. Replay both solutions and verify stars are attainable.
3. Reject duplicates after normalizing piece labels, tray orientations and equivalent board transformations that preserve the rules. Review near-duplicates manually.
4. Check partial positions and dead ends. Offer a specific undo or reposition hint when an arrangement cannot be completed. Verify touch sizes and responsiveness on smaller phones.
5. Grade by plausible wrong moves, viable solutions and forced placements. Playtest each new rule and all route finales. Review difficulty spikes against completion, retries and hint use before releasing the next pack.

## 1.2 — Real player comparison pilot

- Begin with **Deliveries completed** out of the released total and **Best stars** summed once per level. Evaluate Google Play Games Services for these boards after checking audience eligibility. Keep guest play offline. Use eligible player profiles only. No invented scores, open chat or custom public names.
- For individual levels, use a small backend keyed by puzzle ID, revision, mode and verified player identity. Start with the daily puzzle and 15 new levels, then extend to all 500. Keep one best verified result per player per puzzle. Show the player's rank, nearby scores, and best result. When participation is low, show actual counts instead of misleading percentiles.
- Example finish card using illustrative values: “Delivery 92 · 3 stars · 8 moves · Your best 8 · Rank 12 of 48 · Best 6.” Include Replay and Next. Hide ranks until real data exists.
- Rank unassisted runs by fewest actions, counting placements, repositioning, rotations and undo consistently. Equal scores share rank. Reset starts a fresh attempt. Keep assisted completions for campaign progress. No ad view improves competitive ranking.
- Replay submitted actions on the server against the correct rules. Reject impossible moves, duplicate submissions and obsolete layouts. Queue offline submissions with pending status. Keep legacy achievements locally and require verified replays for competitive scores. Use server dates for daily rankings.
- Review account eligibility, age handling, minimal retention, deletion, and Play Data safety before enabling online comparison. Use local personal bests for ineligible or signed-out players. Validate with two real accounts, ties, reinstall, reconnect and duplicate sync.

## Truck garage and matching cargo

Each unlock gives the player a vehicle, a matching cargo bay, a set of objects to pack, a fox outfit and a short delivery celebration. The object itself forms the puzzle piece. Avoid printing a small sticker on the same brown box.

| Clear | Truck and interior | Movable cargo | Fixed equipment | Finish |
| --- | --- | --- | --- | --- |
| Start | Classic Truck, wood floor | Taped cartons, rolled posters, twine bundles | Bolted toolbox | Address stamped |
| 10 | Mini Van, padded mail shelves | Letter bundles, book stacks, flower carriers | Wheel arch | Mailbox flag rises |
| 25 | Heavy Truck, steel flatbed | Beams, elbow ducts, timber stacks, cable drums | Winch | Crane lifts the load |
| 50 | Ice Truck, insulated panels | Ice bars, popsicle trays, frozen fruit crates, coolant pipes | Cooling fan | Frost traces the door |
| 100 | Fire Truck, red equipment racks | Ladders, hose reels, pipe elbows, rescue kits, hose splitters | Water pump | Hose sprays a rainbow |
| 150 | Racing Truck, pit garage | Tire racks, spoilers, exhaust pipes, socket sets | Lift post | Checkered flag waves |
| 250 | Space Truck, orbital cargo dock | Solar arrays, air ducts, fuel cells, rover parts | Airlock | Dock lights lead to liftoff |
| 500 | Golden Truck, velvet vault | Bullion stacks, jewel cases, crown stands, gilt frames | Vault wheel | Treasure doors open |

### First prototype — Fire Station 100

Preview a one-off station delivery at level 100. Pack a straight ladder, L-shaped pipe, square hose reel and T-shaped splitter around a fixed pump. A helmeted fox closes the rack when the last piece fits. Completing the delivery unlocks the truck permanently. Showcase the same board in Classic and Fire styles so the player can see exactly what changes.

### Garage and progression

- Offer Preview, Equip and Use route theme. Preview shows a miniature loaded bay. Apply changes between deliveries and restore the selection on restart. Grant earned trucks retroactively from existing clears.
- At each unlock, offer a short optional themed route with a collectible postcard. Add cargo variants at 300, 350, 400 and 450 to bridge the gap to Gold. Give the Golden Truck an encore route and make it usable on replays and daily puzzles.
- Keep visual themes separate from puzzle rules. A refrigerated appearance does not change placement rules. Show rule symbols over every theme. Give ranked players identical boards and scoring.
- Map the piece's original shape to one object and rotate the artwork with the piece. Use connected modular parts for unusual shapes. Preserve the exact silhouette and empty corners. Keep tray, dragging, landing, hints and completed boards consistent. Fixed objects retain bolts and lock markings.
- Start with the existing parcel(), drawFixedCargo() and truck() canvas renderers in src/main.ts. Keep progress data independent of artwork. Include a plain high-contrast option and honor reduced motion.
- Before expanding the art set, review the prototype on a small phone. Check every rotation, overlapping previews, fixed obstacles, alternate solutions and theme switches on an unfinished save.

## Later experiments

Weekly five-stop tournaments, delivery passports, regional truck skins, fox outfits, postcard collections, a color-blind friendly parcel set, optional ghost replays of personal bests, a practice depot, puzzle-of-the-week voting with preset choices, and spoiler-free challenge cards for eligible players.

## Measure impact

Record a baseline before each release. Use aggregate Play Console and AdMob reporting and audience-appropriate gameplay metrics where permitted. Track store visits to installs, first delivery completion, level five completion, next-day and seven-day returns, daily puzzle participation, level abandonment, crash rate and impressions per active player. Keep ad frequency stable while evaluating gameplay. Review raw counts alongside percentages for small samples.

## References

- [Play immediate updates](https://developer.android.com/guide/playcore/in-app-updates/kotlin-java)
- [Testing Play updates](https://developer.android.com/guide/playcore/in-app-updates/test)
- [Play Games leaderboards](https://developer.android.com/games/pgs/leaderboards)
- [Google Play Families policies](https://support.google.com/googleplay/android-developer/answer/9893335)
