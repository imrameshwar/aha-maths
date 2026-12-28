# Progress (lead's note, for picking the work up again)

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
