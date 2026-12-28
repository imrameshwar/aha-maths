import { el, icon, T, num, wait, play, get, set } from '../js/core.js';
import { shell, button, hinter } from './shell.js';
import { makeStage, makePakka, makeGoat } from '../js/stage.js';
import { LEVELS, KINDS, SACKS, floorOf, move, asSum, reach, things } from '../js/cage-rules.js';

const INFO = {   // drawing, name, short effect
  b: ['balloon', ['Balloon', 'गुब्बारा'], ['up 1', '1 ऊपर']],
  s: ['stone', ['Stone', 'पत्थर'], ['down 1', '1 नीचे']],
  pair: ['pair', ['Tied pair', 'बँधी जोड़ी'], ['1 balloon + 1 stone', '1 गुब्बारा + 1 पत्थर']],
  bag1: ['bag', ['Bag of 1 stone', '1 पत्थर की थैली'], ['down 1', '1 नीचे']],
  bag2: ['bag', ['Bag of 2 stones', '2 पत्थर की थैली'], ['down 2', '2 नीचे']],
  bag3: ['bag', ['Bag of 3 stones', '3 पत्थर की थैली'], ['down 3', '3 नीचे']],
  bag5: ['bag', ['Bag of 5 stones', '5 पत्थर की थैली'], ['down 5', '5 नीचे']],
  bunch3: ['bunch', ['Bunch of 3 balloons', '3 गुब्बारों का गुच्छा'], ['up 3', '3 ऊपर']],
  small: ['bag', ['Small sealed sack', 'छोटी बंद बोरी'], ['how many stones?', 'कितने पत्थर?']],
  big: ['bag', ['Big sealed sack', 'बड़ी बंद बोरी'], ['how many stones?', 'कितने पत्थर?']],
};
const BALL = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e4573d"/><path d="M${x} ${y + r}v${26 - y - r + 4}" stroke="#d9cfae" stroke-width="1.4"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 5}" fill="#ffd9c9"/>`;
const ROCK = (x, y, s) => `<path d="M${x - s} ${y + s * 0.6}L${x - s * 0.7} ${y - s * 0.6}L${x + s * 0.2} ${y - s}L${x + s} ${y - s * 0.1}L${x + s * 0.7} ${y + s * 0.8}Z" fill="#93a5a0"/><path d="M${x - s * 0.7} ${y - s * 0.6}L${x + s * 0.2} ${y - s}L${x} ${y}Z" fill="#bccac4"/>`;
const ART = {
  balloon: BALL(16, 11, 9), stone: ROCK(16, 17, 11), pair: BALL(11, 9, 7) + ROCK(21, 23, 7),
  bag: '<path d="M8 13q8-5 16 0q7 15-8 16q-15-1-8-16z" fill="#c69a5b"/><path d="M11 5q5 5 10 0l-2 7h-6z" fill="#a97c40"/>',
  bunch: BALL(9, 13, 6) + BALL(23, 13, 6) + BALL(16, 8, 7),
};
const art = k => icon(`<svg viewBox="0 0 32 32">${ART[INFO[k][0]]}</svg>`);
const say2 = p => T(...p);

