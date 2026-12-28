import { el, T, wait, play, strF } from '../js/core.js';
import { shell, button, who } from './shell.js';
import { makeStage, makeGoat } from '../js/stage.js';
import { LEVELS, U, toF, start, marks, moves, play as put, rivalMove, learnerCanWin } from '../js/gap-rules.js';

const say2 = p => T(...p), F = v => strF(toF(v));
const TILE = { 2: ['halves', 'आधे'], 3: ['thirds', 'तिहाई'], 4: ['quarters', 'चौथाई'], 5: ['fifths', 'पाँचवें'], 6: ['sixths', 'छठे'], 7: ['sevenths', 'सातवें'], 8: ['eighths', 'आठवें'] };
const NAMES = [['Against Pakka', 'पक्का से'], ['Noor is eating', 'नूर खा रही है'], ['The small one', 'छोटा वाला'], ['The big one', 'बड़ा वाला'], ['Break it', 'तोड़िए'], ['Two people, one phone', 'दो लोग, एक फ़ोन']];
const INTRO = {
  1: ['Pakka always plants the biggest number he can. You start.', 'पक्का हमेशा सबसे बड़ी संख्या लगाता है। शुरू आप कीजिए।'],
  2: ['Noor is eating a biscuit. She plants her first flag without looking. You start.', 'नूर बिस्कुट खा रही है। पहला झंडा बिना देखे लगाती है। शुरू आप कीजिए।'],
  3: ['Noor, eyes open. You start.', 'नूर, आँखें खोलकर। शुरू आप कीजिए।'],
  4: ['“You first, or me?”', '"पहले तुम, या मैं?"'],
  5: ['Thirds to sevenths. Who should start?', 'तिहाई से सातवें तक। पहले कौन चले?'],
  6: ['Lay the phone flat between you. The board turns to face whoever plays.', 'फ़ोन को बीच में सपाट रखिए। जिसकी बारी हो, खेल उसकी तरफ़ घूम जाएगा।'],
};

