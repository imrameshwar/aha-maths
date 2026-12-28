// Plays The Cage with real taps, the way a learner does: plates, chalk, Go. node test/cage-play.mjs [flat] [hi] [calm] [levels…]
import { open, close, inspect } from './browser.mjs';
const arg = process.argv.slice(2), has = x => arg.includes(x), pick = arg.map(Number).filter(Boolean), levels = pick.length ? pick : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
let bad = 0; const p = await open('cage-1', { flat: has('flat'), lang: has('hi') ? 'hi' : 'en', calm: has('calm'), w: has('wide') ? 1280 : 360, h: has('wide') ? 800 : 640 });
const state = () => p.evaluate(() => window.__aha.state?.()), press = a => (has('wide') ? p.locator(`[data-act="${a}"]`).click() : p.locator(`[data-act="${a}"]`).tap());
for (const n of levels) {
  await p.evaluate(n => { location.hash = `cage-${n}`; }, n); await p.waitForFunction(n => window.__aha.state?.()?.level === n && document.documentElement.dataset.ready, n);
  const t0 = Date.now(); let rides = 0;
  for (let i = 0; i < 80; i++) {
    const s = await state(); if (s.won) { if (await p.locator('.is-done').count()) break; if (await p.locator('[data-act=next]').count()) await press('next'); await p.waitForTimeout(300); continue; }
    if (s.busy && await p.locator('[data-act=back]').count()) { await press('back'); await p.waitForTimeout(500); continue; } if (s.busy) { await p.waitForTimeout(200); continue; }
    const r = await p.evaluate(async () => { const { solve } = await import('./js/games/cage/solve.js'), { LEVELS, SACKS } = await import('./js/cage-rules.js'), s = window.__aha.state(), L = LEVELS[s.level - 1], turn = (JSON.parse(localStorage.getItem('aha-number-system')) || {})['cage-sacks'] || 0; const k = SACKS[turn % 4]; return { ...solve(s, L.stages[s.stage], s.lit, k), predict: L.stages[s.stage].predict ? k.b - k.small : null }; });
    if (!r.moves) { console.log(n, 'no way from', JSON.stringify(s)); bad++; break; }
    for (const m of r.moves) { await press(`${m.op}:${m.kind}`); await p.waitForTimeout(60); }
    const door = r.predict ?? r.door; if (door !== null) { const [x, y] = await p.evaluate(d => window.__aha.where(`door:${d}`), door); await (has('wide') ? p.mouse.click(x, y) : p.touchscreen.tap(x, y)); await p.waitForTimeout(60); const c = (await state()).chalk; if (c !== door) { console.log(n, `chalk on ${door} gave ${c}`); bad++; } }
    await press('go'); rides++; await p.waitForFunction(() => !window.__aha.state().busy || document.querySelector('[data-act=back]'), null, { timeout: 9000 }); await p.waitForTimeout(has('calm') ? 200 : 1300); if (s.level === 9 && s.stage === 0) await p.waitForTimeout(900);
  }
  await p.waitForTimeout(400); const s = await state(), sums = await p.locator('.sums .sum').allTextContents(), list = await inspect(p);
  console.log(`level ${n}: ${s.won ? 'won' : 'NOT WON'} · ${rides} rides · ${((Date.now() - t0) / 1000).toFixed(1)} s · ${sums.join(' | ')}${list.length ? '\n   ' + list.join('\n   ') : ''}`); if (!s.won || list.length) bad++;
}
if (p.faults.length) { console.log(p.faults); bad++; } await close(); console.log(bad ? `${bad} faults` : 'all well'); process.exit(bad ? 1 : 0);
