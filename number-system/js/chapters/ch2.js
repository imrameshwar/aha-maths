// Chapter 2, The Floor Under Zero, as data. Source: docs/number-system/chapters/ch2.md. Kinds: js/player/machine.js
import { marker } from './ours.js';

const { tr, own, ours } = marker();
export { ours };
const n = x => (x < 0 ? `−${-x}` : `${x}`);
const times = (a, k) => Array(k).fill(a);
const only = (id, value, step) => ({ ...step, onlyIf: [id, value] });
const V = 'vahida', P = 'pakka', W = 'wire';

// ---- the rules of this picture: floor = balloons − stones ----
function move(s, { act, kind, at }) {
  const c = { ...s };
  if (act === 'hang') {
    const box = kind === 'b' ? 'boxB' : 'boxS';
    if (!(c[box] > 0)) return null;
    c[box]--; c[kind] = (c[kind] || 0) + 1;
  } else if (act === 'pull') {
    if (!(c[kind] > 0)) return null;
    c[kind]--;
  } else if (act === 'pair') {
    if ((c.cancelled || 0) >= Math.min(c.b, c.s)) return null;
    c.cancelled = (c.cancelled || 0) + 1;
  } else if (act === 'minus') {
    if (c.minus?.includes(at)) return null;
    c.minus = [...(c.minus || []), at];
  } else if (act === 'turn') c.turned = true;
  else c[act] = at;                                                       // marker, light, chalk
  if (act === 'hang' || act === 'pull') { c.cage = (c.b || 0) - (c.s || 0); delete c.open; }
  return c;
}
const FIVE = [-2, -1, -3, -4, -5], ALL = [...FIVE, -6, -7, -8, -9];           // the doors she is asked to mark; every plate below 0 the picture may show
const stops = at => own(`You guessed {n}. It stopped at ${n(at)}.`, `आपने {n} सोचा था। पिंजरा ${n(at)} पर रुका।`);
const twoMinuses = ['Two minus signs sent you up when stones came off. Here nothing comes off. Hang the stones and look.', 'पत्थर हटे थे, तब दो माइनस ने ऊपर भेजा था। यहाँ कुछ हट नहीं रहा। पत्थर टाँगिए और देखिए।'];
const wasBalloon = own('That was a balloon. It was pulling up, so the cage went down. Take that back.', 'वह गुब्बारा था। वह ऊपर खींच रहा था, इसलिए पिंजरा नीचे गया। उसे वापस लगाइए।');
const fell = s => s.b < 3;

const SAID = {
  two: stops(-2), under: own('You guessed 2 floors below 0. That is where it stopped.', 'आपने 0 से 2 मंज़िल नीचे सोचा था। पिंजरा वहीं रुका।'), hang: stops(-5), home: stops(3),
  stamped: own('You stamped −1. It stopped at −1.', 'आपने −1 पर मुहर लगाई थी। पिंजरा −1 पर रुका।'), sent: own('You sent it back. It did stop at −1.', 'आपने लौटाया था। पिंजरा सच में −1 पर ही रुका।'),
  side: own('You guessed {n}. The light is from 1 to 2.', 'आपने {n} सोचा था। रोशनी 1 से 2 तक है।'),
  both: own('You took the answer and sent back the reason. This shows why.', 'आपने जवाब माना, वजह लौटाई। क्यों, यह यहाँ दिखता है।'), reason: own('You stamped his reason. It breaks here.', 'आपने वजह पर मुहर लगाई थी। वह यहाँ टूटती है।'), answer: own('You sent his answer back. The answer 5 stands. The reason does not.', 'आपने जवाब लौटाया था। जवाब 5 सही है। वजह सही नहीं है।'),
};
SAID.zero = SAID.two;

// ---- the opening ----
const open = [
  { id: 'open-taps', kind: 'say', story: true, view: 'wide', text: tr('The light can only tap.', 'रोशनी सिर्फ़ टिमटिमा सकती है।') },
  { id: 'open-far', kind: 'say', story: true, view: 'wide', text: tr('The wire printer would give it words, but it is in the shut workshop, five floors down, too heavy for the stairs.', 'तार वाली मशीन उसे शब्द दे देती। पर वह पाँच मंज़िल नीचे, बंद वर्कशॉप में है, और सीढ़ियों के लिए बहुत भारी है।') },
  { id: 'open-panel', kind: 'say', story: true, text: tr('The panel by the cage gate has four buttons: 3, 2, 1, 0. Below them, bare screw holes.', 'पिंजरे के दरवाज़े पर चार बटन हैं: 3, 2, 1, 0। उनके नीचे बस पेंच के ख़ाली छेद।') },
  { id: 'open-guess', kind: 'choose', face: 'floor', predict: true, commit: true, evidence: 's1-minus', told: { 2: SAID.two, 0: SAID.zero, '-2': SAID.under },
    rows: [{ ask: ['A cage at 3 goes down 5. Where is it?', 'पिंजरा मंज़िल 3 पर है और 5 मंज़िल नीचे जाता है। अब वह कहाँ है?'], answer: -2, across: true,
      cards: [{ id: 2, big: '2' }, { id: 0, big: '0' }, { id: -2, text: own('2 floors below 0', '0 से 2 मंज़िल नीचे') }] }] },
  { id: 'open-pakka', kind: 'say', story: true, who: P, react: 'stamp', text: ['Three take away five? Not allowed. So I did five take away three. Floor 2. PAKKA!', 'तीन में से पाँच? मना है। तो पाँच में से तीन। मंज़िल 2। पक्का!'] },
  only('open-guess', 2, { id: 'open-same', kind: 'say', who: V, text: ['Big number first. That has worked every time until now. Let us test it.', 'बड़ी संख्या पहले। अब तक यह हर बार चला है। देखो, यहाँ चलता है या नहीं।'] }),
];

