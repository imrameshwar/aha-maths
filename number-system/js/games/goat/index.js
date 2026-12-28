// Goat Bridge. The rules are in goat-rules.js, the movement in sim.js, the picture in look.js; here the hand meets them.
import { el, T as TT, calm, get, strF, addF, lcm } from '../../core.js';
import { LEVELS, pieces, fits, total, judge, glue, sawOff } from '../../goat-rules.js';
import { WOOD } from '../../models/bridge.js';
import { makeFrame, drag, play, feel } from '../frame.js';
import { GoatSim, POSE, HOME, T } from './sim.js';
import { look3d, lookFlat } from './look.js';
import { makeDial } from './dial.js';
import { solve, wayOf, fewest } from './solve.js';
import { TITLE, NAMES, TASK, HINTS, WHY, CRATE, SAY } from './text.js';

const val = f => f.n / f.d, copy = o => JSON.parse(JSON.stringify(o)), diff = (a, b) => addF(a, { n: -b.n, d: b.d });
const wood = (w, col, y = 14, x = 32 - w / 2) => `<rect x="${x}" y="${y}" width="${w}" height="13" rx="1.500" fill="${WOOD[col % 6]}"/><path d="M${x} ${y + 1.500}h${w}" stroke="#fff3dc" stroke-width="3" opacity=".7"/><path d="M${x} ${y + 9.500}h${w}" stroke="#2a170c" stroke-width="7" opacity=".18"/>`;
const plankArt = (f, col, most = 1) => `<svg viewBox="0 0 64 34">${wood(Math.max(5, 60 * val(f) / most), col)}</svg>`;
const crateArt = (d, f, col, inside) => `<svg viewBox="0 0 64 34"><g class="in">${inside ? wood(Math.max(5, 40 * val(f)), col, 1) : ''}</g><path d="M11 13H53V33H11Z" fill="#6d4c32"/><path d="M11 15.500H53M11 30.500H53" stroke="#94704c" stroke-width="4"/><path d="M13 13V33M51 13V33" stroke="#80593a" stroke-width="4"/><path class="lid" d="M9 8H55V13H9Z" fill="#a37e55"/></svg>`;
const SAWART = '<svg viewBox="0 0 64 34"><path d="M18 24H62V16L18 6Z" fill="#cfdbe4"/><path d="M18 24l2 5 3.500-5 2 5 3.500-5 2 5 3.500-5 2 5 3.500-5 2 5 3.500-5 2 5 3.500-5 2 5 3.500-5 2 5 3.500-5" fill="#fff"/><rect x="2" y="3" width="17" height="24" rx="5" fill="#8a4f2a"/><rect x="8" y="9" width="5" height="11" rx="2" fill="#17263a"/></svg>';
const NEWART = `<svg viewBox="0 0 64 34">${wood(50, 1)}</svg>`, GLUEART = '<svg viewBox="0 0 64 34"><path d="M8 20H56V32H8Z" fill="#c98a4b"/><path d="M8 21.500H56" stroke="#fff3dc" stroke-width="3" opacity=".6"/><path d="M32 20V32" stroke="#ffb648" stroke-width="4"/><path d="M24 2H40V8C40 12 34 13 32 19 30 13 24 12 24 8Z" fill="#ffb648"/><path d="M27 5V8" stroke="#fff" stroke-width="2.500" opacity=".7"/></svg>';
let kept = null;                                                             // survives a change of language or of view

