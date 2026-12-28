// Night Loader. The rules are in loader-rules.js, the movement in sim.js, the picture in look.js; here a hand takes job cards, sweeps ten together and opens packs.
import { el, T, get, set, calm } from '../../core.js';
import * as R from '../../loader-rules.js';
import { makeFrame, drag, play, feel } from '../frame.js';
import { hum } from '../../sound.js';
import { LoaderSim } from './sim.js';
import { look3d, lookFlat } from './look.js';
import { TITLE, NAMES, TASK, CARD, BAY, ONE, OPENS, SAY, BUTTON, HINT, WHY, DARE } from './text.js';

const kept = new Map(), fmt = n => n.toLocaleString('en-IN'), sign = n => (n < 0 ? ` − ${-n}` : ` + ${n}`);
// a job card: paper, a punched hole, the number, and an arrow in or out of the tray
const cardArt = n => `<svg viewBox="0 0 64 46"><path d="M4 9 9 4h51v38H4z" fill="#f1e3c2"/><path d="M4 9 9 4v5z" fill="#cdbb92"/><circle cx="32" cy="8.500" r="2.300" fill="#17263a"/><text x="${n > 0 ? 37 : 27}" y="35" font-family="Yatra One" font-size="${Math.abs(n) > 9 ? 24 : 27}" text-anchor="middle" fill="#2a1c12">${n > 0 ? '+' : '−'}${Math.abs(n)}</text><path d="${n > 0 ? 'M13 14v17M7 25l6 7 6-7' : 'M51 32V15M45 21l6-7 6 7'}" fill="none" stroke="#a8432f" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const THUMB = '<svg viewBox="0 0 60 78"><path d="M18 76C8 62 6 46 10 30 13 14 22 3 32 4c11 1 15 14 14 28-1 10 6 18 4 30l-3 14z" fill="#ffe0a3" fill-opacity=".9" stroke="#2a1c12" stroke-width="2.500"/><path d="M21 22c1-8 6-13 11-12 6 1 8 7 7 14-6 4-12 4-18-2z" fill="#fff6e2" stroke="#2a1c12" stroke-opacity=".5" stroke-width="1.500"/></svg>';

export default async function mountGame(root, { level = 1, story = false, solved = () => {}, leave = () => {}, app } = {}) {
  level = Math.min(level, R.LEVELS.length); const L = R.LEVELS[level - 1], first = L.tray >= 1000 ? 0 : 1, most = L.want === 'most', aim = R.target(L);
  const f = makeFrame(root, { id: 'loader', title: TITLE, names: level > 4 ? NAMES : NAMES.slice(0, 4), level, story, leave, app }), box = f.pic.closest('.game'), $ = a => box.querySelector(`[data-act="${a}"]`); app?.title(...TITLE);
  let alive = true, s = R.start(L), hist = [], phase = 'plan', busy = false, queued = null, auto = false, glow = -1, hintT = 0, idle = 0, engine = null, knocks = 0;
  const lock = on => { busy = on; if (on) f.hold(); else f.free(); };
  const sim = new LoaderSim(first), flat = get('flat', false) || calm(), opts = { L: sim.L };
  const view = (flat ? null : await look3d(f.host, opts)) || await lookFlat(f.host, opts); if (!f.host.isConnected) { view.dispose(); return { dispose() {} }; } view.lost(() => app?.redraw());

  // ---- time ----
  let running = false; const pose = () => ({ point: glow, t: hintT }), held = el('b.ld-count', { ariaHidden: 'true' }), opens = el('p.ld-opens'), told = el('p.sr'), keys = el('div.sr', { role: 'group' }); f.over.append(opens, held, told, keys);
  const paint = () => {
    view.draw(sim, pose()); const n = sim.hold.length; held.hidden = !n; if (!n) return; if (held.textContent !== `${n}`) held.textContent = n;
    const h = sim.hand || { x: 0, y: 0 }, p = view.toPage(...sim.hold[n - 1].p), r = f.pic.getBoundingClientRect(), a = view.toPage(h.x, h.y), w = f.pic.clientWidth, x = (sim.over === 3 ? p[0] : a[0]) - r.left; held.style.transform = `translate(${Math.max(6, Math.min(w - 60, sim.over === 3 ? (x > 70 ? x - 62 : x + 22) : x - 24))}px,${Math.max(58, (sim.over === 3 ? p[1] : view.toPage(0, sim.hold[0].p[1] + 5)[1] - 40) - r.top - 20)}px)`;
  };
  const pulsing = () => (glow >= 0 || sim.box?.short) && hintT < 9;
  function step(dt) { if (!alive) return false; let on = false; for (let i = 0; i < f.speed; i++) on = sim.step(dt) || on; hintT += dt; paint(); return running = on || pulsing(); }
  const run = () => { if (!alive) return; if (calm()) { sim.jump(); hintT = 0.35; paint(); view.redraw(); } else if (!running) { running = true; view.run(step); } };
  const size = () => { const w = f.host.clientWidth, h = f.host.clientHeight; if (!w || !h) return; view.size(w, h, f.inset); running = false; run(); };
  const settle = async () => { run(); const p = sim.done(); run(); await p; return alive; };
  const light = (b, from = true) => { glow = b; if (from) hintT = 0; };
  sim.beat = (name, x) => {
    if (sim.quiet && !['ten', 'one', 'burst', 'lid'].includes(name)) return;
    if (name === 'catch') { play.tick({ pitch: 1 + 0.06 * x, vol: 0.9 }); feel('tick'); }
    if (name === 'ten') tenHeld(); if (name === 'one') { play.ring({ pitch: 1.35 - 0.2 * (2 - x.kind) }); feel('thud'); }
    if (name === 'land') { if (x.kind < 3) { play.thud({ pitch: 0.7 + 0.25 * x.kind, vol: [1, 0.7, 0.35][x.kind] }); if (x.kind < 2) feel('soft'); } else play.tick({ pitch: 0.7 + Math.random() * 0.2, vol: 0.45 }); }
    if (name === 'strain') play.creak({ pitch: 1.5, vol: 0.5 }); if (name === 'burst') { play.pop({ pitch: 0.7 + 0.2 * x.kind }); feel('soft'); }
    if (name === 'box') play.tick({ pitch: 0.95 + 0.05 * x, vol: 0.7 }); if (name === 'hook') play.creak({ vol: 0.35 }); if (name === 'tip') play.snap({ vol: 0.5 });
    if (name === 'lid') { play.thud({ pitch: 0.8 }); feel('thud'); } if (name === 'jam') { play.snap({ pitch: 0.6 }); play.creak({ vol: 0.3 }); feel('soft'); } if (name === 'stop') { play.land({ vol: 0.7 }); engine?.stop(); engine = null; } if (name === 'scrap') { play.tick({ pitch: 0.5, vol: 0.3 }); count(); }
  };

  // ---- the board ----
  const chalk = (n = s.done.length) => { const list = s.done.slice(0, n), v = list.reduce((a, i) => a + L.cards[i], L.tray); return [`${fmt(L.tray)}${list.map(i => sign(L.cards[i])).join('')} = `, { mine: fmt(v) }]; };
  const count = () => { opens.replaceChildren(el('span', {}, T(...OPENS)), el('b', {}, `${s.opens}`)); };
  function begin(back) {
    if (!back) { s = R.start(L); hist = []; } queued = null; auto = false; light(-1); knocks = 0; f.fresh(); f.sum(s.done.length ? chalk() : null); view.away(false, 0); sim.lights = 0; sim.lay(s.bays, { fresh: !back && !calm(), opens: s.opens }); lock(false); f.task(TASK[level]); count();
    if (s.job) { const j = L.cards[s.job.card]; if (j < 0) { const all = R.bays(-j), n = s.job.need; sim.lower([all[2], all[3]]); sim.stow(all[2] - n[2], all[3] - n[3]); } next(); }
    else if (!s.left.length) { sim.shut(); set_('ready'); } else set_('plan'); run();
  }
  // every change of phase goes through here: words, plates, buttons, hints
  function set_(name) { phase = name; if (name !== 'move') plan(); controls(); if (name === 'plan') stir(); run(); }
  function controls() {
    f.plates(L.cards.map((n, i) => ({ art: cardArt(n), act: `card:${i}`, label: CARD(n), disabled: !s.left.includes(i) || phase === 'drive' || phase === 'missed', onclick: e => { if (e.detail === 0) card(i); }, ondown: e => hands.start(e, { card: i }) })));
    L.cards.forEach((_, i) => { const p = f.plate(`card:${i}`); p?.setAttribute('aria-pressed', queued === i || s.job?.card === i); p?.classList.toggle('ld-now', s.job?.card === i); });
    const back = hist.length > 0 && !auto;
    if (phase === 'drive') f.row({}); else if (phase === 'missed') f.row({ undo, canUndo: true, more: { text: BUTTON.retry, act: 'again', onclick: () => begin() }, main: { text: story ? (more ? BUTTON.round(story) : BUTTON.back) : level < last ? BUTTON.next : BUTTON.levels, act: 'next', onclick: onward } });
    else f.row({ hint, undo, canUndo: back && !busy, main: { text: BUTTON.go, act: 'go', disabled: phase !== 'ready', onclick: go } });
    // the same for the keyboard and a screen reader
    const was = keys.contains(document.activeElement), b = R.opener(s), o = R.over(s), list = phase === 'open' ? [[`open:${ONE[b][0]}`, [`Open a ${ONE[b][0]} into ten ${BAY[b + 1][0]}`, `${ONE[b][1]} खोलिए`], () => burst(), b]] : phase === 'pack' ? [['pack', BUTTON.pack, gather, o]] : [];
    keys.replaceChildren(...list.map(([act, text, fn, bay]) => { const k = el('button', { type: 'button', onclick: fn, onfocus: () => { light(bay); run(); } }, T(...text)); k.dataset.act = act; return k; })); if (was) (keys.firstChild || $('go') || box).focus?.();
    const n = s.bays.map((v, i) => [v, i]).filter(([, i]) => i >= first);
    told.textContent = T(`The lorry's tray: ${n.map(([v, i]) => `${v} ${BAY[i][v === 1 ? 0 : 0]}`).join(', ')}. That is ${fmt(R.total(s.bays))} cubes. Packs opened: ${s.opens}.${phase === 'pack' ? ' ' + SAY.nine[0] : ''}`, `ट्रे में: ${n.map(([v, i]) => `${BAY[i][1]} ${v}`).join(', ')}। कुल ${fmt(R.total(s.bays))} घन। खुले गट्ठर: ${s.opens}।${phase === 'pack' ? ' ' + SAY.nine[1] : ''}`);
  }

  // ---- a job card ----
  function card(i) {
    if (!s.left.includes(i) || ['drive', 'missed', 'won'].includes(phase)) return; if (busy || s.job) { if (phase === 'pack' || phase === 'open') { remind(); return f.nudge(f.plate(`card:${i}`)); } queued = queued === i ? null : i; play.tick({ pitch: 0.8 }); return controls(); }
    clearTimeout(idle); f.point(null); light(-1); queued = null; hist.push(s); s = R.take(L, s, i); knocks = 0; play.tick({ pitch: 0.8 }); feel('soft'); fly(i); f.again(); f.sum(null); lock(true); sim.lift(); const n = L.cards[i];
    if (n > 0) sim.pour(n); else { const all = R.bays(-n); sim.lower([all[2], all[3]]); } set_('move'); work(n < 0 ? 0.36 : 0);
  }
  async function work(wait = 0) {   // everything that can move by itself does
    lock(true); if (R.ready(s).length) { const list = R.ready(s).sort((a, b) => a[0] - b[0]); s = R.send(s); sim.box.short = false; sim.send(list, wait); } if (await settle()) next();
  }
  function next() {
    if (R.ready(s).length) return work(); const b = R.over(s), o = R.opener(s), w = R.short(s);
    if (b >= 0) { sim.over = b; lock(false); light(b); f.say(get('ld-swept', false) ? SAY.nine : SAY.sweep); set_('pack'); if (!knocks++) sim.shut(true); ghost('sweep', b); run(); if (auto) gather(); return; }
    if (o >= 0) { lock(false); sim.box.short = true; hintT = 0; f.say(SAY.short(s.job.need[w], w === 2)); set_('open'); ghost('tap', o); if (auto) burst(); return; }
    close();
  }
  async function close() {   // the lid shuts after every job
    lock(true); set_('move'); if (sim.box && sim.hook.goal < 20) { sim.at(0.12, () => sim.raise()); sim.at(0.4, () => sim.shut()); } else sim.shut(); s = R.shut(s); if (!(await settle())) return;
    f.sum(chalk()); f.again(); count(); if (!s.left.length) { lock(false); auto = false; f.say(SAY.ready); set_('ready'); f.point($('go'), 200); return; }
    if (auto) { await f.pause(500); if (!alive) return; lock(false); return card(R.best(L, s) ?? s.left[0]); }
    lock(false); set_('plan'); if (queued !== null) return card(queued); setTimeout(() => { if (alive && phase === 'plan') { sim.lift(); run(); } }, calm() ? 0 : 480);
  }

  // ---- one becomes ten ----
  async function burst() {
    if (busy || phase !== 'open') return; const b = R.opener(s); lock(true); ghost(); light(-1); sim.box.short = false; if (!auto) set('ld-tapped', true); s = R.open(s); sim.burst(b); set_('move'); if (!(await settle())) return; count(); work();
  }
  // ---- ten become one ----
  function gather() { if (phase !== 'pack' || sim.merge) return; light(-1); ghost(); if (!sim.hand || sim.hand.rest) { const b = sim.over; sim.touch(sim.L.x[b] + sim.L.w[b] / 2, b === 3 ? 1 : 4); } [...sim.bay[sim.over]].sort((a, c) => (sim.over === 3 ? c.p[1] - a.p[1] : a.p[0] - c.p[0] || c.p[2] - a.p[2])).forEach(p => sim.ask(p)); run(); }
  async function tenHeld() { if (phase !== 'pack') return; lock(true); set('ld-swept', true); s = R.pack(s); sim.over = s.job ? sim.over : -1; set_('move'); if (await settle()) next(); }

  // ---- the lorry goes ----
  const more = story && story.at < story.of, last = level > 4 ? 5 : 4;
  function onward() { if (story) { solved(s.done.length); leave(more ? 'next-round' : undefined); } else if (level < last) location.hash = `loader-${level + 1}`; else box.querySelector('[data-act="levels"]')?.click(); }
  async function go() {
    if (busy || phase !== 'ready') return; lock(true); f.point(null); phase = 'drive'; controls(); play.lurch({ vol: 0.7 }); feel('lurch'); engine = hum('engine'); engine.set(0.4); sim.lights = 1; view.away(true, 700); sim.drive(-8, 1.6); if (!(await settle())) return;
    if (!R.won(L, s)) { phase = 'missed'; lock(false); play.hm(); f.say((most ? SAY.many : SAY.few)(s.opens, aim)); controls(); run(); return; }   // the work is right, so the way on is open; only the lamp stays dark
    phase = 'won'; sim.win.goal = 1; play.lamp(); feel('lamp'); run(); await f.pause(950); if (!alive) return; lock(false); kept.delete(level); solved(s.done.length);
    const other = R.orders(L).map(o => o.opens).sort((a, b) => a - b).at(most ? 0 : -1), sums = [chalk()]; if (level === 1) sums.unshift(['304 − 6 + 2 = ', '300']); if (level === 5) sums.unshift(['12 − 5 + 4 = ', '11']);   // § last screen of level 1
    held.hidden = opens.hidden = true; f.done({ sums, line: WHY[level], dare: level === 1 || level === 5 ? null : (most ? DARE.least : DARE.worst)(other), again: () => { opens.hidden = false; begin(); } });
  }

  // ---- undo and hints: only when asked ----
  function undo() { if (busy || !hist.length) return; s = hist.pop(); f.point(null); ghost(); play.tick({ pitch: 1.3 }); const h = hist; begin(true); hist = h; for (const p of sim.pieces) { p.sq.v = 5; } controls(); run(); }
  function hint() { if (busy) return; f.hint(); run(); }
  function remind() { light(phase === 'pack' ? sim.over : R.opener(s)); if (phase === 'open') sim.box.short = true; run(); }
  function plan() {
    if (phase === 'pack') return f.hints([{ text: HINT.sweep, do: () => { light(sim.over); ghost('sweep', sim.over, true); } }, { text: SAY.nine, do: gather }]);
    if (phase === 'open') return f.hints([{ text: HINT.open, do: () => { light(R.opener(s)); ghost('tap', R.opener(s), true); } }, { text: HINT.open, do: () => burst() }]);
    if (phase === 'ready') { const ok = R.won(L, s); return f.hints([ok ? { text: SAY.ready, do: () => f.point($('go')) } : { text: most ? HINT.backMany : HINT.back, do: () => f.point($('undo')) }]); }
    if (phase !== 'plan') return; const b = R.best(L, s); if (b === null) return f.hints([{ text: most ? HINT.backMany : HINT.back, do: () => f.point($('undo')) }]);
    f.hints([{ text: most ? (s.done.length ? HINT.look.many : HINT.look.start) : HINT.look.few, do: () => { light(3); } }, { text: HINT.next(L.cards[b]), do: () => { light(-1); const p = f.plate(`card:${b}`); f.point(p); } }, { text: HINT.rest, do: () => { auto = true; card(R.best(L, s)); f.say(HINT.rest); } }]);
  }
  function stir() { clearTimeout(idle); idle = setTimeout(() => { if (alive && !busy && phase === 'plan' && !hist.length && !get('done-loader')) f.point(f.plate(`card:${s.left[0]}`)); }, 1300); }
  // the ghost thumb: shows the sweep and the tap once each, until the learner has done them
  let spirit = null; function ghost(how, b, again) {
    spirit?.getAnimations().forEach(a => a.cancel()); spirit?.remove(); spirit = null; if (!how || auto || calm() || (!again && get(how === 'sweep' ? 'ld-swept' : 'ld-tapped', false))) return;
    const g = spirit = el('div.ld-ghost', { ariaHidden: 'true' }); g.innerHTML = THUMB; f.over.append(g); const r = f.pic.getBoundingClientRect(), x = sim.L.x[b] + sim.L.w[b] / 2, at = (x, y) => { const p = view.toPage(x, y); return `translate(${p[0] - r.left - 22}px,${p[1] - r.top - 8}px)`; };
    const a = b === 3 ? [at(x + 0.8, 4.6), at(x - 0.8, 2.6), at(x + 0.6, 0.4)] : [at(x - 4.6, 4.5), at(x, 5.2), at(x + 4.4, 4.5)];
    if (how === 'sweep') g.animate([{ transform: a[0], opacity: 0 }, { transform: a[0], opacity: 1, offset: 0.15 }, { transform: a[1], opacity: 1, offset: 0.45 }, { transform: a[2], opacity: 1, offset: 0.75 }, { transform: a[2], opacity: 0 }], { duration: 1900, delay: 500, iterations: 4, easing: 'ease-in-out', fill: 'both' });
    else { const p = b === 2 ? at(sim.L.x[2] + 0.75 + (s.bays[2] - 1), 4.5) : at(x, 4.5); g.animate([{ transform: p + ' translateY(18px)', opacity: 0 }, { transform: p, opacity: 1, offset: 0.3 }, { transform: p + ' scale(.82)', opacity: 1, offset: 0.45 }, { transform: p, opacity: 1, offset: 0.6 }, { transform: p + ' translateY(14px)', opacity: 0 }], { duration: 1500, delay: 600, iterations: 4, fill: 'both' }); }
    g.getAnimations()[0].onfinish = () => g.remove();
  }
  function fly(i) {   // the card leaves its place and is pinned on the lorry
    if (calm()) return; const p = f.plate(`card:${i}`), a = (token || p.querySelector('.art')).getBoundingClientRect(), b = box.getBoundingClientRect(), t = view.toPage(sim.L.left + 3, -1.75), g = el('div.ld-fly'); g.innerHTML = cardArt(L.cards[i]); box.append(g); const x = a.left - b.left, y = a.top - b.top;
    g.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x + (t[0] - b.left - x) * 0.4}px,${Math.min(y, t[1] - b.top) - 50}px) rotate(-7deg)`, offset: 0.55 }, { transform: `translate(${t[0] - b.left - 26}px,${t[1] - b.top - 20}px) scale(.6)`, opacity: 1, offset: 0.92 }, { transform: `translate(${t[0] - b.left - 26}px,${t[1] - b.top - 20}px) scale(.5)`, opacity: 0 }], { duration: 360, easing: 'cubic-bezier(.3,.1,.5,1)' }).finished.finally(() => g.remove());
  }

  // ---- hands ----
  const inPic = p => { const r = f.host.getBoundingClientRect(); return p.y < r.bottom - 6 && p.y > r.top && p.x > r.left && p.x < r.right; };
  const bayAt = p => { const [x] = view.toWorld(p.x, p.y), G = sim.L; let b = -1, d = 1.2; for (let i = first; i < 4; i++) { const far = Math.max(G.x[i] - x, x - G.x[i] - G.w[i], 0); if (far < d) { d = far; b = i; } } return b; };
  const away = (q, p) => { const [w, h, d] = [[10, 10, 10], [10, 10, 1], [1, 10, 1], [1, 1, 1]][q.kind], z = q.p[2] + d / 2, a = view.toPage(q.p[0] - w / 2, q.p[1] + h / 2, q.p[2] - d / 2), b = view.toPage(q.p[0] + w / 2, q.p[1] - h / 2, z); return Math.hypot(Math.max(a[0] - p.x, p.x - b[0], 0), Math.max(a[1] - p.y, p.y - b[1], 0)); };
  function sweep(p, h) {
    const [x, y] = view.toWorld(p.x, p.y); sim.touch(x, y); h.path += h.last ? Math.hypot(p.x - h.last.x, p.y - h.last.y) : 0; h.last = p;
    const near = sim.bay[sim.over].filter(q => !sim.want.includes(q)).map(q => [away(q, p), q]).filter(q => q[0] < 30).sort((a, b) => a[0] - b[0] || b[1].p[2] - a[1].p[2]); const each = Math.min(4, 0.3 * view.scale); while (h.path > each && near.length) { h.path -= each; sim.ask(near.shift()[1]); } run();
  }
  let token = null; const hands = drag(f.host, {
    down(p, e) {
      e.preventDefault(); if (busy) return null; const b = bayAt(p);
      if (phase === 'pack') { ghost(); light(-1); if (sim.merge) return null; const [x, y] = view.toWorld(p.x, p.y); if (sim.hold.length) sim.touch(x, y); run(); return { sweep: true, path: 0, last: null, had: sim.hold.length }; }
      if (phase === 'open') { const o = R.opener(s); if (b === o) burst(); else { if (b >= 0 && b < o && s.bays[b]) { f.say(SAY.nearer); hop(b); } else { play.tick(); sim.sway.v += 5; } light(o); ghost('tap', o, true); run(); } return null; }
      if (phase === 'plan' || phase === 'ready') { hop(b); play.tick({ pitch: 0.7 }); if (phase === 'plan') { f.say(SAY.cardFirst); s.left.forEach(i => f.nudge(f.plate(`card:${i}`))); f.point(f.plate(`card:${s.left[0]}`)); clearTimeout(token0); token0 = setTimeout(() => alive && phase === 'plan' && f.again(), 2600); } } return null;
    },
    move(p, h) {
      if (h.sweep) { if (phase === 'pack' && !sim.merge) sweep(p, h); return; }
      if (!token) { token = el('div.in-hand.ld-card'); token.innerHTML = cardArt(L.cards[h.card]); document.body.append(token); f.plate(`card:${h.card}`)?.classList.add('ld-out'); } token.style.transform = `translate(${p.x - 32}px,${p.y - 78}px) rotate(-4deg)`; f.pic.classList.toggle('ld-over', inPic(p));
    },
    up(p, h, moved, lost) {
      f.pic.classList.remove('ld-over'); if (h.sweep) { if (phase !== 'pack' || sim.merge) return; if (!moved && !lost) { if (h.had) gather(); else { const [x, y] = view.toWorld(p.x, p.y), q = sim.bay[sim.over].map(q => [away(q, p), q]).sort((a, b) => a[0] - b[0])[0]; sim.touch(x, y); if (q) sim.ask(q[1]); sim.letGo(); } } else sim.letGo(); return run(); }
      if (!lost && (!moved || inPic(p) || Math.hypot(p.x - h.x0, p.y - h.y0) < 12)) card(h.card); f.plate(`card:${h.card}`)?.classList.remove('ld-out'); token?.remove(); token = null;
    },
  }); let token0 = 0;
  const hop = b => { const q = b >= 0 && (b === 3 ? sim.bay[b].at(-1) : sim.bay[b]?.[0]); if (q) { q.sq.v = 7; run(); } };

  const watch = new ResizeObserver(size); watch.observe(f.host); const k = kept.get(level); if (k) { s = k.s; hist = k.hist; } size(); begin(!!k);
  window.__aha.state = () => ({ game: 'loader', level, phase, bays: [...s.bays], shown: [0, 1, 2, 3].map(b => sim.count(b)), left: s.left.map(i => L.cards[i]), done: s.done.map(i => L.cards[i]), job: s.job && L.cards[s.job.card], need: s.job ? [...s.job.need] : null, opens: s.opens, packs: s.packs, over: R.over(s), opener: R.opener(s), held: sim.hold.length, busy, queued: queued === null ? null : L.cards[queued], canWin: s.job ? null : R.canWin(L, s), target: aim, won: phase === 'won', flat: !view.three, moving: sim.active });
  window.__aha.step = `loader-${level}`;
  window.__aha.where = a => { const [, b, h = '4'] = a.split(':'); return view.toPage(sim.L.x[+b] + sim.L.w[+b] / 2, +h); };   // 'bay:2' or 'bay:3:1.5' = the middle of a bay, at a height in cubes. A page pixel, for tests
  return { dispose() {
    alive = false; if (hist.length && phase !== 'won' && phase !== 'missed' && phase !== 'drive') kept.set(level, { s, hist }); else kept.delete(level); clearTimeout(idle); clearTimeout(token0); engine?.stop(); watch.disconnect(); token?.remove(); ghost(); sim.tell(); view.dispose(); f.dispose(); } };
}

