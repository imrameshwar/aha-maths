// Plays a whole chapter with real taps, first step to last, the way a learner does. Every step must be left by tapping.
//   node test/chapter-play.mjs [ch1|ch2] [see|work|break] [hi] [flat] [calm] [wide|tablet|big] [skip|practise] [jump] [miss] [shots] [nogames] [from=step] [to=step]
// miss: gives a wrong answer three times wherever it can. shots: saves every screen in shots/. big: text at 200 %.
import { open, close, inspect, shot } from './browser.mjs';
const arg = process.argv.slice(2), has = x => arg.includes(x), opt = k => arg.find(a => a.startsWith(k + '='))?.slice(k.length + 1);
const ch = arg.find(a => /^ch\d$/.test(a)) || 'ch2', path = ['see', 'work', 'break'].find(has) || 'see', mode = ['skip', 'practise'].find(has), [w, h] = has('wide') ? [1280, 800] : has('tablet') ? [768, 1024] : [360, 640], touch = w < 800;
const tag = `${ch === 'ch2' ? 'pl' : 'c1-pl'}-${path}${has('hi') ? '-hi' : ''}${has('flat') ? '-flat' : ''}${has('miss') ? '-miss' : ''}${has('jump') ? '-jump' : ''}${touch ? w > 700 ? '-t' : '' : '-w'}${has('big') ? '-big' : ''}`;
const p = await open(ch, { lang: has('hi') ? 'hi' : 'en', flat: has('flat'), calm: has('calm'), w, h, text: has('big') ? 2 : 1 });
let bad = 0, count = 0; const seen = [], say = (...x) => { console.log(...x); bad++; };
const st = () => p.evaluate(() => ({ id: window.__aha.step, ...window.__aha.state?.() }));
const loc = a => p.locator(`[data-act="${a}"]:not([disabled])`).first(), there = async a => (await loc(a).count()) > 0;
const press = async a => { const l = loc(a); await (touch ? l.tap({ timeout: 9000 }) : l.click({ timeout: 9000 })); await p.waitForTimeout(has('shots') ? 60 : 25); };
const snap = async name => { if (has('shots')) { await p.waitForTimeout(1150); await shot(p, `${tag}-${String(count++).padStart(2, '0')}-${name}`); } };
async function look(id) { for (const f of await inspect(p)) if (!/off the side: text /.test(f) && !(has('big') && /small target/.test(f)))   // numbers of the picture may leave the frame
     say(`${id}: ${f}`); }

