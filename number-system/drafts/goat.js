import { el, T, wait, play, strF, addF } from '../js/core.js';
import { shell, button, hinter } from './shell.js';
import { makeStage, makeGoat, makePakka } from '../js/stage.js';
import { LEVELS, pieces, fits, total, judge, glue, nothingLeftToGlue } from '../js/goat-rules.js';

const say2 = p => T(...p);
const NAMES = [['Warm-up', 'शुरुआत'], ['Pick two', 'दो चुनिए'], ['Shut crates', 'बंद पेटियाँ'], ["Goat's snack", 'बकरी का नाश्ता'], ['Two ways', 'दो तरीक़े'],
  ['Glue back', 'फिर से चिपकाइए'], ['One glue', 'एक ही बार गोंद'], ['Two gaps', 'दो खाइयाँ'], ['One metre', 'एक मीटर'], ['She ate the third', 'तिहाई खा गई']];
const TASK = {
  1: ['Bridge a gap of 1/2 m. Pick planks, then set CUT so they all fit.', '1/2 मीटर की खाई पर पुल बनाइए। तख़्ते चुनिए, फिर ऐसी काट रखिए कि सब बैठ जाएँ।'],
  2: ['Bridge a gap of 3/4 m.', '3/4 मीटर की खाई पर पुल बनाइए।'],
  3: ['The gap is 11/12 m. The crates open only on the right CUT. Which numbers do 3 and 4 both divide?', 'खाई 11/12 मीटर की है। पेटियाँ सही काट पर ही खुलेंगी। 3 और 4, दोनों किन संख्याओं को बाँटते हैं?'],
  4: ['The plank is 5/6 m, too long for a gap of 7/12 m. Saw off whole pieces. Baaki will help.', 'तख़्ता 5/6 मीटर का है, खाई 7/12 मीटर की। पूरे-पूरे टुकड़े काटकर हटाइए। बाक़ी मदद करेगी।'],
  5: ['Bridge 3/4 m in two different ways.', '3/4 मीटर का पुल दो अलग तरीक़ों से बनाइए।'],
  6: ['This bridge is 6 pieces of 1/8 m, but only 4 bolts are left. Glue equal groups.', 'यह पुल 1/8 मीटर के 6 टुकड़ों का है, पर बोल्ट सिर्फ़ 4 बचे हैं। बराबर समूह बनाकर चिपकाइए।'],
  7: ['12 pieces of 1/18 m, and glue for one go. Make as few pieces as possible.', '1/18 मीटर के 12 टुकड़े, और गोंद बस एक बार का। टुकड़े कम से कम कर दीजिए।'],
  8: ['Two gaps, 2/3 m and 7/12 m. Both bridges must stand at once.', 'दो खाइयाँ, 2/3 मीटर और 7/12 मीटर। दोनों पुल एक साथ खड़े रहें।'],
  9: ['Bridge 1 m with exactly three planks.', 'ठीक तीन तख़्तों से 1 मीटर का पुल बनाइए।'],
  10: ['Baaki has eaten the 1/3 plank. Bridge 1 m without it.', 'बाक़ी 1/3 वाला तख़्ता खा गई। उसके बिना 1 मीटर का पुल बनाइए।'],
};
const HINTS = {
  1: [['How many quarters make a half?', 'आधे में कितने चौथाई?'], ['CUT 4 fits every plank here.', 'काट 4 यहाँ हर तख़्ते पर बैठती है।'], ['Two planks of 1/4, CUT 4.', '1/4 के दो तख़्ते, काट 4।']],
  2: [['Think of 3/4 as quarters: how many?', '3/4 में कितने चौथाई हैं?'], ['A half is 2 quarters.', 'आधा यानी 2 चौथाई।'], ['1/2 and 1/4, CUT 4.', '1/2 और 1/4, काट 4।']],
  3: [['List: 3, 6, 9, 12… and 4, 8, 12…', 'लिखिए: 3, 6, 9, 12… और 4, 8, 12…'], ['CUT 12 opens both. Now you need 11 pieces.', 'काट 12 से दोनों खुलती हैं। अब 11 टुकड़े चाहिए।'], ['2/3 is 8 pieces and 1/4 is 3: together 11.', '2/3 यानी 8 टुकड़े, 1/4 यानी 3: मिलकर 11।']],
  4: [['The CUT must fit the plank and the gap.', 'काट तख़्ते पर भी बैठे और खाई पर भी।'], ['CUT 12: the plank is 10 pieces, the gap is 7.', 'काट 12: तख़्ता 10 टुकड़े, खाई 7।'], ['CUT 12, then saw off 3 pieces.', 'काट 12, फिर 3 टुकड़े काट दीजिए।']],
  5: [['One way uses two planks, the other uses three.', 'एक तरीक़े में दो तख़्ते लगते हैं, दूसरे में तीन।'], ['CUT 4 gives the first. CUT 12 opens more crates.', 'काट 4 से पहला तरीक़ा। काट 12 से और पेटियाँ खुलती हैं।'], ['1/2 + 1/4, and 1/3 + 1/4 + 1/6.', '1/2 + 1/4, और 1/3 + 1/4 + 1/6।']],
  6: [['The group must divide both 6 and 8.', 'समूह 6 और 8, दोनों को पूरा बाँटे।'], ['Try groups of 2.', '2-2 के समूह आज़माइए।'], ['Groups of 2: 6/8 becomes 3/4.', '2-2 के समूह: 6/8 बना 3/4।']],
  7: [['Only one go: find the largest group that divides 12 and 18.', 'एक ही मौक़ा: वह सबसे बड़ा समूह ढूँढिए जो 12 और 18, दोनों को बाँटे।'], ['12: 1, 2, 3, 4, 6, 12. 18: 1, 2, 3, 6, 9, 18.', '12: 1, 2, 3, 4, 6, 12। 18: 1, 2, 3, 6, 9, 18।'], ['Groups of 6: 12/18 becomes 2/3.', '6-6 के समूह: 12/18 बना 2/3।']],
  8: [['A plank used on one bridge is missing from the other.', 'एक पुल में लगा तख़्ता दूसरे के लिए नहीं बचता।'], ['7/12 needs CUT 12. Which two planks make 7 twelfths?', '7/12 के लिए काट 12। कौन-से दो तख़्ते 7 बारहवें बनाते हैं?'], ['1/3 + 1/4 there, and 1/2 + 1/6 on the other.', 'वहाँ 1/3 + 1/4, और दूसरे पर 1/2 + 1/6।']],
  9: [['Start with the longest plank. How much is left?', 'सबसे लंबे तख़्ते से शुरू कीजिए। कितना बचा?'], ['CUT 6: you need 6 pieces.', 'काट 6: कुल 6 टुकड़े चाहिए।'], ['3 + 2 + 1 pieces: 1/2 + 1/3 + 1/6.', '3 + 2 + 1 टुकड़े: 1/2 + 1/3 + 1/6।']],
  10: [['One third is gone. What makes up its length?', 'तिहाई नहीं रही। उतनी लंबाई किससे बनेगी?'], ['CUT 12: the planks are 6, 3, 2 and 1 pieces.', 'काट 12: तख़्ते 6, 3, 2 और 1 टुकड़े के हैं।'], ['1/2 + 1/4 + 1/6 + 1/12.', '1/2 + 1/4 + 1/6 + 1/12।']],
};
const COLORS = [0xd98e4a, 0xe4b363, 0xc06f43, 0xb98a5e, 0xe39a6b, 0xcfa24f];

