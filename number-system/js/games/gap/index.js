// The Gap Game. The rules are in gap-rules.js, the movement in sim.js, the picture in look.js; here two people sit down at the table.
import { el, T, get, set, calm, frac, strF } from '../../core.js';
import { LEVELS, U, toF, start, moves, play as put, rivalMove } from '../../gap-rules.js';
import { makeFrame, drag, play, feel, wide } from '../frame.js';
import { GapSim } from './sim.js';
import { look3d, lookFlat, handArt } from './look.js';
import { best, open, sureOpenings } from './solve.js';
import { TITLE, NAMES, TILE, TASK, SAY, BUTTON, HINT, DARE, SEAT, PERSON } from './text.js';

const F = v => strF(toF(v)), other = who => (who === 'you' ? 'them' : 'you'), kept = new Map();
// a cutting tile: a brass strip in n equal pieces
const tileArt = n => `<svg viewBox="0 0 52 40"><text x="26" y="22" font-family="Yatra One" font-size="23" text-anchor="middle" fill="#F4EDDD">1/${n}</text>${Array.from({ length: n }, (_, i) => `<rect x="${(1 + i * 50 / n + 0.8).toFixed(2)}" y="28" width="${(50 / n - 1.6).toFixed(2)}" height="10" rx="1.200" fill="${i ? '#a9793f' : '#ffcf83'}"/>`).join('')}</svg>`;

