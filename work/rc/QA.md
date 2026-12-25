# Parcel Fit 1.0.2 · build 3

**Recommendation — internal device testing only.** The web build, debug APK and signed AAB passed the checks below. Physical device performance, upgrade safety and production services remain open. No deployment, upload, Git push, signing change or spending. Local work started from a modified checkout and preserves the existing league and journey work.

## Results

| Area | Cause and change | Evidence and status |
|---|---|---|
| Drag and tap | Rounding rejected near misses. A tap used one invisible anchor. src/placement.ts and src/main.ts try nearby legal origins within 0.78 cell and accept a tap anywhere on the shape. Letters, checkmarks, ! and tray × distinguish states. | PASS. Real invalid return and 0.57-cell edge rescue. All solution gaps checked for tap coverage, legality and no false ×. Full campaign handler tests with rotation, overlap, undo and hint recovery. Temporary dispatch rules are checked on placement, while × represents geometric and fixed-rule impossibility. |
| Instructions and tutorial | CSS suppressed both messages. index.html, src/style.css and src/main.ts restore a status strip, skip actions, rule and star prompts, trial Fire Truck at 5, new-star coin explanation and a progress summary. | PASS. Chrome touch 360×680 and mouse 1260×840 each cleared 1–10 with three stars using solution-guided inputs. No interstitial. This tests controls and solvability. New player comprehension still needs a playtest. |
| Hints and undo | The first click called help directly. Preview now runs on a copy. Apply commits one change. A failed layout identifies boxes to move. src/main.ts and src/session.ts retain 24 current-board undo entries, including tray turns. | PASS. Repeated preview, triple Apply, restart, campaign and Daily reload, restored rotation and applied hint undo. Undo counts as an action and does not refund a spent hint. Older saves have no prior undo records. Switching campaign boards starts a fresh undo stack. |
| Daily and saves | Daily recreated its game and skipped storage. Invalid coordinates invalidated the entire campaign. src/session.ts, progress.ts, driver.ts, main.ts and online.ts separate Daily by local calendar day, preserve counters and repair valid cells. v1/v2 load as v3. Online backup remains v2 compatible and omits session history. | PASS. Completed Daily reopened without paying again, explicit restart, date rollover lookup, partial corruption with stars, coins and paint retained, malformed primary fallback and denied storage. Android process termination and resume passed. NOT TESTED simultaneous writes across tabs or power loss between separate storage keys. |
| Home, garage and rivals | Daily status, next truck and balance were buried. Offline standings lacked an entry. Updated index.html and main.ts expose progress, remaining clears and explicitly labeled AI alongside the existing online board. | PASS. Browser opened offline AI. Local score server and Worker checks passed. NOT TESTED production leaderboard or account recovery. |
| Art and accessibility | src/fleet.ts keeps the connected pipe renderer and adds a reel on square racks. src/main.ts adds markers, touch vibration preference and Hindi core controls and feedback. | PASS for sampled Fire Truck, Hindi Undo, visible errors and board bounds at 320×420, 320×568, 390×844, 844×390, 768×1024 and 1280×760. PARTIAL. Translation is labeled partial. No exhaustive visual inspection of every rotation, dialog, language or theme. |
| Replay | Counter conflated actions and placements and Next wrapped. src/main.ts labels placement changes, stops at the end and adds Previous and Replay. | PASS on both Chrome profiles. Scoring and existing records retain their formats. |
| Performance | Drawing repeated the lifted piece and legal checks. src/main.ts caches them alongside the existing static scene, adapts effects after slow frames and cancels interrupted drags. | PASS for sampled interactions and cancellation. No storage writes during the sustained drag. Physical performance target unverified. |
| Ads | Early milestone interruptions, potential repeated reward callbacks and development IDs. src/ads.ts, native-ads.ts and main.ts gate milestone ads from 15 clears, deduplicate rewards, use debug IDs and keep release IDs and child-directed configuration. | PASS mock rewards, dismissal, duplicates, cooldown and unavailable fallback. NOT TESTED live SDK fills, consent regions, real ads or Teacher Approved eligibility. Existing external web ad scripts merit a separate child-safety review before release. |
| Web | Live /play/ requested relative assets that returned HTML. public/play/index.html redirects the production path to its parent. | PASS local dist from both paths to a visible playable board with JS, CSS and PNG MIME types. The separate tracked offline edition in play/index.html was left intact. Live site remains unchanged. No standalone privacy, support or ownership HTML files were found in the checkout. Preserve externally hosted pages at deployment. |
| Build and content | Existing 1,000 boards, 15 trucks, package com.parcelbox.game, signing setup, app-ads.txt and update manifest preserved. | PASS npm test, journey, Worker, local league, new RC checks, TypeScript, Vite, Capacitor copy and Gradle debug APK and release bundle. 1,000 unique challenges under the existing equivalence check, 5,000 partial packings including 4,316 dead ends, 10,000 layout cases and 123 bonus boards. Sound, settings, animations, stars and update logic passed automated checks. |
| Android | Native Back and cancellation during app interruptions added. | PASS isolated Android 15 emulator, 720×1440, two virtual cores, 2 GB RAM. APK installed, offline cold activity startup 1,928 ms, Back, background, force stop, relaunch and Daily undo passed. APK v2 verified. AAB jar verified with self-signed chain and no timestamp warnings. Bundled game files matched dist in both. NOT TESTED Play signing acceptance, upgrade over published build, audible sound, physical haptics, thermal throttling or battery. |