const TEXT = {
  names: [['Drop', 'नीचे'], ['Empty rack', 'ख़ाली रैक'], ['Old rail', 'पुरानी रेल'], ['Nothing to pull', 'हटाने को कुछ नहीं'], ['The other way', 'उल्टी तरफ़'],
    ['Three doors', 'तीन दरवाज़े'], ['Bags', 'थैलियाँ'], ['Mixed bags', 'मिली-जुली थैलियाँ'], ['Two sacks', 'दो बोरियाँ'], ['Bunches', 'गुच्छे']],
  task: {
    1: [['Take the cage down to door −3.', 'पिंजरे को दरवाज़े −3 तक उतारिए।']],
    2: [['Bring the cage up to door −1. There is nothing left to hang.', 'पिंजरे को दरवाज़े −1 तक ऊपर लाइए। टाँगने को कुछ नहीं बचा।']],
    3: [['Reach door 2 with exactly 4 things on the rail.', 'दरवाज़े 2 तक पहुँचिए। रेल पर ठीक 4 चीज़ें रहें।']],
    4: [['Reach door 5. The box has only tied pairs.', 'दरवाज़े 5 तक पहुँचिए। डिब्बे में सिर्फ़ बँधी जोड़ियाँ हैं।']],
    5: [['Reach door −5. The box has only tied pairs.', 'दरवाज़े −5 तक पहुँचिए। डिब्बे में सिर्फ़ बँधी जोड़ियाँ हैं।']],
    6: [['Three parcels: doors −4, 2 and −1, in any order. Take the shortest trip.', 'तीन पार्सल: दरवाज़े −4, 2 और −1, किसी भी क्रम में। सबसे छोटा रास्ता चुनिए।']],
    7: [['Take the cage down to door −5.', 'पिंजरे को दरवाज़े −5 तक उतारिए।'],
      ['Vahida hangs one more bag: −7. Now reach door −1.', 'वहीदा ने एक थैली और टाँग दी: −7। अब दरवाज़े −1 तक पहुँचिए।'],
      ['One bag, one stone. Reach door 0.', 'एक थैली, एक पत्थर। दरवाज़े 0 तक पहुँचिए।']],
    8: [['Bring the cage up to door −1.', 'पिंजरे को दरवाज़े −1 तक ऊपर लाइए।']],
    9: [['Pull off the small sack and see where the cage stops.', 'छोटी बोरी हटाइए और देखिए, पिंजरा कहाँ रुकता है।'],
      ['The small sack is back on. Pull off the big one, and chalk where the cage will stop.', 'छोटी बोरी फिर टँग गई। अब बड़ी हटाइए, और चॉक से बताइए, पिंजरा कहाँ रुकेगा।']],
    10: [['Reach door −1.', 'दरवाज़े −1 तक पहुँचिए।']],
  },
  hints: {
    1: [['Each stone takes the cage down one floor.', 'हर पत्थर पिंजरे को एक मंज़िल नीचे ले जाता है।'], ['From 1 down to −3: count the floors.', '1 से −3 तक कितनी मंज़िलें हैं, गिनिए।'], ['Four floors down, so hang 4 stones.', 'चार मंज़िल नीचे, इसलिए 4 पत्थर टाँगिए।']],
    2: [['Nothing to hang. But something can come off.', 'टाँगने को कुछ नहीं। पर कुछ हट तो सकता है।'], ['A stone is pulling down. What happens when it goes?', 'पत्थर नीचे खींच रहा है। वह हटे तो क्या होगा?'], ['Up 3 floors: pull off 3 stones.', '3 मंज़िल ऊपर: 3 पत्थर हटाइए।']],
    3: [['Four things, and 2 more balloons than stones.', 'चार चीज़ें, और गुब्बारे पत्थरों से 2 ज़्यादा।'], ['3 balloons and 1 stone.', '3 गुब्बारे और 1 पत्थर।'], ['Hang 1 balloon, pull off 2 stones.', '1 गुब्बारा टाँगिए, 2 पत्थर हटाइए।']],
    4: [['Hang one pair. Does the cage move?', 'एक जोड़ी टाँगिए। पिंजरा हिला?'], ['A pair adds nothing, but it brings a stone you can pull off.', 'जोड़ी से मंज़िल नहीं बदलती, पर हटाने को एक पत्थर मिल जाता है।'], ['Hang 2 pairs, then pull off 2 stones.', '2 जोड़ियाँ टाँगिए, फिर 2 पत्थर हटाइए।']],
    5: [['A pair brings a stone, and also a balloon.', 'जोड़ी में पत्थर भी है और गुब्बारा भी।'], ['Pulling off a balloon takes the cage down.', 'गुब्बारा हटे, तो पिंजरा नीचे जाता है।'], ['Hang 2 pairs, then pull off 2 balloons.', '2 जोड़ियाँ टाँगिए, फिर 2 गुब्बारे हटाइए।']],
    6: [['The box has stones only. Which trip will cost you stones?', 'डिब्बे में सिर्फ़ पत्थर हैं। किस तरफ़ जाने में पत्थर लगेंगे?'], ['Go up first, while there are stones to pull off.', 'पहले ऊपर जाइए, जब तक हटाने को पत्थर हैं।'], ['Order: 2, then −1, then −4.', 'क्रम: 2, फिर −1, फिर −4।']],
    7: [['−3: three bags. −2: each bag pulls down 2.', '−3: तीन थैलियाँ। −2: हर थैली 2 नीचे खींचती है।'], ['How many bags make 6 floors?', '6 मंज़िल के लिए कितनी थैलियाँ चाहिए?'], ['Three bags. Going down, hang them. Going up, pull them off.', 'तीन थैलियाँ। नीचे जाना हो तो टाँगिए, ऊपर आना हो तो हटाइए।']],
    8: [['How many floors up is it from −8 to −1?', '−8 से −1 तक कितनी मंज़िल ऊपर जाना है?'], ['Seven. Make 7 from 2s and 3s.', 'सात। 2 और 3 से 7 बनाइए।'], ['2 + 2 + 3: pull off two small bags and one big one.', '2 + 2 + 3: दो छोटी थैलियाँ और एक बड़ी हटाइए।']],
    9: [['How far did the cage rise when the small sack came off?', 'छोटी बोरी हटने पर पिंजरा कितना ऊपर गया?'], ['That is the number of stones in it. What must the big one hold?', 'उसमें उतने ही पत्थर हैं। तो बड़ी में कितने होंगे?'], ['Balloons, less the stones in the small sack: that is the floor.', 'गुब्बारों में से छोटी बोरी के पत्थर घटाइए: वही मंज़िल।']],
    10: [['Up in 3s, down in 5s.', 'ऊपर 3-3, नीचे 5-5।'], ['5 floors down, 10 floors down, 15 floors down: which is one more than a jump of 3s?', '5, 10 या 15 नीचे: इनमें से कौन 3 के पहाड़े से ठीक 1 ज़्यादा है?'], ['3 bunches up (9), 2 bags down (10).', '3 गुच्छे ऊपर (9), 2 थैलियाँ नीचे (10)।']],
  },
};