// ---- 3D: the Line, with the current gap always filling the screen ----
async function view3d(host) {
  const S = await makeStage(host, { fov: 30, fog: [16, 44] });
  if (!S) return null;
  const { T: G, scene, camera, mesh, mat, box, glow, label } = S;
  const W = 9; let lo = U, hi = 2 * U, data;
  camera.position.set(0, 3.1, 15);
  S.fit(a => { camera.position.z = Math.max(12, (W + 2.4) / (2 * Math.tan(Math.PI / 12) * Math.max(a, 0.5))); camera.lookAt(0, 1.15, 0); });
  mesh(box(60, 0.4, 14), mat(0x1c4a48), 0, -1.5, -2);
  for (let i = 0; i < 9; i++) mesh(new G.ConeGeometry(2.4 + i % 3, 2 + i % 4, 6), mat(0x173f41), -16 + i * 4, -0.6, -9 - i % 2 * 2);
  const cable = mesh(box(40, 0.1, 0.1), glow(0xffe08a), 0, 0, 0);
  mesh(box(40, 0.06, 0.06), mat(0x7f6a45), 0, -1.1, 0.3); cable.renderOrder = 1;
  const goat = makeGoat(S); goat.scale.setScalar(0.62); goat.position.set(-3.8, -1.3, -1.6); scene.add(goat);
  S.idle(t => { goat.userData.head.rotation.z = Math.sin(t * 0.8) * 0.12; });
  const things = new G.Group(); scene.add(things);
  const X = v => (v - lo) / (hi - lo) * W - W / 2;
  let spots = [];
  function draw() {
    S.clear(things); spots = [];
    const { flags, ghost = [], chosen, last } = data;
    for (const f of flags) {
      const x = X(f.v); if (x < -W / 2 - 1 || x > W / 2 + 1) continue;
      const lamp = f.by === null, h = lamp ? 1.7 : 1.35;
      mesh(new G.CylinderGeometry(0.05, 0.05, h + 1.1, 6), mat(0xe9e0c8), x, h / 2 - 0.55, 0, things);
      if (lamp) mesh(new G.SphereGeometry(0.26, 10, 8), glow(0xffd873), x, h + 0.2, 0, things);
      else { const c = mesh(box(0.86, 0.5, 0.05), mat(f.by === 0 ? 0xe4573d : 0x4fb0a5), x + 0.44, h - 0.24, 0, things); c.rotation.y = -0.25; }
      label(F(f.v), { size: f.v === last ? 0.78 : 0.62, parent: things, x: x + (lamp ? 0 : 0.35), y: h + (lamp ? 0.85 : 0.42), z: 0.4 });
    }
    ghost.forEach((v, i) => {
      const on = v === chosen, x = X(v);
      mesh(box(0.09, on ? 1.1 : 0.6, 0.09), glow(on ? 0xffffff : 0x9fd8cb), x, on ? 0.5 : 0.25, 0.1, things);
      if (on || ghost.length < 6) label(F(v), { size: on ? 0.66 : 0.5, parent: things, x, y: on ? 1.35 : -0.55 - i % 2 * 0.0, z: 0.4, color: on ? '#ffffff' : '#c9eee4' });
      spots.push([x, v]);
    });
    S.redraw();
  }
  S.onTap((ray, p) => {
    const best = spots.map(([x, v]) => [Math.abs(new G.Vector3(x, 0.3, 0.1).project(camera).x - p.x), v]).sort((a, b) => a[0] - b[0])[0];
    if (best && best[0] < 0.14) api.tapped?.(best[1]);
  });
  const api = {
    async show(d, a, b) {
      data = d; const from = [lo, hi];
      if (from[0] === a && from[1] === b) return draw();
      let k0 = 0;
      await S.tween(650, k => { lo = from[0] + (a - from[0]) * k; hi = from[1] + (b - from[1]) * k; if (k === 1 || k - k0 > 0.045) { k0 = k; draw(); } });
    },
    dispose: S.dispose,
  };
  return api;
}
function viewFlat(host) {
  const box = el('div.flat'); host.append(box);
  const api = {
    async show(d, lo, hi) {
      const X = v => 34 + (v - lo) / (hi - lo) * 292; let s = '<rect width="360" height="170" fill="#123536"/><path d="M0 110H360" stroke="#ffe08a" stroke-width="4"/>';
      for (const f of d.flags) {
        const x = X(f.v); if (x < 0 || x > 360) continue;
        s += `<path d="M${x} 118V56" stroke="#e9e0c8" stroke-width="3"/>` + (f.by === null ? `<circle cx="${x}" cy="54" r="9" fill="#ffd873"/>` : `<path d="M${x} 56h26l-6 8 6 8h-26z" fill="${f.by ? '#4fb0a5' : '#e4573d'}"/>`)
          + `<text x="${x + (f.by === null ? 0 : 8)}" y="40" fill="#f6f1e1" font-size="${f.v === d.last ? 20 : 16}" text-anchor="middle">${F(f.v)}</text>`;
      }
      (d.ghost || []).forEach((v, i) => { const on = v === d.chosen; s += `<g data-v="${v}"><rect x="${X(v) - 14}" y="84" width="28" height="70" fill="transparent"/><path d="M${X(v)} ${on ? 84 : 98}v${on ? 40 : 24}" stroke="${on ? '#fff' : '#9fd8cb'}" stroke-width="4"/>${on || d.ghost.length < 6 ? `<text x="${X(v)}" y="${on ? 150 : 142}" font-size="14" fill="#c9eee4" text-anchor="middle">${F(v)}</text>` : ''}</g>`; });
      box.innerHTML = `<svg viewBox="0 0 360 170" role="img">${s}</svg>`;
    },
    dispose: () => box.remove(),
  };
  box.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v) api.tapped?.(+v); };
  return api;
}