// ---- scene 1 ----
const hang5 = {
  id: 's1-hang', kind: 'do', task: own('Hang 5 stones, one by one.', '5 पत्थर टाँगिए, एक-एक करके।'), set: { boxS: 5 }, can: ['hang:s'], answer: times('hang:s', 5), until: s => s.s === 5,
  live: s => (s.s < 4 ? ['3 − ', { mine: `${s.s}` }, ` = ${n(3 - s.s)}`] : ['3 − ', { mine: `${s.s}` }, ' = ?']),
  echo: s => (s.s > 3 ? tr('Clunk.', 'खट्।') : null),
  hints: [own('Tap the stone. Each stone takes the cage down one floor.', 'पत्थर को छूइए। हर पत्थर पिंजरे को एक मंज़िल नीचे ले जाता है।'), own('One together: hang a stone, and watch the floor.', 'एक साथ करते हैं: एक पत्थर टाँगिए और मंज़िल देखिए।'), own('3, 2, 1, 0, and one below that. You hang the last one.', '3, 2, 1, 0, और उससे एक नीचे। आख़िरी पत्थर तुम टाँगो।')],
};
const s1Start = [
  { id: 's1-landing', kind: 'say', story: true, view: 'wide', text: tr('We stay on the landing, gate shut, lantern lit.', 'हम बाहर ही खड़े हैं। दरवाज़ा बंद है, लालटेन जल रही है।') },
  { id: 's1-parcel', kind: 'say', story: true, who: V, view: 'wide', text: ['Nobody rides the cage. Pakka is a parcel.', 'पिंजरे में कोई नहीं बैठता। पक्का तो सामान है।'] },
  { id: 's1-fragile', kind: 'say', story: true, who: P, view: 'close', react: 'stamp', text: ['FRAGILE.', 'नाज़ुक।'] },
  { id: 's1-rail', kind: 'say', text: tr('Each balloon on it winds the cage up one floor; each stone winds it down one.', 'हर गुब्बारा पिंजरे को एक मंज़िल ऊपर ले जाता है, हर पत्थर एक मंज़िल नीचे।') },
];
const s1Doors = [
  { id: 's1-door', kind: 'say', story: true, who: P, view: 'close', react: 'stamp', set: { open: -2, bucket: true }, text: ['The door says 2! As I said!', 'दरवाज़े पर 2 लिखा है! मैंने कहा था न!'] },
  { id: 's1-windows', kind: 'say', story: true, who: V, text: ['Floor 2 has windows.', 'मंज़िल 2 पर खिड़कियाँ हैं।'] },
  { id: 's1-bucket', kind: 'say', story: true, who: P, view: 'close', react: 'doubt', text: ['...This one has a bucket.', '...यहाँ तो बाल्टी है।'] },
  { id: 's1-minus', kind: 'do', task: own('Two doors say 2. Chalk a − on the lower one.', 'दो दरवाज़ों पर 2 लिखा है। नीचे वाले पर − लगाइए।'), can: ['minus:-2'], answer: ['minus:-2'], until: s => s.minus?.includes(-2), then: { chalk: null },
    hints: [own('It is two floors below 0.', 'वह 0 से दो मंज़िल नीचे है।')] },
];
const s1Shut = [
  { id: 's1-shut', kind: 'say', story: true, who: V, text: ['I shut these floors, so I took off their buttons. No button, no questions.', 'ये मंज़िलें मैंने बंद कीं, तो बटन भी निकाल दिए। बटन नहीं, तो सवाल नहीं।'] },
];
const s1See = [...s1Start, { ...hang5, live: s => [{ mine: s.s > 3 ? '?' : n(3 - s.s) }] }, ...s1Doors,
  { id: 's1-write', kind: 'write', sum: [{ mine: '−2' }], who: V, text: ['Two floors under zero. We write −2.', 'शून्य से दो मंज़िल नीचे। हम लिखते हैं −2।'] }, ...s1Shut,
  { id: 'back-see', kind: 'choose', set: { minus: ALL }, pic: { left: { u: 9 }, right: { t: 1 } }, again: { left: { u: 9 }, right: { u: 10 } },
    rows: [{ ask: ['Which tray has more cubes, 9 loose ones or 1 rod?', 'किस ट्रे में ज़्यादा घन हैं: 9 खुले घन, या 1 छड़?'], answer: 'rod', across: true, fixed: true,
      cards: [{ id: 'loose', big: '9', text: own('loose cubes', 'खुले घन') }, { id: 'rod', big: '1', text: own('rod', 'छड़') }],
      replies: { loose: own('Open the rod and count what is in it.', 'छड़ खोलिए और गिनिए कि उसमें कितने घन हैं।') } }],
    why: [own('One rod holds 10 cubes. 10 is one more than 9.', 'एक छड़ में 10 घन होते हैं। 10, 9 से एक ज़्यादा है।')], hints: [own('Tap Show me again: the rod opens.', '“फिर से दिखाइए” दबाइए: छड़ खुल जाएगी।')] },
];
const s1Work = [...s1Start, hang5, ...s1Doors,
  { id: 's1-pairs', kind: 'do', task: own('A balloon and a stone cancel. Tap the pairs away.', 'एक गुब्बारा और एक पत्थर कट जाते हैं। जोड़ियाँ हटाइए।'), can: ['pair'], answer: times('pair', 3), until: s => s.cancelled === 3, live: s => ['3 − 5 = ', s.cancelled === 3 ? { mine: '−2' } : '?'], then: { cancelled: 3 },
    hints: [own('Tap a balloon that has a stone under it.', 'वह गुब्बारा छूइए, जिसके नीचे पत्थर है।')] },
  { id: 's1-write', kind: 'write', lead: true, sum: ['3 − 5 = ', { mine: '−2' }], text: tr('Two stones are left:', 'दो पत्थर बचे:') },
  only('open-guess', 2, { id: 's1-order', kind: 'say', text: ['Swapping works when you add: 3 + 5 is 5 + 3. Taking away has an order. Start at 3 and step down 5.', 'जोड़ में अदला-बदली चलती है: 3 + 5 और 5 + 3 बराबर हैं। घटाने में क्रम मायने रखता है। 3 से शुरू कीजिए और 5 क़दम नीचे जाइए।'] }),
  ...s1Shut,
  { id: 's1-chalk', kind: 'do', set: { cancelled: null }, task: own('Chalk a − on the other four doors below 0.', '0 के नीचे के बाक़ी चार दरवाज़ों पर भी − लगाइए।'), can: ['minus:-1', 'minus:-3', 'minus:-4', 'minus:-5'], answer: ['minus:-1', 'minus:-3', 'minus:-4', 'minus:-5'], until: s => FIVE.every(d => s.minus?.includes(d)),
    hints: [own('Every door below 0 gets one.', '0 के नीचे हर दरवाज़े पर एक।')] },
  { id: 'back-burn', kind: 'dial', pic: { left: { h: 6, u: 4 } }, again: { left: { h: 5, t: 9, u: 14 } }, rows: [{ ask: tr('604 cubes, 9 burnt: how many left?', '604 घन थे, 9 जल गए। कितने बचे?'), sum: '604 − 9', answer: 595, keys: true, slips: [{ value: 505, text: own('The slab became 10 rods. You used 1. Where are the other 9?', 'तख़्ती से 10 छड़ें बनीं। आपने 1 खोली। बची हुई 9 कहाँ गईं?') }, { value: 605, text: own('That took 4 from 9. Here 9 must leave, and only 4 cubes are loose. Open a bigger piece.', 'यहाँ 9 में से 4 घटे। जाने तो 9 हैं, और खुले घन सिर्फ़ 4 हैं। कोई बड़ा टुकड़ा खोलिए।') }] }],
    hints: [own('4 loose cubes are not enough. Open a slab first.', '4 खुले घन कम हैं। पहले एक तख़्ती खोलिए।'), own('Open one slab: 604 is 590 and 14. Now burn 9 of the 14.', 'एक तख़्ती खोली: 604 यानी 590 और 14। अब 14 में से 9 जलाइए।'), own('14 take away 9 is 5. So 590 and 5. You put in the last digit.', '14 में से 9 गए, 5 बचे। यानी 590 और 5। आख़िरी अंक तुम लगाओ।')],
    why: [own('604 is 590 and 14. 14 − 9 = 5, so 595 are left.', '604 यानी 590 और 14। 14 − 9 = 5, तो 595 बचे।')] },
  { id: 'back-706', kind: 'choose', pic: { left: { h: 7, u: 6 }, right: { t: 7, u: 6 } }, names: ['706', '76'], rows: [{ ask: tr('Is 706 the same as 76?', 'क्या 706 और 76 एक ही हैं?'), answer: 'no', across: true, fixed: true, cards: [{ id: 'yes', text: own('Yes', 'हाँ') }, { id: 'no', text: own('No', 'नहीं') }], replies: { yes: own('Look at the trays. One has 7 slabs, the other 7 rods.', 'दोनों ट्रे देखिए। एक में 7 तख़्तियाँ हैं, दूसरी में 7 छड़ें।') } }],
    why: [own('The 0 keeps the 7 in the hundreds place.', '0 की वजह से 7 सैकड़े की जगह पर रहता है।')] },
  { id: 'back-076', kind: 'choose', pic: { left: { h: 0, t: 7, u: 6 }, right: { t: 7, u: 6 } }, names: ['076', '76'], rows: [{ ask: own('Is 076 the same as 76?', 'क्या 076 और 76 एक ही हैं?'), answer: 'yes', across: true, fixed: true, cards: [{ id: 'yes', text: own('Yes', 'हाँ') }, { id: 'no', text: own('No', 'नहीं') }], replies: { no: own('0 hundreds adds nothing. Compare the two trays.', '0 सैकड़ा यानी कुछ नहीं जुड़ा। दोनों ट्रे मिलाइए।') } }],
    why: [own('0 hundreds, 7 tens, 6 ones: the same 76.', '0 सैकड़ा, 7 दहाई, 6 इकाई: वही 76।')] },
];

