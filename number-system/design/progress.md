# Progress (lead's note, for picking the work up again)

**THE OWNER CHANGED THE PLAN (28 Dec, 18:55).** Phase 1 = the opening, Chapters 1 and 2, their games, then the ten reviewers and fixes (up to four rounds, all ten at 8/10 or more, no serious problem). Chapters 3 to 9, the other games, Practice Room and daily pages wait for the next phase: **do not start them** until the owner says so. Goat Bridge and The Gap Game are finished already and stay on the site.

**Chapter 1: played by the lead** (See it with its game in 3D English, Work it with games and misses in flat Hindi, Break it): all well, looks good. `#ch1` first load 289 KB English, 345 KB Hindi. Inspected by `inspect-ch1` (6c81441, 2f3ec80, 65d7cc1): six serious faults fixed, none known left. Lead re-ran npm test, ch1 see, and 260 random taps on ch1 twice and loader 1, 3, 4: all well.

**STATE, 28 Dec 22:35 (paused at 84% of the 5-hour limit, weekly 78%; resets 02:30 IST and 3 Jan 16:30).** Step 4, round 1. Five of ten reviews are in: struggling 7, average 7, bright 8, gamer 8, script critic 6.5 (`docs/number-system/reviews/site-round-1/`). The lead's list there (`lead.md`) says what is to be fixed, by whom, and how. `fix-story` (part A) and `fix-games` (part B) were told to save and stop; continue them by message, one at a time.

**What the two fixers left (22:45; 749b22e, baf6ca6, ec0341a; npm test 62 of 62):**
- Games done: S20 to S23, 24 to 31, S41, 42. Goat Bridge's controls broke and were mended at the very end: play it first. Night Loader level 4, Hindi and its new buttons not looked at.
- Story done and looked at by the fixer: S1, S2, S3, S4, S6, S8, S33, 12, 14, 15, 16. Done, not looked at: S7 in 3D, S9, S10, S34, 17, 18, 19, 32, 35 to 39. Half: S7 flat (stones, not sacks), 40. Open: S5, 21, 13, 20.
- Answer cards and keys moved to the thumb area, so test selectors may need a change. Results of the play tests run in the pause: `number-system/shots/night.txt`.

**NEXT:** finish the list; the lead looks at S1 to S10, S20 to S23, S33, S34, S41 on screen; private copy refreshed; then psychologist, professor, teacher, parent, coaching head (brief: `docs/number-system/reviews/site-brief.md`; start `node test/hand.mjs serve` and the preview server first), two or three at a time.

**Cost:** five reviewers at once took 54% of a 5-hour window and 8% of the week (150 to 210 calls each, not the 60 to 90 asked). Cap the calls. Round 2: only what changed and what was marked down.

Small things left in Chapter 1 from the design inspection: rivets behind the digits of the 0 to 9 plates at 200% text; the flat beam crosses Vahida and Pakka; 'a slab / a cube / a goat' have words only; crate labels blank for a second between 34 and 304; tablet, wide and Hindi pictures not looked at again.