export default async function gap(root, { level, onLevel }) {
  const L = LEVELS[level - 1], two = !L.rival;
  const ui = shell(root, { id: 'gap', title: T('The Gap Game', 'बीच का खेल'), count: LEVELS.length, level, names: NAMES.map(say2), onLevel });
  const view = await view3d(ui.stage) || viewFlat(ui.stage);
  let gone = false, s, flags, player, first, tile, chosen, past, began, busy = false;
  const name = p => (two ? [T('Red', 'लाल'), T('Green', 'हरा')][p] : p === 0 ? T('You', 'आप') : who[L.rival === 'pakka' ? 'pakka' : 'noor']());
  const lastFlag = () => flags[flags.length - 1];
  const range = () => (s.gaps.length > 1 ? [s.gaps[0][0], s.gaps[1][1]] : s.gaps[0]);
  const ghosts = () => (tile ? s.gaps.flatMap(g => marks(g, tile)) : []);
  const paint = () => view.show({ flags, ghost: ghosts(), chosen, last: lastFlag().v }, ...range());
  const board = root.querySelector('.game');
  const face = () => board.classList.toggle('flip', two && player === 1);

  const TASKT = () => T(`Plant flags between ${F(L.a)} and ${F(L.b)}. If no tile fits, you lose the round.`, `${F(L.a)} और ${F(L.b)} के बीच झंडे लगाइए। जिसके लिए कोई टाइल न बैठे, वह बाज़ी हारेगा।`);
  function fresh() {
    s = start(L); flags = [{ v: L.a, by: null }, { v: L.b, by: null }]; tile = chosen = null; past = []; first = true; player = 0; busy = false; face();
    ui.task(TASKT()); ui.say(say2(INTRO[level]), level === 4 ? 'noor' : undefined); paint();
    if (L.starts === 'ask') {
      ui.panel.replaceChildren(el('div.row', {}, button(two ? T('Red starts', 'लाल पहले') : T('I start', 'पहले मैं'), () => begin(0), 'go'), button(two ? T('Green starts', 'हरा पहले') : T('Noor starts', 'पहले नूर'), () => begin(1), 'go')));
    } else begin(0);
  }
  function begin(p) { began = p; player = p; next(); }

  function next() {
    face(); tile = chosen = null;
    if (!moves(s).length) return stuck();
    if (!two && player === 1) return rival();
    past.push({ s, flags: [...flags] });
    ui.task(two ? T(`${name(player)}: your turn.`, `${name(player)}: आपकी बारी।`) : T('Your turn: pick a tile, then a mark.', 'आपकी बारी: टाइल चुनिए, फिर निशान।'));
    paint(); controls();
  }
  function controls() {
    const list = ghosts();
    ui.panel.replaceChildren(
      el('p.now', {}, `${T('Rack: each tile works once', 'रैक: हर टाइल एक ही बार')}`),
      el('div.tiles', {}, L.rack.map(n => el('button.tile' + (tile === n ? '.on' : ''), { disabled: !s.rack.includes(n), ariaPressed: String(tile === n), ariaLabel: `1/${n}, ${say2(TILE[n])}`, onclick() { tile = n; chosen = null; play.clunk(); paint(); controls(); } }, `1/${n}`))),
      tile ? list.length ? el('div.tiles.marks', { ariaLabel: T('Marks inside', 'अंदर के निशान') }, list.map(v => el('button' + (chosen === v ? '.on' : ''), { ariaPressed: String(chosen === v), onclick: () => choose(v) }, F(v))))
        : el('p.none', {}, T(`${TILE[tile][0]}: no mark falls inside. Try another tile.`, `${TILE[tile][1]}: अंदर कोई निशान नहीं आता। दूसरी टाइल आज़माइए।`)) : el('p.none', {}, T('Pick a tile to see its marks.', 'टाइल चुनिए, उसके निशान दिखेंगे।')),
      el('div.row', {}, button(T('Go', 'चलाइए'), () => plant(chosen, tile), 'go', { disabled: chosen === null })));
  }
  function choose(v) { if (busy || (!two && player === 1)) return; chosen = v; play.hoof(); paint(); controls(); }
  view.tapped = choose;

  async function plant(v, n) {
    if (busy) return; busy = true;
    const side = s.gaps.findIndex(([a, b]) => a < v && v < b);
    const who1 = player; s = put(s, { v, n, side }); flags.push({ v, by: who1 }); tile = chosen = null;
    play.thud(); ui.panel.replaceChildren();
    ui.say(T(`${name(who1)}: ${F(v)}, by ${TILE[n][0]}.`, `${name(who1)}: ${F(v)}, टाइल 1/${n}।`));
    await paint(); if (gone) return; busy = false; player = 1 - player; next();
  }
  async function rival() {
    ui.task(T(`${name(1)}'s turn.`, `${name(1)} की बारी।`)); ui.panel.replaceChildren(); paint();
    await wait(900); if (gone) return;
    const m = rivalMove(L.rival, s, first); first = false; plant(m.v, m.n);
  }

  // No tile fits. The rack ran out; the Line did not.
  function stuck() {
    const lost = player; paint();
    const reason = `${T('Tiles left', 'बची टाइलें')}: ${s.rack.map(n => '1/' + n).join(', ') || T('none', 'कोई नहीं')}.`;
    ui.task(two ? T(`${name(lost)} is stuck. ${name(1 - lost)} wins the round.`, `${name(lost)} के लिए कोई टाइल नहीं बैठती। बाज़ी ${name(1 - lost)} की।`)
      : lost ? T(`${name(1)} is stuck. The round is yours.`, `${name(1)} के लिए कोई टाइल नहीं बैठती। बाज़ी आपकी।`) : T('No tile fits. The round goes to ' + name(1) + '.', `कोई टाइल नहीं बैठती। बाज़ी ${name(1)} की।`));
    ui.say(`${reason} ${T('Is the gap full?', 'क्या जगह भर गई?')}`); if (lost || two) play.win(); else play.no();
    ui.panel.replaceChildren(el('div.row', {}, button(T('Halve the gap', 'बीच से आधा कीजिए'), () => halve(lost), 'go')));
  }
  async function halve(lost) {
    const [a, b] = s.gaps[0], mid = (a + b) / 2;
    const scaled = Number.isInteger(mid) ? F(mid) : strF({ ...toFrac(a + b, 2 * U) });
    flags.push({ v: mid, by: lost }); play.thud();
    const old = F; ui.say(T('The rack ran out. The Line did not.', 'टाइलें ख़त्म हुईं, लाइन नहीं।'));
    s = { gaps: [[a, b]], rack: [] };
    await view.show({ flags: flags.map(f => f), last: mid }, a, b); if (gone) return; void old;
    const chain = [...new Set(flags.map(f => f.v))].sort((x, y) => x - y).map(v => (v === mid ? scaled : F(v))).join(' < ');
    const won = !two && lost === 1; if (won) ui.solved(level);
    const back = !two && lost === 0 ? [...past].reverse().find(p => learnerCanWin(L.rival, p.s)) : null;
    ui.panel.replaceChildren(el('p.sum', {}, chain),
      !two && lost === 0 ? el('div.row', {},
        back ? button(T('Go back to where it was still open', 'वहाँ चलिए, जहाँ तक बाज़ी खुली थी'), () => { s = back.s; flags = [...back.flags]; past = past.slice(0, past.indexOf(back)); player = 0; ui.say(T('It was still open here.', 'यहाँ तक बाज़ी खुली थी।')); next(); }, 'go')
          : button(T('Going first loses here. Swap?', 'यहाँ पहले चलने वाला हारता है। बारी बदलें?'), () => { fresh(); begin(1); }, 'go'),
        button(T('Show me the trick', 'चाल दिखाइए'), trick, 'act')) : '',
      el('div.row', {}, button(T('Play again', 'फिर खेलिए'), two ? () => { fresh(); } : fresh, won ? 'quiet' : 'act'),
        won && level < LEVELS.length ? button(T('Next level', 'अगला स्तर'), () => onLevel(level + 1), 'go') : ''));
    if (began === 0 && L.starts === 'ask' && won) ui.say(T('The rack ran out. The Line did not. And you won from the harder side.', 'टाइलें ख़त्म हुईं, लाइन नहीं। और आप मुश्किल तरफ़ से जीते।'));
  }
  function trick() {
    const end = flags[flags.length - 2].v, others = flags.slice(0, -1).map(f => f.v), below = Math.max(...others.filter(v => v < end)), above = Math.min(...others.filter(v => v > end));
    const used = flags.length - 3, left = lastRack();
    const bits = left.map(n => { const step = U / n, k = Math.floor(below / step); return T(`${TILE[n][0]} go from ${F(k * step)} to ${F(Math.ceil(above / step) * step)}`, `1/${n} वाली टाइल ${F(k * step)} से सीधे ${F(Math.ceil(above / step) * step)} पर`); });
    ui.say(T(`${name(1)}'s last flag, ${F(end)}, left two sides, ${F(below)} to ${F(end)} and ${F(end)} to ${F(above)}, where no tile fits. `, `${name(1)} के आख़िरी झंडे ${F(end)} ने दो तरफ़ें छोड़ीं, ${F(below)} से ${F(end)} और ${F(end)} से ${F(above)}, जहाँ कोई टाइल नहीं बैठती। `)
      + (left.length ? T('Tiles left: ', 'बची टाइलें: ') + left.map(n => '1/' + n).join(', ') + '. ' : '')
      + T('Before you plant, count what your flag leaves on both sides.', 'झंडा लगाने से पहले गिनिए: दोनों तरफ़ कौन-सी टाइलें बैठ पाएँगी?')); void bits; void used;
  }
  const lastRack = () => { const p = past[past.length - 1]; return p ? L.rack.filter(n => !usedTiles.has(n)) : L.rack; };
  const usedTiles = new Set();
  fresh();
  return () => { gone = true; ui.stop(); view.dispose(); };
}
const toFrac = (n, d) => { let a = n, b = d; while (b) [a, b] = [b, a % b]; return { n: n / a, d: d / a }; };
