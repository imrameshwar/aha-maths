# Games guide

Nine games, one frame, nine different weights. **The Cage is the pattern: play `#cage-1`, `#cage-4`, `#cage-door`, then read `js/games/cage/`.** Copy its shape, not its feel.

## 1. What every game shares

**Files.** `js/games/<id>/index.js` (hands and flow) · `sim.js` (movement, pure numbers, no drawing) · `look.js` (3D and flat, both drawing the same sim) · `text.js` (words) · rules in `js/<id>-rules.js` with a test. Ids: `loader cage stride goat lens dive drop gap thread`. Add your id to `READY` in `js/pages/game.js`.

**Frame** (`js/games/frame.js`): `makeFrame(root, { id, title, names, level, story, leave, app })` gives
`task(text)` · `say(text, who)` (replaces the task; `again()` brings it back) · `sum(parts)` (chalk on the wall) · `plates([…])` · `row({ hint, undo, canUndo, main, more })` · `hints([{ text, do }])` + `hint()` · `point(element)` (a slow breath of light: "touch me") · `nudge(element)` · `done({ sums, line, dare, again, next })` · `inset` (free part of the picture) · `host`, `pic`, `over`.
`drag(element, { down, move, up })` is the one way to follow a finger. `play.*`, `hum()`, `feel()` come from `js/sound.js`.

**Big enough:** what the hand works with is at least 40 px on a 360 px phone; zoom in before you add scenery.
**360 × 640:** picture 0–420, bar floats on 0–52, words 420–490, plates 72 px, bottom row 56 px. **From 1000 px:** picture left, the rest in a column at the right. The camera is locked and square-on; it moves by itself only to show a result.

**The loop of a move**

|Moment|Time|Rule|
|---|---|---|
|Touch|0 ms|plate down, or the thing in the picture grows 10%; a tick|
|First answer|under 100 ms|the thing leaves for its place, or is in the hand|
|Impact|150–400 ms after|sound, touch, and the *whole machine* reacts, not only the thing|
|Settling|until it rests|springs, never a fade; input is already open again|
|Go|0 ms|input shuts; 200–250 ms of leaning *back* first|
|Result|1.0–2.0 s|never over 2 s, however far; something countable ticks on the way|
|Landing|360 ms|overshoot, sound, a short silence, then the consequence|
|Win|lamp at once, words after 950 ms|or sooner, on any touch|
|Miss|look 1.9 s, or 4.2 s at a real surprise|any touch goes on at once|

**Hands.** Everything can be done three ways: tap the plate, drag the thing itself, keyboard. A dragged thing rides 34 px above the thumb. Letting go in the wrong place puts it back; it never costs a move.
**First ten seconds, no reading.** One place glows (`point` after 1.3 s), one thing can be touched, and it does something physical at once.
**Undo** takes back the last move, and after a result the whole last try. It is always free.
**Hint** is a button with its word on it (Hint / इशारा; Undo / वापस), made by `row()`. It speaks only when asked: 1 words + where, 2 words + does one step from *here*, 3 plays the rest and leaves **Go** to the learner. Use a solver, not a stored list, so hints are right from any position.
**A miss** is a place, not a verdict: show what the learner made, true to size, beside what was wanted. If no way on is left, **Start again** becomes the amber button. Never "wrong", never a buzzer, never shake.
**A win** is a lamp being lit, and light spreading through the picture from that point. No score, stars, confetti or jingle.
**After it:** the learner's own moves in chalk → one true sentence why → the dare ("5 moves. It can be done in 3.") → **Again** and **Next level**.
**Try once more** comes from: a near miss you can see, an undo that costs nothing, a dare with a number, a door you have not opened yet.
**Never:** timers, lives, coins, streaks, locked levels, counting misses.
**Flat view:** same sim, drawn as SVG, same hands. Less movement: `sim.jump()`, everything at its end at once.
**Budget:** 30,000 triangles, 50 draw calls, no drawing when nothing moves. Repeat things with `S.mesh(shape, { count })`.
**State for tests:** set `__aha.state()` and `__aha.where('thing:x')` (page pixel). Write a `test/<id>-play.mjs` like `test/cage-play.mjs`: real taps, every level.

**Weights at a glance**

