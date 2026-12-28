# How the site is put together

Written by the lead. This is the contract between everyone who builds. Change it only through the lead.
Plain browser JavaScript modules, plain CSS, no build step, no framework. Small files, short names, few comments.

## 1. Folders and owners

|Path|What|Owner|
|---|---|---|
|`index.html`, `js/app.js`|Shell, first paint, router|UI developer A|
|`js/core.js`|Language, saving, small DOM tools, fractions|UI developer A|
|`css/tokens.css`, `base.css`, `components.css`, `js/ui/`, `fonts/`|The design system|UI designer|
|`css/pages/<name>.css`, `js/pages/<name>.js`|Start, opening, map, doors, settings, family = UI dev A. Practice, daily, class view, square shop = UI dev B|UI developers|
|`js/player/`|Plays a chapter: steps, dialogue, help ladder, saving|UI developer B|
|`js/chapters/chN.js`|The script of a chapter as data|UI developer B (later shared out by chapter)|
|`js/stage.js`, `lib/`, `js/models/`|3D engine, people, props, materials|3D designer|
|`js/places/chN.js`|The picture of a chapter, 3D and flat, driven by the player|3D developers (Ch1–5: A, Ch6–9: B)|
|`js/games/<id>/`, `css/games/<id>.css`|One folder per game|Game developers|
|`js/games/frame.js`, `js/sound.js`|The frame round every game; sound|Game designer|
|`js/*-rules.js`|Pure rules, no graphics, tested|Game developers|
|`test/`|Tests and measurements|Tester (`browser.mjs`: lead)|

**Two people never edit the same file.** Need a change in someone else's file? Message the owner, or the lead.

## 2. Addresses

Plain hashes only, letters, digits and hyphens, so that links survive every host: `#start`, `#map`, `#ch2`, `#ch2-s3` (scene), `#cage-4` (game, level), `#practice-2`, `#daily-1`, `#family`, `#setup` (settings; claude.ai keeps `#settings` for itself). Empty = opening the first time, start page after that. Back always works. Every page module:

```js
export default async function (root, params, app) { …; return { dispose() {} }; }
```
`app.go(hash)`; `app.title(en, hi)`. The router clears `root`, calls the old page's `dispose`, imports the new module only when needed, and sets `document.documentElement.dataset.ready = '1'` when the page can be used (removes it while loading). Changing language redraws the current page in place, at the same step.

## 3. Text

Every visible string exists in both languages, as `['English', 'हिंदी']` pairs, shown with `T(en, hi)` or `t(pair)`. Lines of the script are copied **exactly** from `docs/number-system/`; a test compares them. Buttons and hints that the script does not contain are "interface words": keep them short, warm, plain; Hindi written as a person says it (आप to the learner), never word for word. Minus is `−` (U+2212). Numbers inside Hindi text use 0–9.

## 4. A place: the picture of a chapter

```js
export async function makePlace(host, { flat }) → place
place.show(state, { animate = true }) → Promise    // state is plain data: {cage:3, stones:5, …}
place.can(name | null, options)                    // which one thing the learner may move now; null = nothing
place.on(fn)                                       // fn({ act:'hang', kind:'s', … , state }) after each learner action
place.view(name) → Promise                         // named camera: 'wide', 'close', 'square'
place.say() → [en, hi]                             // what the picture shows, for a screen reader
place.dispose()
```
- **One state, two drawings.** 3D and flat (SVG) show the same state and allow the same actions with the same numbers. `flat` is true with no WebGL, reduced motion or by choice.
- `show` with any state must work at once from nothing: that is how a reload returns to the same place, and how tests jump.
- Things a learner can do in the picture also have a real `<button>` or slider with a name (thumb controls beside the picture), so keyboard and screen reader can do everything.
- The picture never contains words that matter, only numbers and marks. Words are HTML.

## 5. A chapter: data

```js
export default {
  id: 2, title: [en, hi], log: [[en, hi], …], strip: {…}, question: [en, hi],
  place: () => import('../places/ch2.js'),
  paths: { see: [scene, …], work: [scene, …], break: [scene, …] },
  jump: {…}, family: {…}, textbook: [[term, meaning], …], classview: {…}, aha: [en, hi],
};
scene = { id: 's1', title?, steps: [step, …] }
```
Each step has one job and a stable `id` (`s1-hang5`), so a saved place survives edits. Kinds:

|kind|Fields|
|---|---|
|`say`|`who` ('vahida','pakka','wire','you','narrator'), `text`, `set` (place state before the line), `view`, `react` (a gesture of the model)|
|`do`|`task` [en, hi], `can` (place action), `until` (state → true), `answer` (list of actions a test can play), `hints` (three: point, one step together, Vahida aloud), `slips` [{ when(state), text }]|
|`choose`|`ask`, `cards` (shuffled), `answer`, `replies` per card, `commit: true` adds Maybe / Confident, `ifSame` = what Vahida says when learner and Pakka agree|
|`dial`|a number to enter with − and + or keys; `answer`, `slips` [{ value, text }]|
|`stamp`|Pakka's offer; Stamp / Send back; `answer`; then the evidence|
|`game`|`id`, `levels`, `required`|
|`rest`|`stop`, `of`|
|`strip`|the Address Strip changes|
|`write`|the learner's own moves in symbols, on the wall|

A chapter file holds script and numbers, never drawing or layout. If a chapter needs something no kind covers, ask UI developer B for a new kind, not a special case.

Answers, `slips` and `hints` carry the script's replies word for word. Nothing ever says "wrong". The help ladder (world.md, section 6) is the player's work, not the chapter's.

## 6. A game

```js
export default async function mountGame(host, { level, story, solved(moves), leave() }) → { dispose() }
```
- Uses `frame.js`: header, level row, task, picture, message, controls, Hint, Undo, Go. The same frame for all nine.
- The rules live in `*-rules.js` with no graphics. The screen calls the rules; it never recomputes the maths.
- `story: true` hides the level row and returns to the chapter with `leave()`.
- 360 × 640: picture, task and the main button visible together.

## 7. For tests

Every control has `data-act` with a stable name: `hang:s`, `pull:b`, `go`, `undo`, `hint`, `next`, `choice:2`, `stamp`, `send-back`, `maybe`, `confident`, `level:4`, `path:see`, `lang`, `key:3`, `dial:up`. `window.__aha` (always there, tiny): `{ page, step, state() }` = page name, step id, current place or game state as plain data. A test must be able to read where it is, and play everything by tapping what a learner taps.

## 8. Working

- Open the site at `http://127.0.0.1:8080/number-system/`. The server runs already; do not start or stop one.
- Look at your work: write a short script with `test/browser.mjs` (put throw-away scripts and pictures in `number-system/shots/`, which is not saved in git) and **Read the PNG**. Look at 360 × 640 first, then 768 and 1280, English and Hindi, 3D and flat. `inspect(page)` lists clipped text and small targets.
- Save each finished piece at once: `number-system/tools/save.sh "what and why" <your paths>`. It commits only your paths and pushes. Never use git in any other way: no checkout, stash, reset, add or branch.
- Nothing outside `number-system/` changes, except where the lead says so.
- Say plainly what you checked and what you did not.