// ---- scene 2 ----
const restText = k => [`Good place to rest: stop ${k} of 3. The light is not going anywhere.`, `रुकने की अच्छी जगह: पड़ाव ${k}, कुल 3। रोशनी कहीं नहीं जा रही। आराम से।`];
const s2Aboard = { id: 's2-aboard', kind: 'say', set: { cancelled: null, minus: ALL, cargo: ['printer'], open: null, chalk: null }, text: tr('The printer is aboard. It needs ink (−5) and paper (−3).', 'मशीन पिंजरे में है। उसे स्याही (−5) और काग़ज़ (−3) चाहिए।') };
// the lift door on −2 is the door of the shut workshop: here the machine is found
const s2Found = { id: 's2-found', kind: 'say', story: true, who: P, view: 'close', react: 'doubt', set: { cancelled: null, minus: ALL, chalk: null, open: -2, bucket: null, cargo: ['printer'] }, text: own('Found it, under all that dust! It is heavy. I will not lift it. I am fragile.', 'मिल गई, इतनी धूल के नीचे! भारी है। मैं नहीं उठाऊँगा। मैं नाज़ुक हूँ।') };
const s2Empty = [
  { id: 's2-empty', kind: 'say', set: { cargo: ['printer', 'ink'], lit: -3, open: null }, text: tr('Now up 2. The balloon box is empty.', 'अब 2 ऊपर जाना है। गुब्बारों का डिब्बा ख़ाली है।') },
  { id: 's2-pakka', kind: 'say', story: true, who: P, react: 'stamp', text: ['No balloons, no up. PAKKA!', 'गुब्बारे नहीं, तो ऊपर जाना नहीं। पक्का!'] },
];
const cardUp = { id: 's2-card', kind: 'say', card: 1, text: ['Take away stones: up.', 'पत्थर हटाओ: ऊपर।'], set: { lit: null, open: -3, cargo: ['printer', 'ink', 'paper'] } };
const pullOne = (id, s, extra) => ({ id, kind: 'do', task: own('Pull off one stone.', 'एक पत्थर हटाइए।'), can: ['pull:s'], answer: ['pull:s'], until: x => x.s === s, live: x => [{ mine: n(x.cage) }], ...extra });
const s2See = [s2Found, { ...s2Aboard, set: { ...s2Aboard.set, b: 3, s: 8, cage: -5, boxS: null } }, ...s2Empty,
  pullOne('s2-off1', 7, { task: own('The paper is above you. Pull off one stone.', 'काग़ज़ ऊपर है। एक पत्थर हटाइए।') }),
  { id: 's2-gone', kind: 'say', who: V, text: ['The stone was pulling down. Now it is gone.', 'पत्थर नीचे खींच रहा था। अब वह नहीं है।'] },
  pullOne('s2-off2', 6, { task: own('One more.', 'एक और।') }), cardUp, { id: 'rest-1', kind: 'rest', stop: 1, of: 3, text: restText(1) }];
const s2Work = [s2Found, s2Aboard,
  { id: 's2-ink', kind: 'do', task: own('Fetch the ink: go down to −5.', 'स्याही लाइए: −5 तक जाइए।'), set: { boxS: 3, lit: -5 }, can: ['hang:s'], answer: times('hang:s', 3), until: s => s.s === 8, live: s => ['−2 − ', { mine: `${s.s - 5}` }, ` = ${n(3 - s.s)}`],
    hints: [own('Each stone on the rail is one floor down.', 'हर पत्थर एक मंज़िल नीचे।')] },
  ...s2Empty,
  { id: 's2-pull', kind: 'do', task: own('Get up to −3. Try things.', '−3 तक ऊपर जाइए। आज़माकर देखिए।'), can: ['pull:s', 'pull:b'], answer: ['pull:s', 'pull:s'], until: s => s.s === 6 && s.b === 3, live: s => [{ mine: n(s.cage) }], slips: [{ when: fell, text: wasBalloon }],
    hints: [own('What on the rail is pulling the cage down?', 'रेल पर कौन-सी चीज़ पिंजरे को नीचे खींच रही है?'), own('One step together: pull off one stone, and watch.', 'एक क़दम साथ: एक पत्थर हटाइए और देखिए।'), own('Stones pull down. One is off: −4. You pull off the next.', 'पत्थर नीचे खींचते हैं। एक हटा: −4। अगला तुम हटाओ।')] },
  { id: 's2-write', kind: 'write', sum: ['−5 − ', { lit: '(−2)' }, ' = ', { mine: '−3' }], who: V, text: ['The brackets hold one thing: two stones.', 'कोष्ठक में एक ही चीज़ है: दो पत्थर।'] },
  cardUp, { id: 'rest-1', kind: 'rest', stop: 1, of: 3, text: restText(1) }];