|Game|Feels like|Main sound|Its small joy|
|---|---|---|---|
|Night Loader|grain, magnets|clicks that climb, then *thunk*|ten becoming one|
|The Cage|rope and load|creak, lurch, iron|the wrong doors|
|Stride|big boots in the dark|heavy steps, silence before the last|the valley lights up behind you|
|Goat Bridge|timber and iron|bolts, then hooves you can count|Baaki's opinion|
|Lens Cutter|glass and light|a ring, never a crunch|the beam moves as you slide|
|Tenth Dive|falling|wind, a digit clunking home|looking back up|
|Last Drop|liquid|a hum that climbs, one drop|one hand moves all tanks|
|The Gap Game|a duel at a table|flag pole, cloth|taking the last place|
|Thread & Squeeze|a string under tension|twang, a held hum|the thread snapping straight|

## 2. The nine games

### 1. Night Loader / रात की लदाई (`loader`)
- **Hand:** drag a job card onto the tray. *Receive:* cubes drop loose; sweep a thumb through them: they stick to it one by one. *Ship:* pull cubes out; a short bay glows; tap the bigger piece and it bursts into ten.
- **Answer:** card lifts 8 px at 0 ms. Each cube caught: `tick` with `pitch: 1 + 0.06 * n`, 40 ms apart. At ten: 120 ms of silence, squeeze together, `ring`, one rod. Burst: bulge 140 ms, `pop`, ten fall and settle in 380 ms. Lid shuts with `thud`.
- **Weight:** cubes are light and quick, a slab is slow. Picture: open crate from the front, three bays and a block's place; counter *Opens* on the lid in chalk.
- **First ten seconds:** two cards beside the tray, one breathing. A ghost thumb shows sweep and burst once.
- **Levels:** 1 order matters (304: 2 opens or 0) · 2 the reverse: *most* opens, 6 · 3 receiving first is not always best · 4 packing first puts a rod in the bare bay.
- **Miss:** the job still gets done; the opened packs stand beside the crate as torn wrappers. "You opened 2. It can be done with 0." **Dare:** opens. **Last:** 304 − 6 + 2 = 300 and 304 + 2 − 6 = 300, *Same cubes. Less work.*
- **Plates:** the job cards. **Flat:** bays from the front, cubes as squares.

### 2. The Cage / पिंजरा (`cage`), built
- **Hand:** plates **+** hang, **−** pull off; or drag a stone from its plate to the rail, or off the rail: the string stretches 0.62 of a floor, then the knot gives. Tap a door to chalk it. Go.
- **Answer:** stone in the air at once, 170–400 ms; on impact the rail dips, neighbours swing, the braked cage sinks 3–5 px towards where it will go. An empty loop stays where something came off.
- **Ride:** leans back 230 ms (`lurch`), then up to 5 floors a second; every floor clunks, its lamp blinks, and *the stone that pays for that floor lights up*, so the learner counts stones and floors together. Lands with a bounce (`land`), 360 ms, then the door.
- **Chalk:** asked for once per level; pressing Go a second time rides without it, and after two such rides it no longer asks. Level 9 needs it.
- **Miss:** the camera goes up to the door you reached: −4, 61 umbrellas open, slowly, then all at once; 1, the swing moves by itself; others a small thing. Carry on from there by touching anything.
- **Levels:** hang · pull off · balance · make something to pull · the other way · plan a trip · bags · mixed bags · the unknown · bunches. Level 7 hints by itself. `#cage-door`: one balloon, one stone, no words, then level 4.
- **Size:** the camera comes as near as the doors and the hanging things allow; `GRID` in `sim.js` gives each level its size and spacing. Things hang like bricks, 4, 3, 4, so nothing touches at 12.
- **Last:** 3 + 2 + (−2) − (−2) = 5. **Flat:** done.

### 3. Stride / क़दम (`stride`)
- **Hand:** pull Pakka's two boots apart; they click at 1/2, 1/3 … 1/6 of a span. Tap **+** for each stride. **Go.**
- **Answer:** the leather creaks as it stretches (`creak`, pitch rises as the stride gets *shorter*); each stop `snap`. While planning, only the *first* stride shows as a pale footprint, never the whole row: judging is the game.
- **Walk:** 300 ms a stride, `step`, a glowing footprint stays. The last stride takes 700 ms: foot out over the dark, no sound, then down.
- **On the hook:** he hangs the lantern, the stretch behind him lights, hill by hill. **Off:** he hangs it where he stands; the gap to the hook shows as a dark piece with a chalk bracket. Wet plank: one foot slides 200 ms, he sits down, `thud`. Try again from 0 in 400 ms.
- **First ten seconds:** the right boot breathes.
- **Levels:** 1 copy (3 × 1/4) · 2 avoid wet 1/2 and 2/3 (5 × 1/5) · 3 judge on a blank Line (5 × 1/3) · 4 reverse: cut 0 to 3/4 in 3, walk 4.
- **Dare:** none needed, answers are single; ask instead "Hide a hook for a friend." **Plates:** boots stretch −/+, stride +. **Flat:** the Line from the side, same boots.

