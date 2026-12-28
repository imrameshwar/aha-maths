# UI guide

**One night, one lamp.** See every control at `#kit`, a finished chapter screen at `#ch2-sample`, the start page at `#start`. Import everything from `js/ui/index.js`. If you need a colour, size or time that is not in `css/tokens.css`, you probably do not need it; ask the UI designer.

## 1. The look in six rules

1. **The picture is the page.** It runs edge to edge and melts into the night; the words stand in the dark under it. No frames, cards, badges, drop shadows or glass.
2. **Amber = the one next thing to do.** One amber plate on a screen, near the thumb. Amber is also lamplight in the pictures, never a decoration of the page.
3. **Teal = what the learner made, placed or chose.** Nothing else is teal.
4. **Things are made of something.** Buttons are enamel plates with two screws; they go down when pushed. Wires and the shift log are paper. Sums are chalk. Nothing is a floating rectangle.
5. **One thought at a time.** One spoken line, or one task, or one question. Never two paragraphs.
6. **No red cross, no "wrong", no confetti.** After an answer the chosen card stays teal, the others become outlines, and the picture shows what happens.

## 2. Colour

|Token|Hex|For|Contrast|
|---|---|---|---|
|`--night0`|#070E18|deepest night, sides of dark plates||
|`--night1`|#0D1826|the page; bottom of every picture and all fog||
|`--night2` / `-hi`|#17263A / #1F3149|dark plates, sheets||
|`--night3`|#2C405A|lines, outlines of disabled things|not for text|
|`--night4`|#7088A3|inactive lamps, underlines|4.9 on night1|
|`--chalk`|#F4EDDD|words|15.3 on night1, 11.3 on a plate|
|`--chalk2`|#B8BCBC|quiet words|9.3, 6.9 on a plate|
|`--amber`, text on it `--amber-ink`|#FFB648, #2A1702|the next step|9.9; amber on night1 10.2|
|`--lampcore`|#FFE0A3|light itself, Vahida's name, focus ring|14|
|`--teal`|#57D3BE|the learner's own|9.8|
|`--vermilion`, `--vermilion-ink`; as text `--pakka`|#E8674B, #260B04; #FF9A80|Pakka, his stamp|5.7; 8.7|
|`--paper`, `--ink`, `--ink2`|#F1E3C2, #2A1C12, #6B4E33|wires, log, tags|13.0; 6.0|
|`--rust`, `--stone`|#F08A5D, #8FA0B0|balloons (+1, round), stones (−1, square)|dark numbers on them|

Never colour alone: chosen has a tick, balloons are round, done lamps are filled, "Maybe" is a wavy line and "Confident" a straight one.

## 3. Type

|Voice|Font|Where|
|---|---|---|
|The sign painter|**Yatra One** (`--sign`), after Mumbai railway signs, both scripts|titles, tasks, questions, buttons, names, painted numbers|
|The reader|**Mukta 400** (`--read`), both scripts|everything spoken or explained|
|The chalk|**Kalam 700** (`--chalkhand`), numbers and signs only|sums on the wall, `sum()`|

- There is **no bold**. For weight use Yatra or `<b>` (lamp-coloured). No italics.
- Sizes: hero 45 → 92 px, `--t-title` 30/36, `--t-task` 23/26, `--t-say` 21/24, `--t-body` 18, `--t-small` 15. Nothing smaller than 15 px except the swatches of `#kit`. All in rem, so 200% text works.
- Hindi gets more line height by itself (`:lang(hi)`): 1.58 instead of 1.42, signs 1.36 instead of 1.18. Set `lang` on any piece of text in the other language. Never set a fixed height on text.
- Minus is `−` (U+2212). `say()` and `task()` put a no-break space between a word and the number after it; tests must read U+00A0 as a space.
- Fonts: 23 KB for Latin, 57 KB more for Hindi, only loaded when Hindi is shown; Kalam 8.5 KB when there is a sum. Made by `tools/make-fonts.py`, which proves with 23,000 shaped forms that no Hindi join was lost. All three under the **SIL Open Font License 1.1** (Yatra One © The Yatra Project Authors; Mukta © Ek Type; Kalam © Indian Type Foundry). We changed one letter of Yatra One: its small z looked like a 3.

## 4. Space, shape, motion

- Steps of 4 px: `--s1` 4 … `--s7` 48. Side margin `--side` 20 px, 32 px from 700 px. Targets at least 48 px (`--touch`).
- Corners 5 px (`--round`): enamel, not pills. Depth is a solid lower edge, 4 or 5 px, never a blur.
- **Press:** down at once (0 ms), back with a small overshoot (180 ms, `--weight`). **Words** rise 11 px in 280 ms. **Wires** print from the left, 14 steps. **Chalk** is drawn from the left, 520 ms. **Lines and lights** use `--ease`. Nothing only fades.
- Less movement (system or setting) makes every one of these instant; nothing may depend on an animation ending.
- Nothing loops, except the far light and "busy".