// ---- scene 3 ----
const s3Bell = { id: 's3-bell', kind: 'say', set: { goat: -5, open: null }, text: tr('A goat bell rings: Baaki took the stairs, and she is two floors below the cage.', 'घंटी बजी। बकरी बाक़ी सीढ़ियों से नीचे उतर गई है। वह पिंजरे से दो मंज़िल नीचे है।') };
const s3Hang = { id: 's3-hang', kind: 'do', task: own('Go down to her: hang 2 stones.', 'उसके पास जाइए: 2 पत्थर टाँगिए।'), set: { boxS: 2 }, can: ['hang:s'], answer: times('hang:s', 2), until: s => s.s === 8, live: s => ['−3 − ', { mine: `${s.s - 6}` }, ` = ${n(3 - s.s)}`], then: { chalk: null },
  hints: [own('Hang a stone and watch which way it goes.', 'एक पत्थर टाँगिए और देखिए किधर जाता है।')] };
const s3Speed = { id: 's3-speed', kind: 'say', story: true, who: P, view: 'close', react: 'doubt', set: { open: -5 }, text: ['I was wrong at great speed. Downwards.', 'मैं ग़लत था, पर तेज़ी से। वह भी नीचे की ओर।'] };
const s3Home = { id: 's3-stairs', kind: 'say', story: true, set: { goat: null }, text: tr('She walks home by the stairs.', 'वह सीढ़ियों से घर लौट गई।') };
const s3See = [s3Bell,
  { id: 's3-pakka', kind: 'say', story: true, who: P, react: 'stamp', text: ['The goat is on the roof. PAKKA!', 'बकरी छत पर है। पक्का!'] },
  { ...s3Hang, task: own('Hang one stone, then one more.', 'एक पत्थर टाँगिए, फिर एक और।'), live: s => [{ mine: n(s.cage) }] }, s3Speed,
  { id: 's3-straw', kind: 'say', story: true, react: ['baaki', 'eat'], text: ['Straw: all gone.', 'पुआल: सफ़ाचट।'] }, s3Home,
  { id: 's3-card', kind: 'say', card: 2, who: V, text: ['Stones on: down. Stones off: up.', 'पत्थर जोड़ो: नीचे। हटाओ: ऊपर।'] },
  { id: 's3-game', kind: 'game', game: 'cage', levels: [1, 2], set: { b: 3, s: 4, cage: -1, open: null } }, { id: 'rest-2', kind: 'rest', stop: 2, of: 3, text: restText(2) }];
const s3Work = [s3Bell,
  { id: 's3-guess', kind: 'choose', face: 'floor', predict: true, commit: true, evidence: 's3-hang', told: SAID.hang, rows: [{ ask: tr('The wall asks −3 − 2.', 'दीवार पर लिखा है: −3 − 2।'), sum: ['−3 − 2 = ?'], answer: -5, across: true, cards: [5, 1, -1, -5].map(id => ({ id, big: n(id) })) }] },
  { id: 's3-pakka', kind: 'say', story: true, who: P, react: 'stamp', text: ['Two minuses make a plus! ALWAYS! Plus 5. The goat is on the roof. PAKKA!', 'दो माइनस मिलकर प्लस! हमेशा! प्लस 5। बकरी छत पर है। पक्का!'] },
  only('s3-guess', 5, { id: 's3-same', kind: 'say', who: V, text: ['It worked when stones came off. Is anything coming off now?', 'पत्थर हटे थे, तब चला था। अभी कुछ हट रहा है?'] }),
  only('s3-guess', 5, { id: 's3-look', kind: 'say', text: twoMinuses }),
  s3Hang, s3Speed,
  { id: 's3-straw', kind: 'say', story: true, react: ['baaki', 'eat'], text: ['Baaki studies the leftover straw. There is no leftover straw.', 'बकरी बाक़ी ग़ौर से देखती है कि कितना पुआल बचा है। कुछ नहीं बचा।'] }, s3Home,
  { id: 's3-card', kind: 'say', card: 2, text: ['Add stones: down.', 'पत्थर जोड़ो: नीचे।'] },
  { id: 's3-stamp', kind: 'stamp', evidence: 's3-pull', told: { stamp: SAID.stamped, 'send-back': SAID.sent }, set: { open: null }, offer: ['Now 4 stones off. That is −1.', 'अब 4 पत्थर हटे। यानी −1।'], rows: [{ answer: 'stamp' }] },
  { id: 's3-pull', kind: 'do', task: own('Pull off 4 stones and see.', '4 पत्थर हटाइए और देखिए।'), can: ['pull:s'], answer: times('pull:s', 4), until: s => s.s === 4, live: s => (s.s === 4 ? ['−5 − (−4) = ', { mine: '−1' }] : [s.s < 8 ? '−5 → ' : '', { mine: n(s.cage) }]) },
  only('s3-stamp', 'send-back', { id: 's3-fair', kind: 'say', who: V, text: own('This time he was right. Do not listen to the voice. Look where it lands.', 'इस बार वह सही था। आवाज़ पर मत जाओ। देखो, कहाँ रुका।') }),
  { id: 's3-game', kind: 'game', game: 'cage', levels: [1, 2, 4] },
  { id: 's3-bags', kind: 'game', game: 'cage', levels: [7], required: true }, { id: 'rest-2', kind: 'rest', stop: 2, of: 3, text: restText(2) }];

