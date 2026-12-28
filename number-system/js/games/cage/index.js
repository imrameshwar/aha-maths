// The Cage. The rules are in cage-rules.js, the movement in sim.js, the picture in look.js; here the hand meets them.
import { el, T, get, set, num, calm } from '../../core.js';
import { stoneArt, balloonArt, sum as sumLine } from '../../ui/index.js';
import { LEVELS, KINDS, SACKS, floorOf, weigh, move, asSum, reach, things } from '../../cage-rules.js';
import { makeFrame, drag, play, feel } from '../frame.js';
import { CageSim, X, MID, isUp } from './sim.js';
import { look3d, lookFlat, seesYard } from './look.js';
import { solve } from './solve.js';
import { TITLE, NAMES, TASK, HINTS, WHY, SACK, THING, DOOR } from './text.js';

const sackArt = (t, seal, k = 1) => `<svg viewBox="0 0 44 40"><g transform="translate(22 1) scale(${0.62 * k})"><path d="M-7 4Q0-4 7 4L6 9H-6Z" fill="#8a6843"/><path d="M-6 9C-18 18-30 30-29 43-28 57-16 61 0 61S28 57 29 43C30 30 18 18 6 9Z" fill="${seal ? '#8d6e4e' : '#c69a5b'}"/><path d="M-7 9H7" stroke="${seal ? '#E8674B' : '#e8d3a4'}" stroke-width="5"/><rect x="-19" y="25" width="38" height="29" rx="2" fill="${seal ? '#a98559' : '#f1e3c2'}"/><text y="48" text-anchor="middle" font-family="Yatra One" font-size="26" fill="#2a1c12">${t}</text></g></svg>`;
const small = (cx, cy, r, t = '') => `<path d="M${cx} ${cy + r}L22 39" stroke="#B8BCBC" stroke-width="1.500"/><ellipse cx="${cx}" cy="${cy}" rx="${r * 0.92}" ry="${r}" fill="#F08A5D"/><text x="${cx}" y="${cy + 5}" font-family="Yatra One" font-size="13" text-anchor="middle" fill="#2A1108">${t}</text>`;
const ART = { b: balloonArt, s: stoneArt, pair: '<svg viewBox="0 0 44 40"><path d="M14 18 30 24" stroke="#e8d3a4" stroke-width="2.500"/><ellipse cx="13" cy="10" rx="9.500" ry="10" fill="#F08A5D"/><text x="13" y="15" font-family="Yatra One" font-size="11.500" text-anchor="middle" fill="#2A1108">+1</text><path d="m21 23 18-1.500 3 16-21 1.500z" fill="#8FA0B0"/><text x="31" y="35.500" font-family="Yatra One" font-size="11.500" text-anchor="middle" fill="#111C28">−1</text></svg>',
  bag1: sackArt('−1'), bag2: sackArt('−2'), bag3: sackArt('−3', 0, 1.03), bag5: sackArt('−5', 0, 1.05), small: sackArt('?', 1, 0.85), big: sackArt('?', 1, 1.05), bunch3: `<svg viewBox="0 0 44 40">${small(11, 14, 9)}${small(33, 14, 9)}${small(22, 11, 11, '+3')}</svg>` };
const CHALK = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m13 30 17-19 7 6-17 19z" fill="#f4eddd"/><path d="m13 30 7 6-3 2.500-6-4z" fill="#c9c4b6"/><path d="M8 42c5-3 8 2 13-1s7 1 12-1" fill="none" stroke="#f4eddd" stroke-width="2" stroke-linecap="round" opacity=".7"/></svg>';
let kept = null;                                                             // survives a change of language or of view