// ---- the picture, in 3D ----
const H = 2;
async function view3d(host, lo, hi) {
  const S = await makeStage(host, { fov: 30, fog: [26, 60] });
  if (!S) return null;
  const { T: G, scene, camera, mesh, mat, box, glow, label } = S;
  const upper = mat(0x2f6a63), lower = mat(0x1b4143), rock = mat(0x173233), beam = mat(0x8a5a35);
  const doors = new Map();
  for (let f = lo - 2; f <= hi + 2; f++) {
    const y = f * H, real = f >= lo && f <= hi;
    mesh(box(9, H - 0.1, 0.4), f >= 0 ? upper : lower, 0, y + H / 2, -1.6);
    mesh(box(9, 0.1, 0.9), rock, 0, y, -1.4);
    if (!real) continue;
    const g = new G.Group(); g.position.set(2.35, y, -1.3); scene.add(g);
    mesh(box(1.16, 1.5, 0.12), beam, 0, 0.8, 0, g);
    const leaf = new G.Group(); leaf.position.set(-0.48, 0, 0.1); g.add(leaf);
    const face = mesh(box(0.96, 1.34, 0.08), mat(0x24494a), 0.48, 0.74, 0, leaf);
    const no = label(num(f), { size: 0.95, x: 3.55, y: y + 0.85, z: -1 });
    doors.set(f, { leaf, face, no });
  }
  // ground level, where 0 is
  mesh(box(9.4, 0.16, 1.4), mat(0xe9c46a), 0, 0, -1.3);
  for (const x of [-1.35, 1.35]) mesh(box(0.1, (hi - lo + 6) * H, 0.1), beam, x, (hi + lo) / 2 * H, -0.9);

  const cage = new G.Group(); scene.add(cage);
  const iron = mat(0xe9e0c8);
  for (const x of [-0.85, 0.85]) for (const z of [-0.45, 0.45]) mesh(box(0.07, 1.6, 0.07), iron, x, 0.86, z, cage);
  for (const y of [0.05, 1.68]) mesh(box(1.84, 0.1, 1.04), iron, 0, y, 0, cage);
  const pakka = makePakka(S); pakka.scale.setScalar(0.86); pakka.position.y = 0.1; cage.add(pakka);
  const load = new G.Group(); cage.add(load);
  const goat = makeGoat(S); goat.scale.setScalar(0.62); goat.position.set(-2.9, 0.08, -0.7); scene.add(goat);

  const red = mat(0xe4573d), stone = mat(0x9fb0aa), sack = mat(0xc69a5b), cord = mat(0xd9cfae), sealed = mat(0xa8763c);
  const ball = new G.SphereGeometry(0.3, 12, 9), pebble = new G.DodecahedronGeometry(0.26);
  const floaters = [];
  let floor = 0;
  function draw(rail) {
    S.clear(load); floaters.length = 0;
    const up = [], down = [];
    for (const [k, n] of Object.entries(rail)) for (let i = 0; i < n; i++) (weighUp(k) ? up : down).push(k);
    const place = (list, dir) => list.forEach((k, i) => {
      const per = 5, row = Math.floor(i / per), inRow = Math.min(per, list.length - row * per);
      const x = (i % per - (inRow - 1) / 2) * 0.62, y = dir > 0 ? 2.35 + row * 0.62 : -0.42 - row * 0.62;
      const g = new G.Group(); g.position.set(x, y, 0.3 - row * 0.12); g.userData.kind = k; load.add(g);
      if (dir > 0) {
        if (k === 'bunch3') for (const [a, b] of [[-0.17, 0], [0.17, 0], [0, 0.22]]) mesh(ball.clone(), red.clone(), a, b, 0, g).scale.setScalar(0.68);
        else mesh(ball.clone(), red.clone(), 0, 0, 0, g).scale.y = 1.12;
        mesh(new G.CylinderGeometry(0.012, 0.012, y - 1.95, 4), cord.clone(), 0, -(y - 1.95) / 2 - 0.26, 0, g);
        floaters.push([g, y, i]);
      } else {
        mesh(new G.CylinderGeometry(0.012, 0.012, -y, 4), cord.clone(), 0, -y / 2, 0, g);
        if (k === 's') mesh(pebble.clone(), stone.clone(), 0, 0, 0, g).rotation.set(i, i * 2, 0);
        else {
          const b = mesh(new G.SphereGeometry(k === 'big' ? 0.38 : 0.29, 8, 7), (KINDS[k].sealed ? sealed : sack).clone(), 0, -0.06, 0, g);
          b.scale.set(1, 1.12, 0.9);
          label(KINDS[k].sealed ? '?' : String(KINDS[k].group), { size: 0.42, color: '#2b1c0c', parent: g, y: -0.08, z: 0.4 });
        }
      }
    });
    place(up, 1); place(down, -1);
    S.redraw();
  }
  const weighUp = k => k === 'b' || k === 'bunch3';
  S.idle(t => {
    for (const [g, y, i] of floaters) g.position.y = y + Math.sin(t * 1.7 + i) * 0.035;
    goat.userData.head.rotation.z = Math.sin(t * 0.8) * 0.12;
  });
  S.fit(a => { camera.position.z = Math.max(19, 17.5 / Math.max(a, 0.4) * 0.92); });
  const look = f => { cage.position.y = f * H; camera.position.y = f * H + 1; camera.position.x = 0.45; };
  look(0);
  S.onTap(ray => {
    let hit = ray.intersectObjects(load.children, true)[0]?.object;
    while (hit && !hit.userData.kind) hit = hit.parent;
    if (hit) api.tapped?.(hit.userData.kind);
  });
  const api = {
    set(rail, f, lit = [], given = []) {
      floor = f; look(f); draw(rail);
      for (const [n, d] of doors) {
        const on = lit.includes(n), ok = given.includes(n);
        d.face.material.dispose(); d.face.material = on && !ok ? glow(0xffd873) : mat(ok ? 0x3f8f6b : 0x24494a);
        d.leaf.rotation.y = 0;
      }
      S.redraw();
    },
    load: draw,
    async go(to) {
      const from = floor, n = Math.abs(to - from); floor = to;
      let last = from;
      await S.tween(260 + 330 * n, k => {
        const f = from + (to - from) * k; look(f);
        cage.rotation.z = Math.sin(k * Math.PI * n) * 0.035;
        pakka.userData.arm.rotation.z = Math.sin(k * 9) * 0.5;
        if (Math.round(f) !== last) { last = Math.round(f); play.clunk(); }
      });
      const d = doors.get(to);
      if (d) await S.tween(300, k => { d.leaf.rotation.y = -1.5 * k; });
    },
    dispose: S.dispose,
  };
  return api;
}