// ---- two quick ones and the task ----
const up4 = { from: { bench: true, minus: null, b: 6, s: 4, cage: 2, lit: null }, acts: times('pull:s', 4) }, down4 = { from: { bench: true, minus: null, b: 0, s: 2, cage: -2, boxS: 4 }, acts: times('hang:s', 4) };
const benchOff = { bench: null, minus: ALL, b: 3, s: 4, cage: -1, boxS: null, lit: 3, cargo: ['printer', 'ink', 'paper'] };
const greater = { ask: tr('Which is greater, −5 or −3?', 'कौन-सी संख्या बड़ी है: −5 या −3?'), answer: -3, across: true, fixed: true, cards: [{ id: -5, big: '−5' }, { id: -3, big: '−3' }], replies: { '-5': ['Above zero, further is greater. Below zero, further is lower. Look which door is higher.', 'शून्य के ऊपर, जितना दूर उतना बड़ा। शून्य के नीचे, जितना दूर उतना छोटा। देखिए, कौन-सा दरवाज़ा ऊपर है।'] } };
const taskSee = [
  { id: 'quick', kind: 'choose', set: { bench: true, minus: null, b: 3, s: 2, cage: 1, lit: null, cargo: null }, rows: [{ ask: own('The cage is at 1. Which one sends it up?', 'पिंजरा 1 पर है। किससे वह ऊपर जाएगा?'), answer: 'off', across: true, cards: [{ id: 'off', text: tr('one stone off', 'एक पत्थर हटाना') }, { id: 'on', text: tr('one stone on', 'एक पत्थर टाँगना') }],
    replies: { on: own('A stone pulls down. One more stone pulls down more.', 'पत्थर नीचे खींचता है। एक और पत्थर, और नीचे।') } }] },
  { id: 'quick-off', kind: 'say', run: { from: { bench: true, minus: null, b: 3, s: 2, cage: 1 }, acts: ['pull:s'] }, text: own('One stone off: from 1 up to 2.', 'एक पत्थर हटा: 1 से ऊपर, 2 पर।') },
  { id: 'quick-on', kind: 'say', run: { from: { bench: true, minus: null, b: 3, s: 2, cage: 1, boxS: 1 }, acts: ['hang:s'] }, text: own('One stone on: from 1 down to 0.', 'एक पत्थर टँगा: 1 से नीचे, 0 पर।') },
  { id: 'see-greater', kind: 'choose', set: { ...benchOff, lit: [-5, -3] }, rows: [greater], why: [own('−3 is higher up than −5.', '−3, −5 से ऊपर है।')] },
  { id: 'task-chalk', kind: 'choose', face: 'floor', predict: true, evidence: 'task-pull', told: SAID.home, set: { ...benchOff, lit: null }, rows: [{ ask: own('All 4 stones come off. Where will the cage stop?', 'चारों पत्थर हटेंगे। पिंजरा कहाँ रुकेगा?'), answer: 3, across: true, cards: [-5, 2, 3].map(id => ({ id, big: n(id) })) }] },
  { id: 'task-pull', kind: 'do', set: { lit: 3 }, task: own('Pull off stones until it arrives.', 'पत्थर हटाते जाइए, जब तक वह पहुँच न जाए।'), can: ['pull:s'], answer: times('pull:s', 4), until: s => s.s === 0, live: s => [{ mine: n(s.cage) }], then: { chalk: null, home: true, cargo: null, lit: null } },
  { id: 'task-home', kind: 'say', who: V, view: 'wide', text: ['You brought the printer home.', 'प्रिंटर तुम्हारी वजह से घर पहुँचा।'] },
];
const taskWork = [
  { id: 'quick', kind: 'dial', commit: true, set: { lit: null, open: null }, rows: [
    { sum: ['2 − (−4)'], answer: 6, min: -10, max: 10, slips: [{ value: -2, text: ['Taking away makes less when the thing was pulling up. Stones pull down. Pull off 4 and watch.', 'ऊपर खींचने वाली चीज़ हटे, तो संख्या घटती है। पत्थर नीचे खींचते हैं। 4 पत्थर हटाइए और देखिए।'], trial: { text: own('Pull off 4 stones', '4 पत्थर हटाइए'), run: up4 } }],
      hints: [own('The brackets hold 4 stones. They come off.', 'कोष्ठक में 4 पत्थर हैं। वे हट रहे हैं।'), own('One step together: one stone off, and 2 becomes 3.', 'एक क़दम साथ: एक पत्थर हटा, तो 2 से 3।'), own('2, then 3, 4, 5. One stone is still to come off.', '2, फिर 3, 4, 5। अभी एक पत्थर हटना बाक़ी है।')] },
    { sum: ['−2 − 4'], answer: -6, min: -10, max: 10, slips: [{ value: 6, text: twoMinuses, trial: { text: own('Hang 4 stones', '4 पत्थर टाँगिए'), run: down4 } }],
      hints: [own('No brackets, so nothing comes off. 4 stones go on.', 'कोष्ठक नहीं, तो कुछ हट नहीं रहा। 4 पत्थर टँग रहे हैं।'), own('One step together: one stone on, and −2 becomes −3.', 'एक क़दम साथ: एक पत्थर टँगा, तो −2 से −3।'), own('−2, then −3, −4, −5. One stone is still to go on.', '−2, फिर −3, −4, −5। अभी एक पत्थर टँगना बाक़ी है।')] }] },
  { id: 'quick-off', kind: 'write', run: up4, sum: ['2 − ', { lit: '(−4)' }, ' = ', { mine: '6' }], text: own('4 stones off: up 4.', '4 पत्थर हटे: 4 ऊपर।') },
  { id: 'quick-on', kind: 'write', run: down4, sum: ['−2 − 4 = ', { mine: '−6' }], text: own('4 stones on: down 4.', '4 पत्थर टँगे: 4 नीचे।') },
  { id: 'task-plan', kind: 'say', set: benchOff, text: tr('Bring the printer to 3. The balloon box is still empty.', 'प्रिंटर को 3 तक लाइए। गुब्बारों का डिब्बा अब भी ख़ाली है।') },
  { id: 'task-slate', kind: 'choose', rows: [{ ask: own('Which reason do we give Pakka?', 'पक्का को कौन-सी वजह दें?'), answer: 'each', cards: [
    { id: 'plus', text: ['4 stones off. Two minus signs always make a plus.', '4 पत्थर हटे। दो माइनस हमेशा प्लस बनाते हैं।'] },
    { id: 'each', text: ['4 stones off. Each pulled down 1, so up 4.', '4 पत्थर हटे। हर एक 1 नीचे खींचता था, तो 4 ऊपर।'] },
    { id: 'fewer', text: ['4 things off. Fewer things hanging is always higher.', '4 चीज़ें हटीं। जितनी कम चीज़ें, उतना ऊपर।'] }],
    replies: {
      plus: { text: own('Pakka tries it on −3 − 2. The slate says 5. The model lands at −5.', 'पक्का इसे −3 − 2 पर आज़माता है। वजह कहती है 5। नमूना −5 पर रुकता है।'), run: { from: { bench: true, minus: null, b: 3, s: 6, cage: -3, boxS: 2, lit: null, cargo: null }, acts: times('hang:s', 2) } },
      fewer: { text: own('Pakka pulls off a balloon. Fewer things hang, and the model sinks.', 'पक्का एक गुब्बारा हटाता है। चीज़ें कम हुईं, फिर भी नमूना नीचे गया।'), run: { from: { bench: true, minus: null, b: 3, s: 4, cage: -1, lit: null, cargo: null }, acts: ['pull:b'] } } } }],
    why: [own('Pakka tests it both ways on the small model. It holds.', 'पक्का छोटे नमूने पर इसे दोनों तरह से जाँचता है। वजह टिकती है।')] },
  { id: 'task-pull', kind: 'do', task: own('Now bring it home.', 'अब इसे घर लाइए।'), can: ['pull:s', 'pull:b'], answer: times('pull:s', 4), until: s => s.s === 0 && s.b === 3, live: s => (s.s === 0 && s.b === 3 ? ['−1 − (−4) = ', { mine: '3' }] : [s.cage === -1 ? '' : '−1 → ', { mine: n(s.cage) }]), slips: [{ when: fell, text: wasBalloon }], then: { home: true, cargo: null, lit: null },
    hints: [own('What is still pulling down?', 'अब भी कौन-सी चीज़ नीचे खींच रही है?'), own('One step together: one stone off. −1 becomes 0.', 'एक क़दम साथ: एक पत्थर हटा। −1 से 0।'), own('0, 1, 2. One stone is left. You pull it off.', '0, 1, 2। एक पत्थर बचा है। उसे तुम हटाओ।')] },
  { id: 'task-aha', kind: 'say', text: ['A minus on a number is its side. A minus between numbers says take away.', 'संख्या पर लगा माइनस उसकी तरफ़ बताता है। दो संख्याओं के बीच का माइनस कहता है: हटाओ।'] },
  { id: 'task-aha2', kind: 'say', text: ['Take away a stone, and you rise.', 'पत्थर हटा, तो पिंजरा ऊपर।'] },
  { id: 'fresh', kind: 'dial', noPic: true, rows: [
    { sum: ['−6 − (−4)'], answer: -2, min: -14, max: 14, hints: [own('4 stones come off. Which way is that?', '4 पत्थर हट रहे हैं। यह किधर ले जाएगा?'), own('One step together: one off, and −6 becomes −5.', 'एक क़दम साथ: एक हटा, तो −6 से −5।'), own('−6, −5, −4, −3. One stone is still to come off.', '−6, −5, −4, −3। अभी एक पत्थर हटना बाक़ी है।')] },
    { sum: ['−6 − 4'], answer: -10, min: -14, max: 14, hints: [own('4 stones go on. Which way is that?', '4 पत्थर टँग रहे हैं। यह किधर ले जाएगा?'), own('One step together: one on, and −6 becomes −7.', 'एक क़दम साथ: एक टँगा, तो −6 से −7।'), own('−6, −7, −8, −9. One stone is still to go on.', '−6, −7, −8, −9। अभी एक पत्थर टँगना बाक़ी है।')] }],
    why: [own('Stones off: up 4. Stones on: down 4.', 'पत्थर हटे: 4 ऊपर। पत्थर टँगे: 4 नीचे।')] },
];