async function cage() { let none = 0;
  await p.waitForFunction(() => window.__aha.state?.()?.stage !== undefined && !document.querySelector('.play:not([hidden])'), null, { timeout: 9000 });
  for (let i = 0; i < 60; i++) {
    const s = await st();
    if (s.won) { if (await p.locator('.is-done').count()) break; if (await there('next')) await press('next'); await p.waitForTimeout(300); continue; }
    if (s.busy) { await p.waitForTimeout(150); continue; }
    const r = await p.evaluate(async () => { const { solve } = await import('./js/games/cage/solve.js'), { LEVELS, SACKS } = await import('./js/cage-rules.js'), s = window.__aha.state(), L = LEVELS[s.level - 1], k = SACKS[((JSON.parse(localStorage.getItem('aha-number-system')) || {})['cage-sacks'] || 0) % 4]; return { ...solve(s, L.stages[s.stage], s.lit, k), predict: L.stages[s.stage].predict ? k.b - k.small : null }; });
    if (!r.moves) { if (++none > 20) return say("cage: no way from here", JSON.stringify(s)); await p.waitForTimeout(300); continue; }
    for (const x of r.moves) { await press(`${x.op}:${x.kind}`); await p.waitForTimeout(60); }
    const d = r.predict ?? r.door; if (d !== null) { const [x, y] = await p.evaluate(d => window.__aha.where(`door:${d}`), d); await (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y)); await p.waitForTimeout(60); }
    await press('go'); await p.waitForFunction(() => !window.__aha.state().busy, null, { timeout: 9000 }); await p.waitForTimeout(1300);
  }
  await p.waitForTimeout(300); await press('next'); await p.waitForTimeout(500);
}
const dialTo = async (act, from, to) => { for (let v = from; v !== to; v += Math.sign(to - v)) await press(`${act}:${to > v ? 'up' : 'down'}`); };
async function slideTo(name, to) { await loc(name).evaluate((i, v) => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, to); await p.waitForTimeout(80); }
// Night Loader, played as in its best order, two taps to pack ten
async function loader() {
  await p.waitForFunction(() => window.__aha.state?.()?.phase, null, { timeout: 12000 }); const { LEVELS, orders, target } = await import('../js/loader-rules.js');
  const s0 = await st(), L = LEVELS[s0.level - 1], best = orders(L).find(o => o.opens === target(L)).order, at = async w => { const [x, y] = await p.evaluate(w => window.__aha.where(w), w); await (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y)); };
  const calmed = () => p.waitForFunction(() => !window.__aha.state().busy, null, { timeout: 15000 });
  for (const i of best) { await calmed(); await press(`card:${i}`); for (let k = 0; k < 12; k++) { await p.waitForTimeout(150); await calmed(); const s = await st(); if (s.phase === 'plan' || s.phase === 'ready') break; if (s.phase === 'pack') { await at(`bay:${s.over}:1`); await p.waitForTimeout(350); await at(`bay:${s.over}:3`); } else if (s.phase === 'open') await at(`bay:${s.opener}`); await p.waitForTimeout(400); } }
  await calmed(); if (await there('go')) await press('go'); await p.waitForFunction(() => document.querySelector('.is-done,[data-act=next]'), null, { timeout: 15000 }); await snap(`loader-${s0.level}`); await p.waitForTimeout(300); await press('next'); await p.waitForTimeout(600);
}
async function solve(s, wrong) {
  if (s.kind === 'fork') { await press(`way:${opt('way') && s.rows[0].cards.includes(opt('way')) ? opt('way') : s.rows[0].cards.includes('yes') && has('hard') ? 'yes' : s.rows[0].answer}`); return true; }
  if (s.kind === 'do') {
    if (await there('undo') && !(await p.locator('.plates').count())) { await press('undo'); await p.waitForTimeout(60); }
    if (wrong) { if (await there('pull:b')) { await press('pull:b'); return true; } if (await there('light') && s.light === -1) { await slideTo('light', -2); return true; } for (const a of ['plate:5', 'pin:0']) if (await there(a)) { await press(a); return true; } return false; }
    for (const a of s.answer) { const now = await st(); if (now.solved || now.id !== s.id) break; const [act, v] = a.split(':'); if (['light', 'marker'].includes(act)) await slideTo(act, v); else if (act === 'aim') { await dialTo('dial', +(await p.locator('.aimer [role=spinbutton],.aimer .drum').first().evaluate(e => e.getAttribute('aria-valuenow') ?? parseInt(e.textContent, 10))), +v); await press('go'); } else await press(a); }
  } else if (s.kind === 'choose') {
    const one = s.rows.length === 1;
    for (const [k, r] of s.rows.entries()) { if (r.locked) continue; let i = r.cards.indexOf(r.answer); if (wrong) for (const j of r.cards.keys()) if (j !== i && await there(one ? `choice:${j}` : `choice${k + 1}:${j}`)) { i = j; break; } await press(one ? `choice:${i}` : `choice${k + 1}:${i}`); }
    if (!one) await press('check'); if (await there('maybe')) { await snap(s.id + '-sure'); await press('maybe'); }
  } else if (s.kind === 'dial') {
    for (const [k, r] of s.rows.entries()) { if (r.locked) continue; const act = s.rows.length > 1 ? `dial${k + 1}` : 'dial';
      if (await there('key:1')) { const have = r.value === null ? '' : String(r.value); if (wrong && have.length !== 2) { for (const d of have) await press('key:del'); for (const d of '605') await press('key:' + d); } else { if (have.length !== 2) for (const d of have) await press('key:del'); for (const d of String(r.answer).slice(have.length === 2 ? 2 : 0)) await press('key:' + d); } }
      else { const from = r.value ?? (s.id === 'jump-sacks' ? -5 : 0), to = wrong ? -r.answer : r.answer; await dialTo(act, from, to); } }
    if (await there('maybe')) await press('maybe'); else if (await there('check')) await press('check');
  } else if (s.kind === 'stamp') { for (const [k, r] of s.rows.entries()) await press(r.answer + (s.rows.length > 1 ? `:${k + 1}` : '')); }
  else if (s.kind === 'build') { if (wrong && await there('tile:false')) { for (const t of [s.order[0], s.order[1], 'false', s.order[2]]) await press('tile:' + t); return true; } if (wrong) return false; for (const t of s.order) if ((await p.locator(`[data-act="tile:${t}"][aria-pressed=true]`).count()) === 0) await press('tile:' + t); }
  return true;
}
// ---- the door ----
await snap('door'); await look('door'); await press('open-door'); await snap('ways'); await look('ways');
if (mode) await press('mode:' + mode);
if (has('jump')) await press('jump'); else if (path === 'break') { await press('path:work'); await press('settings'); await snap('menu'); await look('menu'); await press('path:break'); } else await press('path:' + path);
if (mode && has('jump')) await press('mode:' + mode);
const t0 = Date.now(); let skipping = !!opt('from'), last = null, tries = 0;
if (skipping) { await p.evaluate(async ([ch, id, key]) => { const k = 'aha-number-system', s = JSON.parse(localStorage[k]); s[key] = { ...s[key], path: ch, at: id }; localStorage[k] = JSON.stringify(s); location.reload(); }, [path, opt('from'), ch]); await p.waitForTimeout(2500); }
for (let k = 0; k < 500; k++) {
  const s = await st(); if (s.game === 'cage' && s.stage !== undefined) { await cage(); continue; } if (ch === 'ch1' && s.phase) { await loader(); continue; }
  if (s.id !== last) { seen.push(s.id); last = s.id; tries = 0; } else if (++tries > 14) { say('stuck at', s.id, JSON.stringify(s)); break; }
  if (!tries) { await snap(s.id); await look(s.id); }
  if (s.kind === 'end' || s.id === opt('to')) break;
  if (s.kind === 'game' && !s.solved) { if (has('nogames') && await there('skip')) await press('skip'); else { await press('play'); if (ch === 'ch1') await loader(); else await cage(); } continue; }
  if (['do', 'choose', 'dial', 'stamp', 'build', 'fork'].includes(s.kind) && !s.solved) {
    let wrong = has('miss') && tries < 4; if (!await solve(s, wrong)) { wrong = false; await solve(s, false); } const now = await st();
    if (now.id === s.id && (now.solved || wrong)) { await snap(s.id + (now.solved ? '-done' : `-miss${tries + 1}`)); await look(s.id + ' after'); } continue; }
  if (await there('next')) await press('next'); else { await p.waitForTimeout(200); }
}
const end = await st(); if (end.kind !== 'end' && !opt('to')) say('did not reach the end');
if (p.faults.length) say(p.faults);
console.log(`${tag}${mode ? ' ' + mode : ''}: ${seen.length} steps in ${((Date.now() - t0) / 1000).toFixed(0)} s · ${bad ? bad + ' faults' : 'all well'}`); await close(); process.exit(bad ? 1 : 0);
