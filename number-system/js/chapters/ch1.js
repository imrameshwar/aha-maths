// Chapter 1, The Silence in 304, as data. Source: docs/number-system/chapters/ch1.md. Kinds: js/player/machine.js
import { marker } from './ours.js';
import { lines } from '../player/words.js';

const { tr, own, ours } = marker();
export { ours };
const V = 'vahida', P = 'pakka', times = (a, k) => Array(k).fill(a);
const only = (cond, step) => ({ ...step, onlyIf: cond });
const LIGHT = Math.SQRT2;                                                    // where the light is, in lamps
// every scene starts clean: what it does not name is gone
const KEYS = ['tape', 'cut', 'crate', 'open', 'cobs', 'goat', 'finder', 'rope', 'h', 't', 'u', 'n', 'lid', 'ghost', 'fed', 'awake', 'beside', 'five', 'mine', 'two', 'turned', 'size', 'at', 'tried', 'taps', 'tags', 'near', 'far', 'blink', 'pin', 'unfolded', 'free', 'opens'];
const scene = (name, o = {}) => ({ ...Object.fromEntries(KEYS.map(k => [k, null])), scene: name, ...o });

const plate = s => [s.h, s.t, s.u].map(x => (x > 9 ? ' ' : x || 0)).join('');            // a plate holds one digit: ten in a bay, and it stays empty
// ---- the rules of these pictures. A bay is opened only when that helps; ten make one ----
function move(s, { act, kind, at }) {
  const c = { ...s };
  if (act === 'open' && at) {
    if (s.crate !== at || s.open) return null;
    Object.assign(c, { open: true }, at === 34 ? { goat: 'crate', cobs: 34 } : { finder: 'in', rope: true });
  } else if (act === 'open') {
    if (!(s[kind] > 0) || (!s.free && (kind === 'h' ? s.t > 0 : s.u > 5))) return null;
    c[kind]--; c[kind === 'h' ? 't' : 'u'] += 10; if (s.free) c.opens = (s.opens || 0) + 1; if (s.n) c.n = plate(c);
  } else if (act === 'pack') {
    if (!(s[kind] >= 10)) return null;
    c[kind] -= 10; c[kind === 't' ? 'h' : 't'] = (c[kind === 't' ? 'h' : 't'] || 0) + 1; delete c.lid; if (s.n) c.n = `${c.h}${c.t || ' '}${c.u}`;
  } else if (act === 'feed') {
    if (!(s.u > 0) || s.fed >= 6) return null;
    c.u--; c.fed = (s.fed || 0) + 1; if (s.n) c.n = plate(c);
  } else if (act === 'plate') {
    c.n = s.n[0] + at + s.n[2]; delete c.ghost; delete c.mine; if (at) c.ghost = at; else c.mine = true;
  } else if (act === 'pull') {
    if (!s.n?.includes('0')) return null;
    c.n = s.n.replace('0', ''); if (s.scene === 'pair') c.n = c.n.padStart(3); delete c.mine; if (s.scene === 'side') c.two = { t: 3, u: 4, n: '34' };
  } else if (act === 'glue') {
    if (!s.cut) return null;
    for (const k of ['cut', 'open', 'cobs', 'goat']) delete c[k]; c.crate = 304;
  } else if (act === 'lift') {
    if (s.finder !== 'in') return null;
    c.finder = 'out';
  } else if (act === 'aim') {
    Object.assign(c, { at, tried: [...new Set([...(s.tried || []), at])], taps: { ...s.taps, [at]: at < LIGHT ? 1 : 2 }, shots: (s.shots || 0) + 1 });
  } else if (act === 'close') {
    if (s[kind] !== undefined) return null;
    c[kind] = kind === 'near' ? 1 : 2; if (c.near && c.far) c.blink = true;
  } else if (act === 'grow') {
    if (s.size >= 3) return null;
    c.size = (s.size || 0) + 1;
  } else if (act === 'pin') c.pin = at;
  else if (act === 'turn') c.turned = true;
  else if (act === 'unfold') c.unfolded = true;
  return c;
}