export default async function mountGame(root, { level = 1, door = false, story = false, solved = () => {}, leave = () => {}, app } = {}) {
  const L = LEVELS[level - 1], kind = L.kind, f = makeFrame(root, { id: 'goat', title: TITLE, names: NAMES, level, story, leave, app });
  app?.title(...TITLE);
  const gaps = L.gaps || [{ n: L.start.n, d: L.start.d }], sim = new GoatSim(gaps.map(val)), two = gaps.length > 1; sim.calm = calm();
  let alive = true, st, past = [], found = [], intro = door, busy = false, won = false, dead = false, zoom = null, hintAt = null, hintT = 0, backT = 0, tries = 0, sums = [], used = 0, walking = false, rest = null, auto = 0;
  const lock = on => { busy = on; if (on) f.hold(); else f.free(); };      // while it is shut, any touch hurries
  const flat = get('flat', false) || calm(), view = (flat ? null : await look3d(f.host, sim)) || await lookFlat(f.host, sim);
  if (!f.host.isConnected) { view.dispose(); return { dispose() {} }; }
  view.lost(() => app?.redraw());

  // ---- time: one step of the numbers, one drawing ----
  let running = false, sized = false; const LAST = sim.last;
  function box() {
    if (zoom?.at !== undefined) { const w = zoom.w; return [zoom.at - w * 0.6, -0.42, zoom.at + w * 0.4, zoom.top]; }
    if (two) return won ? [LAST - 1.95, -0.5, LAST + 0.8, 1.05] : [-0.58, -0.5, 2.14, 1.05];
    const x1 = won || walking ? Math.max(1.4, LAST + 0.8) : 1.4; return [x1 - 1.99, -0.5, x1, 1.05];
  }
  function step(dt) { if (!alive) return false; sim.calm = calm(); let on = false; for (let i = 0; i < f.speed; i++) on = sim.tick(dt) || on; sim.look(box()); hintT += dt; draw(); running = on || (hintAt && hintT < 9); return running; }
  const draw = () => { view.draw(sim, { hint: hintAt && spot(hintAt), t: hintT, group: kind === 'glue' && !won && st ? st.group : 0 }); tags(); };
  const run = () => { if (!alive) return; if (calm()) { sim.calm = true; sim.jump(); sim.look(box(), true); draw(); view.redraw(); } else if (!running) { running = true; view.run(step); } };
  const size = () => { const w = f.host.clientWidth, h = f.host.clientHeight; if (!w || !h) return; view.size(w, h, f.inset); sim.look(box(), !sized); sized = true; running = false; run(); };

  // ---- chalk on the picture: the gap, the names of the planks, what is missing ----
  const chalk = el('div.chalks', { ariaHidden: 'true' }), dims = gaps.map(g => chalk.appendChild(el('div.chk.span', {}, el('b', {}, `${strF({ n: g.n, d: g.d }) === '1' ? '1' : val(g) && strF(kind === 'glue' ? g : g)} ${TT('m', 'मी')}`)))), metre = gaps.map(g => (val(g) < 0.86 && !two && kind !== 'glue' ? chalk.appendChild(el('div.chk.span.metre', {}, el('b', {}, TT('1 m', '1 मी')))) : null));
  const lack = chalk.appendChild(el('div.chk.span.gap', { hidden: true }, el('b'))), spare = [0, 1].map(() => chalk.appendChild(el('div.chk.span.over', { hidden: true }, el('b')))), counter = chalk.appendChild(el('div.chk.steps', { hidden: true })), names = new Map(); f.over.append(chalk);
  const bar = chalk.appendChild(el('div.chk.metre-bar', { hidden: true }));   // glue: the whole metre in the same groups, and what is left over
  const put = (e, x, y) => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }, line = (e, x0, x1, y, r) => { const a = view.toPage(x0, y), b = view.toPage(x1, y), w = Math.max(3, b[0] - a[0]); put(e, a[0] - r.left, a[1] - r.top); e.style.width = `${w.toFixed(1)}px`; };
  const faceOf = p => { const F = p.f, c = st.cuts[p.g]; return kind === 'glue' ? [st.bridge.n, st.bridge.d, true] : fits(F, c) ? [pieces(F, c), c, true] : [F.n, F.d, false]; };
  function tags() {
    if (!st) return; const r = f.host.getBoundingClientRect(), low = -0.285;
    sim.gaps.forEach((G, i) => { line(dims[i], G.x, G.end, low, r); dims[i].classList.toggle('idle', two && i !== st.now && !won); dims[i].classList.toggle('quiet', !!rest || !!spareAt); if (metre[i]) metre[i].hidden = !!rest || !!spareAt; if (metre[i]) line(metre[i], G.end, G.x + 1, low, r); });
    lack.hidden = !rest; if (rest) line(lack, rest.x0, rest.x1, low, r); spare.forEach((e, i) => { const s = spareAt?.[i]; e.hidden = !s; if (s) { line(e, s.x0, s.x1, s.y, r); e.firstChild.textContent = s.n; e.classList.toggle('up', i === 0); } });
    if (kind === 'glue') { bar.hidden = won || walking || (st.glued && st.bridge.n <= L.bolts); if (!bar.hidden) { const a = view.toPage(0, -0.15), b = view.toPage(1, -0.235); put(bar, a[0] - r.left, a[1] - r.top); bar.style.width = `${b[0] - a[0]}px`; bar.style.height = `${b[1] - a[1]}px`; } }
    const ends = [-99, -99], seen = new Set();
    for (const p of sim.planks.filter(p => p.f && p.phase !== 'out').sort((a, b) => a.x.at - b.x.at)) {
      let e = names.get(p); if (!e) { names.set(p, e = el('div.chk.part', {}, el('i'), el('i'))); chalk.append(e); } seen.add(p); const [n, d, ok] = faceOf(p); if (e.lastChild.textContent !== `${d}` || e.firstChild.textContent !== `${n}`) { e.firstChild.textContent = n; e.lastChild.textContent = d; if (ok) { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } }
      e.classList.toggle('fits', ok); e.classList.toggle('off', walking || won || !!zoom); const big = innerWidth >= 700 ? 1.3 : 1, w = (String(d).length * 11 + 9) * big, c = view.toPage(p.x.at + p.len / 2, p.y + (p.x.at + p.len / 2 - sim.gaps[p.g].x) * (p.phase === 'on' ? sim.gaps[p.g].tilt.at : 0)), x = c[0] - r.left - w / 2, k = x > ends[0] + 2 ? 0 : x > ends[1] + 2 ? 1 : 0; ends[k] = x + w; e.style.width = `${w}px`; put(e, x, c[1] - r.top - (50 + k * 44) * big);
    }
    for (const [p, e] of names) if (!seen.has(p)) { e.remove(); names.delete(p); }
    if (!counter.hidden) { const c = view.toPage(sim.goat.x + 0.1, sim.goat.y + 0.66); put(counter, c[0] - r.left - 10, c[1] - r.top - 32); }
  }
  let spareAt = null;
  const measure = (g, a, b, text) => { rest = { x0: sim.gaps[g].x + a, x1: sim.gaps[g].x + b }; lack.firstChild.textContent = text; lack.classList.remove('new'); void lack.offsetWidth; lack.classList.add('new'); };

  // ---- sound, and small answers ----
  sim.beat = (name, x) => {
    if (name === 'land') { play.plank({ pitch: 1.35 - x.len * 0.75 }); play.thud({ vol: 0.35 + x.len * 0.6, pitch: 1.2 - x.len * 0.4 }); feel('thud'); sim.flinch(x.len); if (intro) setTimeout(() => alive && intro && freeWalk(), calm() ? 0 : 420); }
    if (name === 'bolt') { play.bolt({ pitch: 0.8 + 0.75 * x.n / x.of, vol: x.of > 24 ? 0.5 : 0.9 }); feel('soft'); }
    if (name === 'skid') { play.snap({ pitch: 1.6 }); play.squeak({ vol: 0.5 }); feel('soft'); }
    if (name === 'saw') play.saw(); if (name === 'off') { play.snap({ pitch: 0.7 }); feel('tick'); } if (name === 'drop') play.plank({ pitch: 1.6, vol: 0.6 }); if (name === 'crunch') { play.crunch({ pitch: 0.92 + Math.random() * 0.2 }); feel('soft'); }
    if (name === 'walk') play.hoof({ vol: 0.35, pitch: 0.85 }); if (name === 'test') { play.hoof({ vol: 1, pitch: 0.75 }); feel('tick'); } if (name === 'stone') play.hoof({ vol: 1.1, pitch: 0.62 });
    if (name === 'piece') { play.hoof({ pitch: 0.95 + 0.3 * x.i / x.n }); feel('tick'); } if (name === 'glance') view.react('doubt'); if (name === 'sit') { play.thud({ vol: 0.45, pitch: 1.3 }); play.hm(); } if (name === 'queen') { play.squeak({ vol: 0.35, pitch: 0.6 }); view.react('look'); } if (name === 'splash') { play.fall({ vol: 0.5, pitch: 1.4 }); play.drop({ pitch: 0.6 }); }
  };

  // ---- the state of the board ---- st = { now, laid, cuts, plank, ate, bridge, glued, group, bolted }
  let cut0 = level === 1 ? 4 : 2;                                            // level 1 is only about planks: its CUT fits already
  const fresh = () => ({ now: 0, laid: gaps.map(() => []), cuts: gaps.map(() => (kind === 'saw' ? 6 : kind === 'glue' ? L.start.d : cut0)), plank: L.plank && { ...L.plank }, ate: [], bridge: L.start && { ...L.start }, glued: false, group: kind === 'glue' ? (L.once ? 2 : 3) : 0, bolted: gaps.map(() => false) });
  const most = Math.max(...(L.rack || [L.plank || L.start]).map(val)), rack = () => (intro ? [{ n: 3, d: 4 }] : L.rack || []), onGap = g => (kind === 'saw' ? [st.plank] : kind === 'glue' ? [st.bridge] : st.laid[g].map(i => rack()[i]));
  const open = i => !L.crates || st.cuts[st.now] % rack()[i].d === 0, where = i => st.laid.findIndex(l => l.includes(i)), whole = g => onGap(g).every(p => fits(p, st.cuts[g])), count = g => onGap(g).reduce((n, p) => n + pieces(p, st.cuts[g]), 0);
  const allBolted = () => st.bolted.every(Boolean);
  const save = why => { if (why && past.at(-1)?.why === why) return; past.push({ why, st: copy(st) }); if (past.length > 60) past.shift(); };
  const plateAt = act => { const r = f.plate(act)?.getBoundingClientRect(); return r ? view.toWorld(r.left + r.width / 2, Math.min(r.top, f.host.getBoundingClientRect().bottom + 30)) : null; };
  // makes the picture follow the state; from = where a new plank comes from
  function sync({ still, from } = {}) {
    const want = kind === 'join' ? st.laid.flatMap((l, g) => l.map((i, order) => ({ key: i, g, order, f: rack()[i], col: rack()[i].d === rack()[0].d && rack().length > 1 && level === 1 ? i : i }))) : [{ key: 'main', g: 0, order: 0, f: kind === 'saw' ? st.plank : st.bridge, col: 0 }];
    for (const p of sim.planks) if (p.key !== 'bit' && p.phase !== 'out' && p.phase !== 'held' && !want.some(w => w.key === p.key && w.g === p.g)) still ? (p.gone = true) : sim.away(p, plateAt(actOf(p.key))); if (still) sim.planks = sim.planks.filter(p => !p.gone && p.phase !== 'out');
    for (const w of want) { let p = sim.planks.find(p => p.key === w.key && p.g === w.g && p.phase !== 'out'); if (!p) p = sim.add(w.key, val(w.f), { g: w.g, col: w.col, order: w.order, still, from: from || (kind === 'join' ? plateAt(actOf(w.key)) : [0.4, 0.9]) }); p.order = w.order; p.f = w.f; if (Math.abs(p.len - val(w.f)) > 1e-9 && p.phase === 'on') { p.len = val(w.f); sim.weigh(w.g); } }
    sim.gaps.forEach((G, g) => { sim.lay(g); if (still && kind === 'join') sim.on(g).forEach(p => p.x.jump()); sim.turn(g, st.cuts[g], still || kind === 'glue'); G.on.goal = !two || g === st.now ? 1 : 0.35; if (st.bolted[g]) { if (!sim.on(g).some(p => p.bolts.length)) for (const p of sim.on(g)) for (let k = 0; k < Math.round(p.len * st.cuts[g]); k++) p.bolts.push({ x: (k + 0.5) / st.cuts[g], k: 1, r: Math.min(0.026, 0.3 / st.cuts[g]), pop: 0 }); } else if (sim.unbolt(g)) play.snap({ pitch: 0.8, vol: 0.6 }); }); colds();
  }
  const colds = () => { for (const p of sim.planks) if (p.f) sim.cold(p, kind !== 'glue' && !fits(p.f, st.cuts[p.g])); };
  function begin(note) {
    cut0 = note && st ? st.cuts[0] : level === 1 ? 4 : 2; st = fresh(); past = []; won = dead = walking = false; lock(false); auto++; zoom = rest = spareAt = hintAt = null; counter.hidden = true; tries = 0; if (!found.length) { sums = []; used = 0; } sim.lamp.goal = 0; sim.home(); sim.planks = sim.planks.filter(p => p.phase === 'on' || p.phase === 'out'); if (kind !== 'join') sim.planks = [];
    f.fresh(); dial.hidden = intro; if (dial.value !== face()) dial.set(face()); sync({ still: kind !== 'join' }); f.hints(intro ? [] : HINTS[level].map((text, i) => ({ text, do: [point, one, all][i] })));
    root.querySelector('.game').classList.toggle('no-words', intro); if (intro) f.words.replaceChildren(); else { f.words.style.minHeight = ''; f.task(TASK[level]); f.words.style.minHeight = `${f.words.offsetHeight}px`; if (note) f.say(note); } groups(); controls(); run(); stir(); if (level === 10 && !note && !calm()) snack();
  }
  async function snack() { for (let i = 0; i < 5; i++) { await sim.pose(POSE.munch, 100); if (i < 3) sim.dust(HOME + 0.33, 0.42, 3, '#edcf9b', { up: 0.2, wide: 0.4, size: 0.01 }); await sim.pose(POSE.stand, 100); } }
  const face = () => (kind === 'glue' ? st.group : st.cuts[st.now]), actOf = i => (kind === 'join' ? `plank:${strF(rack()[i])}` : 'saw');

  // ---- the plates ----
  function controls() {
    let list = [];
    const F = i => rack()[i], name = i => strF(F(i));
    if (kind === 'saw') { const can = sawOff(st.plank, st.cuts[0]); list = [{ art: SAWART, act: 'saw', label: ['Saw off 1 piece', '1 टुकड़ा काटिए'], disabled: busy, onclick: saw, dim: !can }, { art: NEWART, act: 'new', label: ['New plank', 'नया तख़्ता'], disabled: busy || !st.ate.length, onclick: renew }]; }
    else if (kind === 'glue') list = [{ art: GLUEART, act: 'glue', label: st.glued && L.once ? ['Glue is finished', 'गोंद ख़त्म'] : [`Glue in ${st.group}s`, `${st.group}-${st.group} चिपकाइए`], disabled: busy, onclick: stick }];
    else if (level === 1 && !intro) { const free = F && rack().map((_, i) => i).filter(i => where(i) < 0); list = [{ art: plankArt(F(0), 0, most), act: actOf(0), label: ['1/4', '1/4'], count: free.length, disabled: busy || !free.length, name: [`Lay a plank of 1/4 m. ${free.length} left.`, `1/4 मीटर का तख़्ता बिछाइए। ${free.length} बचे।`], i: free[0] }]; }
    else { const shutTwo = level === 3, seen = new Set(); rack().forEach((p, i) => { const laid = where(i), shut = laid < 0 && !open(i), other = laid >= 0 && laid !== st.now;
      if (shutTwo && shut) { if (seen.has(p.d)) return; seen.add(p.d); return list.push({ art: crateArt(p.d, p, i), act: `crate:${p.d}`, label: CRATE[p.d], disabled: busy, name: [`Crate of ${CRATE[p.d][0]}, shut`, `${CRATE[p.d][1]} की पेटी, बंद`], i, shut }); }
      list.push({ art: L.crates && !shutTwo ? crateArt(p.d, p, i, true) : plankArt(p, i, most), act: actOf(i), label: [name(i), name(i)], disabled: busy, i, shut, laid: laid >= 0, other, name: shut ? [`Crate of ${CRATE[p.d][0]}, shut`, `${CRATE[p.d][1]} की पेटी, बंद`] : laid >= 0 ? [`Take the ${name(i)} m plank back`, `${name(i)} मीटर का तख़्ता वापस लीजिए`] : [`Lay the ${name(i)} m plank`, `${name(i)} मीटर का तख़्ता बिछाइए`] }); }); }
    list.forEach(p => { if (p.i !== undefined) { p.onclick = e => { if (e.detail === 0) tapPlate(p.act); }; p.ondown = e => { auto++; const q = now.get(p.act); hands.start(e, q.shut || q.laid ? { tap: p.act } : { plate: q.i, act: p.act }); }; } }); now.clear(); list.forEach(p => now.set(p.act, p)); f.plates(list);
    const box = f.thumb.querySelector('.plates'); box.classList.toggle('many', list.length > 4); for (const p of list) { const b = f.plate(p.act); b.classList.toggle('is-laid', !!p.laid); b.classList.toggle('is-shut', !!p.shut); b.classList.toggle('act', kind !== 'join' || level === 3 && !!p.shut); if (p.name) b.setAttribute('aria-label', TT(...p.name)); if (p.laid !== undefined) b.setAttribute('aria-pressed', !!p.laid); const w = b.querySelector('.word').firstChild; const t = TT(...p.label); if (w && w.nodeType === 3 && w.data !== t) w.data = t; }
    f.sum(chalkSum()); if (intro) return f.row({}); const go1 = allBolted();
    f.row({ hint, undo, canUndo: !busy && past.length > 0, main: dead ? { text: ['Start again', 'फिर से शुरू'], act: 'again', onclick: () => begin() } : go1 ? { text: ['Go', 'चलाइए'], act: 'go', disabled: busy, onclick: go } : { text: ['Bolt it', 'बोल्ट कसिए'], act: 'bolt', disabled: busy || !onGap(st.now).length, onclick: bolt } });
  }
  const now = new Map();
  const tapPlate = act => { const q = now.get(act); if (!q || busy || won) return; awake(); if (q.shut) { const d = rack()[q.i].d; f.nudge(f.plate(act)); play.stone({ pitch: 0.7, vol: 0.7 }); f.say(SAY.shut(d, st.cuts[st.now])); f.point(dial.wheel, 500); return; } if (q.laid) take(q.i); else lay(q.i); };
  function chalkSum() {
    if (intro) return null; const g = st.now, ps = onGap(g), c = st.cuts[g]; if (kind === 'glue') return st.glued || st.bridge.d !== L.start.d ? [`${L.start.n}/${L.start.d} = `, { mine: `${st.bridge.n}/${st.bridge.d}` }] : null; if (!ps.length) return found.length ? found.at(-1).short : null;
    if (kind === 'saw') { if (!st.ate.length) return null; const k = sawn(); return [`${k.join(' − ')} = `, { mine: fits(st.plank, c) ? `${pieces(st.plank, c)}/${c}` : strF(st.plank) }]; }
    if (!st.bolted[g]) return ps.length > 1 ? [ps.map(strF).join(' + ')] : null; const n = count(g), long = ps.map(p => `${pieces(p, c)}/${c}`).join(' + '); return [long.length > 28 ? `${ps.map(strF).join(' + ')} = ` : ps.length > 1 ? `${long} = ` : `${strF(ps[0])} = `, { mine: `${n}/${c}` }];
  }
  const sawn = () => { const c = st.cuts[0], m = new Map(); for (const a of st.ate) m.set(a.d, (m.get(a.d) || 0) + a.n); const one = m.size === 1 && m.has(c); return [one ? `${pieces(L.plank, c)}/${c}` : strF(L.plank), ...[...m].map(([d, n]) => `${n}/${d}`)]; };

  // ---- one move ----
  function changed(g) { st.bolted[g] = false; rest = spareAt = null; dead = false; f.point(null); hintAt = null; if (f.taskText && !f.words.querySelector('.task') && !f.keep) f.again(); }
  function lay(i, { g = st.now, held, order } = {}) {
    if (busy || won || where(i) >= 0) return false; save(); changed(g); st.now = g; const l = st.laid[g]; order === undefined ? l.push(i) : l.splice(order, 0, i);
    if (held) { held.g = g; held.phase = 'on'; held.order = l.indexOf(i); sync(); sim.fly(held); } else sync(); dial.set(face()); if (sim.length(g) > sim.gaps[g].len + 0.75) play.creak({ vol: 0.4 }); controls(); run(); return true;
  }
  function take(i, { held } = {}) { const g = where(i); if (g < 0 || busy || won) return false; save(); changed(g); st.now = g; st.laid[g] = st.laid[g].filter(x => x !== i); if (held) { sync(); } else { play.plank({ pitch: 1.5, vol: 0.5 }); sync(); } dial.set(face()); controls(); run(); return true; }
  function select(g, quiet) { if (!two || busy || won || g === st.now) return; if (st.cuts[g] === 2 && !st.laid[g].length) st.cuts[g] = st.cuts[st.now]; st.now = g; if (!quiet) play.tick(); sync(); dial.set(face()); controls(); run(); }
  const turned = v => { auto++; cut(v); };
  function cut(v) {   // the dial has clicked
    if (won || busy) return dial.set(face()); awake(); const g = st.now;
    if (kind === 'glue') { if (st.group === v) return; save('dial'); st.group = v; play.tick({ pitch: 0.9 + v * 0.03 }); feel('tick'); sim.gaps[0].spark = 0.6; spareAt = null; groups(); if (!f.keep && f.taskText && !f.words.querySelector('.task')) f.again(); controls(); f.point(null); return run(); }
    if (st.cuts[g] === v) return; const was = kind === 'join' && L.crates ? rack().map((_, i) => open(i)) : []; save('dial' + g); changed(g); st.cuts[g] = v; play.snap({ pitch: 0.8 + (v % 12) * 0.045, vol: 0.7 }); feel('tick'); sync(); if (was.some((o, i) => !o && open(i))) { play.door({ vol: 0.8, pitch: 1.3 }); feel('soft'); } if (onGap(g).length && whole(g)) play.ring({ vol: 0.6 }); controls(); run();
  }
  // glue: what is left over when the pieces go into groups
  function groups() { if (kind !== 'glue' || !st) return; const { n, d } = st.bridge, g = st.group, a = n % g, b = d % g; if (st.glued && n <= L.bolts) { spareAt = null; return; } bar.replaceChildren(...Array.from({ length: Math.ceil(d / g) }, (_, i) => { const w = Math.min(g, d - i * g), e = el(w < g ? 'i.spare' : 'i'); e.style.left = `${i * g / d * 100}%`; e.style.width = `${w / d * 100}%`; return e; }), el('b', {}, TT('1 m', '1 मी'))); spareAt = won || (!a && !b) ? null : [a ? { x0: (n - a) / d, x1: n / d, y: 0.06, n: `${a}` } : null, b ? { x0: (d - b) / d, x1: 1, y: -0.285, n: `${b}` } : null]; if (spareAt && spareAt[0]) spareAt[0].y = 0.05; }
  async function stick() {
    if (busy || won) return; awake(); if (L.once && st.glued) { f.nudge(f.plate('glue')); play.tick(); return f.say(SAY.dry); } const { n, d } = st.bridge, g = st.group, next = glue(st.bridge, g);
    if (!next) { play.squeak({ pitch: 0.7, vol: 0.6 }); feel('soft'); sim.gaps[0].dip.v -= 0.4; groups(); f.say(n % g ? SAY.left(n, g, n % g) : SAY.noname(g, d, d % g)); return run(); }
    save(); changed(0); lock(true); controls(); const G = sim.gaps[0], p = sim.on(0)[0]; for (let i = 0; i < next.n; i++) { G.spark = 1; G.dip.v -= 0.35; sim.dust((i + 0.5) * g / d, -T * 0.4, 3, '#ffb648', { up: 0.3, wide: 0.3, size: 0.01 }); play.squeak({ pitch: 0.8 + i * 0.08, vol: 0.55 }); play.thud({ vol: 0.35, pitch: 1.3 + i * 0.06 }); feel('soft'); run(); await f.pause(Math.min(150, 700 / next.n)); if (!alive) return; }
    st.bridge = next; st.glued = true; st.cuts[0] = next.d; lock(false); p.hit = 1; sync(); groups(); controls(); run(); if (next.n <= L.bolts) f.point(f.words.parentNode.querySelector('[data-act="bolt"]'), 600);
  }
  async function saw() {
    if (busy || won) return; awake(); const c = st.cuts[0], next = sawOff(st.plank, c), p = sim.on(0)[0]; if (!next) { f.nudge(f.plate('saw')); const one1 = fits(st.plank, c); if (!one1) { sim.skid(p, Math.max(0.03, p.len - 0.03)); f.point(dial.wheel, 500); } run(); return f.say(one1 ? SAY.last : SAY.whole(c)); }
    save(); changed(0); lock(true); controls(); if (sim.unbolt(0)) play.snap(); run(); const bit = await sim.sever(p, 1 / c); if (!alive) return; st.ate.push({ n: 1, d: c }); st.plank = next; lock(false); sync(); controls(); run(); sim.feed(bit); run();
  }
  function renew() { if (busy || won || !st.ate.length) return; awake(); save(); changed(0); st.plank = { ...L.plank }; st.ate = []; const p = sim.on(0)[0]; if (p) sim.away(p); sync(); controls(); run(); }
  const undo = () => { auto++; back1(); };
  function back1() { if (busy || won || !past.length) return; awake(); play.tick(); f.keep = false; const was = past.pop().st; changed(st.now); if (kind === 'saw' && was.ate.length !== st.ate.length) { const p = sim.on(0)[0]; if (p) sim.away(p, [0.5, -1]); } st = was; st.bolted = st.bolted.map((b, g) => b && st.laid[g].length > 0); if (kind === 'glue') sim.gaps[0].spark = 1; sync(); groups(); dial.set(face()); controls(); run(); }

  // ---- bolts, then Baaki ----
  async function bolt(byHint) {
    if (busy || won) return; if (byHint !== true) auto++; awake(); const g = st.now, c = st.cuts[g], ps = onGap(g); if (!ps.length) return; f.point(null); hintAt = null;
    const bad = kind === 'glue' ? -1 : ps.findIndex(p => !fits(p, c)); if (bad >= 0) { const p = sim.on(g)[bad], d = sim.divide(p); f.say(kind === 'saw' ? SAY.whole(c) : SAY.misfit(c, strF(ps[bad]))); f.point(dial.wheel, 700); run(); sim.skid(p, d.left ? p.len - d.left / 2 : p.len / 2); return run(); }
    if (f.taskText && !f.words.querySelector('.task')) f.again(); lock(true); controls(); const n = count(g), few = L.bolts && n > L.bolts, wall = i => f.sum([{ mine: `${i}/${c}` }]); run();
    await sim.bolt(g, c, { most: few ? L.bolts : 999, onone: i => alive && wall(i) }); if (!alive) return; lock(false);
    if (few) { play.hm(); sim.unbolt(g); f.say(SAY.bolts(n, L.bolts)); dead = !!(L.once && st.glued); controls(); return run(); }
    save('bolt' + past.length); st.bolted[g] = true; const next = st.bolted.indexOf(false); if (next >= 0) { controls(); await f.pause(420); if (!alive || busy) return; select(next, true); if (!st.laid[next].length) f.say(SAY.other); } controls(); run(); if (allBolted()) f.point(f.words.parentNode.querySelector('[data-act="go"]'), 1200);
  }
  async function go() {
    if (busy || won || !allBolted()) return; auto++; awake(); walking = true; lock(true); tries++; f.point(null); hintAt = null; rest = spareAt = null; f.keep = false; if (f.taskText && !f.words.querySelector('.task')) f.again(); controls(); f.speed = 3; await sim.meal; if (!alive) return; f.speed = tries > 1 ? 2 : 1; run(); let bolts = 0;   // she swallows fast, and a second try walks faster
    for (let g = 0; g < gaps.length; g++) {
      const ps = onGap(g), c = st.cuts[g], r = kind === 'glue' ? 0 : judge(ps, gaps[g]), counts = ps.map(p => pieces(p, c)), n = count(g); bolts += n; sim.gaps.forEach((G, i) => { G.on.goal = i === g ? 1 : 0.5; }); counter.hidden = false; counter.textContent = ''; run();
      await sim.cross(g, { counts, cut: c, r, onstep: i => { counter.textContent = i; counter.classList.remove('pop'); void counter.offsetWidth; counter.classList.add('pop'); } }); if (!alive) return; run(); if (!calm()) await f.pause(160); counter.hidden = true;
      if (r) return miss(g, r, diff(r < 0 ? gaps[g] : total(ps), r < 0 ? total(ps) : gaps[g]));
    }
    walking = false; lock(false); if (L.exactly && st.laid[0].length !== L.exactly) { play.hm(); f.say(SAY.exactly(st.laid[0].length)); controls(); return run(); }
    if (L.ways) { const way = wayOf(L, st.laid[0]); if (found.some(x => x.way === way)) { play.hm(); f.say(SAY.again); f.keep = false; lock(true); controls(); run(); await f.pause(1500, true); return alive && begin(SAY.again); } found.push({ way, sums: written(0), short: chalkSum() }); if (found.length < L.ways) { used += bolts; shine(0.5); f.say(SAY.one); lock(true); controls(); await f.pause(1500, true); return alive && begin(SAY.one); } }
    used += bolts; win(used);
  }
  function miss(g, r, off) {
    walking = false; lock(false); const G = sim.gaps[g], L1 = sim.length(g), mm = Math.round(val(off) * 1000), tiny = mm < 20; measure(g, Math.min(L1, G.len), Math.max(L1, G.len), `${strF(off)} ${TT('m', 'मी')}`); zoom = { at: G.x + Math.min(L1, G.len), w: tiny ? 0.95 : 1.2, top: r > 0 ? 0.98 : 0.76 };
    st.now = g; dial.set(face()); f.say(r > 0 ? SAY.long(strF(off)) : tiny ? SAY.hair(strF(off), mm) : SAY.short(strF(off))); controls(); run(); clearTimeout(backT); backT = setTimeout(() => { if (alive && zoom) { zoom = null; run(); } }, tiny ? 4200 : 2800);
  }
  function awake() { clearTimeout(backT); if (zoom) zoom = null; if (Math.abs(sim.goat.x - HOME) > 0.02 || !['stand', 'low', 'chew', 'munch', 'hop'].includes(sim.goat.name)) { sim.home(); run(); } }   // any touch goes on from here
  function shine(k) { sim.lamp.goal = k; play.lamp({ vol: k < 1 ? 0.6 : 1 }); feel('lamp'); run(); }
  function written(g) {   // the bridge as a sum: names, equal pieces, all together
    const c = st.cuts[g], ps = onGap(g), n = kind === 'glue' ? st.bridge.n : count(g), all = `${n}/${c}`, end = strF(kind === 'glue' ? st.bridge : total(ps)), tail = end === all ? [] : [end];
    const parts = kind === 'glue' ? [`${L.start.n}/${L.start.d}`] : kind === 'saw' ? [`${strF(L.plank)} − ${sawn().slice(1).join(' − ')}`, ...(sawn()[0] !== strF(L.plank) ? [sawn().join(' − ')] : [])] : [ps.map(strF).join(' + '), ...(ps.every(p => p.d === c) ? [] : [ps.map(p => `${pieces(p, c)}/${c}`).join(' + ')])];
    const l = [...parts, all, ...tail], last = l.pop(), line = `${l.join(' = ')} = `; if ((line + last).length <= 34) return [[line, { mine: last }]]; const [a, ...m] = l; return [[a], ...m.slice(0, 1).map(x => [`= ${x}`]), [`= ${m.slice(1).map(x => `${x} = `).join('')}`, { mine: last }]];
  }
  async function win(bolts) {
    won = true; lock(false); f.hold(); rest = spareAt = null; shine(1); view.react('nod'); setTimeout(() => alive && sim.pose(POSE.queen, 420).then(() => { sim.goat.turn.goal = -0.8; run(); }), calm() ? 0 : 260); f.row({}); f.plates([]); dial.hidden = bar.hidden = true; const lines = L.ways ? found.flatMap(x => x.sums) : gaps.flatMap((_, g) => written(g)); f.sum(null); run(); solved(bolts);
    await f.pause(700); if (!alive) return; f.free(); await fold(); if (!alive) return;
    const min = kind !== 'join' || L.ways ? null : gaps.reduce((s, _, g) => s + fewestIn(g), 0);
    f.done({ sums: lines, line: WHY[level], dare: min && level > 1 ? (bolts > min ? [`${bolts} bolts. It can be done with ${min}.`, `${bolts} बोल्ट लगे। ${min} में भी हो सकता है।`] : [`${bolts} bolts. Nobody can do it with fewer.`, `${bolts} बोल्ट। इससे कम में हो ही नहीं सकता।`]) : null, again: () => { found = []; begin(); } });
  }
  const fewestIn = g => { const ps = onGap(g); return two ? count(g) * Math.max(2, ps.reduce((c, p) => lcm(c, p.d), 1)) / st.cuts[g] : fewest(L, g); };
  // the bridge folds into the line of writing: every plank flies down to where its number will stand
  async function fold() {
    if (calm()) return; const to = f.words.getBoundingClientRect(), list = sim.planks.filter(p => p.f && p.phase === 'on').sort((a, b) => a.x.at - b.x.at); f.words.replaceChildren();
    const boards = list.map((p, i) => { const a = view.toPage(p.x.at, sim.gaps[p.g].dip.at), b = view.toPage(p.x.at + p.len, -T), e = el('div.falling'); Object.assign(e.style, { width: `${b[0] - a[0] - 1}px`, height: `${b[1] - a[1]}px`, background: WOOD[p.col % 6] }); document.body.append(e); const x = to.left + to.width * (i + 0.5) / list.length - (b[0] - a[0]) / 2;
      return e.animate([{ transform: `translate(${a[0]}px,${a[1]}px)`, opacity: 1 }, { transform: `translate(${(a[0] + x) / 2}px,${a[1] - 26}px) rotate(${i % 2 ? 5 : -5}deg)`, opacity: 1, offset: 0.32, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: `translate(${x}px,${to.top + 14}px) scale(.55,.3)`, opacity: 0.15 }], { duration: 560, delay: i * 55, fill: 'both' }).finished.catch(() => {}).then(() => { e.remove(); play.chalk({ vol: 0.4 }); }); }); await Promise.all(boards);
  }

  // ---- the puzzle door: one free plank, no words ----
  async function freeWalk() { if (busy) return; lock(true); const g = 0; st.cuts[0] = 4; sim.turn(0, 4); controls(); run(); await f.pause(220); if (!alive) return; await sim.bolt(0, 4); if (!alive) return; run(); walking = true; await sim.cross(g, { counts: [3], cut: 4, r: 0 }); if (!alive) return; shine(0.8); await f.pause(1100); if (!alive) return; intro = false; walking = false; lock(false); begin(); }

  // ---- hints: only when asked ----
  const plan = () => solve(L, { ...st, found: found.map(x => x.way) }) || [];
  const elementOf = s => (!s ? root.querySelector('[data-act="go"],[data-act="bolt"]') : s.do === 'cut' || s.do === 'group' ? dial.wheel : s.do === 'lay' ? f.plate(actOf(s.i)) || f.plate(`crate:${rack()[s.i].d}`) : s.do === 'saw' ? f.plate('saw') : s.do === 'glue' ? f.plate('glue') : s.do === 'new' ? f.plate('new') : s.do === 'undo' ? root.querySelector('[data-act=undo]') : null);
  const hint = () => { if (busy || won) return; auto++; awake(); f.keep = true; f.hint(); f.keep = false; };
  const spot = k => { const p = sim.planks.find(p => p.key === k && p.phase === 'on'); return p && [p.x.at + p.len / 2, -T / 2]; };
  function point() { const s = plan()[0]; f.point(elementOf(s)); hintAt = s?.do === 'take' ? s.i : null; hintT = 0; run(); }
  async function perform(s) { if (s.g !== undefined && s.g !== st.now) select(s.g, true); if (s.do === 'cut' || s.do === 'group') { dial.set(s.v); cut(s.v); } if (s.do === 'lay') lay(s.i, { g: s.g }); if (s.do === 'take') take(s.i); if (s.do === 'saw') await saw(); if (s.do === 'new') renew(); if (s.do === 'undo') back1(); if (s.do === 'glue') await stick(); }
  async function one() { f.keep = true; const s = plan()[0], text = f.words.innerHTML; if (s) { const mine = auto; await perform(s); if (!alive) return; if (auto === mine) f.words.innerHTML = text; } f.keep = false; f.point(elementOf(plan()[0])); }
  async function all() {
    const text = f.words.innerHTML, mine = auto, gone = () => { f.keep = false; return !alive || won || auto !== mine; };   // the learner's own hand comes first
    for (let k = 0; k < 16; k++) { const s = plan()[0]; if (!s) break; f.keep = true; await perform(s); if (gone()) return; f.words.innerHTML = text; await f.pause(430); if (gone()) return; }
    for (let g = 0; g < gaps.length; g++) if (!st.bolted[g]) { select(g, true); f.keep = true; await bolt(true); if (gone()) return; f.words.innerHTML = text; } f.point(root.querySelector('[data-act="go"]')); }
  let idle = 0; function stir() { clearTimeout(idle); idle = setTimeout(() => { if (alive && !past.length && !won && !busy) f.point(intro || level < 3 ? f.plate(actOf(0)) : dial.wheel); }, intro ? 500 : 1300); }

  // ---- hands ----
  const inPic = p => { const r = f.host.getBoundingClientRect(); return p.y < r.bottom - 4 && p.x > r.left && p.x < r.right && p.y > r.top; }, world = p => view.toWorld(p.x, p.y - 34);   // the plank rides a little above the thumb, so that it can be seen
  const under = p => { const [x, y] = view.toWorld(p.x, p.y), pad = 12 / view.scale; if (y > 0.2 || y < -0.27) return null; let best = null, near = 1e9; for (const q of sim.planks) if (q.phase === 'on') { const d = Math.max(0, q.x.at - x, x - q.x.at - q.len); if (d < pad + 0.02 && d < near) { near = d; best = q; } } return best; };
  const gapAt = x => sim.gaps.map((G, i) => [Math.max(0, G.x - x, x - G.end), i]).sort((a, b) => a[0] - b[0])[0][1];
  let token = null; const drop = (h, p, lost) => {
    const q = h.plank, i = q.key, [x, y] = [q.x.at + q.len / 2, q.y]; sim.watch(null); if (lost || (y > 0.7) || !inPic(p)) { sim.away(q, plateAt(actOf(i))); return; }
    const g = two ? gapAt(x) : 0, G = sim.gaps[g]; if (y < -0.3 && x > G.x && x < G.end) return sim.drown(q); if (x < G.x - 0.35 || x > G.x + 1.45) return sim.away(q, plateAt(actOf(i))); const order = st.laid[g].filter(k => { const o = sim.planks.find(z => z.key === k && z.phase === 'on'); return o && o.x.goal + o.len / 2 < x; }).length; if (!lay(i, { g, held: q, order })) sim.away(q, plateAt(actOf(i)));   // Go was pressed while the plank was in the hand
  };
  const hands = drag(f.host, {
    down(p, e) { if (busy || won) return null; auto++; e.preventDefault(); if (zoom) { awake(); run(); return null; } awake(); const q = under(p); if (q && kind === 'saw') return { saw: true }; if (q && kind === 'join') { q.size = 1.05; run(); return { on: q }; } const [x, y] = view.toWorld(p.x, p.y); return two && y < 0.7 ? { gap: gapAt(x) } : null; },
    move(p, h) {
      if (h.on && !h.plank) { const i = h.on.key; if (take(i, { held: true })) { const o = sim.planks.find(z => z.key === i && z.phase === 'out'); h.plank = o || h.on; h.plank.phase = 'held'; h.plank.how = null; sim.hold(h.plank, world(p)); play.creak({ vol: 0.4 }); } else h.on = null; }
      if (h.plate !== undefined) { if (inPic(p)) { token?.remove(); token = null; if (!h.plank) { h.plank = sim.add(h.plate, val(rack()[h.plate]), { g: st.now, at: world(p), col: h.plate }); h.plank.f = rack()[h.plate]; colds(); play.tick(); } } else { if (h.plank) { sim.planks = sim.planks.filter(z => z !== h.plank); h.plank = null; } if (!token) { token = el('div.in-hand'); token.innerHTML = plankArt(rack()[h.plate], h.plate, most); document.body.append(token); } token.style.transform = `translate(${p.x - 27}px,${p.y - 58}px)`; } }
      if (h.plank) { h.plank.to = world(p); if (two) h.plank.g = gapAt(h.plank.x.at + h.plank.len / 2); sim.watch(h.plank.to); run(); }
    },
    up(p, h, moved, lost) { token?.remove(); token = null; if (h.plank) { drop(h, p, lost); return run(); } if (lost) return; if (h.tap) return tapPlate(h.tap); if (h.plate !== undefined) { if (!moved) { awake(); lay(h.plate); } return; } if (moved) return; if (h.saw) return saw(); if (h.on) return take(h.on.key); if (h.gap !== undefined) select(h.gap); },
  });

  const dial = kind === 'glue' ? makeDial({ value: L.once ? 2 : 3, min: 2, max: 9, act: 'group', word: ['Groups of', 'समूह'], name: ['How many pieces are glued into one', 'कितने टुकड़े चिपकाकर एक बनाने हैं'], onchange: turned }) : makeDial({ value: kind === 'saw' ? 6 : cut0, min: 2, max: L.max, word: ['CUT', 'काट'], name: ['CUT: equal pieces in 1 metre', 'काट: 1 मीटर में बराबर टुकड़े'], onchange: turned });
  f.thumb.prepend(dial); if (two) f.over.append(el('div.sr', { role: 'group', ariaLabel: TT('Which gap', 'कौन-सी खाई') }, gaps.map((g, i) => { const b = el('button', { type: 'button', onclick: () => select(i) }, `${TT('Gap', 'खाई')} ${strF(g)} ${TT('m', 'मीटर')}`); b.dataset.act = `gap:${i}`; return b; })));
  begin(); if (kept && kept.level === level && !door) { ({ st, past, found, sums, used } = kept); dial.set(face()); sync({ still: true }); groups(); controls(); } kept = null;
  const watch = new ResizeObserver(size); watch.observe(f.host); size();
  window.__aha.state = () => ({ game: 'goat', level, intro, now: st.now, gaps: gaps.map(strF), cuts: [...st.cuts], laid: st.laid.map(l => l.map(i => strF(rack()[i]))), ids: copy(st.laid), plank: st.plank && strF(st.plank), bridge: st.bridge && `${st.bridge.n}/${st.bridge.d}`, group: st.group, glued: st.glued, bolted: [...st.bolted], found: found.map(x => x.way), raw: copy(st), busy, won, dead, zoom: !!zoom, short: rest && lack.textContent, pose: sim.goat.name, goat: +sim.goat.x.toFixed(2), planks: sim.planks.map(p => [p.key, p.phase, +p.x.at.toFixed(3), +p.len.toFixed(3)]), flat: !view.three });
  window.__aha.step = `goat-${level}`;
  window.__aha.where = a => { const [k, v] = a.split(':'); if (k === 'gap') { const G = sim.gaps[+v]; return view.toPage(G.x + G.len / 2, -0.06); } const p = sim.planks.find(p => p.f && strF(p.f) === v && p.phase === 'on'); return p ? view.toPage(p.x.at + p.len / 2, -T / 2) : null; };   // page pixel, for tests
  return { dispose() { if (!won && st && !intro) kept = { level, st, past, found, sums, used }; alive = false; clearTimeout(backT); clearTimeout(idle); dial.stop(); watch.disconnect(); token?.remove(); document.querySelectorAll('.falling').forEach(e => e.remove()); view.dispose(); f.dispose(); } };
}