## Measurements

Milliseconds, median / 95th percentile. Canvas draw-start intervals during dragging measure JavaScript rendering cadence. Input measures the last dispatched move to the next canvas clear, excluding touch hardware, event queue before dispatch, GPU work and display latency. These numbers cannot guarantee 60 FPS.

| Environment | Classic level 7 frame | Fire level 101 frame | Classic / Fire input p95 |
|---|---:|---:|---:|
| Chrome before | 16.7 / 17.5 | 16.7 / 17.4 | 0.1 / 0.1 |
| Chrome candidate | 16.7 / 17.7 | 16.7 / 17.0 | 0.1 / 0.1 |
| Android emulator candidate | 16.8 / 25.3 | 16.7 / 19.2 | 0.4 / 0.3 |

Chrome used reduced motion, 141–142 intervals per theme. Emulator samples covered three two-second swipes each, 321 and 346 intervals. No emulator baseline. Small differences in browser timings do not establish a general speedup. Chrome candidate pickup p95 was 1.2 / 0.9 ms, rotation 0.5 / 0.4 ms, release handler 0.5 / 0.4 ms for Classic / Fire. These are small samples of 4–5 events including tray returns. Separate solver suite maximum 1.4 ms across 18,951 calls. A hundred campaign saves measured 0.1 / 0.2 ms including serialization.

A separate 64.06-second Fire drag captured 3,841 intervals, 17.4 ms p95 and zero storage writes. After forced garbage collection, JS heap grew from 6.35 to 6.79 MB, including measurement arrays. This short run cannot rule out a leak.

## Release gates

1. Test a signed upgrade from the published version on a dedicated Play test device. Keep the Play installation and its saves intact. The debug APK uses a different key and should go on a separate device. Verify version code availability and the update manifest before rollout.
2. Run sustained play on a low-end physical phone across both themes. Check frame pacing, touch response, heat, battery, vibration, sound and interruptions.
3. Review partial translations, real SDK consent and ad failure paths with test inventory, privacy and support links, and the hosted player service. Recheck live paths only after a separately approved deployment.

See before/ and after/ for five matched screenshots each, evidence/ for logs, and tests/ for browser reproduction. Targeted tests also live in work/rc-checks.ts, work/mobile-checks.ts and work/ui-checks.ts.