// ---- 3D ----  1 metre is M units long
const M = 7;
async function view3d(host) {
  const S = await makeStage(host, { fov: 32, fog: [20, 50] });
  if (!S) return null;
  const { T: G, scene, camera, mesh, mat, box, label } = S;
  const world = new G.Group(), deck = new G.Group(); scene.add(world, deck);
  const goat = makeGoat(S), pakka = makePakka(S); scene.add(goat, pakka);
  const crumbs = new G.Group(); scene.add(crumbs);
  let wide = 1, mid = 0;
  const look = a => {
    const z = Math.max(11, (wide * M + 5) / (2 * Math.tan(Math.PI * 16 / 180) * Math.max(a, 0.5)));
    camera.position.set(mid + 0.6, 3.2 + z * 0.13, z); camera.lookAt(mid, 0.1, 0);
  };
  S.fit(look);
  S.idle(t => { if (!walking) goat.userData.head.rotation.z = Math.sin(t * 0.9) * 0.14; });
  let walking = false, gapW = 1, top = 0;
  const home = () => { goat.position.set(-1.15, 0, 0); goat.rotation.set(0, 0, 0); goat.userData.body.rotation.z = 0; goat.userData.body.position.y = 0; goat.userData.legs.forEach(l => { l.rotation.z = 0; }); };
  return {
    draw({ gap, planks, cut, saw = 0 }) {
      S.clear(world); S.clear(deck); S.clear(crumbs); home();
      gapW = gap.n / gap.d; const len = planks.reduce((a, p) => a + p.n / p.d, 0) - saw;
      top = len; const span = Math.max(gapW, len);
      wide = Math.max(1, span); mid = gapW * M / 2;
      const rock = mat(0x2c5c58), grass = mat(0x6f9a5b), under = mat(0x1a3e40);
      for (const [x, w] of [[-4.5, 9], [gapW * M + 4.5, 9]]) {
        mesh(box(w, 5, 3.4), rock, x, -2.9, 0, world); mesh(box(w, 0.36, 3.5), grass, x, -0.36, 0, world);
      }
      for (let i = 0; i < 5; i++) mesh(new G.DodecahedronGeometry(0.5 + i % 2 * 0.25), under, (i - 2) * gapW * 1.7 + mid, -4.6, -0.6 + i % 3 * 0.6, world);
      const river = mesh(box(gapW * M + 6, 0.1, 9), mat(0x3a8c93), mid, -4.9, 0, world); river.receiveShadow = false;
      label(strF(gap) + (gap.d === 1 ? ' m' : ' m'), { size: 0.62, parent: world, x: mid, y: -1.35, z: 1.6, back: 'rgba(12,38,40,.8)' });
      let x = 0;
      planks.forEach((p, i) => {
        const w = (p.n / p.d - (planks.length === 1 ? saw : 0)) * M; if (w <= 0.001) return;
        mesh(box(w - 0.05, 0.18, 1.5), mat(COLORS[i % COLORS.length]), x + w / 2, -0.09, 0, deck);
        const ok = fits(p, cut), n = ok ? Math.round(w / M * cut) : Math.floor(w / M * cut + 1e-9);
        for (let k = 1; k <= n && cut <= 60; k++) {
          const at = x + k * M / cut; if (k < n || !ok) mesh(box(0.045, 0.02, 1.5), mat(0x3a2413), at, 0.01, 0, deck);
          if (ok) mesh(new G.CylinderGeometry(0.06, 0.06, 0.08, 6), mat(0xf0e7d0), at - M / cut / 2, 0.04, 0.62, deck);
        }
        if (!ok) { const rest = w - n * M / cut; mesh(box(rest, 0.03, 1.52), mat(0xe4573d), x + w - rest / 2, 0.02, 0, deck); }
        label(ok ? `${n}/${cut}` : strF(p), { size: 0.5, parent: deck, x: x + w / 2, y: 0.55, z: 0.9, color: '#fff8e6', back: ok ? 'rgba(32,74,60,.9)' : 'rgba(140,45,28,.92)' });
        x += w;
      });
      pakka.position.set(gapW * M + 2.1, -0.18, -0.4); pakka.rotation.y = -0.5;
      goat.position.y = -0.18; look(camera.aspect); S.redraw();
    },
    // walk one hoof-step per piece, then react
    async walk(result, steps) {
      walking = true;
      S.clear(crumbs);
      const go = async (a, b, ms, hoof) => {
        await S.tween(ms, k => {
          goat.position.x = a + (b - a) * k; goat.position.y = -0.18 + Math.abs(Math.sin(k * Math.PI)) * 0.2;
          goat.userData.legs.forEach((l, i) => { l.rotation.z = Math.sin(k * Math.PI * 2 + (i % 2) * Math.PI) * 0.45; });
        }, k => k); if (hoof) play.hoof();
      };
      await go(-1.15, 0, 420);
      const end = (result < 0 ? top : gapW) * M - (result < 0 ? 0.55 : 0), n = Math.min(steps, 24);
      if (result <= 0) for (let i = 0; i < n; i++) await go(end * i / n, end * (i + 1) / n, Math.max(120, 330 - n * 9), true);
      const b = goat.userData.body;
      if (result === 0) { await go(end, end + 1.2, 380); await S.tween(600, k => { goat.position.y = -0.18 + Math.abs(Math.sin(k * Math.PI * 2)) * 0.6; }); }
      else if (result < 0) {   // looks down, sits
        await S.tween(500, k => { goat.userData.head.rotation.z = -0.8 * k; });
        await S.tween(500, k => { goat.userData.head.rotation.z = -0.8 + 0.9 * k; b.rotation.z = 0.5 * k; b.position.y = -0.24 * k; goat.userData.legs.slice(2).forEach(l => { l.rotation.z = 1.2 * k; }); });
      } else {                 // too long: the queen on the hump
        for (let i = 0; i < n; i++) await go(top * M * i / n * 0.9, top * M * (i + 1) / n * 0.9, 150, true);
        await S.tween(500, k => { goat.rotation.y = -0.9 * k; goat.userData.head.rotation.z = 0.3 * k; });
      }
      walking = false;
    },
    async eat() { walking = true; await S.tween(420, k => { goat.userData.head.rotation.z = -Math.abs(Math.sin(k * Math.PI * 3)) * 0.5; }); walking = false; },
    dispose: S.dispose,
  };
}