// ---- the picture, flat ----
function viewFlat(host, lo, hi) {
  const box = el('div.flat'); host.append(box);
  let rail = {}, floor = 0, lit = [], given = [], open = null;
  const draw = () => {
    const W = 360, R = 30, n = 9, top = Math.min(Math.max(floor + 4, lo + n - 1), hi + 1);
    const y = f => (top - f) * R + 6;
    let s = '';
    for (let f = top; f > top - n; f--) {
      s += `<rect x="0" y="${y(f)}" width="${W}" height="${R - 2}" fill="${f >= 0 ? '#2f6a63' : '#1b4143'}"/>`;
      if (f < lo || f > hi) continue;
      const on = lit.includes(f) && !given.includes(f);
      s += `<rect x="236" y="${y(f) + 3}" width="20" height="${R - 6}" fill="${on ? '#ffd873' : given.includes(f) ? '#3f8f6b' : '#143133'}"/>${open === f ? `<path d="M236 ${y(f) + 3}l-9 4v${R - 8}l9-2z" fill="#8a5a35"/>` : ''}
        <text x="292" y="${y(f) + 21}" fill="#f6f1e1" font-size="19" text-anchor="middle">${num(f)}</text>`;
    }
    s += `<rect x="0" y="${y(0) + R - 3}" width="${W}" height="3" fill="#e9c46a"/>`;
    s += `<rect x="112" y="${y(floor) + 1}" width="66" height="${R - 4}" fill="none" stroke="#f3e6cb" stroke-width="3"/><rect x="134" y="${y(floor) + 7}" width="22" height="${R - 11}" fill="#d9603f"/>`;
    const list = Object.entries(rail).flatMap(([k, c]) => Array(c).fill(k));
    const parts = [list.filter(k => k === 'b' || k === 'bunch3'), list.filter(k => k !== 'b' && k !== 'bunch3')];
    parts.forEach((p, side) => p.forEach((k, i) => {
      s += `<g data-kind="${k}" transform="translate(${6 + side * 50 + (i % 2) * 22} ${14 + Math.floor(i / 2) * 30}) scale(.78)">${ART[INFO[k][0]]}${KINDS[k].group || KINDS[k].sealed ? `<text x="16" y="25" font-size="14" text-anchor="middle" fill="#20140a">${KINDS[k].group || '?'}</text>` : ''}</g>`;
    }));
    box.innerHTML = `<svg viewBox="0 0 ${W} ${n * R + 10}" role="img">${s}</svg>`;
  };
  box.onclick = e => { const k = e.target.closest('[data-kind]')?.dataset.kind; if (k) api.tapped?.(k); };
  const api = {
    set(r, f, l = [], g = []) { rail = r; floor = f; lit = l; given = g; open = null; draw(); },
    load(r) { rail = r; draw(); },
    async go(to) { while (floor !== to) { floor += Math.sign(to - floor); draw(); play.clunk(); await wait(230); } open = to; draw(); },
    dispose: () => box.remove(),
  };
  return api;
}