// ---- scene 4 ----
const wires = [
  { id: 's4-biscuits', kind: 'say', spine: true, who: W, view: 'wide', set: { home: true, cargo: null }, text: ['I AM NOT A FAULT. I HAVE BISCUITS.', 'मैं ख़राबी नहीं हूँ। मेरे पास बिस्कुट हैं।'] },
  { id: 's4-belt', kind: 'say', spine: true, who: V, view: 'wide', text: ['Ask if its belt is clipped.', 'पूछो, पेटी बँधी है?'] },
  { id: 's4-hooks', kind: 'say', spine: true, who: W, view: 'wide', text: ['BOTH HOOKS. WARM. NO HURRY.', 'दोनों हुक लगे हैं। ठंड भी नहीं। कोई जल्दी नहीं।'] },
  { id: 's4-coming', kind: 'say', spine: true, send: true, who: 'you', view: 'wide', text: ['WE ARE COMING.', 'हम आ रहे हैं।'] },
];
const which = { id: 's4-which', kind: 'say', who: W, view: 'wide', text: ['WHICH SIDE? WORK IT OUT. I AM MORE THAN −1.', 'किस तरफ़? ख़ुद पता करो। मैं −1 से ज़्यादा हूँ।'] };
const talk = [...wires,
  { id: 's4-faults', kind: 'say', story: true, who: P, view: 'wide', react: 'doubt', text: ['Since when do faults wear belts?', 'ख़राबी पेटी कब से पहनने लगी?'] },
  { id: 's4-paper', kind: 'say', story: true, view: 'wide', react: ['vahida', 'pocket'], text: tr('Vahida folds the paper into her pocket.', 'वहीदा काग़ज़ मोड़कर जेब में रख लेती है।') },
  { id: 's4-paperwork', kind: 'say', story: true, who: V, view: 'wide', text: ['Paperwork.', 'काग़ज़ी कार्रवाई।'] }, which,
  { id: 's4-turn', kind: 'do', set: { minus: ALL, home: true }, task: own('Turn the shaft on its side.', 'लिफ़्ट की इस सुरंग को लिटा दीजिए।'), can: ['turn'], answer: ['turn'], until: s => s.turned },
  { id: 's4-integers', kind: 'say', text: tr('0, the lamps on this side and their twins on that side: together, the integers.', '0, इस तरफ़ के लैंप और उस तरफ़ के उनके जोड़ीदार: सब मिलकर पूर्णांक।') },
];
const stripAfter = { from: -2, to: 2, marks: [-2, -1, 0, 1, 2], dark: [[1, 2]], metres: '1,000', line: tr('dark, one side only', 'अँधेरा, अब एक ही तरफ़') };
const light = { id: 's4-light', kind: 'do', set: { light: -1 }, task: own('Drag the light over every place greater than −1.', 'जो जगहें −1 से ज़्यादा हैं, उन सब पर रोशनी खींचिए।'), can: ['light:*'], answer: ['light:2'], until: s => s.light >= 2, slips: [{ when: s => s.light < -1, text: own('That side was down in the shaft. Those are less than −1.', 'सुरंग में वह तरफ़ नीचे थी। वे −1 से कम हैं।') }],
  hints: [own('Start at −1 and go the way that was up.', '−1 से शुरू कीजिए और उधर जाइए, जिधर ऊपर था।'), own('0 is greater than −1. Pull the light past it.', '0, −1 से बड़ा है। रोशनी को उसके पार ले जाइए।'), own('0, 1, and on to 2. You finish it.', '0, 1, और आगे 2 तक। पूरा तुम करो।')] };
const lastLines = [
  { id: 's4-glance', kind: 'say', story: true, view: 'wide', set: { turned: null }, react: ['vahida', 'away'], text: ['Vahida was already looking that way.', 'वहीदा पहले से उसी तरफ़ देख रही थी।'] },
  { id: 's4-strip', kind: 'strip', strip: stripAfter },
];
const hook = [
  { id: 'hook-wire', kind: 'say', spine: true, who: W, set: { marker: null, light: 2, turned: true }, text: ['RIGHT SIDE. NOW STOP POINTING AT LAMPS. I AM NOT AT ONE OF YOURS.', 'तरफ़ सही है। अब लैंपों की ओर इशारा करना बंद करो। मैं तुम्हारे किसी लैंप पर नहीं हूँ।'] },
  { id: 'hook-between', kind: 'say', story: true, text: ['Between Lamp 1 and Lamp 2 there are no doors and no number plates.', 'लैंप 1 और लैंप 2 के बीच न कोई दरवाज़ा है, न कोई नंबर-प्लेट।'] },
  { id: 'hook-ask', kind: 'say', text: ['What do you call a place in between?', 'बीच की जगह को क्या कहें?'] },
  { id: 'rest-3', kind: 'rest', stop: 3, of: 3, text: restText(3) },
];
const end = { id: 'end', kind: 'end' };
const s4See = [...talk, { ...light, task: own('Drag the light the way that was up.', 'रोशनी को उधर खींचिए, जिधर ऊपर था।') },
  { id: 's4-this-way', kind: 'say', who: V, text: ['More than −1 is this way. So is our light.', '−1 से ज़्यादा इस तरफ़ है। हमारी रोशनी भी।'] }, ...lastLines, ...hook];