**Night Loader: accepted by the lead** (levels 1-4, and 5 for Chapter 1's See it path; 3D English, flat Hindi, calm re-run). Chapter 1 by `3d-dev-a` still being built. Then: design leads inspect Chapter 1 and Night Loader (fresh agents, one pass), then ten reviewers (max five at a time; notes in docs/number-system/reviews/site-round-1/).

Gate 1 passed: UI, 3D and game leads each report no serious fault left. Known and accepted: Chapter 2 reaches 31,349 triangles in one ride (budget 30,000; 17 ms a frame at 6x slowdown on this Mac); `#ch2` opened directly in Hindi is 341 KB.

**28 Dec 2026, evening window (resets 21:30 IST).** Every piece of the slice exists. Gate 1 inspection by three design leads (`inspect-ui`, `inspect-3d`, `inspect-game`) is running; then the private link.

- **Goat Bridge: accepted by the lead.** Level 10 hang fixed (CUT spring overshot below zero). All ten levels won in 3D English and flat Hindi; 1, 4, 7, 10 calm Hindi; 1, 2, 8, 10 wide. Hints, dragging and the puzzle door tried.
- **Chapter 2: played by the lead.** See it, Work it, Break it in both languages, 3D and flat, with misses, tablet, wide, 200% text (games skipped at 200%). `html[data-big]` is set by app.js when text is large.
- **Opening, doors, map, settings, family** by ui-dev-a; **The Gap Game** by game-dev-c: both looked at by the lead.
- First load (test/weight.mjs): start 68/98 KB (en/hi), opening 268/298, Chapter 2 285/341 (over 300 in Hindi when opened directly; accepted for now).
- **Private copy for the owner's phone:** claude.ai artifact, slug `9ac455a4-47f7-404b-b10f-fd27b71b52ba`, owner only. To refresh it: `tools/site-copy.sh`, then publish_files with the changed files (paths from `shots/site/`), base_version from get_artifact.
- UI lead: no serious fault left. `inspect()` now measures against the phone's width; settings live at `#setup`.
- **Step 3 started 18:30, 28 Dec:** `3d-dev-a` builds Chapter 1 (picture, data, player), `game-dev-a` builds Night Loader. Plan: one developer per chapter (picture + data), one per game, two or three at a time.
- For step 3: `#doors-job` with all right needs the Ch8 recap; Ch1 is where "From the start" goes; Pakka's Hindi line in the opening is ours.

---
Older notes:

**Paused 28 Dec 2026, 12:47 IST** at 84% of the 5-hour limit (weekly 53%). Resets 16:30 IST. About 1% of the 5-hour limit per agent every 3 minutes; a full window costs about 13% of the week.

**Step 1 (design): done.** Guides `ui.md`, `3d.md`, `games.md`; start page, `#kit`, `#ch2-sample`, `#models`; places ch2 and opening. Owner has been sent the screens.

**Step 2 (slice): under way**
- ui-dev-b: `#ch2` plays See it, Work it, Break it (own report still to come). Lead has not played it.
- game-designer: The Cage, ten levels, accepted by lead; fixing size on phone, Hint word, triangles on level 4, story win screen.
- game-dev-b: Goat Bridge, ten levels play; polish going on. Lead has not played it.
- Not started: opening page and doors (ui-dev-a; `places/opening.js` is ready), The Gap Game (game-dev-c), tester, design leads' inspection, private link (artifact) for the owner's phone.

**Known faults and open points**
- Hindi Chapter 2 first load 307.7 KB (limit 300).
- Flat Ch2 picture takes 1.5 s to appear at 6x slowed processor.
- Yatra One font licence to be confirmed. Interface words and Cage level 6 task need a native Hindi reader.
- No Safari, real phone, screen reader, or sound by ear yet.
- `number-system/README.md` is out of date about stage.js; `drafts/` can go once all three big games exist.

**ui-dev-b's handover (commit 1e39962)**
- See it and Work it (English, 3D) and Break it (Hindi, flat, with misses) played end to end before the last fixes; only tests, Jump ahead and Skip story re-run since.
- Possible real fault: Work it + Practise only (Hindi, flat): a Cage level (perhaps 7) did not open within 9 s, once, on a busy machine.
- First-load weight in Hindi still not measured properly. Next: replay all paths in both languages, 3D and flat; weight; 200% text, tablet, storage off.
- `node number-system/test/chapter-play.mjs see|work|break [hi] [flat] [miss] [skip|practise] [jump] [shots]`; `node number-system/tools/our-words.mjs` lists about 130 lines worded by us, for a Hindi reader.

**game-dev-b's handover (commit 1106db0): Goat Bridge**
- Levels 1-9 won by taps in 3D English; after the last edits only 2 and 4 re-run. Peak 27,587 triangles, 14 draw calls.
- OPEN FAULT, level 10: miss at CUT 120, leave to `#start`, return, undo all, tap CUT +: hangs (twice). Level 10 not yet won in a test. Add those steps to `shots/gdbg.mjs` first.
- Never run yet: flat, Hindi, calm, 768/1280, story mode, `#goat-door`, dragging planks, hint steps. Third look: `shots/goat2.mjs [flat] [hi]`.
- Shared files changed: `js/pages/game.js` (goat added), `js/goat-rules.js` (`sawOff` added; needs a rule test).

**The Cage: accepted by the lead** (commit 502c8ad). Larger on a phone, Hint and Undo have words, peak 29,963 triangles. Lead re-ran after the last edit: all ten levels won in 3D English and flat Hindi; 34 of 34 tests pass. Open: sounds by ear, real phone; check Goat Bridge with the changed `frame.js`/`frame.css`.
