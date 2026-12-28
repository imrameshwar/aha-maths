// Plays Goat Bridge with real taps, the way a learner does: planks, the wheel, bolts, Go. node test/goat-play.mjs [flat] [hi] [calm] [wide] [levels…]
// First the misses the script lists, then the way across.
import { open, close, inspect } from './browser.mjs';
const arg = process.argv.slice(2), has = x => arg.includes(x), pick = arg.map(Number).filter(Boolean), levels = pick.length ? pick : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const p = await open('goat-1', { flat: has('flat'), lang: has('hi') ? 'hi' : 'en', calm: has('calm'), w: has('wide') ? 1280 : 360, h: has('wide') ? 800 : 640 });
let bad = 0; const fail = t => { console.log('  FAULT', t); bad++; }, state = () => p.evaluate(() => window.__aha.state()), sleep = ms => p.waitForTimeout(ms);
const press = a => { const b = p.locator(`[data-act="${a}"]`); return has('wide') ? b.click({ timeout: 4000 }) : b.tap({ timeout: 4000 }); }, still = () => p.waitForFunction(() => !window.__aha.state().busy, null, { timeout: 12000 });
const words = async () => (await p.locator('.game .words').innerText()).replace(/\u00a0/g, ' ');
async function turn(v, act = 'cut') { for (let i = 0; i < 130; i++) { const s = await state(), at = act === 'group' ? s.group : s.cuts[s.now]; if (at === v) return; if (Math.abs(v - at) > 12) { await p.locator(`[data-act="${act}"]`).press(v > at ? 'PageUp' : 'PageDown'); continue; } await press(`${act}:${v > at ? 'up' : 'down'}`); } fail(`the wheel never reached ${v}`); }
const lay = f => press(`plank:${f}`), MISS = {   // what the script lists, and what must then be seen
  1: [{ lay: ['1/4'], cut: 4, short: '1/4', pose: 'sit' }],
  2: [{ lay: ['1/2', '1/3'], cut: 6, short: '1/12', pose: 'queen' }, { lay: ['1/3', '1/4'], cut: 12, short: '1/6', pose: 'sit' }, { lay: ['1/2'], cut: 3, bolt: 'CUT 3|3 हिस्सों वाली काट' }],
  3: [{ cut: 12, lay: ['1/3', '3/4'], short: '1/6', pose: 'queen' }, { crate: 3, bolt: 'Shut|बंद' }],
  4: [{ cut: 6, saw: 1, short: '1/12', pose: 'queen' }, { cut: 6, saw: 2, short: '1/12', pose: 'sit' }, { cut: 7, saw: 1, bolt: 'whole pieces|पूरे टुकड़े' }],
  6: [{ group: 3, bolt: '2 left over|2 बच गए' }, { group: 4, bolt: '2 left over|2 बच गए' }, { unglued: true, bolt: '6 bolts|6 बोल्ट' }],
  7: [{ group: 2, glue: true, bolt: '6 bolts|6 बोल्ट' }, { group: 3, glue: true, bolt: '4 bolts|4 बोल्ट' }],
  9: [{ cut: 20, lay: ['1/2', '1/4', '1/5'], short: '1/20', pose: 'sit' }],
  10: [{ cut: 120, lay: ['1/2', '1/5', '1/6', '1/8'], short: '1/120', pose: 'sit' }],
};
const reset = async n => { await p.evaluate(() => { location.hash = 'start'; }); await sleep(120); await p.evaluate(n => { location.hash = `goat-${n}`; }, n); await p.waitForFunction(n => window.__aha.state?.()?.level === n && document.documentElement.dataset.ready, n); await sleep(2700 * 0 + 60); await p.evaluate(() => 0); };
for (const n of levels) {
  for (const m of MISS[n] || []) {
    await reset(n); let s = await state(); while ((await state()).raw && await p.locator('[data-act=undo]:enabled').count()) await press('undo');
    if (m.cut) await turn(m.cut); if (m.group) await turn(m.group, 'group'); for (const f of m.lay || []) { await lay(f); await sleep(30); } for (let i = 0; i < (m.saw || 0); i++) { await press('saw'); await still(); }
    if (m.crate) await press(`crate:${m.crate}`); else if (m.group) await press('glue'); await still(); if (m.bolt && !m.crate && (!m.group || m.glue)) { if (!(n === 4)) await press('bolt'); await still(); }
    if (m.bolt) { const w = await words(); if (!new RegExp(m.bolt).test(w)) fail(`${n}: expected "${m.bolt}", saw "${w}"`); continue; }
    await sleep(400); await press('bolt'); await still(); await press('go'); await sleep(100); await still(); s = await state(); const got = (s.short || '').split(' ')[0], w = await words();
    if (got !== m.short || s.pose !== m.pose || !w.includes(m.short)) fail(`${n}: ${m.lay || `saw ${m.saw}`} gave ${got}, ${s.pose}, "${w}"`); else console.log(`  miss ${n}: ${(m.lay || [`${m.saw} sawn off`]).join(' + ')} → ${got} ${s.pose === 'sit' ? 'short, she sits' : 'long, the queen'}`);
    if (!(await p.locator('[data-act=undo]:enabled').count())) fail(`${n}: no undo after a miss`);
  }
  await reset(n); while (await p.locator('[data-act=undo]:enabled').count()) await press('undo');
  const t0 = Date.now(); let walks = 0, moves = 0;
  for (let i = 0; i < 90; i++) {
    const s = await state(); if (s.won) { if (await p.locator('.is-done').count()) break; await sleep(200); continue; } if (s.busy) { await sleep(120); continue; }
    const todo = await p.evaluate(async () => { const { solve } = await import('./js/games/goat/solve.js'), { LEVELS } = await import('./js/goat-rules.js'), s = window.__aha.state(); return solve(LEVELS[s.level - 1], { ...s.raw, found: s.found }); }), m = todo?.[0]; moves++;
    if (!todo) { fail(`${n}: no way from ${JSON.stringify(s)}`); break; }
    if (m) { if (m.g !== undefined && m.g !== s.now) { const [x, y] = await p.evaluate(g => window.__aha.where(`gap:${g}`), m.g); await (has('wide') ? p.mouse.click(x, y) : p.touchscreen.tap(x, y)); if ((await state()).now !== m.g) fail(`${n}: tapping gap ${m.g} did not choose it`); }
      if (m.do === 'cut') await turn(m.v); if (m.do === 'group') await turn(m.v, 'group'); if (m.do === 'lay' || m.do === 'take') await lay(await p.evaluate(async ([l, i]) => { const f = (await import('./js/goat-rules.js')).LEVELS[l - 1].rack[i]; return `${f.n}/${f.d}`; }, [n, m.i])); if (m.do === 'saw') await press('saw'); if (m.do === 'glue') await press('glue'); if (m.do === 'new' || m.do === 'undo') await press(m.do); await sleep(40); continue; }
    if (s.bolted.every(Boolean)) { await press('go'); walks++; await sleep(150); } else { const g = s.bolted.indexOf(false); if (g !== s.now) await p.locator(`[data-act="gap:${g}"]`).evaluate(b => b.click()); await press('bolt'); await sleep(120); }
  }
  await sleep(500); const s = await state(), sums = await p.locator('.sums .sum').allTextContents(), list = await inspect(p);
  console.log(`level ${n}: ${s.won ? 'won' : 'NOT WON'} · ${walks} walks · ${((Date.now() - t0) / 1000).toFixed(1)} s · ${sums.join(' | ')}${list.length ? '\n   ' + list.join('\n   ') : ''}`); if (!s.won || list.length) bad++;
}
if (p.faults.length) { console.log(p.faults); bad++; } await close(); console.log(bad ? `${bad} faults` : 'all well'); process.exit(bad ? 1 : 0);