const read = s => [[tr('Address', 'पता'), n(s.marker)], [tr('Steps from 0', '0 से क़दम'), `${Math.abs(s.marker)}`]];
const s4Work = [...talk,
  { id: 's4-side', kind: 'choose', predict: true, commit: true, evidence: 's4-light', told: SAID.side, rows: [{ ask: own('It is more than −1. Which side is the light on?', 'वह −1 से ज़्यादा है। रोशनी किस तरफ़ है?'), answer: 'right', fixed: true, across: true, cards: [{ id: 'left', text: own('from −2 to −1', '−2 से −1 तक') }, { id: 'right', text: own('from 1 to 2', '1 से 2 तक') }] }] },
  { id: 's4-pakka', kind: 'say', story: true, who: P, text: ['Two is more than one. So, near −2. PAKKA!', 'दो एक से ज़्यादा है। तो −2 के पास। पक्का!'] },
  only('s4-side', 'left', { id: 's4-same', kind: 'say', who: V, text: ['On the 1, 2, 3 side, that is how it goes. Which way was up in the shaft?', '1, 2, 3 वाली तरफ़ ऐसा ही होता है। सुरंग में ऊपर किधर था?'] }),
  light,
  { id: 's4-dark', kind: 'say', text: tr('From −2 to −1 stays dark; from 1 to 2 is lit.', '−2 से −1 तक अँधेरा है; 1 से 2 तक रोशनी।') },
  ...lastLines,
  { id: 'sim-five', kind: 'do', set: { turned: null, light: null, home: null, marker: 3 }, task: own('Drag the marker down to −5. Watch its pale twin.', 'निशान को −5 तक खींचिए। उसका हल्का जोड़ीदार देखिए।'), can: ['marker:*'], answer: ['marker:-5'], until: s => s.marker === -5, read },
  { id: 'sim-zero', kind: 'do', task: own('Now bring it slowly to 0.', 'अब उसे धीरे-धीरे 0 तक लाइए।'), can: ['marker:*'], answer: ['marker:0'], until: s => s.marker === 0, read, why: [tr('At 0 the twins meet.', '0 पर दोनों जोड़ीदार मिल जाते हैं।')] },
  { id: 'sim-ask', kind: 'choose', set: { marker: -3 }, rows: [
    greater,
    { ask: tr('Which is further from 0?', '0 से ज़्यादा दूर कौन-सी है?'), answer: -5, across: true, fixed: true, cards: [{ id: -5, big: '−5' }, { id: -3, big: '−3' }], replies: { '-3': own('Count the steps to 0: 3 from here, 5 from −5.', '0 तक के क़दम गिनिए: यहाँ से 3, −5 से 5।') } }] },
  { id: 'sim-pakka', kind: 'say', story: true, who: P, text: ['One number can lose and still be further away?', 'हारकर भी ज़्यादा दूर?'] },
  { id: 'sim-lost', kind: 'say', story: true, who: V, text: ['Ask anyone who has been lost.', 'किसी भटके हुए से पूछो।'] },
  { id: 'sim-turn', kind: 'do', task: own('Turn the shaft again. Do the two numbers change?', 'सुरंग फिर से लिटाइए। क्या दोनों संख्याएँ बदलती हैं?'), can: ['turn'], answer: ['turn'], until: s => s.turned, read, why: [tr('Turning changes neither readout.', 'घुमाने से दोनों में से कुछ नहीं बदलता।')] },
  ...hook];

// ---- Break it: the extra problems, after the third rest ----
const extras = [
  { id: 'bk-sacks', kind: 'game', game: 'cage', levels: [9, 10], set: { minus: ALL, turned: null, light: null, marker: null, bench: null, home: null, b: 3, s: 0, cage: 3 } },
  { id: 'bk-reason', kind: 'stamp', offer: ['3 − (−2) = 5, because two minuses always make a plus.', '3 − (−2) = 5, क्योंकि दो माइनस हमेशा प्लस बनाते हैं।'], evidence: 'bk-because', told: { 'stamp,send-back': SAID.both, 'stamp,stamp': SAID.reason, 'send-back,send-back': SAID.answer, 'send-back,stamp': SAID.answer }, rows: [{ label: own('His answer: 5', 'उसका जवाब: 5'), answer: 'stamp' }, { label: own('His reason: two minuses always make a plus', 'उसकी वजह: दो माइनस हमेशा प्लस बनाते हैं'), answer: 'send-back' }] },
  { id: 'bk-because', kind: 'write', spine: true, run: { from: { bench: true, minus: null, b: 3, s: 6, cage: -3, boxS: 2 }, acts: times('hang:s', 2) }, sum: ['−3 − 2 = ', { mine: '−5' }], text: own('The answer 5 is right. The reason breaks here: two minuses, and the cage goes down.', 'जवाब 5 सही है। वजह यहाँ टूटती है: दो माइनस हैं, फिर भी पिंजरा नीचे गया।') },
  { id: 'bk-build', kind: 'build', set: { bench: true, minus: null, b: 3, s: 0, cage: 3, boxS: null }, task: tr('from any floor, taking away 2 stones goes up 2.', 'किसी भी मंज़िल से 2 पत्थर हटें, तो 2 ऊपर जाते हैं।'), order: ['zero', 'hang', 'off', 'stay'], tiles: [
    { id: 'zero', text: ['A tied pair is +1 and −1, worth 0.', 'एक बँधी जोड़ी यानी +1 और −1, कुल 0।'] }, { id: 'hang', text: ['Hang 2 pairs. The floor has not changed.', '2 जोड़ियाँ टाँगो। मंज़िल वही रही।'] },
    { id: 'off', text: ['Pull off their 2 stones.', 'उनके 2 पत्थर हटाओ।'] }, { id: 'stay', text: ['2 extra balloons stay: up 2.', '2 गुब्बारे ज़्यादा बचे: 2 ऊपर।'] },
    { id: 'false', text: ['Two minus signs always make a plus.', 'दो माइनस हमेशा प्लस बनाते हैं।'] }],
    falseReply: own('With this one Pakka also runs −3 − 2, and sinks.', 'इसे मानकर पक्का −3 − 2 भी चलाता है, और नीचे चला जाता है।'), falseRun: { from: { bench: true, minus: null, b: 3, s: 6, cage: -3, boxS: 2 }, acts: times('hang:s', 2) },
    hints: [own('Start with what a tied pair is worth.', 'पहले बताइए कि एक बँधी जोड़ी कितने की है।'), own('Next: the one that hangs pairs before anything comes off.', 'कुछ हटाने से पहले जोड़ियाँ टाँगनी होंगी।'), own('Worth 0, hang them, pull off the stones. You place the last one.', 'कुल 0, टाँगीं, पत्थर हटाए। आख़िरी वजह तुम रखो।')] },
  { id: 'bk-runs', kind: 'write', run: { from: { bench: true, minus: null, b: 3, s: 0, cage: 3 }, acts: [] }, sum: ['3 → 5   −40 → −38'], text: tr('Pakka runs the chain from 3, −40 and 1,000.', 'पक्का इन्हीं वजहों को 3, −40 और 1,000 से चलाकर देखता है।') },
  { id: 'bk-thousand', kind: 'write', sum: ['1,000 → ', { mine: '1,002' }], text: own('It holds from any floor. That is what a proof does.', 'किसी भी मंज़िल से यही होता है। सिद्ध करना इसी को कहते हैं।') },
];