export default async function mountGame(root, { level = 1, door = false, story = false, solved = () => {}, leave = () => {}, app } = {}) {
  const L = LEVELS[level - 1], f = makeFrame(root, { id: 'cage', title: TITLE, names: NAMES, level, story, leave, app });
  app?.title(...TITLE);
  let alive = true, turn = get('cage-sacks', 0), sacks = SACKS[turn % SACKS.length], intro = door;
  let no = 0, st, base, state, from, plan = [], rides = [], sums = [], given = [], trip = 0, used = 0, chalk = null, asked = false, busy = false, won = false, dead = false, misses = 0, hintAt = null, hintT = 0, zoom = null, restT = 0, auto = 0, firstSum = 0;
  const railOf = s => (L.sacks ? { ...s.rail, b: sacks.b } : { ...s.rail }), reaches = L.stages.map(s => reach({ ...s, rail: railOf(s) }, L.sacks ? { small: 3, big: 6 } : sacks));
  const top = Math.min(7, Math.max(5, ...reaches.map(r => r[1]))), bottom = Math.max(-8, Math.min(-5, ...reaches.map(r => r[0]))), kinds = [...new Set(['b', 's', ...L.stages.flatMap(s => [...Object.keys(s.rail), ...Object.keys(s.box)])])].filter(k => k !== 'pair');

  const sim = new CageSim(0, level), opts = { top, bottom, kinds, long: sim.long }, right = X.rail + sim.long + 0.12, across = right + 4.5;
  const yard = seesYard(), flat = get('flat', false) || calm(), view = (flat ? null : await look3d(f.host, opts)) || await lookFlat(f.host, opts);
  if (!f.host.isConnected) { view.dispose(); return { dispose() {} }; }
  view.lost(() => app?.redraw());

  // level 9: where the cage stopped without the small sack stays written beside that door
  const noted = el('p.noted', { hidden: true }, T(...SACK.small)); f.over.append(noted);

  // ---- time: one step of the numbers, one drawing ----
  let stopped = null, missed = false;                                        // level 9: the door where the cage stopped without the small sack
  let W = 1, H = 1, running = false, sized = false; const free = () => { const i = f.inset; return [Math.max(40, W - i.left - i.right), Math.max(40, H - i.top - i.bottom)]; };
  function frame() {
    if (zoom === 'door') { const n = sim.show.door ?? from; return { box: [-4.4, n - 0.22, -1.3, n + 1.35], yaw: 0.13, pitch: 0.05, fov: 22 }; }
    const [w, h] = free(), high = across * h / w, doors = intro ? [0, 1] : st.doors || [], see = [from, ...doors, ...(L.sacks ? [2] : [])],   // level 9 has no lit door: show every door it could reach
      y = sim.ride ? sim.ride.to : sim.base, bound = total(); if (plan.length && !busy && !L.sacks && bound >= bottom && bound <= top) see.push(bound);   // the door the cage would stop at can always be chalked
    if (zoom === 'win') { const g = sim.goal ?? from, m = high / 2, c = Math.max(bottom + m - 0.8, g + 0.6); return { box: [-4.5, c - m, right, c + m] }; }
    let y0 = Math.min(Math.min(...see) - 0.2, y + sim.reach(false) - 0.25), y1 = Math.max(Math.max(...see) + 1.05, y + Math.max(1.45, sim.reach(true)));   // as near as the doors and the hanging things allow
    const more = high - (y1 - y0); if (more > 0) { y0 -= more * 0.5; y1 += more * 0.5; const lift = Math.max(0, bottom - 0.4 - y0); y0 += lift; y1 += lift; } return { box: [-4.5, y0, right, y1] };
  }
  function step(dt) {
    if (!alive) return false; let on = false; for (let i = 0; i < f.speed; i++) on = sim.step(dt) || on; sim.look(frame()); hintT += dt; const s = sim.openDoor; if (s !== null && s !== undefined && !sim.floor(s).open.goal && sim.floor(s).open.at < 0.04) sim.openDoor = null;
    view.draw(sim, { hint: hintAt && spot(hintAt), t: hintT }); noteDoor(); running = on || (hintAt && hintT < 9); return running;
  }
  function noteDoor() { if (stopped === null || no !== 1) { noted.hidden = true; return; } const [x, y] = view.toPage(X.door + 0.45, stopped + MID), r = f.pic.getBoundingClientRect(); noted.hidden = false; noted.style.transform = `translate(${(x - r.left).toFixed(1)}px,${(y - r.top).toFixed(1)}px)`; }
  const run = () => { if (!alive) return; if (calm()) { sim.jump(); sim.look(frame(), true); view.draw(sim, { hint: hintAt && spot(hintAt), t: 0.4 }); view.redraw(); noteDoor(); } else if (!running) { running = true; view.run(step); } };
  const size = () => { const w = f.host.clientWidth, h = f.host.clientHeight; if (!w || !h) return; if (view.three && yard !== seesYard()) return app?.redraw(); W = w; H = h; view.size(w, h, f.inset); if (st) { sim.look(frame(), !sized); sized = true; running = false; run(); } };

  // ---- sound, and small answers from the crew ----
  sim.beat = (name, x) => {
    if (name === 'hang') { if (KINDS[x.k].group > 1 || KINDS[x.k].sealed) play.thud({ pitch: 1.2 }); else play.stone({ pitch: 0.94 + (x.id % 4) * 0.04 }); play.creak({ vol: 0.4 }); feel('thud'); }
    if (name === 'tie') { play.squeak({ pitch: 0.95 + (x.id % 4) * 0.05 }); play.creak({ vol: 0.25, pitch: 1.2 }); feel('soft'); }
    if (name === 'unhook') { play.snap(); play.creak({ vol: 0.5 }); feel('soft'); setTimeout(() => play.thud({ vol: 0.35, pitch: 0.8 }), 620); }
    if (name === 'free') { play.pop(); feel('soft'); }
    if (name === 'start') { play.lurch(); feel('lurch'); view.react('pakka', 'fright'); view.react('vahida', x > 0 ? 'nod' : 'toward'); }
    if (name === 'floor') { play.floor({ pitch: 1 + x * 0.035 * Math.sign(sim.ride?.dir || 1) }); feel('tick'); }
    if (name === 'stop') { play.land(); feel('land'); }
    if (name === 'door') { play.door(); if (x !== sim.goal) sim.openDoor = x; }
  };
  const umbrellas = () => { let n = 0; const t = setInterval(() => { play.umbrella({ pitch: 0.85 + Math.random() * 0.5, vol: 0.5 }); if (++n > 15) clearInterval(t); }, 110); };

  // ---- the state of the board ----
  const left = () => (st.doors || []).filter(d => !given.includes(d));
  const lights = () => { for (const [, o] of sim.floors) o.lit.goal = 0; const l = left(); l.forEach(d => { sim.floor(d).lit.goal = 1; }); sim.goal = l[0] ?? null; };
  const ring = n => { for (const [, o] of sim.floors) o.ring.goal = 0; chalk = n; if (n !== null) sim.floor(n).ring.goal = 1; };
  function lay() {   // put the board as it stands, at once
    sim.items = []; sim.hooks = []; sim.ride = null; sim.base = from; sim.strain.at = sim.strain.v = 0; sim.openDoor = null; for (const [, o] of sim.floors) o.open.goal = 0; sim.win.goal = 0; sim.back(); zoom = null;
    for (const k of Object.keys(base.rail).sort((a, b) => isUp(b) - isUp(a))) for (let i = 0; i < base.rail[k]; i++) { const [t] = sim.add(k, { still: true }), n = sim.knot(t); t.x = n.x; t.y = n.y; t.va = (t.id % 2 ? 1 : -1) * 1.1; }
    weights(); lights();
  }
  const weights = () => sim.load(floorOf(state.rail, sacks), floorOf(state.rail, sacks));
  const lock = on => { busy = on; if (on) f.hold(); else f.free(); };      // while it is shut, any touch hurries
  const hintsOf = n => (Array.isArray(HINTS[level][0][0]) ? HINTS[level][n] : HINTS[level]);
  function begin(n, note, sameHints) {
    if (!n) stopped = null; missed = false;
    if (n !== no) firstSum = sums.length; else if (n) sums.length = Math.min(sums.length, firstSum);
    no = n; st = intro ? [{ rail: {}, box: { b: 1 }, pull: [], doors: [1] }, { rail: { b: 1 }, box: { s: 1 }, pull: [], doors: [0] }][n] : L.stages[n];
    base = state = { rail: intro ? { ...st.rail } : railOf(st), box: { ...st.box } }; from = floorOf(base.rail, sacks); plan = []; rides = []; given = []; trip = used = 0; asked = won = dead = false; lock(false); auto++; misses = 0; if (!n) { sums = []; firstSum = 0; }
    f.fresh(); lay(); ring(null); sim.look(frame(), n === 0); if (!sameHints) f.hints(intro ? [] : hintsOf(n).map((text, i, l) => ({ text, do: i === l.length - 1 ? all : [point, one][i] })));
    root.querySelector('.game').classList.toggle('no-words', intro); if (intro) f.words.replaceChildren(); else { f.words.style.minHeight = ''; f.task(TASK[level][n]); f.words.style.minHeight = `${f.words.offsetHeight}px`; if (note) f.say(note); }   // a shorter line keeps the room of the task: nothing jumps
    controls(); run(); stir();
  }
  const total = () => floorOf(state.rail, sacks);
  const sumNow = () => { if (intro || st.watch) return null; if (!plan.length) return rides.length ? chalked(sums.at(-1)) : null; const [a] = asSum(from, plan, total(), sacks).split(' = '); return [`${L.sacks ? `${num(from)}${plan.map(m => (m.kind === 'small' || m.kind === 'big' ? ' − (?)' : '')).join('')}` : a} = `, { mine: chalk === null ? '?' : num(chalk) }]; };

  function controls() {
    const list = [];
    const add = (op, k) => { const n = op === 'hang' ? base && state.box[k] : state.rail[k], [word, name] = THING[k], [a, b] = word;
      list.push({ sign: op === 'hang' ? '+' : '−', art: ART[k], act: `${op}:${k}`, disabled: !(n > 0) || busy, count: op === 'hang' && !intro ? n : undefined,
        label: op === 'hang' ? ['Hang', 'टाँगिए'] : ['Pull off', 'हटाइए'], name: op === 'hang' ? [`Hang ${name[0]}. ${n || 0} left.`, `${name[1]} टाँगिए। ${n || 0} बचे।`] : [`Pull off ${name[0]}. ${n || 0} on the rail.`, `${name[1]} हटाइए। रेल पर ${n || 0}।`],
        onclick: e => { if (e.detail === 0) { auto++; act(op, k, { plate: true }); } }, ondown: e => auto++ >= 0 && hands.start(e, { plate: k, op }) }); return a + b; };
    for (const k of Object.keys(st.box)) add('hang', k); for (const k of st.pull) if (base.rail[k] || state.rail[k] || (k in KINDS && Object.keys(st.box).some(x => x === k || KINDS[x].gives?.[k]))) add('pull', k);
    f.plates(list); f.sum(sumNow());
    if (intro) f.row({}); else if (dead) f.row({ hint, main: { text: ['Start again', 'फिर से शुरू'], act: 'again', onclick: restart } });
    else f.row({ hint, undo, canUndo: !busy && (plan.length > 0 || rides.length > 0), main: { text: ['Go', 'चलाइए'], act: 'go', disabled: !plan.length || busy, onclick: go } });
    stub.hidden = intro || won || busy || !plan.length || chalk !== null;
  }

  // ---- one move ----
  function act(op, kind, { item, plate, held } = {}) {
    if (busy || won) return false; awake();
    let next = move(state, op, kind);
    if (op === 'pull' && !st.pull.includes(kind)) {                          // taking back what was only just hung
      const m = item && plan.find(p => p.op === 'hang' && p.items.includes(item) && p.items.length === 1); if (!m) { if (item) { item.va += 5; sim.bow.v += 2; } play.tick(); f.say(['On this level things stay on the rail. Only hang.', 'इस स्तर पर चीज़ें रेल से नहीं हटतीं। सिर्फ़ टाँगिए।']); run(); return false; }
      plan = plan.filter(p => p !== m); state = replay(); sim.unhook(item); sim.hooks.pop(); if (!held) sim.drop(item); after(); return true;
    }
    if (!next) { f.nudge(f.plate(`${op}:${kind}`)); play.tick(); return false; }
    state = next; const m = { op, kind, items: [] };
    if (op === 'hang') m.items = held || sim.add(kind, { from: plate ? plateAt(op, kind) : null });
    else { const t = item || sim.items.filter(x => x.k === kind && x.slot >= 0 && x.phase !== 'out').at(-1); if (t) { sim.unhook(t); m.off = t; m.hook = sim.hooks.at(-1); if (!held) sim.drop(t); } }
    plan.push(m); after(); return true;
  }
  const replay = () => plan.reduce((s, m) => move(s, m.op, m.kind) || s, base);
  function after() { weights(); f.point(null); hintAt = null; if (f.hintButton && f.taskText && !f.words.querySelector('.task')) f.again(); controls(); run(); if (intro) setTimeout(() => alive && go(), calm() ? 0 : 420); else if (plan.length === 1 && level === 1 && !get('done-cage')) f.point(null); }
  const plateAt = (op, k) => { const r = f.plate(`${op}:${k}`)?.getBoundingClientRect(); return r ? view.toWorld(r.left + r.width / 2, Math.min(r.top, f.host.getBoundingClientRect().bottom + 40)) : null; };
  const undo = () => { if (busy || won) return; auto++; awake(); play.tick(); back1(); };
  function back1() {
    if (plan.length) {
      const m = plan.pop(); state = replay(); if (m.op === 'hang') m.items.forEach(t => { sim.unhook(t); sim.hooks.pop(); sim.drop(t); }); else { const h = m.hook, made = sim.add(m.kind, { slot: h?.slot, from: [2.4, sim.cage.y + (isUp(m.kind) ? 3 : -2.6)] }); plan.forEach(p => { p.items = p.items.map(t => (t === m.off ? made[0] : t)); }); }
      weights(); controls(); run();
    } else if (rides.length) { ({ base, from, given, trip, used } = rides.pop()); state = base; sums.pop(); ring(null); dead = false; lay(); f.again(); controls(); run(); }
  }
  function restart() { begin(no); }
  function mark(n) { if (busy || won || intro) return; auto++; awake(); ring(chalk === n ? null : n); play.chalk(); feel('soft'); asked = true; if (!f.words.querySelector('.task')) f.again(); controls(); run(); if (plan.length) f.point(f.words.parentNode.querySelector('[data-act="go"]')); }

  // ---- the ride ----
  function payers() {   // which thing pays for which floor: pairs that cancel pay for nothing
    const list = []; for (const m of plan) { const parts = m.op === 'hang' ? m.items.map(t => [t, weigh(t.k, sacks)]) : [[m.hook, -weigh(m.kind, sacks)]]; for (const [o, w] of parts) for (let i = 0; i < Math.abs(w); i++) { const s = Math.sign(w), at = list.findLastIndex(x => x.s === -s); if (at >= 0) list.splice(at, 1); else list.push({ o, s }); } }
    return list.map(x => x.o);
  }
  async function go() {
    if (busy || won || !plan.length) return; auto++; awake();
    if (chalk === null && !intro && !st.watch && (st.predict || (!asked && get('cage-unchalked', 0) < 2))) { asked = true; if (!st.predict) set('cage-unchalked', get('cage-unchalked', 0) + 1); f.say(['Chalk a door first: where will it stop?', 'पहले एक दरवाज़े पर चॉक लगाइए: यह कहाँ रुकेगा?']); stub.classList.add('hop'); setTimeout(() => stub.classList.remove('hop'), 700); play.tick(); return; }
    const to = total(), n = plan.length, sum = asSum(from, plan, to, sacks), dist = Math.abs(to - from);
    if (to > top || to < bottom) { sim.kick(Math.sign(to - from), 2.2); play.lurch(); run(); return f.say(to > top ? [`${sum}. The roof is at ${num(top)}.`, `${sum}। छत ${num(top)} पर ही है।`] : [`${sum}. The shaft ends at ${num(bottom)}.`, `${sum}। सुरंग ${num(bottom)} पर ख़त्म हो जाती है।`]); }
    lock(true); f.point(null); hintAt = null; if (!intro && f.taskText && !f.words.querySelector('.task')) f.again(); const was = { base, from, given: [...given], trip, used }; for (const [, o] of sim.floors) o.open.goal = 0; zoom = null; controls();
    const ride = sim.go(to, payers()); run(); await ride; if (!alive) return;
    const called = chalk; rides.push(was); base = state; from = to; plan = []; trip += dist; used += n; if (!intro) sums.push(sum); lock(false);
    arrive(to, sum, called, dist);
  }
  async function arrive(to, sum, called, dist) {
    if (intro) { lock(true); shine(to, false); await f.pause(850); if (!alive) return; if (no === 0) return begin(1); intro = false; sim.win.goal = 0; return begin(0); }
    const note = called === null || called === to ? null : [`You chalked ${num(called)}. It stopped at ${num(to)}.`, `आपने ${num(called)} पर चॉक लगाई थी। यह ${num(to)} पर रुका।`];
    if (st.watch) { sums = []; stopped = to; f.say([`Small sack off: it stopped at ${num(to)}.`, `छोटी बोरी हटी: पिंजरा ${num(to)} पर रुका।`]); return hold({ text: ['Put it back', 'वापस टाँगिए'], act: 'back', onclick: () => begin(1) }); }
    if (st.predict) { if (called === to) { sim.goal = to; return win(to, sum); } set('cage-sacks', ++turn); sacks = SACKS[turn % SACKS.length]; play.hm(); missed = true; f.say(note); proof(to); return hold({ text: ['New sacks', 'नई बोरियाँ'], act: 'sacks', onclick: () => begin(0, ['Here are two new sacks. Watch the small one first.', 'लीजिए, दो नई बोरियाँ। पहले छोटी को देखिए।']) }); }
    if (left().includes(to) && (!st.exactly || things(state.rail) === st.exactly)) {
      given.push(to); if (!left().length) return win(to, sum); shine(to, false); ring(null); setTimeout(() => { if (alive && !won) { sim.win.goal = 0; lights(); run(); } }, 1100); controls(); return f.say([`Parcel delivered at ${num(to)}. Floors so far: ${trip}.`, `${num(to)} पर पार्सल पहुँच गया। अब तक ${trip} मंज़िलें।`]);
    }
    miss(to, note, dist);
  }
  function hold(main) { lock(true); f.free(); if (missed) f.plates([]); else controls(); stub.hidden = true; f.sum(null); f.row({ main }); f.point(root.querySelector(`[data-act="${main.act}"]`), 1500); run(); }   // it waits until the learner has read it
  function proof(to) {   // the balloons and both sacks are named now, so everybody can see why
    const s = base.rail, k = SACKS[(turn - 1) % SACKS.length], line = (name, parts, end) => el('p.proof', {}, el('span', {}, T(...name)), sumLine([`${s.b}${parts.map(n => ` − ${n}`).join('')} = `, { mine: num(end) }], { small: true }));
    f.words.append(el('div.proofs', {}, line(SACK.all, [k.small, k.big], s.b - k.small - k.big), line(SACK.small, [k.big], s.b - k.big), line(SACK.big, [k.small], to)));
  }
  function miss(to, note, dist) {
    misses++; const hit = left().includes(to), found = DOOR[to]; dead = !solve(state, st, left(), sacks); ring(null);
    if (hit) { play.hm(); f.say([`Right door, but ${things(state.rail)} things are on the rail. It must be exactly ${st.exactly}.`, `दरवाज़ा सही है, पर रेल पर ${things(state.rail)} चीज़ें हैं। ठीक ${st.exactly} चाहिए।`]); return controls(); }
    if (!dist) { f.say([`Still at ${num(to)}. What went up came down again.`, `अब भी ${num(to)} पर। जितना ऊपर, उतना ही नीचे।`]); return controls(); }
    // the door you did reach is worth a look
    sim.reveal(to); sim.openDoor = to; zoom = 'door'; restT = 0; const long = found ? 4200 : 1900; clearTimeout(back); back = setTimeout(awake, long);
    if (to === -4) setTimeout(() => alive && zoom === 'door' && umbrellas(), 550); if (to === 1) [500, 1370, 2240].forEach(d => setTimeout(() => alive && zoom === 'door' && play.creak({ vol: 0.5, pitch: 1.5 }), d));
    if (found) setTimeout(() => view.react('pakka', to === -4 ? 'doubt' : 'nod'), 700);
    const here = found ? T(`Door ${num(to)}: `, `दरवाज़ा ${num(to)}: `) + T(...found) : T(`Door ${num(to)}. The lamp is at ${num(left()[0])}.`, `दरवाज़ा ${num(to)}। लैंप ${num(left()[0])} पर जल रहा है।`), bonus = st.bonus === to;
    f.say((note && !found ? T(...note) : here) + (bonus ? T(' Bonus!', ' यह बोनस है!') : '') + (dead ? T(' From here nothing leads to the lamp.', ' यहाँ से लैंप तक रास्ता नहीं।') : '')); controls(); run();
    if (L.autoHint && misses < 4) setTimeout(() => alive && !busy && !plan.length && hint(), 2600);
  }
  let back = 0;
  function awake() { if (zoom === 'door') { clearTimeout(back); zoom = null; sim.back(); run(); } }   // any touch goes on from here
  function shine(to, whole) {
    sim.goal = to; sim.floor(to).lit.goal = 1; sim.win.goal = whole ? 1 : 0.45; play.lamp({ vol: whole ? 1 : 0.6 }); feel('lamp');
    if (whole) for (let d = 1; d < 14; d++) setTimeout(() => { if (!alive || !won) return; for (const n of [to + d, to - d]) if (n >= bottom && n <= top) sim.floor(n).lit.goal = 0.5; run(); }, 240 + d * 95);
    run();
  }
  async function win(to, sum) {
    won = true; lock(false); f.hold(); ring(null); for (const [, o] of sim.floors) o.ring.goal = 0; shine(to, true); zoom = 'win'; view.react('pakka', 'stamp'); setTimeout(() => play.stamp({ vol: 0.7 }), 330); f.sum(sum); f.row({}); f.plates([]); stub.hidden = true; run();
    await f.pause(950); if (!alive) return; f.free();
    if (no < L.stages.length - 1) return nextStage();
    solved(rides.length); const extra = st.trip ? (trip > st.trip ? [`${trip} floors. It can be done in ${st.trip}.`, `${trip} मंज़िलें लगीं। ${st.trip} में भी हो सकता है।`] : [`${trip} floors. Nobody can do it in fewer.`, `${trip} मंज़िलें। इससे कम में हो ही नहीं सकता।`])
      : st.fewest && used > st.fewest ? [`${used} moves. It can be done in ${st.fewest}.`, `${used} चालें लगीं। ${st.fewest} में भी हो सकता है।`] : st.fewest > 1 && level !== 1 ? [`${used} ${used === 1 ? 'move' : 'moves'}. Nobody can do it in fewer.`, `${used} चालें। इससे कम में हो ही नहीं सकता।`] : null;
    f.done({ sums: sums.slice(-3).map(chalked), line: WHY[level], dare: extra, again: () => { sacks = SACKS[turn % SACKS.length]; begin(0); } });
  }
  const chalked = s => { const i = s.lastIndexOf(' = '); return [s.slice(0, i + 3), { mine: s.slice(i + 3) }]; };
  function nextStage() {
    f.sum(chalked(sums.at(-1)));
    const text = L.stages[no + 1].extra ? ['The lamp is on. Vahida has one more bag.', 'लैंप जल गया। वहीदा के पास एक और थैली है।'] : ['The lamp is on.', 'लैंप जल गया।']; f.taskText = null; f.say(text);
    f.row({ main: { text: ['Next', 'आगे'], act: 'next', iconAfter: 'next', onclick: async () => {
      if (!L.stages[no + 1].extra) return begin(no + 1);
      won = false; sim.win.goal = 0; zoom = null; for (const [, o] of sim.floors) { o.lit.goal = 0; o.open.goal = 0; } lock(true); f.row({}); const [t] = sim.add('bag2', {}); run(); await f.pause(700); if (!alive) return; const r = sim.go(-7, [t, t]); run(); await r; if (alive) begin(no + 1); } } });
  }

  // ---- hints: only when asked ----
  function route() {   // nothing leads on from here: take back this trip's moves one by one, and only then the whole stage
    if ((st.watch || st.predict) && plan.length) return { moves: [], door: null }; const text = f.words.innerHTML, way = () => solve(state, st, left(), sacks); let r = way(); if (r) return r;
    while (!(r = way()) && plan.length) back1(); if (!r) { begin(no, null, true); r = way(); } f.words.innerHTML = text; return r;
  }
  function show(m) { const p = f.plate(`${m.op}:${m.kind}`); f.point(p); hintAt = m.op === 'pull' ? m.kind : null; hintT = 0; run(); }
  const hint = () => { if (busy || won) return; auto++; awake(); f.hint(); };
  function point() {   // the first hint moves nothing: with no way on from here it lights Undo, or Start again
    if (!st.watch && !st.predict && !solve(state, st, left(), sacks)) return f.point(root.querySelector(plan.length ? '[data-act=undo]' : '[data-act=again]')); const r = route(); if (r?.moves.length) show(r.moves[0]); else f.point(document.querySelector('[data-act="go"]')); }
  function one() { const r = route(), text = f.words.innerHTML; if (r?.moves.length) { act(r.moves[0].op, r.moves[0].kind, { plate: true }); f.words.innerHTML = text; } }
  async function all() {
    const r = route(), text = f.words.innerHTML, mine = auto; for (const m of r?.moves || []) { act(m.op, m.kind, { plate: true }); f.words.innerHTML = text; await f.pause(480); if (!alive || auto !== mine) return; }   // the learner's own hand comes first
    if (r?.door !== null && r?.door !== undefined) { ring(r.door); play.chalk(); controls(); run(); } f.point(root.querySelector('[data-act="go"]')); }
  const spot = k => { if (typeof k === 'number') return [X.plate, k + MID]; const t = sim.items.filter(x => x.k === k && x.phase === 'on').at(-1); return t && sim.middle(t); };
  let idle = 0; function stir() { clearTimeout(idle); idle = setTimeout(() => { if (!alive || plan.length || rides.length || won || busy) return; if (intro || level === 1) f.point(f.plate(Object.keys(st.box).map(k => `hang:${k}`)[0])); }, intro ? 500 : 1300); }

  // ---- hands ----
  const inPic = p => { const r = f.host.getBoundingClientRect(); return p.y < r.bottom - 6 && p.x > r.left && p.x < r.right && p.y > r.top; };
  const world = p => view.toWorld(p.x, p.y - 34);                            // the thing rides a little above the thumb, so that it can be seen
  let token = null, speedOf = null; const pace = p => { const now = performance.now(), w = view.toWorld(p.x, p.y); if (speedOf && now - speedOf.t > 0) { const k = Math.min(1, (now - speedOf.t) / 40), q = 1000 / (now - speedOf.t); speedOf.v = [0, 1].map(i => speedOf.v[i] * (1 - k) + (w[i] - speedOf.w[i]) * q * k); speedOf.w = w; speedOf.t = now; } else speedOf = { t: now, w, v: [0, 0] }; };
  const carry = (h, p) => { const w = world(p); h.things.forEach((t, i) => { t.to = h.things.length > 1 ? [w[0] + (i ? 0.2 : -0.2), w[1] + (i ? -0.28 : 0.3)] : w; }); };
  const nearest = p => { let best = null, near = Math.max(30, view.scale * 0.5); for (const t of sim.items) if (t.phase === 'on' && t.slot >= 0) { const [x, y] = view.toPage(...sim.middle(t)), d = Math.hypot(x - p.x, y - p.y); if (d < near) { near = d; best = t; } } return best; };
  const gone = h => (h.things && !sim.items.includes(h.things[0])) || (h.thing && !h.off && (h.thing.phase === 'out' || !sim.items.includes(h.thing)));   // a second finger took it back meanwhile
  const hands = drag(f.host, {
    down(p, e) {
      if (busy || won) return null; auto++; e.preventDefault(); if (zoom) { awake(); return null; } const t = nearest(p); speedOf = null; pace(p);
      if (t) { sim.grab(t, view.toWorld(p.x, p.y)); play.tick(); feel('tick'); run(); return { thing: t }; }
      const w = view.toWorld(p.x, p.y), n = Math.floor(w[1]); return w[0] < X.door + 0.6 && w[0] > -4.9 && n >= bottom && n <= top ? { door: n } : null;
    },
    move(p, h) {
      if (gone(h)) return; pace(p);
      if (h.thing) { if (h.off) h.thing.to = view.toWorld(p.x, p.y); else if (sim.tug(h.thing, view.toWorld(p.x, p.y)) && act('pull', h.thing.k, { item: h.thing, held: true })) { h.off = true; sim.hold(h.thing, view.toWorld(p.x, p.y)); } else if (!h.off && h.thing.grab && h.stuck !== true && sim.tug(h.thing, view.toWorld(p.x, p.y))) h.stuck = true; run(); }
      if (h.op === 'hang') {
        if (inPic(p)) { if (token) { token.remove(); token = null; } if (!h.things) { h.things = sim.add(h.plate, { from: world(p) }); h.things.forEach(t => { sim.hold(t, world(p)); t.x = t.x0; t.y = t.y0; t.r = 0; }); play.tick(); } carry(h, p); run(); }
        else { if (h.things) { h.things.forEach(t => sim.remove(t)); h.things = null; run(); } if (!token) { token = el('div.in-hand'); token.innerHTML = ART[h.plate]; document.body.append(token); } token.style.transform = `translate(${p.x - 27}px,${p.y - 62}px)`; }
      }
    },
    up(p, h, moved, lost) {
      token?.remove(); token = null; if (gone(h)) return;
      if (h.door !== undefined && !moved) return mark(h.door);
      if (h.thing) { if (h.off) sim.drop(h.thing, speedOf?.v); else { sim.letGo(h.thing); if (!moved && !lost) act('pull', h.thing.k, { item: h.thing }); } return run(); }
      if (h.op === 'hang') { if (!moved && !lost) return act('hang', h.plate, { plate: true }); if (h.things) { const ts = h.things; if (lost || busy || won || !move(state, 'hang', h.plate)) { ts.forEach(t => sim.remove(t)); return run(); }
        ts.forEach((t, i) => { t.slot = sim.place(isUp(t.k), i ? ts[0].slot : undefined); t.phase = 'fly'; t.t = 0; t.x0 = t.x; t.y0 = t.y; t.size = 1; const n = sim.knot({ ...t, a: 0 }); t.ms = Math.min(0.32, 0.1 + 0.05 * Math.hypot(n.x - t.x, n.y - t.y)); sim.hooks = sim.hooks.filter(x => !(isUp(x.k) === isUp(t.k) && x.slot === t.slot)); }); act('hang', h.plate, { held: ts }); } return; }
      if (h.op === 'pull' && !lost) act('pull', h.plate);
    },
  });

  // chalk: lies on the ledge until a door is marked. The hidden list lets the keyboard and a screen reader do the same.
  const stub = el('button.stub', { type: 'button', hidden: true, onclick: () => { f.say(['Tap the door where it will stop.', 'जिस दरवाज़े पर रुकेगा, उसे दबाइए।']); hintAt = null; for (const n of left()) sim.floor(n).lit.v += 4; run(); } }); stub.innerHTML = CHALK; stub.dataset.act = 'chalk'; stub.setAttribute('aria-label', T('Chalk', 'चॉक'));
  const marks = el('div.sr', { role: 'group', ariaLabel: T('Chalk the door where it will stop', 'जहाँ रुकेगा, उस दरवाज़े पर चॉक लगाइए') }, Array.from({ length: top - bottom + 1 }, (_, i) => { const n = top - i, b = el('button', { type: 'button', onclick: () => mark(n) }, `${T('Door', 'दरवाज़ा')} ${num(n)}`); b.dataset.act = `chalk:${n}`; return b; }));
  f.over.append(stub, marks);

  const watch = new ResizeObserver(size); watch.observe(f.host); size();
  begin(0); if (kept && kept.level === level && !door && kept.next) { sums = kept.sums; no = kept.next - 1; begin(kept.next); } else if (kept && kept.level === level && !door) { ({ base, from, given, trip, used, sums, rides } = kept); no = kept.no; st = L.stages[no]; sacks = kept.sacks; stopped = kept.stopped; state = base; dead = rides.length > 0 && !st.watch && !st.predict && !solve(state, st, left(), sacks); lay(); f.task(TASK[level][no]); for (const m of kept.plan) act(m.op, m.kind); if (kept.chalk !== null) ring(kept.chalk); controls(); run(); } kept = null;
  sim.look(frame(), true); run();
  window.__aha.state = () => ({ game: 'cage', level, stage: no, intro, floor: from, rail: { ...state.rail }, box: { ...state.box }, planned: plan.map(m => `${m.op}:${m.kind}`), chalk, lit: st.doors ? left() : [], busy, won, dead, flat: !view.three, cage: +sim.cage.y.toFixed(2), hung: sim.items.filter(t => t.slot >= 0 || t.phase === 'held').length });
  window.__aha.step = `cage-${level}`;
  window.__aha.where = a => { const [k, v] = a.split(':'); if (k === 'door') return view.toPage(X.plate, +v + MID); const t = sim.items.filter(x => x.k === v && x.phase === 'on').at(-1); return t ? view.toPage(...sim.middle(t)) : null; };   // page pixel, for tests
  return { dispose() { if (won && !intro && no < L.stages.length - 1) kept = { level, next: no + 1, sums }; else if (missed) kept = null; else if (!won && st && !intro) kept = { level, stopped, no, base, from, given, trip, used, sums, rides, sacks, chalk, plan: plan.map(({ op, kind }) => ({ op, kind })) }; alive = false; clearTimeout(back); clearTimeout(idle); watch.disconnect(); token?.remove(); view.dispose(); f.dispose(); } };
}