// ---- flat ----
function viewFlat(host) {
  const box = el('div.flat'); host.append(box); let last, at = null, pose = '';
  const paint = () => {
    const { gap, planks, cut, saw = 0 } = last, g = gap.n / gap.d, len = planks.reduce((a, p) => a + p.n / p.d, 0) - saw;
    const k = 270 / Math.max(1, g, len), X = 52; let x = X, s = '';
    s += `<rect width="360" height="190" fill="#123536"/><rect y="164" width="360" height="26" fill="#3a8c93"/>`;
    s += `<path d="M0 104h${X}v86H0z M${X + g * k} 104H360v86H${X + g * k}z" fill="#2c5c58"/><path d="M0 100h${X}v8H0z M${X + g * k} 100H360v8H${X + g * k}z" fill="#6f9a5b"/>`;
    planks.forEach((p, i) => {
      const w = (p.n / p.d - (planks.length === 1 ? saw : 0)) * k, ok = fits(p, cut), n = Math.floor(w / k * cut + 1e-6);
      s += `<rect x="${x + 0.7}" y="90" width="${Math.max(w - 1.4, 0)}" height="13" fill="#${COLORS[i % 6].toString(16)}"/>`;
      if (cut <= 60) for (let j = 1; j <= n; j++) if (j < n || !ok) s += `<path d="M${x + j * k / cut} 90v13" stroke="#3a2413" stroke-width="1.5"/>`;
      if (!ok) s += `<rect x="${x + n * k / cut}" y="90" width="${w - n * k / cut}" height="13" fill="#e4573d"/>`;
      s += `<text x="${x + w / 2}" y="${i % 2 ? 66 : 82}" fill="${ok ? '#f6f1e1' : '#ffb59f'}" font-size="13" text-anchor="middle">${ok ? `${Math.round(w / k * cut)}/${cut}` : strF(p)}</text>`; x += w;
    });
    s += `<text x="${X + g * k / 2}" y="140" fill="#f6f1e1" font-size="16" text-anchor="middle">${strF(gap)} m</text>`;
    const gx = at === null ? 24 : X + at * k;
    s += `<g transform="translate(${gx} ${pose === 'sit' ? 80 : 76})" fill="#f4ead6"><rect x="-15" y="0" width="26" height="13" rx="6"/><rect x="8" y="-9" width="12" height="10" rx="3"/><path d="M10-9l-3-8M14-9l-1-8" stroke="#c9a56a" stroke-width="2"/>${pose === 'sit' ? '<rect x="-14" y="10" width="18" height="5"/>' : '<path d="M-10 12v12M-5 12v12M4 12v12M8 12v12" stroke="#f4ead6" stroke-width="3"/>'}</g>`;
    box.innerHTML = `<svg viewBox="0 0 360 190" role="img">${s}</svg>`;
  };
  return {
    draw(o) { last = o; at = null; pose = ''; paint(); },
    async walk(r, steps) {
      const g = last.gap.n / last.gap.d, len = last.planks.reduce((a, p) => a + p.n / p.d, 0) - (last.saw || 0), end = r === 0 ? g + 0.06 : r < 0 ? len - 0.07 : len * 0.85, n = Math.min(steps, 24);
      for (let i = 0; i <= n; i++) { at = end * i / n; paint(); play.hoof(); await wait(140); }
      pose = r < 0 ? 'sit' : ''; paint(); await wait(300);
    },
    eat: () => wait(150), dispose: () => box.remove(),
  };
}