### 4. Goat Bridge / बकरी का पुल (`goat`)
- **Hand:** turn the CUT dial (drag; it clicks at each number); drag planks onto the gap; **Bolt**; **Go** lets Baaki walk.
- **Answer:** plank lands `plank` 180 ms, dust, the bank shivers. Turning CUT scores saw lines across every plank at once, with a `tick` for each number; planks that do not fit the cut show an uneven last piece, so you see *why* before you pay. Bolt: 90 ms a bolt, pitch climbing. Sawn-off pieces drop on Baaki's side.
- **Judge:** she tests with one hoof (300 ms), then one `hoof` per piece, 210 ms apart: you hear the sum. **Short:** walks to the edge, looks down, looks at Pakka, sits (900 ms). **Long:** stands on the hump like a queen. **Just right:** last hoof on stone, the lamp on her side lights.
- **Miss is worth it:** the gap that is left is measured in chalk with its true size ("1/12 m"). Planks stay; change one and Go.
- **First ten seconds:** one plank breathes, the gap has the same length twice over.
- **Levels:** 1 meet the goat · 2 pick two · 3 CUT before planks · 4 subtract: she eats three pieces, `crunch` each · 5 two ways · 6 glue back · 7 glue once · 8 two gaps at once · 9 exactly three make 1 m · 10 without the 1/3. From the puzzle door: one free plank, then level 2.
- **Dare:** fewest bolts. **Last:** 2/3 + 1/4 = 8/12 + 3/12 = 11/12, the bridge folding into it (700 ms). **Plates:** planks or crates. **Flat:** side view, bridge to scale.

### 5. Lens Cutter / लेंस की कटाई (`lens`)
- **Hand:** snap a sheet to an edge of the block (three large handles); slide along it to choose how many slots stay. **Go** cuts.
- **Answer:** while sliding, the light through the block is live: the spot on the 0-to-1 wall bar moves with the thumb, `glass` very softly at each slot. The planned cut is light, never glass.
- **Go:** beam narrows 200 ms, silence 120 ms, one clear `glass`; the offcut slides away 350 ms, turns once and *stays on the bench*, unbroken.
- **Miss:** the spot lands at its true value beside the ordered mark, with its own fraction in chalk. Slide again: nothing was cut.
- **Levels:** 1 half of a half · 2 no halves: 2/3 × 3/4 · 3 rescue 2/3 into 2/5 · 4 the peak: four lenses, no scrap. When it works three offcuts turn, stand and line up with the fourth (1.6 s); one light goes through all four.
- **First ten seconds:** a sheet leans on the block and breathes. **Level 4 miss:** odd scrap stands next to one lens; rewind by one touch.
- **Dare:** level 4 needs none; 2 and 3: "Is there another pair?" only if there is. **Last:** 1/2 × 2/3 × 3/4 = 1/4. **Flat:** block as layers from above.

### 6. Tenth Dive / दसवाँ गोता (`dive`)
- **Hand:** slide a thumb over ten gaps; the one under it swells 15% and shows its digit. **Go** falls into it. **Land** on its left post. **⟲** floats up. To ask, tap a post.
- **Fall:** lean 180 ms, 620 ms of `fall`: the gap grows at an even rate until it is the world, ten new posts rise, the digit clunks into its ring (`ring`) and the next place's ring opens. Above, the last kilometre is a thread with your place marked on it.
- **Ask:** the needle swings, overshoots, settles in 500 ms on AHEAD or BEHIND; the posts that are now impossible go dark, one by one, `tick`. That darkness is the joy: half the world gone for one question.
- **Miss:** you land, and a chalk bracket gives the distance ("450 m"). Float up and fall again.
- **Levels:** 1 1.05: the zero gap is a gap · 2 twin lights: on which dive do they part · 3 the glove: beat Pakka's 17 (middle first gives 8) · 4 the light, in 4 questions.
- **Dare:** questions used. After 17: "It can be done in 8." **Last:** 1 + 4/10 + 1/100 + 4/1000 = 1.414. **First ten seconds:** one gap breathes under a small lantern.
- **Flat:** the Line, and below it the chosen gap stretched to full width; one row per dive.