## 5. Layouts

**Phone, 360 × 640** (`.scene`): picture 53% of the height (340 px), words in the middle, thumb zone at the bottom. The bar floats on the picture's first 52 px: map, progress wire, settings. What matters in a picture stays between y 56 and 308. The words scroll if they must (200% text); the thumb zone never moves.

**Games, 360 × 640:** picture 0–436 (bar floats), one task line that Pakka's or the world's message *replaces* 436–492, one row of 1–4 `plate`s 496–568, then Hint, Undo and the amber Go 576–632.

**Tablet, 768:** the same order; picture 62%, words 640 px wide in the middle.

**Desktop, from 1000 px (and phones lying down):** picture left at full height, words and buttons together in a column of up to 480 px at the right, at the height of the eyes, not at the bottom edge. Above them the last two lines stay, dimmed (`.aside-top`). Arrow keys and space work and are shown.

**Start page, desktop:** title and doors left, valley right, the nine chapters as lamps along one cable.

## 6. Reading a chapter with one thumb

- **Next** is always at the same place. A tap on the words does the same. A small arrow left of it goes back one line; back never undoes work.
- Whoever speaks has three chalk ticks over the head: `speaks(pic, place.at(who))`. The name stands over the line in the person's colour. A wire is a strip of paper.
- A choice shows itself in the picture at once (the chalk cross on the shaft), before anything is judged.
- While the learner hangs things, the sum on the wall changes with every touch: `3 − 2 = 1`. The learner's own number is teal.
- `sureness` stands in the thumb zone from the beginning, asleep, and wakes when a card is chosen. Nothing jumps.
- When the task is done, the plates make way for Next. No "well done" screen.

**Text length:** a spoken line at most 110 characters (3 lines at 360 px), a task 60, a question 90, a card 45 (across: 14), a button 22, a plate's word 10. A longer script line is shown in two taps, cut at a sentence.

## 7. Controls (`js/ui/`)

Text is a pair `['English', 'हिंदी']` or a finished string. All return a DOM element; `act` becomes `data-act`.

|Call|Use, and its states|
|---|---|
|`button({text, kind, act, icon, iconAfter, wide, disabled, onclick})`|`main` amber, one per screen · `quiet` dark · `text` underlined · `stamp`, `return` for Pakka. Pressed: down and darker; disabled: outline only; `b.busy(true)`: three taps of the telegraph|
|`iconButton({icon, label, act, onPic, pressed})`|48 px; `onPic` on a picture; `b.icon(name)` changes it. Icons only from `icons.js`|
|`plate({sign, art, count, label, act, name})`|one act on one kind of object; `b.count(n)`; keeps its pressed look while a finger is down, so a drag can start from it. `stoneArt`, `balloonArt`|
|`row(…)`|side by side; add class `grow` to what may stretch|
|`say({who, text, past})` · `task(text)` · `ask(text)`|speakers: vahida, pakka, wire, noor, you, narrator|
|`sum(parts, {small})`|`['−5 − ', {lit:'(−2)'}, ' = ', {mine:'−3'}]`: `lit` glows, `mine` is teal|
|`term(word, {pic, means})`|a word with a picture|
|`choices({items, across, chosen, onpick})`|`.pick(i)`, `.lock()` after the answer. Items: text, or `{big:'−5', text}`|
|`sureness({onpick})`|Maybe / Confident; `.lock(true/false)`|
|`verdict({onpick, act})`|Send back / Stamp, always in this order, always equal|
|`order({items, onchange})`|tap the reasons in order; tap again to take out|
|`dial({value, min, max, small})` · `dials(a, b)`|a drum, up is greater; buttons, hold, drag, arrow keys|
|`keypad({minus, point})`|for numbers over about 20|
|`slider({label, min, max, step, value, ends, show})`|with its number in teal|
|`paths({value, only, onpick})`|See it / Work it / Break it|
|`progress({stops, at})`|round lamps are scenes, squares are resting places; `.set(i)`|
|`levels({count, now, done, onpick})`|nothing is ever locked|
|`strip({from, to, marks, dark, metres, line})`|the Address Strip; `.shrink([[1, 2]], {metres, line})` closes the gap and leaves its old place pale|
|`log(lines)` · `rest({stop, of, text, onNext, onStop})`|paper log; mugs of tea, one per stop|
|`marks({value, onpick})` · `markArt(k)`|Whose shift?|
|`sheet({title, body})` · `lever` · `setting` · `openSettings(app, extra)`|from the bottom on a phone, from the right on a wide screen|

Focus is a 3 px lamp-coloured ring 4 px outside, on keyboard only. Groups of choices move with the arrow keys.

## 8. Before you say a page is done

At 360, 768 and 1280, both languages, flat and 3D, and once with 200% text: is there exactly one amber thing? Can the thumb reach it? Does the picture answer every touch? Is anything there only because pages usually have it? Take it out.