export default async function goat(root, { level, onLevel }) {
  const L = LEVELS[level - 1];
  const ui = shell(root, { id: 'goat', title: T('Goat Bridge', 'बकरी का पुल'), count: LEVELS.length, level, names: NAMES.map(say2), onLevel });
  const view = await view3d(ui.stage) || viewFlat(ui.stage);
  let gone = false, busy = false;
  const hints = hinter(ui, HINTS[level].map(say2));
  ui.task(say2(TASK[level])); ui.say('');

  const doneRow = again => el('div.row', {}, button(T('Play again', 'फिर खेलिए'), again, 'quiet'),
    level < LEVELS.length ? button(T('Next level', 'अगला स्तर'), () => onLevel(level + 1), 'go') : el('a.go', { href: '#games' }, T('All games', 'सारे खेल')));
  function win(sums, note, again) {
    play.win(); ui.solved(level);
    ui.task(T('Baaki is across.', 'बाक़ी पार पहुँच गई।')); ui.say(note || '');
    ui.panel.replaceChildren(el('p.now', {}, T('Your bridge, written as a sum:', 'आपका पुल, हिसाब में:')), ...sums.map(s => el('p.sum', {}, s)), doneRow(again));
  }
  const dial = (get, set, max) => {
    const out = el('output', {}, String(get()));
    const input = el('input', { type: 'range', min: 1, max, value: get(), ariaLabel: T('CUT: equal pieces in 1 metre', 'काट: 1 मीटर में बराबर टुकड़े'), oninput() { turn(+input.value); } });
    const turn = v => { v = Math.max(1, Math.min(max, v)); if (v === get()) return; input.value = v; out.textContent = v; play.clunk(); set(v); };
    return el('div.dial', {}, el('div.name', {}, el('b', {}, T('CUT', 'काट')), el('small', {}, T('pieces in 1 m', '1 मीटर में टुकड़े'))),
      button('−', () => turn(get() - 1), 'step', { ariaLabel: T('Fewer pieces', 'कम टुकड़े') }), out, button('+', () => turn(get() + 1), 'step', { ariaLabel: T('More pieces', 'ज़्यादा टुकड़े') }), input);
  };

  if (L.kind === 'join') joinGame(); else if (L.kind === 'saw') sawGame(); else glueGame();

  function joinGame() {
    let now = 0, found = [];
    let laid = L.gaps.map(() => []), cuts = L.gaps.map(() => 1), stands = L.gaps.map(() => false), rack, foot;
    const open = p => !L.crates || cuts[now] % p.d === 0;
    const planks = () => laid[now].map(i => L.rack[i]);
    const show = () => view.draw({ gap: L.gaps[now], planks: planks(), cut: cuts[now] });
    function toggle(i) {
      if (busy) return; stands[now] = false;
      const at = laid[now].indexOf(i);
      if (at >= 0) laid[now].splice(at, 1); else laid[now].push(i);
      play.thud(); show(); refresh();
    }
    function refresh() {
      rack.replaceChildren(...L.rack.map((p, i) => {
        const mine = laid[now].includes(i), other = laid.some((l, g) => g !== now && l.includes(i)), shut = !mine && !open(p);
        const text = shut ? T(`crate of 1/${p.d}s`, `1/${p.d} वाली पेटी`) : strF(p);
        return el('button.plank' + (mine ? '.on' : '') + (shut ? '.shut' : ''), { onclick: () => toggle(i), disabled: shut || other, ariaPressed: String(mine) },
          el('i', { style: `width:${shut ? 60 : 14 + 86 * p.n / p.d}%` }), el('span', {}, other ? T('on the other bridge', 'दूसरे पुल पर') : text));
      }));
      const ps = planks(), bad = ps.find(p => !fits(p, cuts[now]));
      const ready = ps.length && !bad;
      foot.replaceChildren(
        el('p.now', {}, !ps.length ? T('Pick a plank.', 'एक तख़्ता चुनिए।') : bad ? T(`CUT ${cuts[now]} does not fit ${strF(bad)}: a bit is left over.`, `काट ${cuts[now]}, ${strF(bad)} पर नहीं बैठती: थोड़ा बच जाता है।`)
          : `${ps.map(p => `${pieces(p, cuts[now])}/${cuts[now]}`).join(' + ')}: ${T('all fit', 'सब बैठ गए')}`),
        el('div.row', {}, hints, button(T('Go', 'चलाइए'), go, 'go', { disabled: !ready || busy })));
    }
    async function go() {
      if (busy) return; busy = true; refresh();
      const ps = planks(), cut = cuts[now], gap = L.gaps[now], r = judge(ps, gap), sum = total(ps), count = ps.reduce((a, p) => a + pieces(p, cut), 0);
      ui.say('…'); await view.walk(r, count); if (gone) return; busy = false;
      const name = `${T('Your bridge', 'आपका पुल')}: ${count}/${cut} m.`;
      if (r) {
        play.no(); const off = addF(r < 0 ? gap : sum, r < 0 ? { n: -sum.n, d: sum.d } : { n: -gap.n, d: gap.d });
        ui.say(`${name} ` + (r < 0 ? T(`Baaki looks down, looks at Pakka, and sits. Too short by ${strF(off)} m.`, `बाक़ी ने नीचे देखा, पक्का को देखा, और बैठ गई। ${strF(off)} मीटर छोटा है।`)
          : T(`Too long by ${strF(off)} m. Baaki stands on it like a queen.`, `${strF(off)} मीटर ज़्यादा लंबा है। बाक़ी उस पर रानी बनकर खड़ी है।`)));
        return refresh();
      }
      if (L.exactly && ps.length !== L.exactly) { ui.say(T('It fits, but use exactly three planks.', 'पुल बैठ गया, पर ठीक तीन तख़्ते लगाइए।')); return refresh(); }
      const line = `${ps.map(strF).join(' + ')} = ${ps.map(p => `${pieces(p, cut)}/${cut}`).join(' + ')} = ${count}/${cut}${strF(sum) === `${count}/${cut}` ? '' : ` = ${strF(sum)}`}`;
      if (L.ways) {
        const key = [...laid[now]].sort().join();
        if (found.some(f => f.key === key)) { ui.say(T('You have built that one. Find another.', 'यह तो बन चुका है। दूसरा ढूँढिए।')); return refresh(); }
        found.push({ key, line });
        if (found.length < L.ways) { play.win(); laid[now] = []; show(); ui.say(T('One way found. There is another.', 'एक तरीक़ा मिल गया। एक और है।') + ' ' + line); return refresh(); }
        return win(found.map(f => f.line), T('The same length, built in two ways.', 'लंबाई एक, तरीक़े दो।'), restart);
      }
      stands[now] = line;
      if (stands.some(s => !s)) { play.win(); ui.say(T('This bridge stands. Now the other one.', 'यह पुल खड़ा है। अब दूसरा।')); now = stands.findIndex(s => !s); return build(); }
      const small = ps.reduce((c, p) => { while (!ps.every(q => fits(q, c))) c++; return c; }, 1);
      win(stands, level === 10 ? T('Baaki is sorry. Baaki is also full.', 'बाक़ी को अफ़सोस है। बाक़ी का पेट भी भरा है।')
        : cut > small && L.gaps.length === 1 ? T(`${count} bolts. A smaller CUT would need fewer.`, `${count} बोल्ट लगे। छोटी काट में कम लगेंगे।`) : '', restart);
    }
    function build() {
      rack = el('div.rack'); foot = el('div');
      ui.panel.replaceChildren(
        L.gaps.length > 1 ? el('div.tabs', {}, L.gaps.map((g, i) => el('button' + (i === now ? '.on' : ''), { ariaPressed: String(i === now), onclick() { if (!busy) { now = i; build(); } } }, `${T('Gap', 'खाई')} ${strF(g)} m${stands[i] ? ' ✓' : ''}`))) : '',
        dial(() => cuts[now], v => { cuts[now] = v; stands[now] = false; show(); refresh(); }, L.max), rack, foot);
      show(); refresh();
    }
    function restart() { now = 0; found = []; laid = L.gaps.map(() => []); cuts = L.gaps.map(() => 1); stands = L.gaps.map(() => false); ui.task(say2(TASK[level])); ui.say(''); build(); }
    build();
  }

  function sawGame() {
    let cut = 6, off = 0, foot;
    const gap = L.gaps[0], show = () => view.draw({ gap, planks: [L.plank], cut, saw: off / cut });
    const have = () => pieces(L.plank, cut) - off;
    function refresh() {
      const ok = fits(L.plank, cut), other = fits(gap, cut);
      foot.replaceChildren(
        el('p.now', {}, !ok ? T(`CUT ${cut} does not fit the plank.`, `काट ${cut} तख़्ते पर नहीं बैठती।`)
          : `${T('Plank', 'तख़्ता')}: ${have()}/${cut}. ${other ? '' : T('But the gap does not end on a mark.', 'पर खाई किसी निशान पर ख़त्म नहीं होती।')}`),
        el('div.row', {}, button(T('Saw off 1 piece', '1 टुकड़ा काटिए'), async () => { if (busy) return; busy = true; off++; play.crunch(); show(); await view.eat(); busy = false; refresh(); }, 'act', { disabled: !ok || have() < 2 }),
          button(T('New plank', 'नया तख़्ता'), () => { off = 0; show(); refresh(); }, 'quiet', { disabled: !off })),
        el('div.row', {}, hints, button(T('Go', 'चलाइए'), go, 'go', { disabled: !ok || busy })));
    }
    async function go() {
      busy = true; refresh(); const now = { n: have(), d: cut }, r = judge([now], gap);
      await view.walk(r, have()); if (gone) return; busy = false;
      if (!r) return win([`${strF(L.plank)} − ${off}/${cut} = ${pieces(L.plank, cut)}/${cut} − ${off}/${cut} = ${have()}/${cut}${cut === 12 ? '' : ` = ${strF(gap)}`}`], T('Each crunch took one piece away.', 'हर कुरकुर में एक टुकड़ा कम हुआ।'), restart);
      play.no();
      ui.say(r < 0 ? T('Too short now. Baaki sits. Take a new plank.', 'अब छोटा पड़ गया। बाक़ी बैठ गई। नया तख़्ता लीजिए।') : T('Still too long. Baaki stands on it like a queen.', 'अब भी लंबा है। बाक़ी उस पर रानी बनकर खड़ी है।'));
      refresh();
    }
    function restart() {
      cut = 6; off = 0; ui.task(say2(TASK[level])); ui.say(''); foot = el('div');
      ui.panel.replaceChildren(dial(() => cut, v => { cut = v; off = 0; show(); refresh(); }, L.max), foot); show(); refresh();
    }
    restart();
  }

  function glueGame() {
    let now, g, foot, lines;
    const show = () => view.draw({ gap: { ...simple(L.start) }, planks: [{ ...now }], cut: now.d });
    function refresh() {
      foot.replaceChildren(el('p.now', {}, T(`${now.n} pieces of 1/${now.d} m`, `1/${now.d} मीटर के ${now.n} टुकड़े`)),
        el('div.dial', {}, el('div.name', {}, el('b', {}, T('Group', 'समूह')), el('small', {}, T('pieces glued into one', 'इतने टुकड़ों का एक'))),
          button('−', () => { g = Math.max(2, g - 1); refresh(); }, 'step', { ariaLabel: T('Smaller group', 'छोटा समूह') }), el('output', {}, String(g)), button('+', () => { g = Math.min(9, g + 1); refresh(); }, 'step', { ariaLabel: T('Bigger group', 'बड़ा समूह') })),
        el('div.row', {}, hints, button(T('Start again', 'फिर से'), restart, 'quiet'), button(T('Glue', 'चिपकाइए'), stick, 'go', { disabled: busy })));
    }
    async function stick() {
      const next = glue(now, g);
      if (!next) {
        play.no();
        const [a, b] = [now.n % g, now.d % g];
        return ui.say(a ? T(`${now.n} pieces in groups of ${g}: ${a} left over.`, `${now.n} टुकड़े, ${g}-${g} के समूह: ${a} बच गए।`)
          : T(`The bridge splits into ${g}s, but the full metre has ${now.d} pieces: ${b} left over. The new pieces would have no name.`, `पुल तो ${g}-${g} में बँट गया, पर पूरे मीटर में ${now.d} टुकड़े हैं: ${b} बच गए। नए टुकड़े का नाम ही नहीं बनेगा।`));
      }
      lines.push(`${now.n}/${now.d} = ${next.n}/${next.d}`); now = next; play.clunk(); show();
      if (now.n <= L.bolts) {
        busy = true; refresh(); await view.walk(0, now.n); if (gone) return; busy = false;
        return win([lines.join(' → ')], T('New name, same length.', 'नाम नया, लंबाई वही।') + (nothingLeftToGlue(now) ? '' : ''), restart);
      }
      if (L.once) { ui.say(T(`${now.n} pieces, and the glue is finished. Fewer is possible. Start again.`, `${now.n} टुकड़े बने, और गोंद ख़त्म। इससे कम हो सकते हैं। फिर से कीजिए।`)); play.no(); return refresh(), foot.querySelector('.go').disabled = true; }
      refresh();
    }
    function restart() { now = { ...L.start }; g = 3; lines = []; foot = el('div'); ui.task(say2(TASK[level])); ui.say(''); ui.panel.replaceChildren(foot); show(); refresh(); }
    restart();
  }
  return () => { gone = true; ui.stop(); view.dispose(); };
}
const simple = f => { let { n, d } = f; for (let k = 2; k <= n; k++) while (n % k === 0 && d % k === 0) { n /= k; d /= k; } return { n, d }; };