### 7. Last Drop / आख़िरी बूँद (`drop`)
- **Hand:** drag a cart under a tank (or tap both); then one wide handle pulls **one** level line across all tanks. **Go.**
- **Answer:** the line moves with the thumb, all tanks slosh with it and settle in 500 ms; `hum('engine')` climbs with the percent; litres run live under each tank. The percent is large, once.
- **Go:** valves open 250 ms, carts roll out together, engine hum, cut; they coast, slowing; one `drop`; the last cart creeps the final metre. 1.8 s in all.
- **Win:** each lamp lights as its cart stops under it. **Miss:** a cart stands short or past, with its litres on it, under a lamp with other litres. Both numbers side by side.
- **Levels:** 1 25% of 60 · 2 choose the tanks, 20% · 3 30% · 4 backwards: stretch the tape until 96 sits at 120 · 5 three carts, two answers.
- **First ten seconds:** the handle breathes, one tank, one lamp. **Dare:** level 5: "There is a second way." **Last:** 30% of 50 = 15; 30% of 150 = 45. **Flat:** bars, widths to scale.

### 8. The Gap Game / बीच का खेल (`gap`)
- **Hand:** tap a tile: its faint marks appear in both sides of the last flag; tap a mark. **Go** plants.
- **Answer:** tile lifts at once and stays up; marks draw themselves outwards from the flag, 30 ms apart, `tick`. Plant: flag falls 160 ms, `flag`, cloth opens; the tile is gone *for both* and slides off the table. Then the chosen gap swells to fill the screen, 450 ms.
- **The rival:** thinks 500–900 ms, visibly: Noor's hand hovers over a tile, once over the wrong one. Pakka slams his. She never hurries you. No clock.
- **A loss:** the rack is looked through (each tile laid against the gap, 250 ms each, none fits). You still press **Halve the gap** and plant the last flag. Then the board runs back to the last turn that was open: "It was still open here." **Show me her trick** plays it.
- **Win:** your flag is the last; its lamp lights the whole gap.
- **Levels:** 1 Pakka, always the biggest number · 2 Noor eating biscuits · 3 eyes open, small board, one key move 5/4 · 4 who goes first?
- **Two people:** phone flat, a **Go** at each end, lit on your turn. **Dare:** play the other side. **Plates:** the rack, up to 7 in two rows. **Flat:** it is flat already; 3D only gives flags, lamplight and hands.

### 9. Thread & Squeeze / धागा और शिकंजा (`thread`)
- **Hand:** three sliders, along, across, up. **Pull** whips the thread straight. Two clamps, a tenth apart, slide together. **Exact** when it sits on a lamp.
- **Answer:** each slider step: the square under it fills tile by tile (35 ms each, `tick`), the thread stretches corner to corner and its tone rises (`hum('thread')`, set by length).
- **Pull:** lean 200 ms, whip 260 ms along the Line, `twang`, quivers 700 ms and lies still. Squeeze: clamp steps `snap`; when one square is under and one over they bite, the thread hums, the lamp lights.
- **Miss:** the thread stops short or flies past the lamp; both squares stand there: "Yours: 4. Lamp: 5. What adds one more?" Sliders stay as they are.
- **Levels:** 1 · 2 flat · 3 go up · 4 exact 3 · 5 one slider only · 6 clamps first · 7 two threads · 8 exact 5 · 9 light all you can: lamps 1 to 10 stay lit; 7 stays dark · 10 the refusers. Show the "7, 15, 23" line only after 15 *and* 23 are found; sliders reach 5 here. From the puzzle door: light lamp 1 first, then the challenge appears.
- **Dare:** 9 and 10 are the dare. **Last:** 1² + 2² = 5, and 2.2² < 5 < 2.3². **Flat:** squares on the two sides, the thread laid down with an arc.

## 3. Sound

Off until asked for. Made in the browser; no files. `play.<name>({ pitch, vol })`; `hum('engine' | 'thread' | 'wind' | 'lamp')` returns `{ set(0..1), stop() }`; always stop it. `feel('tick' | 'soft' | 'thud' | 'lurch' | 'land' | 'lamp')` for the hand. `play.lamp` is the only win sound, `play.hm` the only miss sound, and most misses have none because the picture is speaking. Never two loud sounds at once; repeats change pitch a little. Everything must also be clear with sound off.
