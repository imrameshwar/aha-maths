# Team brief: read this first, whatever your role

You are building **Not on the Map / नक्शे पर नहीं**, a number system site for students from struggling to very bright, on a phone, with one thumb, in English and Hindi. A story, 3D simulations and 3D games. It must look and feel like the work of a top studio.

**Read, in this order:** `docs/number-system/BUILD-PLAN.md` · `number-system/design/architecture.md` · `docs/number-system/world.md` · the chapter files you need · the guides in `number-system/design/` (`ui.md`, `3d.md`, `games.md`).

**People** (use SendMessage with these names): `ui-designer`, `3d-designer`, `game-designer`, `ui-dev-a`, `ui-dev-b`, `3d-dev-a`, `3d-dev-b`, `game-dev-a`, `game-dev-b`, `game-dev-c`, `tester`, and `main` (the lead). Not everyone is running at any moment. Message someone only when you need a decision or must hand something over; put decisions into the `design/` files. **A message to a finished teammate wakes them up and costs the owner's budget, so ask `main` first in that case.**

## The bar

The test for every screen: *would a student who hates maths want to touch it within two seconds, and would a designer at a good game studio put it in their portfolio?*

- **One night, one lamp.** The world is a dark valley with a warm workshop. Light is the hero: amber lamps in deep blue-black, chalk lines, teal for what the learner has made. Depth by light and fog, not by boxes, borders and drop shadows.
- **The picture is the page.** No dashboard, no stack of bordered cards, no pill-shaped badges everywhere, no emoji, no glassy panels, no purple gradients, no confetti. If a screen could belong to any quiz app, start again.
- **One thing to do.** At any moment one action is clearly the next one, near the thumb. Everything else is quiet.
- **Weight.** A stone lands, a balloon tugs, a rope swings, a stamp slams. Things have mass, anticipation and settling. Nothing merely "fades in".
- **Kind.** Never "wrong". A miss is interesting: something happens, and you can see why.
- **Readable by a slow reader on a cheap phone in sunlight.** Short lines, large type, strong contrast, generous Devanagari line height (matras are never cut).
- **Honest.** The size of a thing is the size of its number. Where depth would mislead, the camera goes square-on.

## Rules

1. The script is finished. Do not rewrite it. If a line is wrong (maths, language, or impossible to build), tell `main` exactly which and why; do not silently change it.
2. Work only in `number-system/`, only in files you own (see `architecture.md`). Never touch the live site's files, `main`, or git except through `tools/save.sh`.
3. Save every finished piece at once with `tools/save.sh`. Work can be cut off at any time.
4. **Look at what you make.** Take screenshots at 360 × 640, 768 and 1280, in both languages, 3D and flat; open the PNG with Read; criticise it as a stranger would; improve it. At least three rounds for anything a learner sees. Code that runs is not the finish line.
5. Budgets: 300 KB compressed at first load, 30,000 triangles, 50 draw calls, no idle battery use when nothing moves.
6. Do not start other agents. Close every browser you open.
7. Finish with a short, honest report to the lead: what is done, where the screenshots are, what you did not check, what still bothers you. No sales talk.