export default async function mountGame(root, { level = 1, story = false, solved = () => {}, leave = () => {}, app } = {}) {
  const L = LEVELS[level - 1], two = !L.rival, rival = two ? null : L.rival === 'pakka' ? 'pakka' : 'noor', eating = L.rival === 'noor-eating';
  const f = makeFrame(root, { id: 'gap', title: TITLE, names: NAMES, level, story, leave, app }), box = f.pic.closest('.game'); app?.title(...TITLE); box.classList.toggle('many', L.rack.length > 5);
  let alive = true, s = start(L), hist = [], seat = 'you', starter = null, phase = 'ask', busy = false, tile = null, mark = null, held = null, loser = null, tried = 0, back0 = 0, hintAt = null, hintT = 0, idle = 0;
  const lock = on => { busy = on; if (on) f.hold(); else f.free(); }, pause = f.pause;      // while it is shut, any touch hurries
  const shows = get('gap-marks', { you: true, them: true }), turned = () => box.classList.contains('turned');

  const sim = new GapSim(L.a, L.b), opts = { rival, eating, turned }, flat = get('flat', false) || calm();
  const view = (flat ? null : await look3d(f.host, opts)) || await lookFlat(f.host, opts); if (!f.host.isConnected) { view.dispose(); return { dispose() {} }; } view.lost(() => app?.redraw());

  // ---- time ----
  let running = false; const spot = () => hintAt !== null && [sim.X(hintAt), -0.4];
  function step(dt) { if (!alive) return false; let on = false; for (let i = 0; i < f.speed; i++) on = sim.step(dt) || on; hintT += dt; view.draw(sim, { hint: spot(), t: hintT }); running = on || (hintAt !== null && hintT < 9); return running; }
  const run = () => { if (!alive) return; if (calm()) { sim.jump(); view.draw(sim, { hint: spot(), t: 0.4 }); view.redraw(); } else if (!running) { running = true; view.run(step); } };
  const size = () => { const w = f.host.clientWidth, h = f.host.clientHeight; if (!w || !h) return; const i = f.inset; if (two && !wide()) i.top += 46; view.size(w, h, i); running = false; run(); };
  sim.beat = (name, x) => { if (name === 'plant') { play.flag({ pitch: x.by === 'post' ? 0.8 : x.by === 'pakka' ? 0.9 : 1 }); feel('thud'); } if (name === 'mark') play.tick({ pitch: 0.9 + 0.05 * (x.side || 0), vol: 0.5 }); };

  // ---- the board ----
  const style = who => (who === 'you' ? 'you' : rival || 'them'), lastFlag = () => hist.at(-1)?.fl ?? null;
  const ends = () => [s.gaps[0][0], s.gaps.at(-1)[1]], look = now => { const [a, b] = ends(); sim.aim(a, b); sim.see(a, b, now); sim.fence(a, b, now); };
  function lay(fresh) {
    sim.reset(L.a, L.b); held = null; const posts = [L.a, L.b].map(v => { const p = sim.flag(v, F(v), 'post', fresh && !calm() ? 'drop' : 'on'); p.tall.set(0); return p; }); if (fresh) posts[1].y.set(8.5);
    for (const h of hist) h.fl = sim.flag(h.m.v, F(h.m.v), style(h.by)); sim.last(lastFlag()); for (const x of sim.flags) x.tall.set(x.tall.goal); look(true);
  }
  function begin(who) {
    s = start(L); hist = []; tile = mark = held = null; lock(false); tried = 0; loser = null; f.fresh(); f.sum(null); lay(true); f.task(two ? (wide() ? SAY.whoWide : SAY.whoTwo) : TASK[level]); run();
    if (!two) setTimeout(() => alive && view.react(rival === 'pakka' ? 'stamp' : eating ? 'biscuit' : 'wave'), 500);
    if (who) return seated(who); if (L.starts === 'ask') return ask(); seated('you');
  }
  function ask(line) { phase = 'ask'; starter = null; lock(false); if (line || !two) f.say(line || SAY.who, rival); controls(); run(); }
  function seated(who) { const up = phase === 'ask' && who === 'you' ? tile : null; starter = who; if (!two) f.task(TASK[level]); turn(who); if (up) pick(up); }   // a tile lifted while thinking stays up
  function askAgain() { play.tick(); f.nudge(box.querySelector('[data-act="start:you"]')); f.nudge(box.querySelector('[data-act="start:them"]')); }   // first: who starts?

  // ---- whose turn ----
  function face(who) {   // two people: the table turns to whoever plays
    if (!two) return; const to = who === 'them' && !wide(); if (to === turned()) return; box.classList.add('turning'); box.classList.toggle('turned', to); play.creak({ vol: 0.4 }); setTimeout(() => box.classList.remove('turning'), 300);
  }
  function turn(who, line) {
    seat = who; tile = mark = null; hintAt = null; f.sum(null); sim.mark([], 0); face(who);
    if (!moves(s).length) return stuck(); if (who === 'them' && !two) return rivalTurn();
    lock(false); phase = 'play'; if (two) f.task([`${SEAT[who][0]}: your turn.`, `${SEAT[who][1]}: आपकी बारी।`]); else if (line) f.say(line, rival); plan(); controls(); run(); stir();
  }
  const word = n => TILE[n];
  function controls() {
    f.plates(L.rack.map(n => ({ art: tileArt(n), act: `tile:${n}`, label: word(n), name: [`Tile: ${word(n)[0]}`, `टाइल: ${word(n)[1]}`], disabled: !s.rack.includes(n), onclick: e => { if (e.detail === 0) pick(n); }, ondown: e => hands.start(e, { plate: n }) })));
    for (const n of L.rack) { const p = f.plate(`tile:${n}`); p.setAttribute('aria-pressed', n === tile); if (!s.rack.includes(n)) p.classList.remove('eyed', 'taken'); }
    const Go = { text: BUTTON.go, act: 'go', disabled: !mark || busy, onclick: go }, my = hist.some(h => h.by === 'you');
    if (phase === 'ask') f.row({ more: { text: two ? (wide() ? SEAT.you : BUTTON.near) : BUTTON.me, act: 'start:you', onclick: () => seated('you') }, main: { kind: 'quiet', text: two ? (wide() ? SEAT.them : BUTTON.far) : BUTTON.noor, act: 'start:them', onclick: () => seated('them') } });
    else if (phase === 'stuck') f.row({ main: { text: BUTTON.halve, act: 'halve', onclick: halve } });
    else if (phase === 'open') f.row({ more: { text: pakkaWord('trick'), act: 'trick', disabled: busy, onclick: trick }, main: Go });
    else if (phase === 'learnt') f.row({ main: { text: BUTTON.mine, act: 'mine', onclick: mine } });
    else if (phase === 'swap') f.row({ more: { text: BUTTON.again, act: 'again', onclick: () => begin('you') }, main: { text: BUTTON.swap, act: 'swap', onclick: () => begin('them') } });
    else if (['trick', 'rewind', 'halved', 'won'].includes(phase)) f.row({});
    else if (two) f.row({ undo, canUndo: !busy && tile !== null, more: { text: shows[seat] ? BUTTON.marksOn : BUTTON.marksOff, act: 'marks', onclick: toggleMarks }, main: Go });
    else f.row({ hint, undo, canUndo: !busy && (tile !== null || my), main: Go });
    // the same for the keyboard and a screen reader
    const list = tile === null || hidden() ? [] : moves(s).filter(m => m.n === tile); marks.replaceChildren(...list.map(m => { const b = el('button', { type: 'button', onclick: () => choose(m) }, F(m.v)); b.dataset.act = `mark:${F(m.v)}`; b.setAttribute('aria-pressed', mark?.v === m.v); return b; }));
    const flags = [...new Set(s.gaps.flat())].map(F), own = hist.at(-1); told.textContent = T(`Flags at ${flags.join(', ')}. ${own ? `The last flag, ${F(own.m.v)}, is ${own.by === 'you' ? (two ? 'green' : 'yours') : two ? 'orange' : PERSON[rival][0] + "'s"}. ` : ''}Tiles left: ${s.rack.map(n => word(n)[0]).join(', ') || 'none'}.`, `झंडे: ${flags.join(', ')}। ${own ? `आख़िरी झंडा ${F(own.m.v)} ${own.by === 'you' ? (two ? 'हरा है' : 'आपका है') : two ? 'नारंगी है' : PERSON[rival][1] + ' का है'}। ` : ''}बची टाइलें: ${s.rack.map(n => word(n)[1]).join(', ') || 'कोई नहीं'}।`);
  }
  const pakkaWord = k => BUTTON[rival === 'pakka' ? k + 'Pakka' : k], hidden = () => two && !shows[seat];
  function toggleMarks() { if (busy) return; shows[seat] = !shows[seat]; set('gap-marks', { ...shows }); play.tick(); const n = tile; if (n !== null) { putBack(); pick(n); } controls(); }

  // ---- the learner's hand: a tile, a mark, Go ----
  const chalk = (m, n = m.n) => { const [a, b] = s.gaps[m.side], own = `${m.v * n / U}/${n}`, name = F(m.v); return [`${F(a)} < ${own !== name ? own + ' = ' : ''}`, { mine: name }, ` < ${F(b)}`]; };
  function pick(n, again) {
    if (busy || !['play', 'open', 'ask'].includes(phase)) return; if (two && phase === 'ask') return askAgain(); if (!s.rack.includes(n)) return f.nudge(f.plate(`tile:${n}`));
    if (tile === n) return again ? undefined : putBack();
    const list = moves(s).filter(m => m.n === n); hintAt = null; f.point(null); if (held) { sim.lift(held); held = null; } mark = null; tile = n; play.tick({ pitch: 0.8 }); feel('tick'); f.sum(null);
    if (!list.length && !hidden()) return none(n);
    sim.mark(hidden() ? [] : list.map(m => ({ ...m, label: `${m.v * n / U}/${n}` })), sim.split ?? (L.a + L.b) / 2); controls(); run(); if (hidden()) f.say(SAY.where);
    if (list.length === 1 && !hidden() && phase !== 'ask') choose(list[0]); else if (level === 1 && !hist.length && !get('done-gap')) { hintAt = list[Math.floor(list.length / 2)].v; hintT = 0; }
  }
  async function none(n) {   // a miss: no mark inside; the tile returns
    const [a, b] = sim.to; sim.mark(outside(n, a, b), a); controls(); run(); play.hm(); f.say([`No mark of the ${word(n)[0]} falls inside. The tile goes back.`, `${word(n)[1]} का कोई निशान अंदर नहीं आता। टाइल वापस।`]);
    await pause(700); if (!alive || tile !== n || mark) return; tile = null; sim.mark([], 0); f.nudge(f.plate(`tile:${n}`)); controls(); run();
  }
  const outside = (n, a, b) => { const w = (b - a) * 0.22, st = U / n, o = []; for (let v = Math.ceil((a - w) / st) * st; v <= b + w; v += st) o.push({ v, side: 0, out: true, label: '' }); return o; };
  function putBack() { if (held) sim.lift(held); tile = mark = held = null; hintAt = null; play.tick({ pitch: 0.7 }); sim.mark([], 0); f.sum(null); f.point(null); controls(); run(); }
  function choose(m) {
    if (phase === 'ask') return askAgain(); if (busy || mark?.v === m.v) return; mark = m; hintAt = null; const name = F(m.v);
    if (held) sim.move(held, m.v, name); else held = sim.flag(m.v, name, style(seat), 'held'); sim.light(m.v); play.tick({ pitch: 1 + (sim.X(m.v) + 4) * 0.03 }); feel('tick'); f.sum(chalk(m)); controls(); run(); if (tried++ < 1 && level === 1) f.point(box.querySelector('[data-act="go"]'));
  }
  const commit = (m, by, fl) => { hist.push({ s, m, by, fl }); s = put(s, m); tile = mark = null; };
  async function go() {
    if (busy || !mark) return; lock(true); const m = mark, fl = held, who = seat; held = null; hintAt = null; f.point(null); slide(m.n); sim.mark([], 0); sim.drop(fl); commit(m, who, fl); if (phase === 'open') phase = 'play'; controls(); run();
    await pause(440); if (!alive) return; sim.last(fl); await beside(); if (alive) turn(other(who));
  }
  // The rule, seen: both sides of the new flag light up, the rest goes dark, and only then the open part fills the table.
  async function beside() { sim.aim(...ends()); run(); if (sim.dark.goal) await pause(hist.length < 4 ? 620 : 380); if (!alive) return; look(); run(); await pause(430); }
  function slide(n) {   // the tile leaves the table, for both
    if (calm()) return; const p = f.plate(`tile:${n}`), r = rel(p), g = el('div.gap-ghost'); g.innerHTML = tileArt(n); box.append(g); const x = r.x - 27, y = r.y + 4, d = r.x > r.w / 2 ? 1 : -1;
    g.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x + d * 26}px,${y - 16}px) rotate(${d * 9}deg)`, offset: 0.25 }, { transform: `translate(${d > 0 ? r.w + 40 : -90}px,${y + 46}px) rotate(${d * 70}deg)` }], { duration: 420, easing: 'cubic-bezier(.4,.1,.8,.6)' }).finished.finally(() => g.remove());
  }
  const rel = e => { const a = e.getBoundingClientRect(), b = box.getBoundingClientRect(); return turned() ? { x: b.right - a.left - a.width / 2, y: b.bottom - a.bottom, w: b.width } : { x: a.left + a.width / 2 - b.left, y: a.top - b.top, w: b.width }; };

  // ---- the rival's hand: it hovers, once over the wrong tile, takes one, and is gone ----
  async function reach(n, wrong) {
    const p = f.plate(`tile:${n}`); if (calm()) { p.classList.add('eyed'); return; }
    const c = handArt(rival), w = parseFloat(c.style.width), h = parseFloat(c.style.height), H = el('div.gap-hand', { ariaHidden: 'true' }, c); box.append(H); c.style.maskImage = c.style.webkitMaskImage = 'linear-gradient(transparent,#000 42%)';
    const at = (q, dy = 0, r = 0) => { const o = rel(q); return `translate(${o.x - w / 2}px,${o.y - h + 16 + dy}px) rotate(${r}deg)`; }, pic = rel(f.pic), home = `translate(${pic.x - w / 2 + 30}px,${pic.y + f.pic.clientHeight - h - 60}px) rotate(8deg) scale(.7)`;
    const move = async (from, to, ms, easing = 'cubic-bezier(.3,.1,.2,1)') => { H.animate([{ transform: from }, { transform: to }], { duration: ms / f.speed, easing, fill: 'forwards' }); await pause(ms); };
    let from = home; H.style.transform = home;
    if (wrong) { const q = f.plate(`tile:${wrong}`), t = at(q, -16, -4); await move(from, t, 280); q.classList.add('eyed'); await pause(170); q.classList.remove('eyed'); from = t; }
    if (alive) { const t = at(p, rival === 'pakka' ? -54 : -14, 3), d = at(p, 6); await move(from, t, 230); p.classList.add('eyed'); await pause(rival === 'pakka' ? 130 : 90); await move(t, d, 90, 'ease-in'); p.classList.replace('eyed', 'taken'); if (rival === 'pakka') play.stamp({ vol: 0.8 }); else play.tick(); feel('soft');
      const g = el('div.gap-ghost'); g.innerHTML = tileArt(n); H.append(g); p.querySelector('.art').style.opacity = 0; move(d, home, 260, 'cubic-bezier(.5,0,.8,.5)').then(() => { H.remove(); p.querySelector('.art').style.opacity = ''; }); await pause(170); }
    else H.remove();
  }
  async function plant(m, by) { const fl = sim.flag(m.v, F(m.v), style(by), 'drop'); commit(m, by, fl); controls(); run(); await pause(520); if (!alive) return; sim.last(fl); await beside(); }
  async function rivalTurn() {
    lock(true); phase = 'think'; controls(); const first = !hist.some(h => h.by === 'them'), blind = eating && first, m = rivalMove(L.rival, s, first), rest = s.rack.filter(n => n !== m.n);
    f.say(SAY.myTurn, rival); if (blind) view.react('biscuit'); else view.mood('think'); run(); await pause(blind ? 420 : 160);
    if (alive) await reach(m.n, rival === 'pakka' || blind || !rest.length ? null : rest[Math.floor(Math.random() * rest.length)]); if (!alive) return; await plant(m, 'them'); if (!alive) return; view.mood(null); if (rival === 'pakka') view.react('stamp');
    const v = F(m.v), n = m.n; turn('you', rival === 'pakka' ? [`The biggest: ${v}. PAKKA! Now you, beside ${v}.`, `सबसे बड़ी: ${v}। पक्का! अब आप, ${v} के बग़ल में।`] : blind ? [`Mmm. ${v}, with ${word(n)[0]}. Your turn, beside it.`, `म्म। ${v}, ${word(n)[1]} से। तुम्हारी बारी, इसी के बग़ल में।`] : [`${v}, with ${word(n)[0]}. Your turn, beside it.`, `${v}, ${word(n)[1]} से। तुम्हारी बारी, इसी के बग़ल में।`]);
  }

  // ---- no tile fits ----
  async function search() {   // each tile is laid against the gap; none has a mark inside
    const [a, b] = sim.to, w = (b - a) * 0.09; sim.see(a - w, b + w); run(); for (const n of s.rack) { const p = f.plate(`tile:${n}`); p.classList.add('searched'); sim.mark(outside(n, a, b), a); play.tick({ pitch: 0.75 }); run(); await pause(260); p.classList.remove('searched'); if (!alive) return; } sim.mark([], 0); look(); run();
  }
  async function stuck() {
    lock(true); phase = 'search'; controls(); if (two) f.task([`${SEAT[seat][0]}: is there a tile that fits?`, `${SEAT[seat][1]}: कोई टाइल आएगी?`]); else if (seat === 'them') f.say(SAY.myTurn, rival); if (!two && seat === 'them') view.mood('think'); await search(); if (!alive) return; view.mood(null);
    if (seat === 'them' && !two) return win(); loser = seat; phase = 'stuck'; lock(false); f.say(lostWords()); controls(); f.point(box.querySelector('[data-act="halve"]'), 400); if (!two) view.react(rival === 'pakka' ? 'stamp' : 'laugh'); run();
  }
  const lostWords = () => { const v = lastFlag() && F(hist.at(-1).m.v), w = two ? SEAT[other(seat)] : PERSON[rival]; return s.rack.length ? SAY.noFit(v, w) : SAY.rackEmpty(w); };
  let half = null;
  async function halve() {
    if (busy) return; lock(true); phase = 'halved'; f.point(null); f.row({}); const [a, b] = [...s.gaps].sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0], name = strF(frac(a + b, 2 * U)); sim.halve(a, b); play.chalk(); run(); await pause(480); if (!alive) return;
    const fl = half = sim.flag((a + b) / 2, name, style(seat), 'drop'); sim.last(fl); sim.aim(a, b); const line = half.sum = [`${F(a)} < `, { mine: name }, ` < ${F(b)}`]; f.sum(line); f.say(SAY.ranOut); run(); await pause(two ? 1600 : 3400, true); if (!alive) return;
    if (two) return finish(); await rewind();
  }
  async function runBack(to, ms = 300) {   // the board runs back; the tiles come home
    lock(true); hintAt = null; f.sum(null); if (held) { sim.lift(held); held = null; } sim.mark([], 0); if (half) { sim.lift(half); half = null; run(); await pause(ms); }
    while (alive && hist.length > to) { const h = hist.pop(); s = h.s; sim.lift(h.fl); sim.last(lastFlag()); look(); play.tick({ pitch: 1.3 }); tile = mark = null; controls(); f.nudge(f.plate(`tile:${h.m.n}`)); run(); await pause(ms); } lock(false);
  }
  async function rewind() {
    phase = 'rewind'; f.row({}); const at = hist.findLastIndex(h => h.by === 'you' && open(L.rival, h.s)); await runBack(Math.max(0, at)); if (!alive) return;
    if (at < 0) return offerSwap(); seat = 'you'; phase = 'open'; f.say(SAY.openHere); plan(); controls(); f.point(box.querySelector('[data-act="trick"]'), 1600); run();
  }
  function offerSwap() { putBack(); phase = 'swap'; f.say(SAY.swap); controls(); }
  async function trick() {
    if (busy) return; if (tile !== null) putBack(); lock(true); phase = 'trick'; back0 = hist.length; f.point(null); f.say(rival === 'pakka' ? SAY.watchPakka : SAY.watch); f.row({}); await pause(900, true);
    for (let m; alive && (m = best(L.rival, s));) { f.hold(); if (rival === 'noor') await reach(m.n); if (!alive) return; await plant(m, 'you'); if (!alive || !moves(s).length) break; const r = rivalMove(L.rival, s, false); await pause(260); await reach(r.n); if (!alive) return; await plant(r, 'them'); await pause(260); }
    if (!alive) return; await search(); if (!alive) return; phase = 'learnt'; lock(false); f.say(SAY.trickDone); controls(); run();
  }
  async function mine() { if (busy) return; phase = 'rewind'; f.row({}); await runBack(back0); if (!alive) return; phase = 'open'; seat = 'you'; f.say(SAY.openHere); plan(); controls(); run(); }

  // ---- the end of a round ----
  const general = ['a < ', { mine: '(a + b)/2' }, ' < b'];   // §
  async function win() {
    phase = 'won'; lock(true); const mineAll = hist.filter(h => h.by === 'you'), fl = mineAll.at(-1).fl; sim.last(fl); fl.lamp.goal = 1; sim.glow(fl.at); play.lamp(); feel('lamp'); f.say(rival === 'pakka' ? SAY.noneForPakka : SAY.noneForThem, rival); f.row({}); run(); view.react(rival === 'pakka' ? 'self' : 'laugh'); await pause(1500, true); if (!alive) return;
    const now = s, sums = mineAll.slice(-2).map(h => { s = h.s; return chalk(h.m); }); s = now; const one = sureOpenings(L.rival, start(L)), h0 = hist[0], sure = h0.by === 'you' && one.some(m => m.v === h0.m.v && m.n === h0.m.n);
    const dare = level === 3 ? DARE.only : level > 3 ? DARE.first : sure ? DARE.count(one.length) : level === 2 ? DARE.lucky : null; lock(false); solved(mineAll.length); kept.delete(level); f.done({ sums: [...sums, general], line: SAY.ranOut, dare, again: () => begin() }); f.words.prepend(el('p.why.gap-winner', {}, T(...SAY.youWin(PERSON[rival]))));
  }
  function finish() {   // two people: the other one's flag is the lamp; the loser chooses who starts next
    phase = 'won'; lock(false); const w = [...hist].reverse().find(h => h.by !== loser); if (w) { w.fl.lamp.goal = 1; sim.last(w.fl); sim.glow(w.fl.at); play.lamp(); feel('lamp'); } run(); const lost = loser, name = SEAT[other(lost)]; solved(hist.length); kept.delete(level);
    f.done({ sums: [half.sum, general], line: SAY.ranOut, again: () => { half = null; begin(); ask(SAY.loserAsks); } }); f.words.prepend(el('p.why.gap-winner', {}, T(...SAY.wins(name))));
  }

  // ---- undo and hints: only when asked ----
  async function undo() { if (busy) return; if (tile !== null) return putBack(); const at = hist.findLastIndex(h => h.by === 'you'); if (at < 0 || two) return; f.point(null); await runBack(at, 240); if (alive) { f.again(); turn('you'); } }
  function hint() { if (busy) return; f.hint(); }
  function plan() {
    if (two) return; const b = best(L.rival, s), can = hist.some(h => h.by === 'you' && open(L.rival, h.s)), goBtn = () => box.querySelector('[data-act="go"]');
    if (!b) return f.hints(can ? [{ text: rival === 'pakka' ? HINT.backPakka : HINT.back, do: () => { if (tile !== null) putBack(); f.point(box.querySelector('[data-act="undo"]')); } }] : [...HINT.first.map(text => ({ text })), { text: SAY.swap, do: offerSwap }]);
    const name = F(b.v); f.hints([{ text: b.length === 1 ? HINT.last : rival === 'pakka' ? HINT[1] : HINT.any, do: () => f.point(f.plate(`tile:${b.n}`)) },
      { text: moves(s).filter(m => m.n === b.n).length < 2 ? [`The ${word(b.n)[0]} have one mark here, and it is a good one.`, `यहाँ ${word(b.n)[1]} का एक ही निशान है, और वही अच्छा है।`] : [`These are the ${word(b.n)[0]}. Try the mark that glows.`, `ये रहे ${word(b.n)[1]} के निशान। जो चमक रहा है, उसे दबाइए।`], do: () => { f.point(null); pick(b.n, true); if (mark?.v !== b.v) { hintAt = b.v; hintT = 0; run(); } } },
      { text: [`Plant at ${name}, then press Go.`, `${name} पर लगाइए, फिर चलाइए।`], do: () => { pick(b.n, true); choose(b); f.point(goBtn()); } }]);
  }
  function stir() { clearTimeout(idle); idle = setTimeout(() => { if (alive && !busy && level === 1 && !hist.length && tile === null) f.point(f.plate('tile:3')); }, 1300); }

  // ---- hands ----
  const inPic = p => { const r = f.host.getBoundingClientRect(); return p.y < r.bottom - 6 && p.y > r.top && p.x > r.left && p.x < r.right; };
  const near = p => {
    if (tile === null) return null; const [x] = view.toWorld(p.x, p.y), all = moves(s).filter(m => m.n === tile), side = sim.split === null || x < sim.X(sim.split) ? 0 : 1, list = hidden() ? all.filter(m => m.side === side) : all;
    if (hidden() && !list.length) { none(tile); return null; } const m = list.reduce((a, b) => (!a || Math.abs(sim.X(b.v) - x) < Math.abs(sim.X(a.v) - x) ? b : a), null); return m && (hidden() || Math.abs(sim.X(m.v) - x) * view.scale < 48) ? m : null;
  };
  let token = null; const hands = drag(f.host, {
    down(p, e) {
      if (busy) return null; if (!['play', 'open', 'ask'].includes(phase)) return null; e.preventDefault(); if (tile === null) { if (phase === 'ask') askAgain(); else { play.tick(); f.say(SAY.liftFirst); f.point(f.plate(`tile:${s.rack[0]}`)); } return null; }
      const m = near(p); if (m) choose(m); return { pic: true };
    },
    move(p, h) {
      if (busy) return; if (h.plate && !inPic(p)) { if (!token) { token = el('div.in-hand'); token.innerHTML = tileArt(h.plate); document.body.append(token); } token.style.transform = `translate(${p.x - 27}px,${p.y - 62}px)`; return; }
      token?.remove(); token = null; if (h.plate && tile !== h.plate) pick(h.plate, true); const m = near(p); if (m) choose(m);
    },
    up(p, h, moved, lost) { token?.remove(); token = null; if (h.plate && !moved && !lost) pick(h.plate); },
  });
  box.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d || tile === null || busy) return; e.preventDefault(); const l = moves(s).filter(m => m.n === tile).sort((a, b) => a.v - b.v), i = l.findIndex(m => m.v === mark?.v); if (l.length) choose(l[i < 0 ? (d > 0 ? 0 : l.length - 1) : Math.max(0, Math.min(l.length - 1, i + d))]); });
  const marks = el('div.sr', { role: 'group', ariaLabel: T('Marks of this tile', 'इस टाइल के निशान') }), told = el('p.sr'); f.over.append(told, marks);
  if (two) f.over.append(el('div.far-go', { ariaHidden: 'true' }, T(...BUTTON.go)));

  const watch = new ResizeObserver(size); watch.observe(f.host); size();
  const k = kept.get(level); begin(k?.starter); if (k) { starter = k.starter; hist = k.hist.map(h => ({ ...h })); s = k.s; lay(); if (!two) f.task(TASK[level]); turn(k.seat); }
  window.__aha.state = () => ({ game: 'gap', level, phase, seat, starter, gaps: s.gaps.map(g => g.map(F)), rack: [...s.rack], tile, mark: mark && F(mark.v), marks: tile === null ? [] : moves(s).filter(m => m.n === tile).map(m => F(m.v)), flags: hist.map(h => `${h.by}:${F(h.m.v)}/${h.m.n}`), busy, won: phase === 'won', flat: !view.three, turned: turned(), stand: sim.flags.filter(x => x.how !== 'up' && x.by !== 'post').length, raw: { gaps: s.gaps, rack: s.rack } });
  window.__aha.step = `gap-${level}`;
  window.__aha.where = a => { const [kind, v] = a.split(':'), m = moves(s).find(x => F(x.v) === v && (tile === null || x.n === tile)); if (kind === 'mark') return m ? view.toPage(sim.X(m.v), -0.5) : null; const fl = sim.flags.find(x => x.name === v); return fl ? view.toPage(sim.X(fl.at), 1.2) : null; };   // page pixel, for tests
  return { dispose() {
    alive = false; const n = phase === 'trick' || phase === 'learnt' ? back0 : hist.length, h = hist.slice(0, n).map(({ s: q, m, by }) => ({ s: q, m, by })); if (starter && phase !== 'won' && phase !== 'swap' && h.length) kept.set(level, { starter, hist: h, s: hist[n]?.s ?? s, seat: h.length ? other(h.at(-1).by) : starter }); else kept.delete(level);
    clearTimeout(idle); watch.disconnect(); token?.remove(); view.dispose(); f.dispose(); } };
}
