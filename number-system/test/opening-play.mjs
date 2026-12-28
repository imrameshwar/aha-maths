// Plays the opening with real taps and a real drag, then the doors, map, settings and family page.
//   node test/opening-play.mjs [hi] [flat] [calm] [wide|tablet|big] [nostore] [shots] [opening]      opening: only the first minute
import { open, close, inspect, shot } from './browser.mjs';
const arg = process.argv.slice(2), has = x => arg.includes(x), [w, h] = has('wide') ? [1280, 800] : has('tablet') ? [768, 1024] : [360, 640], touch = w < 800, hi = has('hi');
const tag = `op-pl${hi ? '-hi' : ''}${has('flat') ? '-flat' : ''}${has('calm') ? '-calm' : ''}${has('big') ? '-big' : ''}${touch ? (w > 700 ? '-t' : '') : '-w'}`, conf = { lang: hi ? 'hi' : 'en', flat: has('flat'), calm: has('calm'), w, h, text: has('big') ? 2 : 1, noStorage: has('nostore') };
let bad = 0, count = 0; const say = (...x) => { console.log(' !', ...x); bad++; }, p = await open('', conf);
const st = () => p.evaluate(() => ({ page: window.__aha.page, step: window.__aha.step, ...window.__aha.state?.() })), loc = a => p.locator(`[data-act="${a}"]:not([disabled])`).first();
const press = async a => { const l = loc(a); await (touch ? l.tap({ timeout: 5000 }) : l.click({ timeout: 5000 })).catch(e => say('cannot press', a, e.message.split('\n')[0])); await p.waitForTimeout(80); };
const tapAt = ([x, y]) => (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y)), where = n => p.evaluate(n => window.__aha.where(n), n);
const until = (what, f, a, ms = 9000) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, async () => { say('waited in vain for', what, JSON.stringify(await st())); return false; });
const atStep = id => until('step ' + id, id => window.__aha.step === id, id), ready = page => until('page ' + page, pg => document.documentElement.dataset.ready === '1' && window.__aha.page === pg, page);
const snap = async name => { await p.waitForTimeout(350); for (const f of await inspect(p)) if (!(has('big') && /small target/.test(f))) say(`${name}: ${f}`); if (has('shots')) { await p.waitForTimeout(500); await shot(p, `${tag}-${String(count++).padStart(2, '0')}-${name}`); } };
const words = s => until(`"${s}"`, s => document.body.innerText.replace(/\u00a0/g, ' ').includes(s), s);
async function drag(from, to) {                                                              // a finger, not a script: real pointer events
  if (!touch) { await p.mouse.move(...from); await p.mouse.down(); await p.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 6 }); await p.mouse.move(...to, { steps: 6 }); await p.mouse.up(); return; }
  const c = await p.context().newCDPSession(p), send = (type, q) => c.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] });
  await send('touchStart', from); for (let i = 1; i <= 10; i++) { await send('touchMove', [from[0] + (to[0] - from[0]) * i / 10, from[1] + (to[1] - from[1]) * i / 10]); await p.waitForTimeout(16); } await send('touchEnd');
}
const S = hi ? { first: 'कोई हमें इशारा कर रहा है।', tap: 'रोशनी को छूइए।', never: 'पैंतालीस साल में इसने कभी जवाब नहीं दिया।', drag: 'पिन को रोशनी तक ले जाइए।', no: 'गड़बड़ आपके हाथ की नहीं।', find: 'आज रात नाइट इंजीनियर की ड्यूटी तुम्हारी।' }
  : { first: 'Someone is signalling to us.', tap: 'Tap the light.', never: 'In forty-five years, it has never answered back.', drag: 'Drag the pin to the light.', no: 'Not your hand. The map has no such place.', find: 'Tonight you are the Night Engineer. Find it.' };
