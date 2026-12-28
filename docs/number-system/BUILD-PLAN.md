# Build plan: the number system site

For the session that builds it. The script is finished. Do not rewrite it; build it. The owner wants a site that students of **all** types love: 3D simulations, stories and 3D games, beautiful and easy to use on a phone.

**The order the owner asked for:** designers and developers first, until the UI, the 3D and the games are polished. Only then the students, teacher and other reviewers.

## 1. What is ready

|Where|What|State|
|---|---|---|
|`docs/number-system/world.md`|Story world, people, opening, shared rules, words to use|Final script, draft 4|
|`docs/number-system/chapters/ch1.md`–`ch9.md`|Every scene, simulation, game, path and answer key|Final script, draft 4|
|`docs/number-system/daily.md`|Three daily-life pages|Final|
|`docs/number-system/practice/*.json`|240 practice questions with solutions|Final; load these files, do not retype them|
|`docs/number-system/checks/`|Scripts that check every number in the text|All pass|
|`number-system/js/*-rules.js`|Rules and levels of The Cage, Goat Bridge, The Gap Game|Tested: every level searched completely|
|`number-system/js/core.js`, `stage.js`|Language, saving, fractions, sound; 3D stage, goat, Pakka|Works in a desktop browser without a graphics card; not tried on a phone|
|`number-system/lib/three.min.js`|three.js 0.188, only the parts used (141 KB compressed)|Rebuild if you need more of it, see `number-system/README.md`|
|`number-system/drafts/`|First drafts of the three game screens|All 26 levels open without an error, in 3D and flat. Never played through, no styling. Reuse or replace freely|

If script and code disagree, the script wins. If two script files disagree, the chapter wins over `world.md`, and the answer key decides the maths.

## 2. Rules that do not change

1. Everything goes in `number-system/`. **Do not change the live site's files.** Do not link to the new folder from the live site.
2. **Never push to `main`:** it publishes the live site at once. No pull request unless the owner asks.
3. No build step, no login, no tracking, nothing leaves the phone. English and Hindi everywhere, with the script's own lines.
4. No streaks, coins, lives, timers or prizes. Hints only when asked for, except Cage level 7. No "wrong!".
5. Phone first: 360 px wide, one thumb, targets at least 44 px, nothing scrolls sideways.
6. Budgets: 300 KB compressed on the first load, 30,000 triangles, 50 draw calls. Pictures that do not move cost no battery.
7. Every 3D view has a flat view with the same action and numbers (no WebGL, reduced motion, or by choice). Where size must be judged, the camera goes square-on.
8. A sentence that gives a reason must be true and its conclusion must follow from it. Three such lines slipped through earlier reviews.
9. Story beats that every route keeps are listed in `world.md` ("Story spine").

## 3. The team

Give every agent this file, the script files it needs, and the files it owns. Two agents never edit the same file.

**Design leads**

|Role|Makes|Owns|
|---|---|---|
|Senior UI designer|Look, type, colour, spacing, every control and state, page layouts for 360, 768 and 1280 px, in both languages|`number-system/design/ui.md`, `css/`, `js/ui/`|
|3D designer|3D look: shapes, colours, light, cameras, motion, the people (Vahida, Noor, Pakka, Baaki), each chapter's place, triangle budget|`design/3d.md`, `js/stage.js`, `js/models/`|
|Game designer|Feel of each game: response to each touch, timing, sound, first ten seconds, level order, what a miss looks like|`design/games.md`, `js/sound.js`|

**Developers**

|Role|How many|Owns|
|---|---|---|
|UI developer|2|A: start page, map, doors, settings, family cards. B: scene player, dialogue, paths, Practice Room, daily pages|
|3D developer|2|A: simulations and places for Ch1–5. B: Ch6–9 and the Loop Room|
|Game developer|3|A: Cage, Night Loader, Stride. B: Goat Bridge, Lens Cutter, Tenth Dive. C: Gap Game, Last Drop, Thread & Squeeze|
|Tester|1|Playwright tests, speed and size measurements, `test/`|

**Reviewers, only after gate 2:** psychologist, script critic, gamer, professor, teacher, parent, coaching head, and three students (bright, average, struggling).

**Working together**
- Run at most **five agents at a time**. Ten at once used up the owner's usage limit twice, and unsaved work was lost.
- Every agent saves as it goes. The lead commits and pushes after every finished piece.
- Agents may message each other. Shared decisions go into the `design/` files, not only into messages.
- The lead looks at the screenshots and plays the page itself before accepting anything.

## 4. Steps and gates

**Step 1. Design.** The three leads write their guides together, with real pages and not only text: one finished chapter screen, one finished game screen, the start page. Send the owner screenshots and go on; change course if the owner answers.

**Step 2. One complete slice.** The opening minute, all of Chapter 2 with The Cage (all four paths, both languages, flat view), Goat Bridge and The Gap Game. Everything else copies what is learned here.
**Gate 1:** the slice passes the checklist in section 5. The three design leads each inspect it and list faults; fix and repeat until none is serious. Publish it privately so that the owner can try it on a phone.

**Step 3. The rest, in waves:** Chapters 1, 3, 4 and 5; then 6, 7, 8 and 9; then Practice Room, daily pages, map, family cards, class view.
**Gate 2:** the whole site passes section 5, and the design leads have no serious fault left.

**Step 4. Reviewers.** Now the ten reviewers use the **real site** in a browser, not the code or the script. Each student role plays the whole route it would choose: struggling = See it, average = Work it, bright = Jump ahead and Break it. Each saves scores out of 10 (overall and per chapter), serious problems with screenshots, and up to six smaller ones to `docs/number-system/reviews/site-round-N/`. They do not read each other's notes.
Fix and repeat until **all ten give 8 or more and no serious problem is left**. After four rounds, show the owner what is still disputed.

**Step 5. Hand over.** Tell the owner plainly what is tested and what is not. Going live is the owner's decision.

## 5. Checklist for gates 1 and 2

*Works*
- [ ] Every scene, level, path and button is played by a script, in English and Hindi, 3D and flat, with no error
- [ ] Every level can be won with the script's answer; every listed wrong answer gets the script's reply
- [ ] Reload returns to the same place; Back works; works with storage switched off
- [ ] All scripts in `docs/number-system/checks/` and all tests in `number-system/test/` pass

*UI*
- [ ] No clipped, overlapping or tiny text at 360, 768 and 1280 px, in either language, or at 200% text size
- [ ] On a 360 × 640 screen the picture, the task and the main button are visible together in every game
- [ ] Contrast at least 4.5 : 1; works by keyboard; screen reader names on every control
- [ ] Every control has its own look for pressed, disabled, chosen and focused

*3D and feel*
- [ ] The people look like the same people in every chapter; no object floats, clips or pops
- [ ] Each touch gets a visible answer within 100 ms; each game has its own weight and sound
- [ ] Within budget; at least 30 pictures a second with the processor slowed six times, measured on real graphics if possible. A machine without a graphics card says nothing about a phone, so say which one was used

## 6. What people asked for before launch

- Five students who fail maths tests play **See it** alone, all the way through Ch9. Ask only: "Where did you want to stop?"
- Try Ch6's middle sittings and Ch9's proof with anxious, dyslexic and easily distracted students; try Jump ahead with fast ones.
- The Cage, Goat Bridge and The Gap Game on cheap phones, with real players.
- The Practice Room goes live together with the chapters.
- A native Hindi speaker reads everything. School terms and class levels should be compared with NCERT books; the site could not be reached earlier.
- Check that the title "Not on the Map / नक्शे पर नहीं" is not already used by something similar.

AI reviewers cannot replace any of these.
