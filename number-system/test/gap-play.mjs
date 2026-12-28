// Plays The Gap Game with real taps: tiles, marks, Go. node test/gap-play.mjs [flat] [hi] [calm] [wide] [levels…]
// Every level: the losing way with its reply, leaving and coming back in the middle, then the winning way. Level 6: two people.
import { open, close, inspect } from './browser.mjs';
const arg = process.argv.slice(2), has = x => arg.includes(x), pick = arg.map(Number).filter(Boolean), levels = pick.length ? pick : [1, 2, 3, 4, 5, 6], hi = has('hi'), wide = has('wide');
let bad = 0; const fault = (...x) => { console.log('   !!', ...x); bad++; };
const p = await open('gap-1', { flat: has('flat'), lang: hi ? 'hi' : 'en', calm: has('calm'), w: wide ? 1280 : 360, h: wide ? 800 : 640 });
const state = () => p.evaluate(() => window.__aha.state?.()), press = a => (wide ? p.locator(`[data-act="${a}"]`).click({ timeout: 4000 }) : p.locator(`[data-act="${a}"]`).tap({ timeout: 4000 }));
const until = async (f, a) => { await p.waitForFunction(f, a, { timeout: 20000 }); await p.waitForTimeout(120); }, ready = () => until(() => { const s = window.__aha.state(); return !s.busy || s.phase === 'won'; }), words = async () => (await p.locator('.game .words').innerText()).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const go = async n => { await p.evaluate(n => { location.hash = n; }, `gap-${n}`); await until(n => window.__aha.state?.()?.level === n && document.documentElement.dataset.ready, n); await ready(); };
const expect = async (en, he, what) => { const w = await words(); if (!w.includes(hi ? he : en)) fault(`${what}: expected “${hi ? he : en}”, read “${w}”`); };
const look = async what => { const l = await inspect(p); if (l.length) fault(what, l.join(' · ')); };
const name = m => p.evaluate(async v => { const { toF } = await import('./js/gap-rules.js'), { strF } = await import('./js/core.js'); return strF(toF(v)); }, m.v);
// a move for whoever plays: how = 'win' a sure one if there is any; 'lose' one that gives the round away
const choose = how => p.evaluate(async how => {
  const R = await import('./js/gap-rules.js'), { best } = await import('./js/games/gap/solve.js'), st = window.__aha.state(), s = st.raw, L = R.LEVELS[st.level - 1], all = R.moves(s), b = best(L.rival, s); if (how === 'win') return b || all[0];
  const lost = all.filter(m => { const t = R.play(s, m); if (L.rival !== 'pakka') return R.canWin(t); const r = R.pakkaMove(t); return r && !R.canBeatPakka(R.play(t, r)); }); return lost[0] || all[0];
}, how);
async function plant(m) {
  const n = await name(m); await press(`tile:${m.n}`); await p.waitForTimeout(260); let s = await state(); if (s.tile !== m.n) return fault(`tile ${m.n} did not come up`, JSON.stringify(s));
  const [x, y] = await p.evaluate(v => window.__aha.where(`mark:${v}`), n); await (wide ? p.mouse.click(x, y) : p.touchscreen.tap(x, y)); await p.waitForTimeout(90); s = await state(); if (s.mark !== n) fault(`tap on ${n} gave ${s.mark}`); await press('go'); await p.waitForTimeout(60);
}
async function round(how, { leave } = {}) {
  for (let i = 0; i < 12; i++) {
    await ready(); let s = await state(); if (s.phase !== 'play' && s.phase !== 'open') return s;
    if (leave && s.flags.length) { leave = false; const before = JSON.stringify([s.flags, s.gaps, s.rack]); await press('leave'); await until(() => window.__aha.page === 'start' || !document.querySelector('.game')); await go(s.level); s = await state(); if (JSON.stringify([s.flags, s.gaps, s.rack]) !== before) fault('coming back: the board is not as it was', JSON.stringify(s)); if (s.phase !== 'play') fault('coming back: phase', s.phase); }
    await plant(await choose(how)); const f = (await state()).flags; await until(n => { const s = window.__aha.state(); return s.phase === 'won' || !s.busy || s.flags.length > n; }, f.length);
  }
  return state();
}
const PLANS = { 1: [], 2: [], 3: [], 4: ['you'], 5: ['you'] };
for (const n of levels) {
  await p.evaluate(() => { location.hash = 'start'; }); await p.waitForTimeout(250); await go(n); const t0 = Date.now(); let s = await state(), log = []; await look('start');
  if (n === 2) await expect('Noor is eating. She plants her first flag without looking.', 'नूर बिस्कुट खा रही है। पहला झंडा बिना देखे लगाती है।', 'task'); if (n === 3) await expect('Noor, eyes open.', 'नूर, आँखें खोलकर।', 'task'); if (n === 4 || n === 5) await expect('You first, or me?', 'पहले तुम, या मैं?', 'question');
  if (n < 6) {
    for (let r = 0; r < 6; r++) {   // losing: Noor may slip only while she eats, so try again until the round is lost
      if ((await state()).phase === 'ask') await press('start:you'); s = await round('lose', { leave: r === 0 }); if (s.phase === 'stuck') break; if (s.won) { await until(() => document.querySelector('.is-done')); await press('again'); await p.waitForTimeout(300); }
    }
    if (s.phase !== 'stuck') fault('could not lose', JSON.stringify(s)); await look('stuck'); log.push('lost ' + s.flags.join(' ')); await press('halve'); await until(() => document.querySelector('.game .words')?.textContent && document.querySelector('.wall .sum')); await expect('The rack ran out. The Line did not.', 'टाइलें ख़त्म हुईं, लाइन नहीं।', 'after halving'); log.push((await p.locator('.wall .sum').textContent()));
    await until(() => ['open', 'swap'].includes(window.__aha.state().phase) && !window.__aha.state().busy); s = await state(); await look(s.phase);
    if (n < 4) {
      await expect('It was still open here.', 'यहाँ तक बाज़ी खुली थी।', 'run back'); if (!(await p.evaluate(async () => { const R = await import('./js/gap-rules.js'), s = window.__aha.state(); return R.learnerCanWin(R.LEVELS[s.level - 1].rival, s.raw); }))) fault('not open here', JSON.stringify(s));
      const at = JSON.stringify(s.flags); await press('trick'); await until(() => window.__aha.state().phase === 'learnt'); s = await state(); log.push('trick ' + s.flags.join(' ')); if (await p.evaluate(async () => { const R = await import('./js/gap-rules.js'); return R.moves(window.__aha.state().raw).length; })) fault('the trick left a tile that fits'); await look('trick'); await press('mine'); await until(() => window.__aha.state().phase === 'open' && !window.__aha.state().busy); if (JSON.stringify((await state()).flags) !== at) fault('after the trick the board is not back');
    } else { await expect('Going first loses here. Swap?', 'यहाँ पहले चलने वाला हारता है। बारी बदलें?', 'swap'); await press('swap'); await p.waitForTimeout(200); if ((await state()).starter !== 'them') fault('swap: Noor should start'); }
    // the three hints, then undo: back to the same place
    await ready(); s = await state(); if (s.phase === 'play') { for (let i = 0; i < 3; i++) { await press('hint'); await p.waitForTimeout(250); } const h = await state(); if (!h.mark) fault('third hint left no flag over its place', JSON.stringify(h)); await look('hint'); await press('undo'); await p.waitForTimeout(150); if ((await state()).tile !== null) fault('undo did not put the tile back'); }
    s = await round('win'); if (s.phase !== 'won') fault('NOT WON', JSON.stringify(s)); await until(() => document.querySelector('.is-done')); log.push('won ' + s.flags.join(' '));
  } else {
    await press('start:you'); await p.waitForTimeout(300); s = await round('win'); if (s.phase !== 'stuck') fault('two people: nobody is stuck', JSON.stringify(s)); if (!wide && s.turned !== (s.seat === 'them')) fault('the table faces the wrong way'); log.push(s.flags.join(' ')); await press('halve'); await until(() => document.querySelector('.is-done')); s = await state();
  }
  await p.waitForTimeout(500); await expect('The rack ran out. The Line did not.', 'टाइलें ख़त्म हुईं, लाइन नहीं।', 'last screen'); await look('done'); const sums = await p.locator('.sums .sum').allTextContents(); if (!sums.at(-1).includes('a < (a + b)/2 < b')) fault('last sum', sums.join('|'));
  console.log(`level ${n} · ${((Date.now() - t0) / 1000).toFixed(0)} s\n   ${log.join('\n   ')}\n   ${sums.join(' | ')}`);
  if (n === 6) { await press('again'); await p.waitForTimeout(300); await expect('Who starts?', 'पहले कौन चलेगा?', 'loser chooses'); }
}
if (p.faults.length) { console.log(p.faults); bad++; } await close(); console.log(bad ? `${bad} faults` : 'all well'); process.exit(bad ? 1 : 0);
