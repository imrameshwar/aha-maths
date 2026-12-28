# Number system site

Not built yet. Start with `docs/number-system/BUILD-PLAN.md`.

- `js/core.js`: language, saved settings, fractions, sound
- `js/stage.js`: the 3D stage, the goat and Pakka. Returns `null` when 3D is off or missing, and the page draws a flat view
- `js/cage-rules.js`, `goat-rules.js`, `gap-rules.js`: rules and levels, with no graphics
- `drafts/`: first, unstyled drafts of the three game screens
- `lib/three.min.js`: three.js 0.188.0, only the parts used

**Tests**

```bash
node --test number-system/test/rules.test.mjs
```

**See it locally:** `npm run serve` in the main folder.

**Rebuild the 3D library** when another part of three.js is needed: in an empty folder outside the repo, run `npm install three@0.188.0 esbuild`, list the parts in `entry.js` as `export { Scene, … } from 'three';`, then run `npx esbuild entry.js --bundle --minify --format=esm --outfile=three.min.js`. The parts now included are the exports at the end of `lib/three.min.js`.