// ---- the game ----
export default async function cage(root, { level, onLevel }) {
  const L = LEVELS[level - 1];
  const ui = shell(root, { id: 'cage', title: T('The Cage', 'पिंजरा'), count: LEVELS.length, level, names: TEXT.names.map(say2), onLevel });
  let turn = get('cage-sacks', 0), sacks = SACKS[turn % SACKS.length];
  let stageNo = 0, st, state, from, plan, given, trip, view, gone = false, busy = false, misses = 0, history = [], used = 0;
  const span = () => {
    const all = L.stages.map(s => reach({ ...s, rail: rail(s) }, sacks));
    return [Math.min(...all.map(x => x[0])), Math.max(...all.map(x => x[1]))];
  };
  const rail = s => (L.sacks ? { ...s.rail, b: sacks.b } : { ...s.rail });
  const [lo, hi] = L.sacks ? [-6, 5] : span();
  view = await view3d(ui.stage, lo, hi) || viewFlat(ui.stage, lo, hi);
  if (gone) return;
  const hints = hinter(ui, TEXT.hints[level].map(say2));

  function begin(n, note) {
    stageNo = n; st = L.stages[n]; state = { rail: rail(st), box: { ...st.box } };
    from = floorOf(state.rail, sacks); plan = []; given = []; trip = 0; used = 0;
    view.set(state.rail, from, st.doors || [], given);
    ui.task(say2(TEXT.task[level][n]));
    ui.say(note || '');
    controls();
  }
  const count = (k, where) => state[where][k] || 0;
  const undoList = [];

  function act(op, kind) {
    if (busy) return;
    const next = move(state, op, kind); if (!next) return;
    undoList.push(state); state = next; plan.push({ op, kind });
    if (op === 'hang' && kind !== 's' && !kind.startsWith('bag')) play.squeak(); else play.thud();
    view.load(state.rail); controls();
  }
  view.tapped = k => { if (st.pull.includes(k)) act('pull', k); };

  function controls() {
    const kinds = [...new Set([...Object.keys(state.rail).filter(k => state.rail[k] || st.pull.includes(k) || st.box[k]), ...Object.keys(st.box)])];
    const rows = kinds.map(k => {
      const on = count(k, 'rail'), left = count(k, 'box'), name = say2(INFO[k][1]);
      return el('div.thing', {}, art(k), el('div.name', {}, el('b', {}, name), el('small', {}, say2(INFO[k][2]))),
        st.pull.includes(k) ? button(T('Pull off', 'हटाइए'), () => act('pull', k), 'act', { disabled: !on, ariaLabel: `${T('Pull off', 'हटाइए')}: ${name}` }) : el('span'),
        k === 'pair' ? el('span.count') : el('span.count', { title: T('on the rail', 'रेल पर') }, String(on)),
        k in st.box ? button(T('Hang', 'टाँगिए'), () => act('hang', k), 'act', { disabled: !left, ariaLabel: `${T('Hang', 'टाँगिए')}: ${name}` }) : el('span'));
    });
    ui.panel.replaceChildren(
      el('p.now', {}, `${T('Cage at', 'पिंजरा')} ${num(from)}`, plan.length ? el('span', {}, ` · ${T('moves planned', 'सोची हुई चालें')}: ${plan.length}`) : ''),
      el('div.things', {}, rows),
      el('div.row', {},
        button(T('Undo', 'वापस'), () => { state = undoList.pop(); plan.pop(); view.load(state.rail); controls(); }, 'quiet', { disabled: !plan.length }),
        hints, button(T('Start again', 'फिर से'), () => begin(stageNo), 'quiet'),
        button(T('Go', 'चलाइए'), chalk, 'go', { disabled: !plan.length })));
  }

  // First say where it will stop; only then does the brake come off.
  function chalk() {
    if (st.watch) return run(null);
    const pad = el('div.pad', {});
    for (let f = lo; f <= hi; f++) pad.append(button(num(f), () => run(f), f === 0 ? 'zero' : ''));
    ui.panel.replaceChildren(el('p.now', {}, T('Chalk the door where it will stop.', 'चॉक से निशान लगाइए: यह किस दरवाज़े पर रुकेगा?')), pad,
      el('div.row', {}, button(T('Back', 'पीछे'), controls, 'quiet')));
  }

  async function run(mark) {
    if (busy) return; busy = true;
    ui.panel.replaceChildren(el('p.now', {}, mark === null ? '…' : `${T('Your chalk', 'आपका निशान')}: ${num(mark)}`));
    const to = floorOf(state.rail, sacks), sum = asSum(from, plan, to, sacks), moves = plan;
    history.push(sum); trip += Math.abs(to - from); used += plan.length;
    await view.go(to); if (gone) return;
    from = to; plan = []; undoList.length = 0; busy = false;
    const right = mark === null || mark === to;
    const chalked = right ? '' : ' ' + T(`You chalked ${num(mark)}; it stopped at ${num(to)}.`, `आपने ${num(mark)} लिखा था; पिंजरा ${num(to)} पर रुका।`);

    if (st.watch) { await wait(900); if (!gone) { history = [T(`Small sack off: the cage stopped at ${num(to)}.`, `छोटी बोरी हटी: पिंजरा ${num(to)} पर रुका।`)]; begin(1, history[0]); } return; }
    if (st.predict) {
      if (right) return finish(sum);
      set('cage-sacks', ++turn); sacks = SACKS[turn % SACKS.length]; play.no();
      return begin(0, chalked.trim() + ' ' + T('Here are two new sacks.', 'लीजिए, दो नई बोरियाँ।'));
    }
    if (st.trip) {
      if (st.doors.includes(to) && !given.includes(to)) { given.push(to); play.win(); }
      view.set(state.rail, to, st.doors, given);
      if (given.length === st.doors.length) return finish(sum);
      controls();
      return ui.say(given.includes(to) ? T(`Parcel delivered at ${num(to)}. Floors so far: ${trip}.`, `${num(to)} पर पार्सल पहुँच गया। अब तक ${trip} मंज़िलें।`) + chalked : elsewhere(to) + chalked);
    }
    const arrived = to === st.doors[0];
    if (arrived && (!st.exactly || things(state.rail) === st.exactly)) return finish(sum, chalked, moves);
    if (st.bonus === to) { play.win(); controls(); return ui.say(T('Door 1: Vahida\'s secret swing! Bonus found. Now for −1.', 'दरवाज़ा 1: वहीदा का छुपा झूला! बोनस मिल गया। अब −1 की बारी।')); }
    play.no(); misses++; controls();
    if (arrived) ui.say(T(`Right door, but ${things(state.rail)} things are on the rail. It must be exactly 4.`, `दरवाज़ा सही है, पर रेल पर ${things(state.rail)} चीज़ें हैं। ठीक 4 चाहिए।`) + chalked);
    else ui.say(elsewhere(to) + chalked + ' ' + T('Carry on from here, or start again.', 'यहीं से आगे बढ़िए, या फिर से शुरू कीजिए।'));
    if (L.autoHint && misses < 4) setTimeout(() => !gone && !busy && hints.click(), calmDelay);
  }
  const calmDelay = 2600;
  const elsewhere = f => (f === -4 ? T('Door −4: Pakka\'s 61 lost umbrellas.', 'दरवाज़ा −4: पक्का की 61 खोई छतरियाँ।')
    : f === 1 ? T('Door 1: Vahida\'s secret swing.', 'दरवाज़ा 1: वहीदा का छुपा झूला।')
      : T(`Door ${num(f)}. Not the lit one.`, `दरवाज़ा ${num(f)}। रोशनी वाला यह नहीं है।`));

  function finish(sum, chalked = '') {
    play.win();
    if (stageNo < L.stages.length - 1) {
      ui.panel.replaceChildren(el('p.sum', {}, sum), el('div.row', {}, button(T('Next', 'आगे'), () => begin(stageNo + 1), 'go')));
      ui.say(T('The door opens.', 'दरवाज़ा खुल गया।') + chalked); return;
    }
    ui.solved(level);
    ui.task(T('You got there.', 'आप पहुँच गए।'));
    const dare = st.trip ? (trip > st.trip ? T(`${trip} floors. It can be done in ${st.trip}.`, `${trip} मंज़िलें लगीं। ${st.trip} में भी हो सकता है।`) : T(`${trip} floors: nobody can do it in fewer.`, `${trip} मंज़िलें: इससे कम में हो ही नहीं सकता।`))
      : st.fewest && used > st.fewest ? T(`${used} moves. It can be done in ${st.fewest}.`, `${used} चालें लगीं। ${st.fewest} में भी हो सकता है।`) : '';
    ui.say([WHY[level] ? say2(WHY[level]) : '', dare].filter(Boolean).join(' ') + chalked);
    ui.panel.replaceChildren(
      el('p.now', {}, T('Your moves, written as sums:', 'आपकी चालें, हिसाब में:')), ...history.map(h => el('p.sum', {}, h)),
      el('div.row', {}, button(T('Play again', 'फिर खेलिए'), () => { history = []; begin(0); }, 'quiet'),
        level < LEVELS.length ? button(T('Next level', 'अगला स्तर'), () => onLevel(level + 1), 'go') : el('a.go', { href: '#games' }, T('All games', 'सारे खेल'))));
  }
  begin(0);
  return () => { gone = true; ui.stop(); view.dispose(); };
}
const WHY = {
  1: ['Stones on: down.', 'पत्थर जोड़े: नीचे।'],
  2: ['The stones were pulling down. Take them away, and the cage rises.', 'पत्थर नीचे खींच रहे थे। वे हटे, तो पिंजरा ऊपर।'],
  4: ['A pair changes nothing, but it gives you a stone to take away.', 'जोड़ी से मंज़िल नहीं बदलती, पर हटाने को पत्थर मिल जाता है।'],
  5: ['Taking a balloon away does what adding a stone does.', 'गुब्बारा हटाना, पत्थर जोड़ने जैसा ही काम करता है।'],
  7: ['Three bags off, and each one pulled down 2: up 6. One bag of one stone off: up 1.', 'तीन थैलियाँ हटीं, हर एक 2 नीचे खींचती थी: 6 ऊपर। 1 पत्थर की 1 थैली हटी: 1 ऊपर।'],
  9: ['You found what was inside without opening it.', 'आपने बोरी खोले बिना जान लिया कि अंदर कितने पत्थर हैं।'],
};