// ---- the buttons under the picture ----
const svg = s => `<svg viewBox="0 0 60 40">${s}</svg>`, cell = (x, y, s = 8) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="1" fill="#FFC05A" stroke="#7a3f0c"/>`;
const rodArt = svg(Array.from({ length: 5 }, (_, i) => cell(26, i * 8)).join('')), slabArt = svg(Array.from({ length: 25 }, (_, i) => cell(10 + (i % 5) * 8, Math.floor(i / 5) * 8)).join('')), cubeArt = svg(cell(20, 11, 18));
const boxArt = svg('<path d="M12 16h36v20H12z" fill="#6D4A30" stroke="#C79A5A" stroke-width="2"/><path d="m12 16 4-11h36l-4 11" fill="#8A6140" stroke="#C79A5A" stroke-width="2"/>'), paperArt = svg('<path d="M14 9h32v22H14z" fill="#F1E3C2"/><path d="M17 12h2m5 0h2m5 0h2m5 0h2M17 28h2m5 0h2m5 0h2m5 0h2" stroke="#8A6A44" stroke-width="2"/>');
const mapArt = svg('<path d="M6 8h24v24H6zM30 8h24v24H30z" fill="#F1E3C2" stroke="#8A6A44"/><path d="M8 20h44" stroke="#8A6A44" stroke-width="2"/><circle cx="30" cy="20" r="4" fill="#C9553A"/>'), turnArt = svg('<path d="M12 26c6 8 30 8 36 0m0 0-9 0m9 0 1-9" fill="none" stroke="#FFB648" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 4h6v18h-6z" fill="#FFC05A" stroke="#7a3f0c"/>');
const finderArt = svg('<circle cx="30" cy="18" r="14" fill="#C08A45"/><circle cx="30" cy="18" r="10" fill="#FFF3D6"/><path d="M20 38h20" stroke="#C08A45" stroke-width="3"/>'), gapArt = k => svg(`<path d="M4 20h52" stroke="#7088A3" stroke-width="2"/><circle cx="12" cy="20" r="5" fill="#FFE0A3"/><circle cx="48" cy="20" r="5" fill="#FFE0A3"/><circle cx="30" cy="20" r="6" fill="#4FD1BD"/><text x="12" y="38" font-size="12" text-anchor="middle" fill="#F4EDDD">${k}</text><text x="48" y="38" font-size="12" text-anchor="middle" fill="#F4EDDD">${k + 1}</text>`);
const endArt = far => svg(`<path d="M6 30h48" stroke="#7088A3" stroke-width="3"/><path d="M${far ? 46 : 14} 34V6" stroke="#4FD1BD" stroke-width="4"/><path d="m${far ? '44 18-18 0m0 0 7-6m-7 6 7 6' : '16 18 18 0m0 0-7-6m7 6-7 6'}" stroke="#4FD1BD" stroke-width="3" fill="none"/>`);
const plates = {
  'open:34': { art: boxArt, label: own('Open crate 34', 'बक्सा 34 खोलिए') }, 'open:304': { art: boxArt, label: own('Open crate 304', 'बक्सा 304 खोलिए') }, glue: { art: paperArt, label: own('Put it back', 'वापस रखिए') }, lift: { art: finderArt, label: own('Lift it out', 'बाहर निकालिए') },
  'pack:t': { art: rodArt, label: own('Pack ten rods', 'दस छड़ें बाँधिए') }, 'open:h': { art: slabArt, label: own('Open a slab', 'तख़्ती खोलिए') }, 'open:t': { art: rodArt, label: own('Open a rod', 'छड़ खोलिए') }, feed: { art: cubeArt, label: own('Feed one cube', 'एक घन खिलाइए') },
  'plate:0': { art: svg('<path d="M15 2h30v36H15z" fill="#13202F" stroke="#4FD1BD" stroke-width="3"/><text x="30" y="32" font-family="Yatra One" font-size="32" text-anchor="middle" fill="#F4EDDD">0</text>'), label: own('Slide in the 0', '0 लगाइए') }, 'pull:zero': { art: svg('<path d="M15 2h30v36H15z" fill="#13202F" stroke="#C79A5A" stroke-width="3"/><text x="30" y="32" font-family="Yatra One" font-size="32" text-anchor="middle" fill="#F4EDDD">0</text>'), label: own('Pull off the 0', '0 हटाइए') },
  turn: { art: turnArt, label: own('Turn the tray', 'ट्रे घुमाइए') }, grow: { art: cubeArt, label: own('Pull the corner', 'कोना खींचिए') }, unfold: { art: mapArt, label: own('Pull it open', 'खोलिए') },
  'close:near': { art: endArt(false), label: own('Close from 0', '0 की तरफ़ से') }, 'close:far': { art: endArt(true), label: own('Close from 9', '9 की तरफ़ से') }, 'pin:0': { art: gapArt(0), label: own('0 and 1', '0 और 1') }, 'pin:1': { art: gapArt(1), label: own('1 and 2', '1 और 2') }, 'pin:2': { art: gapArt(2), label: own('2 and 3', '2 और 3') },
};
// a guess that the picture answers later: what was said, beside what happened. {n} is the learner's own answer
const SAID = {
  crate: own('You wrote {n}. The light meant crate 304.', 'आपने {n} लिखा था। रोशनी बक्सा 304 की बात कर रही थी।'), left: own('You guessed {n}. 298 are left.', 'आपने {n} सोचा था। 298 बचे।'),
  open: own('You chose to open a slab. That is how it went.', 'आपने तख़्ती खोलना चुना था। वैसे ही हुआ।'), small: own('You chose to take 4 from 6. The Finder got 2.', 'आपने 6 में से 4 घटाना चुना था। फ़ाइंडर को 2 ही मिले।'), slabs: own('You chose to feed it slabs. It could not eat them.', 'आपने तख़्तियाँ खिलाना चुना था। फ़ाइंडर उन्हें खा नहीं पाया।'),
  sticks: own('You guessed {n}. Turned round, there are 304.', 'आपने {n} सोचा था। घुमाया, तो 304 निकले।'),
  front: own('You stamped it, and it holds: still 34.', 'आपने मुहर लगाई थी। बात सही निकली: अब भी 34।'), frontBack: own('You sent it back. But it holds: still 34.', 'आपने लौटाया था। पर बात सही निकली: अब भी 34।'),
  both: own('You took the answer and sent back the reason. 304 shows why.', 'आपने जवाब माना, वजह लौटाई। क्यों, यह 304 दिखाता है।'), reason: own('You stamped his reason. 304 breaks it.', 'आपने वजह पर मुहर लगाई थी। 304 उसे तोड़ देता है।'), answer: own('You sent his answer back. 034 is 34, so it stands. Only the reason breaks.', 'आपने जवाब लौटाया था। 034 यानी 34, तो जवाब सही है। टूटती सिर्फ़ वजह है।'),
};
const restText = [null, ['Good place to rest. Stop 1 of 3.', 'रुकने की अच्छी जगह। पड़ाव 1, कुल 3।'], own('Good place to rest. Stop 2 of 3.', 'रुकने की अच्छी जगह। पड़ाव 2, कुल 3।'), ['The light is steady. It can wait. This night lasts as long as you need.', 'रोशनी कहीं नहीं जा रही। आराम से। यह रात उतनी लंबी है, जितनी आपको चाहिए।']];
const rest = k => ({ id: `rest-${k}`, kind: 'rest', stop: k, of: 3, text: restText[k] });

// ---- the crates: shared words ----
const FULL = scene('depot', { tape: 3, cut: true, crate: 34 });
const caption = [{ id: 's1-baaki', kind: 'say', story: true, view: 'crate', text: tr('Baaki: what is left over.', 'बाक़ी: जो बच जाए।') }, { id: 's1-name', kind: 'say', story: true, view: 'crate', text: tr('Now it is her name.', 'अब यही उसका नाम है।') }];
const knows = { id: 's1-knows', kind: 'say', spine: true, who: V, view: 'vahida', set: { rope: null }, react: 'away', text: ['How does a fault know my crate numbers?', 'ख़राबी को मेरे बक्सों के नंबर कैसे पता?'] };
const inside = { id: 's1-inside', kind: 'say', view: 'crate', text: tr('A brass searchlight, the Finder, and a child’s skipping rope with two knots.', 'पीतल की सर्चलाइट, यानी फ़ाइंडर, और बच्चों की कूदने वाली रस्सी, दो गाँठों वाली।') };

// ---- See it ----
const signal = { id: 'open-taps', kind: 'say', story: true, view: 'tape', set: scene('depot', { crate: 34, tape: 3 }), text: tr('The light taps three. A long dark. Then four.', 'रोशनी तीन बार टिमटिमाती है। देर तक अँधेरा। फिर चार बार।') };
const snip = { id: 'open-snip', kind: 'say', story: true, who: P, react: 'stamp', set: { cut: true }, text: ['Nothing in it. Saves paper. Thirty-four. PAKKA! (Sure!)', 'इसमें कुछ नहीं है। काग़ज़ बचा। चौंतीस। पक्का!'] };
const seeOpen = [signal, snip,
  { id: 'see-34', kind: 'do', set: scene('depot', { crate: 34, tape: 3, cut: true }), task: own('Something is chewing in crate 34. Open it.', 'बक्सा 34 में कोई कुछ चबा रहा है। उसे खोलिए।'), can: ['open:34'], answer: ['open:34'], until: s => s.open, hints: [own('Tap the crate.', 'बक्से को छूइए।')] },
  { id: 'see-goat', kind: 'say', who: P, view: 'crate', react: 'stamp', text: ['Left over: one goat!', 'बाक़ी: एक बकरी!'] }, ...caption,
  { id: 'see-tape', kind: 'say', view: 'tape', set: { tape: 3, cut: true }, text: ['Three. Nothing here. Four.', 'तीन। यहाँ कुछ नहीं। चार।'] },
  { id: 'see-glue', kind: 'do', set: { cut: true }, task: own('The empty box fell on the floor. Put it back.', 'ख़ाली डिब्बा फ़र्श पर गिर गया। उसे वापस रखिए।'), can: ['glue'], answer: ['glue'], until: s => !s.cut, hints: [own('Drag it between the three dots and the four dots.', 'उसे तीन बिंदियों और चार बिंदियों के बीच खींचिए।')] },
  { id: 'see-304', kind: 'say', text: own('Three hundred and four.', 'तीन सौ चार।') },
  { id: 'see-finder', kind: 'say', view: 'crate', set: { open: true, finder: 'in', rope: true }, text: own('A brass searchlight. Vahida calls it the Finder.', 'पीतल की सर्चलाइट। वहीदा इसे फ़ाइंडर कहती है।') },
  { id: 'see-lift', kind: 'do', view: 'crate', set: { open: true, finder: 'in', rope: true }, task: tr('Lift the Finder out.', 'फ़ाइंडर को बाहर निकालिए।'), can: ['lift'], answer: ['lift'], until: s => s.finder === 'out', hints: [own('Tap the brass light.', 'पीतल की लाइट को छूइए।')] },
  { ...inside, id: 'see-rope', view: null, text: own('And a skipping rope, with two knots.', 'और कूदने वाली रस्सी, दो गाँठों वाली।') }, knows,
];
const seeTray = [
  { id: 's2-pack', kind: 'do', set: scene('tray', { h: 2, t: 10, u: 4, n: '2 4', lid: 'jam' }), task: own('Ten rods, spilling out. Sweep them together.', 'दस छड़ें बाहर निकल रही हैं। उन्हें एक साथ समेटिए।'), can: ['pack:t'], answer: ['pack:t'], until: s => s.t === 0, hints: [own('Drag your finger across all ten rods.', 'दसों छड़ों पर उँगली फेरिए।')], why: [['Ten small ones make one big one.', 'दस छोटे मिलकर एक बड़ा।'], own('Ten rods: one slab.', 'दस छड़ें: एक तख़्ती।')] },
  { id: 's2-goat', kind: 'say', story: true, who: P, react: 'stamp', set: { goat: 'bay', n: '3 4' }, text: tr('Three-goat-four!', 'तीन-बकरी-चार!') },
  { id: 's2-plate', kind: 'do', set: { goat: 'bay', n: '3 4' }, task: own('Slide in the 0 plate.', '0 की प्लेट लगाइए।'), can: ['plate:0'], answer: ['plate:0'], until: s => s.n === '304', then: { goat: null, lid: 'shut' }, why: [{ who: V, text: ['A goat is not a digit. Zero says: nobody home.', 'बकरी कोई अंक नहीं है। शून्य कहता है: घर में कोई नहीं।'] }] },
  rest(1),
];
const HUNGRY = { h: 3, t: 0, u: 4, n: '304', fed: 0 };
const ONE = [own('One.', 'एक।'), own('Two.', 'दो।'), own('Three.', 'तीन।'), own('Four.', 'चार।'), own('Five.', 'पाँच।'), own('Six.', 'छह।')];
const awake = { id: 's3-awake', kind: 'say', set: { h: 2, t: 9, u: 8, fed: 6, awake: true, n: '298' } };
const seeFinder = [
  { id: 's3-wants', kind: 'say', set: scene('tray', HUNGRY), run: { from: HUNGRY, acts: ['open:h'] }, text: own('The Finder runs on light-cubes. Vahida opens a slab for it: ten rods.', 'फ़ाइंडर रोशनी-घनों से चलता है। उसके लिए वहीदा एक तख़्ती खोलती है: दस छड़ें।') },
  { id: 's3-rod', kind: 'do', set: scene('tray', { h: 2, t: 10, u: 4, n: '2 4', fed: 0 }), task: own('The Finder wants 6 cubes. Only 4 are loose. Open a rod.', 'फ़ाइंडर को 6 घन चाहिए। खुले सिर्फ़ 4 हैं। एक छड़ खोलिए।'), can: ['open:t'], answer: ['open:t'], until: s => s.u > 9, hints: [own('Tap a rod.', 'एक छड़ को छूइए।')], why: [{ who: V, text: ['Not enough? Open a bigger one.', 'कम पड़ गए? बड़ा वाला खोलो।'] }] },
  { id: 's3-feed', kind: 'do', task: own('Feed the Finder six cubes.', 'फ़ाइंडर को छह घन खिलाइए।'), can: ['feed'], answer: times('feed', 6), until: s => s.fed === 6, echo: s => ONE[s.fed - 1], hints: [own('Tap a loose cube.', 'एक खुले घन को छूइए।')] },
  { ...awake, text: tr('A white beam leaps out.', 'सफ़ेद किरण बाहर निकलती है।') },
  { id: 's3-game', kind: 'game', game: 'loader', levels: [5], goal: ['Which way opens nothing?', 'किससे कुछ खोलना न पड़े?'] }, rest(2),
];
const NOT34 = own('Not 34. It is 304.', '34 नहीं, 304।');
const seeSide = [
  { id: 'sim-turn', kind: 'do', set: scene('side', { h: 3, u: 4 }), task: own('Three sticks? Turn the tray.', 'तीन डंडियाँ? ट्रे घुमाइए।'), can: ['turn'], answer: ['turn'], until: s => s.turned, why: [['Look from the front!', 'सामने से देखो!'], NOT34], hints: [own('Drag sideways across the tray.', 'ट्रे पर उँगली बग़ल में खींचिए।')] },
  { id: 'see-ten', kind: 'choose', pic: { left: { t: 10 } }, again: { left: { h: 1 } }, rows: [{ ask: ['Ten of these make...?', 'ऐसे दस मिलकर क्या बनाते हैं?'], answer: 'slab', across: true, cards: [{ id: 'slab', text: own('a slab', 'एक तख़्ती') }, { id: 'cube', text: own('a cube', 'एक घन') }, { id: 'goat', text: own('a goat', 'एक बकरी') }],
    replies: { cube: own('A cube is one small piece of a rod. Tap Show me again.', 'घन तो छड़ का एक छोटा टुकड़ा है। “फिर से दिखाइए” दबाइए।'), goat: own('She would like that. Tap Show me again.', 'उसे तो यह अच्छा लगेगा। “फिर से दिखाइए” दबाइए।') } }], why: [['Ten small ones make one big one.', 'दस छोटे मिलकर एक बड़ा।']] },
];
const tapped = s => (s.taps[s.at] === 1 ? tr('One tap comes back.', 'एक टिमटिमाहट लौटती है।') : own('Two taps come back.', 'दो टिमटिमाहटें लौटती हैं।'));
const seeLamps = [
  { id: 's4-aim', kind: 'do', set: scene('line'), task: own('Turn the dial to 0, 1 and 2. Press Go each time, and watch for the answer.', 'डायल को 0, 1 और 2 पर घुमाइए। हर बार “चलाइए” दबाइए और जवाब देखिए।'), from: 0, can: ['aim:0', 'aim:1', 'aim:2'], answer: ['aim:0', 'aim:1', 'aim:2'], until: s => [0, 1, 2].every(n => s.tried?.includes(n)),
    echo: s => (s.taps[s.at] === 1 ? own('One tap.', 'एक बार।') : own('Two taps.', 'दो बार।')), hints: [own('Try each lamp: 0, then 1, then 2.', 'हर लैंप आज़माइए: 0, फिर 1, फिर 2।')], why: [{ who: V, text: ['One tap: go on. Two: come back.', 'एक बार: आगे। दो बार: पीछे।'] }] },
  { id: 's4-pin', kind: 'do', swap: true, set: { tags: true }, task: own('Pin the light in its gap.', 'रोशनी जिस ख़ाली जगह में है, वहाँ पिन लगाइए।'), can: ['pin:0', 'pin:1', 'pin:2'], answer: ['pin:1'], until: s => s.pin === 1, show: { blink: true }, slips: [{ when: s => s.pin !== 1, text: own('Look at the arrows. Between which two lamps do they meet?', 'तीर देखिए। वे किन दो लैंपों के बीच मिलते हैं?') }],
    hints: [own('Look at the arrows. Between which two lamps do they meet?', 'तीर देखिए। वे किन दो लैंपों के बीच मिलते हैं?')], why: [tr('The light blinks in the gap.', 'रोशनी ख़ाली जगह में टिमटिमाती है।')] },
];
const stripAfter = { from: 0, to: 4, marks: [0, 1, 2, 3, 4], dark: [[1, 2]], metres: '1,000', line: tr('Between 1 and 2 away from 0.', '0 से दूरी 1 और 2 के बीच।') };
const lampsEnd = { id: 's4-strip', kind: 'strip', strip: stripAfter };
const hook = [
  { id: 'hook-map', kind: 'say', story: true, view: null, set: scene('map'), text: tr('By the lift doors on floor 3 hangs Vahida’s map.', 'मंज़िल 3 पर, लिफ़्ट के पास वहीदा का नक्शा टँगा है।') },
  { id: 'hook-fold', kind: 'do', task: own('It has been folded at 0 all this time. Pull it open.', 'यह अब तक 0 पर मुड़ा हुआ था। इसे खोलिए।'), can: ['unfold'], answer: ['unfold'], until: s => s.unfolded, hints: [own('Pull the folded edge to the left.', 'मुड़े हुए किनारे को बाईं ओर खींचिए।')], why: [tr('More lamps, the other way. Their plates also read 1, 2, 3.', 'दूसरी तरफ़ और लैंप। उन पर भी 1, 2, 3 लिखा है।')] },
  { id: 'hook-two', kind: 'say', story: true, who: P, view: 'pakka', react: 'doubt', text: ['Two Lamp 1s.', 'लैंप 1... दो-दो?'] },
  { id: 'hook-shut', kind: 'say', story: true, who: V, view: 'vahida', react: 'away', text: ['That side is shut.', 'वह तरफ़ बंद है।'] },
  { id: 'hook-side', kind: 'say', view: null, text: ['Which side?', 'कौन-सी तरफ़?'] }, rest(3),
];
const end = { id: 'end', kind: 'end' };

// ---- Work it ----
const question = ['How do you write a number with nothing in the middle?', 'जिस संख्या के बीच में कुछ न हो, उसे लिखें कैसे?'];
const workOpen = [
  signal,
  { id: 'open-number', kind: 'say', story: true, who: V, view: 'tape', text: ['A crate number.', 'बक्सा नंबर।'] },
  { id: 'open-dial', kind: 'dial', predict: true, evidence: 's1-304', told: SAID.crate, face: 'slip', view: 'tape', set: scene('depot', { crate: 34, tape: 3 }), rows: [{ ask: own('What number do you write down?', 'आप कौन-सा नंबर लिखेंगे?'), answer: 304, keys: true }], hints: [own('Write what you heard. We will open that crate and see.', 'जो सुना, वही लिखिए। बक्सा खोलकर देख लेंगे।')] },
  only(['open-dial', 34], { id: 'open-same', kind: 'say', who: V, view: 'tape', text: ['You wrote down everything you heard. For a shopping list, that is perfect.', 'तुमने जो सुना, सब लिखा। सौदे की सूची में यही सही है।'] }),
  snip,
  { id: 'open-ask', kind: 'say', set: { cut: true }, text: question },
];
const s1 = [
  { id: 's1-open', kind: 'do', set: { cut: true }, task: own('Open crate 34.', 'बक्सा 34 खोलिए।'), can: ['open:34'], answer: ['open:34'], until: s => s.open, hints: [own('Tap the crate.', 'बक्से को छूइए।')] },
  { id: 's1-cobs', kind: 'say', story: true, who: P, view: 'crate', text: ['Corn cobs, thirty-four. Left over: one goat.', 'भुट्टे, चौंतीस। बाक़ी: एक बकरी।'] },
  { id: 's1-crunch', kind: 'say', story: true, who: V, view: 'crate', set: { cobs: 33 }, text: ['Thirty-three.', 'तैंतीस।'] }, ...caption,
  { id: 's1-glue', kind: 'do', task: own('Put the empty box back into the tape.', 'टेप का ख़ाली ख़ाना वापस लगाइए।'), can: ['glue'], answer: ['glue'], until: s => !s.cut, hints: [own('Drag it between the three dots and the four dots.', 'उसे तीन बिंदियों और चार बिंदियों के बीच खींचिए।')] },
  { id: 's1-304', kind: 'do', task: own('Now open crate 304.', 'अब बक्सा 304 खोलिए।'), can: ['open:304'], answer: ['open:304'], until: s => s.open, hints: [own('Tap the crate.', 'बक्से को छूइए।')] },
  { ...inside, story: true }, { id: 's1-packing', kind: 'say', spine: true, who: V, view: 'vahida', set: { rope: null }, react: 'pocket', text: ['Packing material.', 'पैकिंग का सामान।'] }, knows,
];
const ahead = [
  { id: 'ahead', kind: 'dial', predict: true, commit: true, evidence: 's3-task', told: SAID.left, set: { finder: 'out', rope: null }, rows: [{ ask: tr('304 light-cubes wake it. Start-up burns 6. How many are left?', 'यह 304 रोशनी-घनों से जागता है। चालू होने में 6 जलते हैं। कितने बचे?'), answer: 298, keys: true }], hints: [own('Write your guess. We will load it and see.', 'अपना अंदाज़ा लिखिए। लादकर देख लेंगे।')] },
  only(['ahead', 298], { id: 'way', kind: 'fork', who: V, text: ['That is it. Aim now, or load it and see why?', 'यही है। अभी निशाना लगाना है, या लादकर देखना है कि क्यों?'], rows: [{ answer: 'load', fixed: true, cards: [{ id: 'aim', text: own('Aim now', 'अभी निशाना') }, { id: 'load', text: own('Load it', 'लादकर देखें') }] }] }),
  { id: 'ahead-see', kind: 'say', who: V, notIf: ['ahead', 298], text: ['Let us load it and see.', 'चलो, लादकर देखते हैं।'] },
  only(['way', 'aim'], { id: 'cards', kind: 'fork', who: V, text: lines.crew, rows: [{ answer: 'no', fixed: true, cards: [{ id: 'yes', text: own('Yes', 'हाँ') }, { id: 'no', text: ['Not now', 'अभी नहीं'] }] }] }),
  only(['cards', 'yes'], { id: 'hard-cards', kind: 'game', game: 'loader', levels: [3], notIf: ['way', 'load'] }),
];
// whoever aims at once goes past the loading
const past = steps => steps.map(s => ({ ...s, notIf: ['way', 'aim'] }));
const reply = (value, k, text) => only(['open-dial', value], { id: `s2-was-${value}${k}`, kind: 'say', set: { beside: true }, text });
const s2 = [
  { id: 's2-bays', kind: 'say', set: scene('tray', { h: 2, t: 10, u: 4, n: '2 4', lid: 'jam' }), text: tr('The lid jams. A bay holds nine at most.', 'ढक्कन अटक गया। एक ख़ाने में ज़्यादा से ज़्यादा नौ आते हैं।') },
  { id: 's2-pack', kind: 'do', task: own('Sweep the ten rods together.', 'दसों छड़ें एक साथ समेटिए।'), can: ['pack:t'], answer: ['pack:t'], until: s => s.t === 0, live: s => (s.t ? ['10 × 10 = ?'] : ['10 × 10 = ', { mine: '100' }]), hints: [own('Drag your finger across all ten. Or tap the first, then the tenth.', 'दसों पर उँगली फेरिए। या पहली को छूइए, फिर दसवीं को।')], why: [own('Ten rods are one slab. Nothing is lost.', 'दस छड़ें मिलकर एक तख़्ती। कुछ कम नहीं हुआ।')] },
  { id: 's2-goat', kind: 'say', story: true, who: P, react: 'stamp', set: { goat: 'bay', n: '3 4' }, text: ['Three-goat-four. PAKKA!', 'तीन-बकरी-चार। पक्का!'] },
  { id: 's2-digit', kind: 'say', story: true, who: V, text: ['A goat is not a digit.', 'बकरी कोई अंक नहीं है।'] },
  { id: 's2-plate', kind: 'do', swap: true, set: { goat: 'bay', n: '3 4' }, task: own('Pick a plate for her bay.', 'उसके ख़ाने के लिए एक प्लेट चुनिए।'), can: ['plate:*'], answer: ['plate:0'], until: s => s.n === '304', slips: [{ when: s => s.ghost, text: own('That plate promises rods. The pale ones are not there.', 'यह प्लेट कहती है कि यहाँ छड़ें हैं। हल्की वाली छड़ें असल में नहीं हैं।') }],
    hints: [own('How many rods are in the middle bay?', 'बीच के ख़ाने में कितनी छड़ें हैं?'), own('No rods at all. Which plate says that?', 'एक भी छड़ नहीं। कौन-सी प्लेट यह कहती है?'), own('The plate for “none here” is 0. You put it in.', '“यहाँ कोई नहीं” की प्लेट 0 है। उसे तुम लगाओ।')], why: [own('3 hundreds, 0 tens, 4 ones: 304.', '3 सैकड़े, 0 दहाई, 4 इकाई: 304।')] },
  { id: 's2-shut', kind: 'say', set: { goat: null, ghost: null, n: '304', mine: true, lid: 'shut', beside: true }, text: tr('Baaki leaves. The lid shuts.', 'बकरी बाक़ी चली जाती है। ढक्कन बंद हो जाता है।') },
  reply(34, '', ['Dropping a 0 works at the front: 034 is 34. In the middle it holds the tens bay.', 'आगे का 0 हटाने से फ़र्क़ नहीं पड़ता: 034 यानी 34। बीच का 0 दहाई की जगह सँभालता है।']),
  { ...reply(34, 'b', ['Without it, 270 cubes vanish from the page, not the tray.', 'उसे हटाया, तो 270 घन काग़ज़ से ग़ायब हो गए, ट्रे से नहीं। 0 वापस लगाइए।']), set: { beside: true, n: '3 4', mine: null } },
  only(['open-dial', 34], { id: 's2-was-34c', kind: 'do', set: { n: '3 4', mine: null }, task: own('Put the 0 back.', '0 वापस लगाइए।'), can: ['plate:0'], answer: ['plate:0'], until: s => s.n === '304', hints: [own('It goes in the empty bay.', 'वह ख़ाली ख़ाने में लगेगा।')] }),
  reply(3004, '', ['300, then 4: that is how we say it. But only one bay is bare. Remove one 0.', 'बोलते ऐसे ही हैं: तीन सौ, चार। पर ख़ाना एक ही ख़ाली है। एक 0 हटाइए।']),
  reply(340, '', ['The 0 does hold a bay. But here the 4 sits with the rods. Move it to the ones.', '0 जगह तो सँभाल रहा है। पर यहाँ 4 दहाई में बैठा है। उसे इकाई में लाइए।']),
  { id: 's2-034', kind: 'stamp', evidence: 's2-pull', told: { stamp: SAID.front, 'send-back': SAID.frontBack }, set: scene('pair', { n: '034', t: 3, u: 4, two: { n: ' 34', t: 3, u: 4 } }), offer: ['This front 0 changes nothing. Still 34.', 'आगे का यह 0 कुछ नहीं बदलता। अब भी 34।'], rows: [{ answer: 'stamp' }] },
  { id: 's2-pull', kind: 'do', task: own('Pull the front 0 off, and see.', 'आगे का 0 हटाकर देखिए।'), can: ['pull:zero'], answer: ['pull:zero'], until: s => !s.n.includes('0'), why: [tr('3 rods, 4 cubes both times.', 'दोनों बार 3 छड़ें, 4 घन।')] },
  rest(1),
];
const yesNo = () => [{ id: 'yes', text: own('Yes', 'हाँ') }, { id: 'no', text: own('No', 'नहीं') }], pairReply = ['Pull out each 0. Which time does the 5 change bays?', 'दोनों बार 0 हटाकर देखिए। 5 का ख़ाना कब बदलता है?'];
// 502 − 7 = 405, 604 − 9 = 505: the slab was opened, one rod was used, nine tens are gone
const LOST = own('The slab became 10 rods. You used 1. Where are the other 9?', 'तख़्ती से 10 छड़ें बनीं। आपने 1 खोली। बची हुई 9 कहाँ गईं?');
const PLAN = { small: ['4 is less than 6, so take the 4 from the 6.', '4 तो 6 से छोटा है, तो 6 में से 4 घटाओ।'], slabs: ['3 slabs are plenty, so take all 6 from slabs.', '3 तख़्तियाँ बहुत हैं, तो 6 उन्हीं से जाएँगे।'], open: ['0 rods to open, so 1 slab must become 10 rods.', '0 छड़ें हैं, तो 1 तख़्ती से 10 छड़ें बनेंगी।'] };
const s3 = [
  { id: 's3-cough', kind: 'say', set: scene('tray', HUNGRY), text: tr('START-UP BURNS 6. Four cubes are loose.', 'चालू होने में 6 जलते हैं। चार घन खुले हैं।') },
  { id: 'quick', kind: 'choose', rows: [{ ask: ['Is 508 the same as 58?', 'क्या 508 और 58 एक ही हैं?'], answer: 'no', across: true, fixed: true, cards: yesNo(), replies: { yes: pairReply } }, { ask: ['Is 058 the same as 58?', 'क्या 058 और 58 एक ही हैं?'], answer: 'yes', across: true, fixed: true, cards: yesNo(), replies: { no: pairReply } }], hints: [pairReply] },
  { id: 'quick-508', kind: 'do', set: scene('pair', { n: '508', h: 5, u: 8, two: { n: ' 58', t: 5, u: 8 } }), task: own('Pull the 0 out of 508.', '508 का बीच वाला 0 उठा लीजिए।'), can: ['pull:zero'], answer: ['pull:zero'], until: s => !s.n.includes('0'), why: [own('The 5 moved to the tens. The slabs did not move.', '5 दहाई में खिसक गया। तख़्तियाँ वहीं रहीं।')] },
  { id: 'quick-058', kind: 'do', set: { n: '058', h: null, t: 5, u: 8 }, task: own('Now out of 058.', 'अब 058 का 0 उठाइए।'), can: ['pull:zero'], answer: ['pull:zero'], until: s => !s.n.includes('0'), why: [own('The 5 stayed in the tens. Same number.', '5 दहाई में ही रहा। संख्या वही है।')] },
  { id: 'plan', kind: 'choose', predict: true, evidence: { open: 's3-task', small: 'plan-302', slabs: 'plan-slabs' }, told: { open: SAID.open, small: SAID.small, slabs: SAID.slabs }, set: scene('tray', HUNGRY), rows: [{ ask: tr('Feed the Finder 6 from 304.', 'फ़ाइंडर को 304 में से 6 खिलाइए। कैसे?'), answer: 'open', cards: [{ id: 'open', text: PLAN.open }, { id: 'small', text: PLAN.small }, { id: 'slabs', text: PLAN.slabs }] }], hints: [own('Pick the plan you would try. The tray will act it out.', 'जो तरीक़ा आप आज़माएँगे, वह चुनिए। ट्रे उसे करके दिखाएगी।')] },
  only(['plan', 'small'], { id: 'plan-same', kind: 'say', who: V, text: ['Small from big. It has worked every time a bay was full enough.', 'बड़े में से छोटा। ख़ाना भरा हो, तो यह हर बार चलता है।'] }),
  { id: 'plan-pakka', kind: 'say', story: true, who: P, react: 'stamp', text: ['Six take away four. Two! 302. PAKKA!', 'छह में से चार गए, दो! 302। पक्का!'] },
  only(['plan', 'small'], { id: 'plan-302', kind: 'say', spine: true, run: { from: HUNGRY, acts: times('feed', 2) }, text: ['Swapping works for adding: 4 + 6 is 6 + 4. Here the Finder needs 6 and got 2. Open a bigger piece.', 'जोड़ में अदला-बदली चलती है: 4 + 6 और 6 + 4 एक ही हैं। यहाँ 6 चाहिए थे, मिले 2। कोई बड़ा टुकड़ा खोलिए।'] }),
  only(['plan', 'slabs'], { id: 'plan-slabs', kind: 'say', spine: true, text: own('The Finder eats single cubes. A slab must be opened before it can give any.', 'फ़ाइंडर एक-एक घन खाता है। तख़्ती खोलनी पड़ेगी, तभी उसमें से घन मिलेंगे।') }),
  { id: 's3-task', kind: 'do', set: HUNGRY, task: own('Open what you need. Feed the Finder 6.', 'जो चाहिए, वह खोलिए। फ़ाइंडर को 6 घन खिलाइए।'), can: ['open:h', 'open:t', 'feed'], answer: ['open:h', 'open:t', ...times('feed', 6)], until: s => s.fed === 6, live: s => ['304 − ', { mine: `${s.fed}` }, ` = ${s.fed === 6 ? 298 : '?'}`],
    hints: [own('There are no rods to open. What can become rods?', 'खोलने को कोई छड़ नहीं है। किससे छड़ें बन सकती हैं?'), own('One step together: open a slab. It becomes 10 rods.', 'एक क़दम साथ: एक तख़्ती खोलिए। उससे 10 छड़ें बनेंगी।'), own('A slab, then a rod: 14 loose cubes. It has had five. You feed the last one.', 'तख़्ती, फिर छड़: 14 खुले घन। पाँच खा चुका है। आख़िरी तुम खिलाओ।')], why: [own('2 slabs, 9 rods, 8 cubes are left.', '2 तख़्तियाँ, 9 छड़ें, 8 घन बचे।')] },
  { ...awake, kind: 'write', lead: true, sum: ['304 − 6 = ', { mine: '298' }], text: tr('298 remain; a white beam leaps out.', '298 बचे। सफ़ेद किरण बाहर निकलती है।') },
  { id: 'fresh', kind: 'dial', noPic: true, rows: [{ sum: '502 − 7', answer: 495, keys: true, slips: [{ value: 405, text: LOST }, { value: 505, text: own('That took 2 from 7. Here 7 must leave, and only 2 cubes are loose. Open a bigger piece.', 'यहाँ 7 में से 2 घटे। जाने तो 7 हैं, और खुले घन सिर्फ़ 2 हैं। कोई बड़ा टुकड़ा खोलिए।') }] }],
    hints: [own('2 loose cubes are not enough, and there are no rods. Open a slab.', '2 खुले घन कम हैं, और छड़ एक भी नहीं। एक तख़्ती खोलिए।'), own('Open twice: 502 is 490 and 12. Now 7 can leave the 12.', 'दो बार खोला: 502 यानी 490 और 12। अब 12 में से 7 जा सकते हैं।'), own('12 take away 7 is 5. So 490 and 5. You put in the last digit.', '12 में से 7 गए, 5 बचे। यानी 490 और 5। आख़िरी अंक तुम लगाओ।')], why: [own('502 is 490 and 12. 12 − 7 = 5, so 495.', '502 यानी 490 और 12। 12 − 7 = 5, तो 495।')] },
  { id: 's3-game', kind: 'game', game: 'loader', levels: [1, 2, 3, 4], goal: tr('Finish every job card, in the order you choose, with the fewest opens.', 'हर काम पूरा कीजिए। क्रम आप चुनिए, और कम से कम टुकड़े खोलिए।') }, rest(2),
];
const SIZES = ['1', '10', '100', '1,000'];
const sim = [
  { id: 'sim-count', kind: 'dial', predict: true, commit: true, evidence: 'sim-turn', told: SAID.sticks, set: scene('side', { h: 3, u: 4 }), rows: [{ ask: tr('Three sticks, four cubes. How many in all?', 'तीन डंडियाँ, चार घन। कुल कितने?'), answer: 304, keys: true }], hints: [own('Write what you see. Then we turn the tray.', 'जो दिखता है, वह लिखिए। फिर ट्रे घुमाकर देखेंगे।')] },
  { id: 'sim-turn', kind: 'do', task: own('Now turn the tray.', 'अब ट्रे घुमाइए।'), can: ['turn'], answer: ['turn'], until: s => s.turned, then: { n: '304' }, hints: [own('Drag sideways across the tray.', 'ट्रे पर उँगली बग़ल में खींचिए।')], why: [tr('Each “stick” is a slab of 100.', 'हर “डंडी” 100 की एक तख़्ती है।')] },
  { id: 'sim-grow', kind: 'do', set: scene('grow', { size: 0 }), task: own('One cube. Pull its corner three times.', 'एक घन। इसका कोना तीन बार खींचिए।'), can: ['grow'], answer: times('grow', 3), until: s => s.size === 3, live: s => [s.size ? `${SIZES[s.size - 1]} → ` : '', { mine: SIZES[s.size] }],
    echo: s => [null, tr('A rod of 10.', '10 की छड़।'), tr('A slab of 100.', '100 की तख़्ती।'), tr('A block of 1,000.', '1,000 का बड़ा घन।')][s.size], hints: [own('Pull again. Ten of these, in a new direction.', 'फिर खींचिए। ऐसे दस, एक नई दिशा में।')] },
  { id: 'sim-direction', kind: 'say', text: tr('A new direction each time.', 'हर बार एक नई दिशा।') },
  { id: 'sim-pull', kind: 'do', set: scene('side', { h: 3, u: 4, turned: true, n: '304' }), task: tr('Pull out the 0 plate.', '0 की प्लेट हटाइए।'), can: ['pull:zero'], answer: ['pull:zero'], until: s => s.n === '34', why: [tr('The display closes up to 34; the 304 cubes stay.', 'लिखा हुआ सिमटकर 34 हो गया; 304 घन वहीं हैं।')] },
  { id: 'sim-lied', kind: 'say', text: tr('The spare tray shows a real 34.', 'दूसरी ट्रे में असली 34 है।') },
  { id: 'sim-writing', kind: 'say', text: own('The writing lied. The cubes did not.', 'लिखावट ने झूठ बोला। घनों ने नहीं।') },
];
const FAR = tr('AHEAD', 'डिपो से दूर'), NEAR = tr('BEHIND', 'डिपो के पास');
const workLamps = [
  { id: 's4-dial', kind: 'do', set: scene('line'), task: own('The Depot’s own lamp is 0. Dial 0 and press Go.', 'डिपो का अपना लैंप 0 है। 0 लगाइए और “चलाइए” दबाइए।'), can: ['aim:*'], from: 3, answer: ['aim:0'], until: s => s.at === 0, echo: s => (s.at ? tapped(s) : tr('The Depot’s lamp blazes.', 'डिपो का लैंप जगमगा उठता है।')), hints: [own('Turn the dial down to 0. Then Go.', 'डायल को 0 तक घुमाइए। फिर “चलाइए”।')] },
  { id: 's4-pakka', kind: 'say', story: true, who: P, view: 'near', react: 'doubt', text: ['I thought zero meant do not bother.', 'मैं समझा था, शून्य मतलब रहने दो।'] },
  { id: 's4-stand', kind: 'say', who: V, view: 'near', text: ['Zero is where we are standing.', 'हम शून्य पर ही खड़े हैं।'] },
  { id: 's4-try', kind: 'do', task: own('One tap came back. Find the two lamps where one tap turns into two.', 'एक टिमटिमाहट लौटी। वे दो लैंप ढूँढिए, जिनके बीच एक से दो हो जाती हैं।'), can: ['aim:*'], from: 5, answer: ['aim:9', 'aim:3', 'aim:1', 'aim:2'], until: s => s.tried?.includes(1) && s.tried.includes(2), echo: tapped,
    hints: [own('0 gives one tap. Try a lamp far away. Then come closer.', '0 पर एक। कोई दूर का लैंप आज़माइए। फिर पास आइए।'), own('Together: try 9. Two taps, so the change is before it.', 'साथ में: 9 आज़माइए। दो बार, तो बदलाव उससे पहले है।'), own('3 gives two, 1 gives one. You try the lamp between them.', '3 पर दो, 1 पर एक। बीच वाला लैंप तुम आज़माओ।')] },
  { id: 's4-tags', kind: 'choose', then: { tags: true }, rows: [{ ask: own('One tap. From that lamp, the light is…', 'एक बार। उस लैंप से रोशनी…'), answer: 'ahead', across: true, fixed: true, cards: [{ id: 'ahead', text: FAR }, { id: 'behind', text: NEAR }] }, { ask: own('Two taps. From that lamp, it is…', 'दो बार। उस लैंप से रोशनी…'), answer: 'behind', across: true, fixed: true, cards: [{ id: 'ahead', text: FAR }, { id: 'behind', text: NEAR }] }],
    hints: [own('At 0 there is one tap. Can the light be nearer than 0?', '0 पर एक बार आया। क्या रोशनी 0 से भी पास हो सकती है?')], why: [own('Ahead: further from the Depot. Behind: nearer to it.', 'आगे: डिपो से और दूर। पीछे: डिपो के और पास।')] },
  { id: 's4-close', kind: 'do', task: own('Close the Strip from both ends.', 'पट्टी को दोनों सिरों से बंद कीजिए।'), can: ['close:near', 'close:far'], answer: ['close:near', 'close:far'], until: s => s.near && s.far, echo: s => (s.near && s.far ? null : own('Clunk. It stops at the last lamp that is sure.', 'खट्। यह आख़िरी पक्के लैंप पर रुकती है।')), hints: [own('Pull each end in, as far as the taps allow.', 'दोनों सिरे अंदर खींचिए, जहाँ तक टिमटिमाहट इजाज़त दे।')], why: [own('Clunk. The dial locks only at whole lamps.', 'खट्। डायल सिर्फ़ पूरे लैंपों पर टिकता है।')] },
  { id: 's4-blink', kind: 'say', text: tr('The light blinks in the gap.', 'रोशनी ख़ाली जगह में टिमटिमाती है।') },
  { id: 's4-wrong', kind: 'say', story: true, who: P, view: 'near', react: 'down', text: ['I was wrong at great speed.', 'मैं ग़लत था, पर तेज़ी से।'] },
];

// ---- Break it: the extra problems, after the third rest ----
const LOT = scene('tray', { h: 1, t: 2, u: 0, n: '120', free: true, opens: 0 }), pieces = s => s.h + s.t + s.u;
const extras = [
  { id: 'bk-reason', kind: 'stamp', set: scene('pair', { n: '034', t: 3, u: 4, two: { n: ' 34', t: 3, u: 4 } }), offer: ['034 is 34, because zero is nothing.', '034 यानी 34, क्योंकि शून्य कुछ नहीं होता।'], evidence: 'bk-crate', told: { 'stamp,send-back': SAID.both, 'stamp,stamp': SAID.reason, 'send-back,send-back': SAID.answer, 'send-back,stamp': SAID.answer }, rows: [{ label: own('His answer: 34', 'उसका जवाब: 34'), answer: 'stamp' }, { label: own('His reason: zero is nothing', 'उसकी वजह: शून्य कुछ नहीं होता'), answer: 'send-back' }] },
  only(['bk-reason', 'stamp', 1], { id: 'bk-fair', kind: 'say', who: V, text: ['At the front it does do nothing. A fair guess.', 'आगे तो वह सच में कुछ नहीं करता। अंदाज़ा ठीक था।'] }),
  { id: 'bk-crate', kind: 'choose', show: scene('pair', { n: '304', h: 3, u: 4, two: { n: ' 34', t: 3, u: 4 } }), rows: [{ ask: own('Which crate breaks his reason?', 'कौन-सा बक्सा उसकी वजह को तोड़ता है?'), answer: 304, across: true, cards: [{ id: 34, big: '034' }, { id: 45, big: '045' }, { id: 304, big: '304' }], replies: { 34: own('Take the 0 off 034: still 34. His reason survives here.', '034 से 0 हटाइए: अब भी 34। यहाँ उसकी वजह बच जाती है।'), 45: own('Take the 0 off 045: still 45. His reason survives here.', '045 से 0 हटाइए: अब भी 45। यहाँ उसकी वजह बच जाती है।') } }], hints: [own('Take the 0 off each one. Which number changes?', 'हर एक से 0 हटाइए। कौन-सी संख्या बदलती है?')], why: [own('Take the 0 out of 304, and 270 cubes are missing.', '304 से 0 हटाया, तो 270 घन कम पड़ गए।')] },
  { id: 'bk-fives', kind: 'dial', set: scene('tray', { h: 3, t: 0, u: 4, five: true, n: '304' }), rows: [{ ask: ['This depot packs in fives. The label says 304. How many cubes?', 'इस डिपो में पाँच-पाँच के बंडल बनते हैं। लेबल पर 304 है। घन कितने?'], answer: 79, keys: true, slips: [{ value: 304, text: own('304 would be right if ten made one. Here five make one.', 'दस का एक बनता, तो 304 ठीक था। यहाँ पाँच का एक बनता है।') }] }],
    hints: [own('Five cubes make a rod. Five rods make a slab. Count one slab.', 'पाँच घन की एक छड़, पाँच छड़ों की एक तख़्ती। एक तख़्ती के घन गिनिए।'), own('One slab is 5 × 5 = 25 cubes. There are three.', 'एक तख़्ती में 5 × 5 = 25 घन हैं। ऐसी तीन हैं।'), own('Three slabs are 75, and 4 more are loose. You put in the last digit.', 'तीन तख़्तियाँ यानी 75, और 4 घन खुले। आख़िरी अंक तुम लगाओ।')], why: [tr('3 slabs of 25, no rods of 5, 4 cubes.', '25 की 3 तख़्तियाँ, 5 की कोई छड़ नहीं, 4 घन।')] },
  { id: 'bk-lot', kind: 'say', set: LOT, text: tr('120 packs into 3 pieces: 1 slab, 2 rods.', '120 के 3 टुकड़े बनते हैं: 1 तख़्ती, 2 छड़ें।') },
  { id: 'bk-try', kind: 'do', task: own('Make it exactly 10 pieces. Try, three opens.', 'इसके ठीक 10 टुकड़े बनाइए। तीन बार खोलकर देखिए।'), can: ['open:h', 'open:t'], answer: ['open:h', 'open:t', 'open:t'], until: s => s.opens >= 3, live: s => [[3, 12, 21, 30].slice(0, s.opens).join(' → ') + (s.opens ? ' → ' : ''), { mine: `${pieces(s)}` }], hints: [own('Open anything. Watch the number of pieces.', 'कुछ भी खोलिए। टुकड़ों की गिनती देखिए।')], why: [own('10 was jumped over. Can you say why it must be?', '10 बीच में छूट गया। क्या बता सकते हैं कि ऐसा होना ही था?')] },
  { id: 'bk-build', kind: 'build', set: LOT, task: own('Build the proof that 10 is impossible.', 'सिद्ध कीजिए कि 10 टुकड़े हो ही नहीं सकते।'), order: ['three', 'nine', 'counts', 'none'], after: { nine: [] }, tiles: [
    { id: 'three', text: ['Any pile of 120 can be packed into 3 pieces.', '120 का हर ढेर 3 टुकड़ों में बँध सकता है।'] }, { id: 'nine', text: ['One open takes 1 piece and gives 10, so the count grows by 9.', 'एक बार खोलो: 1 गया, 10 आए, यानी 9 बढ़े।'] },
    { id: 'counts', text: ['So the only counts are 3, 12, 21, 30…', 'तो गिनती बस 3, 12, 21, 30… हो सकती है।'] }, { id: 'none', text: ['10 is not there.', 'इसमें 10 है ही नहीं।'] }, { id: 'false', text: ['One open gives 10, so the count grows by 10.', 'एक बार खोलो: 10 आए, यानी 10 बढ़े।'] }],
    falseReply: tr('Pakka opens one: 3 becomes 12, not 13.', 'पक्का एक टुकड़ा खोलता है: 3 से 12 हुए, 13 नहीं।'), falseRun: { from: { h: 1, t: 2, u: 0, n: '120', free: true, opens: 0 }, acts: ['open:h'] },
    hints: [own('Start with the fewest pieces 120 can have.', 'पहले बताइए कि 120 के कम से कम कितने टुकड़े हो सकते हैं।'), own('Next: what one open does to the count.', 'फिर: एक बार खोलने से गिनती का क्या होता है।'), own('3 pieces, 9 more each time, so 3, 12, 21, 30. You place the last one.', '3 टुकड़े, हर बार 9 और, यानी 3, 12, 21, 30। आख़िरी तुम रखो।')] },
  { id: 'bk-proved', kind: 'write', sum: ['3 → ', { mine: '12' }, ' → 21 → 30'], text: own('No amount of opening lands on 10. You did not need to try them all.', 'कितना भी खोलिए, 10 पर नहीं रुकेगा। सब आज़माने की ज़रूरत नहीं पड़ी।') },
];

const done = ['Today we packed tens, and found out why 304 needs its 0.', 'आज दस-दस के बंडल बनाए, और देखा कि 304 में 0 क्यों ज़रूरी है।'];
const workPath = [{ id: 'open', steps: workOpen }, { id: 's1', steps: [...s1, ...ahead] }, { id: 's2', steps: past(s2) }, { id: 's3', steps: past(s3) }, { id: 's4', steps: [...past(sim), ...workLamps, lampsEnd, ...hook] }];
export default {
  id: 1, title: ['The Silence in 304', '304 की चुप्पी'], first: { scene: 'depot', crate: 34 }, move, plates, place: () => import('../places/ch1.js'),
  log: [['The Chief’s logbook says FAULT, every night for forty-five years.', 'चीफ़ की लॉगबुक में पैंतालीस साल से हर रात लिखा है: ख़राबी।'], ['Tonight the fault answered back. You are the new Night Engineer.', 'आज रात ख़राबी ने जवाब दिया। आज से नाइट इंजीनियर तुम हो।']],
  strip: { from: 0, to: 4, marks: [], dark: [[0, 4]], metres: '', line: ['Somewhere on the Line.', 'लाइन पर कहीं।'] },
  question, aha: ['The silence was not nothing. It was a place, with nothing in it.', 'वह चुप्पी बेमतलब नहीं थी। वह एक जगह थी, जो ख़ाली थी।'],
  paths: {
    see: [{ id: 'open', steps: seeOpen.slice(0, 5) }, { id: 's1', steps: seeOpen.slice(5) }, { id: 's2', steps: seeTray }, { id: 's3', steps: seeFinder }, { id: 's4', steps: [...seeSide, ...seeLamps, lampsEnd, ...hook, end] }],
    work: workPath.map((c, i) => (i < 4 ? c : { ...c, steps: [...c.steps, end] })),
    break: [...workPath, { id: 'more', steps: [...extras, { ...end, view: null, set: scene('map', { unfolded: true }) }] }],
  },
  breakFrom: 'bk-reason',
  jump: { steps: [
    { id: 'jump-one', kind: 'dial', one: true, noPic: true, missed: own('It is 2,736. The story shows why.', 'जवाब 2,736 है। क्यों, यह कहानी दिखाएगी।'), rows: [{ sum: '4,003 − 1,267', answer: 2736, keys: true }] },
    { id: 'jump-done', kind: 'say', view: null, set: scene('depot', { crate: 304, tape: 3, open: true, finder: 'out', rope: true }), text: done }, knows, lampsEnd, { id: 'jump-end', kind: 'end' }] },
  hard: { game: 'loader', level: 3 },
  textbook: [
    [['Digit', 'अंक'], tr('one of the ten signs, 0 to 9.', 'दस चिह्नों में से एक, 0 से 9 तक।')],
    [['Place value', 'स्थानीय मान'], tr('what a digit is worth because of where it stands. In 304, the 3 is worth 300.', 'अंक जिस जगह पर है, उससे उसका जो मोल बनता है। 304 में 3 का मोल 300 है।')],
    [['Whole numbers', 'पूर्ण संख्याएँ'], tr('0, 1, 2, 3 and so on.', '0, 1, 2, 3 और आगे।')],
    [['Carrying and borrowing', 'हासिल और उधार'], tr('packing ten, opening one.', 'दस को बाँधना, एक को खोलना।')]],
  family: {
    topic: ['tens, hundreds and zero.', 'दहाई, सैकड़ा और शून्य।'], done,
    see: { ask: ['How many ₹10 notes make one ₹100 note?', 'सौ के एक नोट के बदले दस-दस के कितने नोट मिलेंगे?'], answer: ['Ten.', 'दस।'] },
    others: { ask: ['I have three ₹100 notes and four ₹1 coins. I must pay ₹6. What do I change?', 'मेरे पास सौ-सौ के 3 नोट और एक-एक के 4 सिक्के हैं। 6 रुपये देने हैं। क्या तुड़वाना पड़ेगा?'], answer: ['A ₹100 note, then one of the tens; ₹298 is left.', 'सौ का एक नोट, फिर दस का एक। बचे 298।'] },
    hear: ['302', '302'], then: ['4 was taken from 6. Do not correct it; lay out the money and pay.', '6 में से 4 घटा दिए गए हैं। टोकिए मत; पैसे सामने रखकर सच में दीजिए।'],
  },
  classview: { vote: tr('Is 304 the same as 34? Is 034?', 'क्या 304 और 34 एक ही हैं? और 034?'), answer: own('304: no. 034: yes.', '304: नहीं। 034: हाँ।'), show: 'ch1-s4', notebook: tr('502 − 7, with every opened place drawn.', '502 − 7, हर खोली हुई जगह का चित्र बनाकर।') },
};