if ((await st()).page !== 'opening') say('a first visit does not begin with the opening');
if ((await st()).step === 'light') await words(S.first); await atStep('window'); await words(S.tap); await snap('window');
for (let i = 0; i < 3; i++) { await tapAt(await where('light')); await p.waitForTimeout(150); }
await atStep('answered'); if ((await st()).taps !== 3) say('taps counted', (await st()).taps); await words(S.never); await snap('answered');
await press('next'); await atStep('map'); await words(S.drag); await until('the map', () => window.__aha.where('pin')); await p.waitForTimeout(1200); await snap('map');
const map = await where('map'), light = await where('light');
await drag(await where('pin'), [map[0] - 70, map[1]]); await until('the pin slides off', () => window.__aha.state().slips === 1); await atStep('slipped'); await words(S.no); await snap('slipped');
await drag(await where('pin'), light); await until('it falls from the light too', () => window.__aha.state().slips === 2 && !window.__aha.state().busy); await tapAt([map[0] - 110, map[1] - 30]); await until('a tap on the paper', () => window.__aha.state().slips === 3 && !window.__aha.state().busy);
await loc('pin').focus(); for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowUp'); await p.keyboard.press('Enter'); await until('keys', () => window.__aha.state().slips === 4 && !window.__aha.state().busy);
if (!has('nostore')) { await p.reload(); await ready('opening'); if ((await st()).step !== 'slipped') say('a reload loses the place', (await st()).step); }
await press('lang'); await ready('opening'); if ((await st()).step !== 'slipped') say('changing language loses the place'); await press('lang'); await ready('opening');
await press('next'); await atStep('pakka'); await p.waitForTimeout(500); await snap('pakka'); await press('next'); await atStep('choose'); await words(S.find); await p.waitForTimeout(2300); await snap('choose');
if (has('opening')) await end();
async function end() { if (p.faults.length) say(p.faults); console.log(`${tag}: ${bad ? bad + ' faults' : 'all well'}`); await close(); process.exit(bad ? 1 : 0); }
// ---- the doors ----
await press('doors'); await until('whose shift', () => document.querySelector('dialog.sheet')); await snap('shift'); await press('mark:mango'); await ready('doors'); await p.waitForTimeout(400); await snap('doors');
await press('door:job'); await until('the check', () => window.__aha.step === 'lamps-1' && document.documentElement.dataset.ready === '1');
for (let i = 0; i < 20; i++) {                                               // everything settled but the two planks: chapter 4
  const s = await st(); if (s.job) break; await snap(s.id); if (s.id.startsWith('join')) await press('not-sure');
  else if (s.line) { const b = await loc('mark').boundingBox(), at = v => [b.x + 18 + (b.width - 36) * v / 2, b.y + b.height / 2]; await drag(at(s.value), at(s.line)); if (Math.abs((await st()).value - s.line) > 0.13) say('the mark did not follow the finger', (await st()).value); await press('here'); }
  else for (const [k, a] of s.answers.entries()) await press(`${s.answers.length > 1 ? 'choice' + (k + 1) : 'choice'}:${a}`);
  await until('the next question', id => window.__aha.step !== id, s.id);
}
if ((await st()).job !== 4) say('the job is', (await st()).job); await words(hi ? 'एक पुल छोटा पड़ गया।' : 'a bridge came out too short.'); await snap('job');
await press('home'); await ready('doors'); await press('door:puzzle'); await until('the cage, level 4', () => window.__aha.page !== 'doors' && window.__aha.state?.()?.level === 4, null, 12000); await p.goBack(); await ready('doors'); await p.waitForTimeout(200);
await press('door:puzzle'); await until('the list of puzzles', () => window.__aha.step === 'puzzle'); await snap('puzzles'); await press('puzzle:goat'); await until('the goat, level 2', () => window.__aha.state?.()?.level === 2, null, 12000); await p.goBack(); await ready('doors');
await press('puzzle:thread'); await ready('soon'); await snap('soon'); await press('home'); await ready('start'); await snap('start');
// ---- map, settings, family ----
await press('skip-story'); await ready('map'); await snap('map'); await press('ch:2'); await until('chapter 2', () => window.__aha.page === 'chapter' && document.documentElement.dataset.ready === '1'); await p.goBack(); await ready('map');
await press('settings'); await ready('settings'); await snap('settings'); const same = () => ready('settings');
await press('language'); await same(); if (await p.evaluate(() => document.documentElement.lang) === (hi ? 'hi' : 'en')) say('language did not change'); await press('language'); await same();
await press('text:3'); await same(); if (await p.evaluate(() => getComputedStyle(document.documentElement).fontSize) !== (has('big') ? '32px' : '24px')) say('text size did not change'); await press('text:1'); await same();
if (!has('nostore')) {
  const put = v => p.evaluate(v => { const k = 'aha-number-system', s = JSON.parse(localStorage[k]); s.done = v; localStorage[k] = JSON.stringify(s); location.reload(); }, v), all = () => p.evaluate(() => JSON.parse(localStorage['aha-number-system']));
  await put([2]); await p.waitForTimeout(600); await same(); await press('mark:kite'); await p.waitForTimeout(700); await same(); if ((await st()).done.length) say('the kite sees the mango’s work'); await press('mark:mango'); await p.waitForTimeout(700); await same(); if ((await st()).done.length !== 1) say('the mango lost its work');
  await press('clear'); await snap('clear'); await press('clear-yes'); await p.waitForTimeout(700); await same(); if ((await st()).done.length || (await st()).who !== 'mango') say('clearing'); if ((await all()).lang !== (hi ? 'hi' : 'en')) say('clearing took the language');
}
await press('home'); await ready('start'); await press('family'); await ready('family'); await snap('family'); await words(hi ? 'शून्य से नीचे की संख्याएँ।' : 'numbers below zero.');
await end();