export default {
  id: 2, title: ['The Floor Under Zero', 'शून्य के नीचे की मंज़िल'], first: { cage: 3, b: 3, s: 0 }, move, place: () => import('../places/ch2.js'),
  log: [tr('The Finder is awake on 298 light-cubes. It locks only at whole lamps.', 'फ़ाइंडर 298 रोशनी-घनों से जाग गया है। वह सिर्फ़ पूरी संख्या वाले लैंप पर टिकता है।'), tr('Lamps run both ways from the Depot. The light is between 1 and 2 away. Fog hides which side.', 'डिपो से लैंप दोनों तरफ़ जाते हैं। रोशनी 1 और 2 के बीच की दूरी पर है। किस तरफ़, यह कोहरे में छुपा है।')],
  strip: { from: -2, to: 2, marks: [-2, -1, 0, 1, 2], dark: [[-2, -1], [1, 2]], metres: '1,000', line: tr('dark, on one side or the other', 'अँधेरा, इस तरफ़ या उस तरफ़') },
  question: open[3].rows[0].ask,
  aha: ['A minus on a number is its side. A minus between numbers says take away. Take away a stone, and you rise.', 'संख्या पर लगा माइनस उसकी तरफ़ बताता है। दो संख्याओं के बीच का माइनस कहता है: हटाओ। पत्थर हटा, तो पिंजरा ऊपर।'],
  paths: {
    see: [{ id: 'open', steps: open }, { id: 's1', steps: s1See }, { id: 's2', steps: s2See }, { id: 's3', steps: s3See }, { id: 's4', steps: [...taskSee, ...s4See, end] }],
    work: [{ id: 'open', steps: open }, { id: 's1', steps: s1Work }, { id: 's2', steps: s2Work }, { id: 's3', steps: s3Work }, { id: 's4', steps: [...taskWork, ...s4Work, end] }],
    break: [{ id: 'open', steps: open }, { id: 's1', steps: s1Work }, { id: 's2', steps: s2Work }, { id: 's3', steps: s3Work }, { id: 's4', steps: [...taskWork, ...s4Work] }, { id: 'more', steps: [...extras, { ...end, set: { bench: null, minus: ALL, b: 3, s: 0, cage: 3, home: true } }] }],
  },
  breakFrom: 'bk-sacks',
  jump: { steps: [
    { id: 'jump-sacks', kind: 'dial', one: true, set: { b: 4, s: 3, sealed: true, cage: -5, minus: ALL, lit: null }, show: { s: 2, cage: -2 }, missed: own('It is −2. The story shows why.', 'जवाब −2 है। क्यों, यह कहानी दिखाएगी।'), rows: [{ ask: ['4 balloons and three sealed sacks, all alike, sit at −5. One sack comes off. Where does the cage stop?', '4 गुब्बारे और एक जैसी तीन बंद बोरियाँ: पिंजरा −5 पर है। एक बोरी हटी। पिंजरा कहाँ रुकेगा?'], answer: -2, start: -5, min: -12, max: 12 }], why: [own('The three sacks pull down 9, so 3 each.', 'तीनों बोरियाँ मिलकर 9 नीचे खींचती हैं, यानी हर एक 3।')] },
    { id: 'jump-done', kind: 'say', view: 'wide', set: { b: 3, s: 0, sealed: null, cage: 3, home: true, minus: ALL }, text: ['Went below zero, and found that taking away a downward pull sends you up.', 'शून्य से नीचे गए, और देखा कि नीचे खींचने वाली चीज़ हटे तो ऊपर जाते हैं।'] },
    ...wires, which, { ...light, id: 'jump-light', kind: 'say', set: { turned: true, light: 2 }, who: V, text: ['More than −1 is this way. So is our light.', '−1 से ज़्यादा इस तरफ़ है। हमारी रोशनी भी।'], task: undefined },
    { id: 's4-strip', kind: 'strip', strip: stripAfter }, { id: 's3-bags', kind: 'game', game: 'cage', levels: [7], required: true }, { id: 'jump-end', kind: 'end' }] },
  hard: { game: 'cage', level: 8 },
  textbook: [
    [tr('Negative number', 'ऋणात्मक संख्या'), tr('less than 0, like −2.', '0 से छोटी संख्या, जैसे −2।')],
    [['Integers', 'पूर्णांक'], tr('the whole numbers and their mirror twins: … −2, −1, 0, 1, 2 …', 'पूर्ण संख्याएँ और 0 के उस पार उनके जोड़ीदार: … −2, −1, 0, 1, 2 …')],
    [['Additive inverse', 'योज्य प्रतिलोम'], tr('the twin that cancels: 3 + (−3) = 0.', 'वह जोड़ीदार जो काट देता है: 3 + (−3) = 0।')]],
  family: {
    topic: ['numbers below zero.', 'शून्य से नीचे की संख्याएँ।'], done: ['Went below zero, and found that taking away a downward pull sends you up.', 'शून्य से नीचे गए, और देखा कि नीचे खींचने वाली चीज़ हटे तो ऊपर जाते हैं।'],
    see: { ask: ['A lift at floor 1 goes down 2 floors. Where is it?', 'लिफ़्ट मंज़िल 1 पर है और 2 मंज़िल नीचे जाती है। अब कहाँ है?'], answer: '−1' },
    others: { ask: ['One town is at −5 °C, another at −3 °C. Which is warmer?', 'एक शहर में −5 °C है, दूसरे में −3 °C। ज़्यादा गर्म कौन-सा?'], answer: ['−3 °C.', '−3 °C वाला।'] },
    hear: ['−5, because 5 is bigger', '−5, क्योंकि 5 बड़ा है'], then: ['that rule works above zero. Say nothing yet; draw a staircase with 0 in the middle and find both steps together.', 'यह नियम शून्य के ऊपर चलता है। टोकिए मत; एक सीढ़ी बनाइए, बीच में 0 लिखिए, और दोनों पायदान साथ ढूँढिए।'],
  },
  classview: { vote: tr('−3 − 2 is 5, 1, −1 or −5?', '−3 − 2 कितना है: 5, 1, −1 या −5?'), answer: '−5', show: 'ch2-s3', notebook: tr('Write one sum with two minus signs that goes up, and one that goes down.', 'दो माइनस वाला एक सवाल लिखो जो ऊपर ले जाए, और एक जो नीचे ले जाए।') },
};
