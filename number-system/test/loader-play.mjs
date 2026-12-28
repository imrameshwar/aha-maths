// Plays Night Loader with real touches: cards, sweeps, taps, Go. node test/loader-play.mjs [flat] [hi] [calm] [wide] [shots] [levels…]
// Every level: a losing order with its reply (leaving and coming back in the middle of it), then undo and hints, then the script's best order.
import { open, close, inspect, shot } from './browser.mjs';
import * as R from '../js/loader-rules.js';
import * as W from '../js/games/loader/text.js';
const arg = process.argv.slice(2), has = x => arg.includes(x), pick = arg.map(Number).filter(Boolean), levels = pick.length ? pick : [1, 2, 3, 4, 5], hi = has('hi'), wide = has('wide'), tag = `ld-p-${has('flat') ? 'f' : '3'}${hi ? 'h' : ''}${wide ? 'w' : ''}`;
let bad = 0; const fault = (...x) => { console.log('   !!', ...x); bad++; }, snap = async n => { if (has('shots')) await shot(p, `${tag}-${n}`); };
const p = await open('loader-1', { flat: has('flat'), lang: hi ? 'hi' : 'en', calm: has('calm'), w: wide ? 1280 : 360, h: wide ? 800 : 640 }), touch = wide ? null : await p.context().newCDPSession(p);
const state = () => p.evaluate(() => window.__aha.state?.()), press = a => (wide ? p.locator(`[data-act="${a}"]`).click({ timeout: 4000 }) : p.locator(`[data-act="${a}"]`).tap({ timeout: 4000 })), where = a => p.evaluate(a => window.__aha.where(a), a);
const until = async (f, a) => { await p.waitForFunction(f, a, { timeout: 25000 }).catch(async e => { console.log('stuck at', JSON.stringify(await state()), `${f}`.slice(0, 160)); await shot(p, `${tag}-stuck`); await close(); process.exit(1); }); await p.waitForTimeout(60); }, ready = () => until(() => { const s = window.__aha.state(); return !s.busy || s.won; });
const words = async () => (await p.locator('.game .words').innerText()).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(), expect = async (pair, what) => { const w = await words(), x = pair[hi ? 1 : 0]; if (!w.includes(x)) fault(`${what}: expected “${x}”, read “${w}”`); };
const look = async what => { const l = await inspect(p); if (l.length) fault(what, l.join(' · ')); }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const go = async n => { await p.evaluate(n => { location.hash = n; }, `loader-${n}`); await until(n => window.__aha.state?.()?.level === n && document.documentElement.dataset.ready, n); await ready(); };
// one finger along a line of page pixels
async function swipe(points) {
  if (wide) { await p.mouse.move(...points[0]); await p.mouse.down(); for (const q of points.slice(1)) await p.mouse.move(...q, { steps: 8 }); await p.mouse.up(); return; }
  const send = (type, q) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1], id: 1 }] : [] }); await send('touchStart', points[0]);
  for (let i = 1; i < points.length; i++) for (let k = 1; k <= 8; k++) { await send('touchMove', [0, 1].map(a => points[i - 1][a] + (points[i][a] - points[i - 1][a]) * k / 8)); await p.waitForTimeout(12); } await send('touchEnd');
}
let way = 0;   // ten are packed in turn by one sweep, by two taps, by two short sweeps
async function packTen(b) {
  const how = way++ % 3, at = h => where(`bay:${b}:${h}`), [x0, y0] = await at(4.5), k = b === 3 ? 0 : 100 * (wide ? 1.6 : 0.5);
  if (how === 1) { const had = (await state()).held; await (wide ? p.mouse.click(...(await at(1))) : p.touchscreen.tap(...(await at(1)))); await p.waitForTimeout(350); const n = (await state()).held; if (!had && n !== 1) fault(`first tap: ${n} in the hand`); await (wide ? p.mouse.click(...(await at(3))) : p.touchscreen.tap(...(await at(3)))); }
  else { const path = b === 3 ? [await at(5), await at(0.3), await at(4)] : [[x0 - k, y0], [x0 + k, y0], [x0 - k, y0 + 12]]; if (how === 2 && !has('calm')) { await swipe([path[0], path[0].map((v, a) => v + (path[1][a] - v) * 0.3)]); await p.waitForTimeout(400); const s = await state(); if (s.phase === 'pack' && s.held > 9) fault('ten held, not packed'); } if ((await state()).phase === 'pack') await swipe(path); }
}
async function job(n, L, { stop } = {}) {   // take a card and do what it asks for
  const s0 = await state(), i = L.cards.findIndex((c, k) => c === n && !s0.done.includes(c)); if (way % 2 || has('calm')) await press(`card:${i}`); else { const b = await p.locator(`[data-act="card:${i}"]`).boundingBox(); await swipe([[b.x + b.width / 2, b.y + 20], await where('bay:2:5')]); }
  await p.waitForTimeout(80); if ((await state()).job !== n && !(await state()).done.includes(n)) fault(`card ${n} did not start`, JSON.stringify(await state()));
  for (let k = 0; k < 12; k++) {
    await ready(); const s = await state(); if (s.phase === 'plan' || s.phase === 'ready') return s; if (stop && (s.phase === 'pack' || s.phase === 'open')) return s;
    if (s.phase === 'pack') { await packTen(s.over); if (k === 0) await snap(`${L.id}-one`); } else if (s.phase === 'open') { const [x, y] = await where(`bay:${s.opener}`); await (wide ? p.mouse.click(x, y) : p.touchscreen.tap(x, y)); if (k === 0) { await p.waitForTimeout(230); await snap(`${L.id}-ten`); } } else fault('phase', s.phase);
    await until(b => { const s = window.__aha.state(); return !s.busy && (s.phase !== b.phase || !(s.bays + '' === b.bays + '')); }, { phase: s.phase, bays: s.bays });
  } fault('the job does not end'); return state();
}
for (const n of levels) {
  const L = R.LEVELS[n - 1], aim = R.target(L), all = R.orders(L).map(o => ({ cards: o.order.map(i => L.cards[i]), opens: o.opens })), best = all.find(o => o.opens === aim), sorted = [...all].sort((a, b) => a.opens - b.opens), worst = sorted.at(L.want === 'most' ? 0 : -1), log = [];
  await p.evaluate(() => { location.hash = 'start'; }); await p.waitForTimeout(250); await go(n); await p.waitForTimeout(500); const t0 = Date.now(); await look('start'); await expect(W.TASK[n], 'task'); await snap(`${n}-start`);
  for (const [k, c] of worst.cards.entries()) {
    let s = await job(c, L, { stop: k === 0 });
    if (k === 0 && s.job) { await look(s.phase); await snap(`${n}-${s.phase}`); await press('leave'); await until(() => !document.querySelector('.game')); await go(n); const t = await state(); if (!same([t.bays, t.job, t.need, t.opens, t.phase], [s.bays, s.job, s.need, s.opens, s.phase])) fault('coming back: not as it was', JSON.stringify([s, t])); while (!['plan', 'ready'].includes((await state()).phase)) { await job2(L); } s = await state(); }
    if (!same(s.shown, s.bays)) fault('the picture shows', s.shown.join(), 'the tray has', s.bays.join());
  }
  let s = await state(); if (s.phase !== 'ready' || s.opens !== worst.opens) fault('losing order', JSON.stringify(s)); await look('ready'); await press('go'); await until(() => window.__aha.state().phase === 'missed'); await expect((L.want === 'most' ? W.SAY.many : W.SAY.few)(worst.opens, aim), 'reply'); await look('missed'); await snap(`${n}-miss`); log.push(`${worst.cards.join(' ')}: ${worst.opens} · “${await words()}”`);
  if (!(await p.locator('[data-act="next"]').count())) fault('right cargo, but no way on');
  await press('undo'); await p.waitForTimeout(200); s = await state(); if (s.phase !== 'plan' || s.left.length !== 1) fault('undo after the miss', JSON.stringify(s)); while ((await state()).done.length) { await press('undo'); await p.waitForTimeout(150); } s = await state(); if (R.total(s.bays) !== L.tray || s.opens) fault('undo to the start', JSON.stringify(s));
  await press('hint'); await p.waitForTimeout(150); await look('hint 1'); await press('hint'); await p.waitForTimeout(150); await expect(W.HINT.next(best.cards[0]), 'hint 2'); await press('hint'); await until(() => window.__aha.state().phase === 'ready' && !window.__aha.state().busy); s = await state(); if (!same(s.done, best.cards) || s.opens !== aim) fault('hint 3', JSON.stringify(s));
  while ((await state()).done.length) { await press('undo'); await p.waitForTimeout(120); }
  for (const c of best.cards) s = await job(c, L); if (s.opens !== aim) fault('best order', JSON.stringify(s)); await snap(`${n}-ready`); await press('go'); await p.waitForTimeout(900); await snap(`${n}-go`); await until(() => document.querySelector('.is-done')); if (!(await state()).won) fault('NOT WON'); await p.waitForTimeout(700); await expect(W.WHY[n], 'last screen'); await look('done'); await snap(`${n}-done`);
  const sums = await p.locator('.sums .sum').allTextContents(); log.push(`${best.cards.join(' ')}: ${aim} · ${sums.join(' | ')}`); if (n === 1 && !same(sums, ['304 − 6 + 2 = 300', '304 + 2 − 6 = 300'])) fault('last screen of level 1', sums.join('|')); console.log(`level ${n} · ${((Date.now() - t0) / 1000).toFixed(0)} s\n   ${log.join('\n   ')}`);
}
async function job2(L) { await ready(); const s = await state(); if (s.phase === 'pack') await packTen(s.over); else if (s.phase === 'open') { const q = await where(`bay:${s.opener}`); await (wide ? p.mouse.click(...q) : p.touchscreen.tap(...q)); } await until(b => { const s = window.__aha.state(); return !s.busy && (s.phase !== b.phase || s.bays + '' !== b.bays + ''); }, { phase: s.phase, bays: s.bays }); void L; }
if (p.faults.length) { console.log(p.faults); bad++; } await close(); console.log(bad ? `${bad} faults` : 'all well'); process.exit(bad ? 1 : 0);
