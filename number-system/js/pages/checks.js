// The seven quick moves behind "Find my starting job" (teaching-plan.md, section 5). No timer, no marks, nothing is called right or wrong.
// A slip gets a second, different question. Two topics unsure: stop. The first unsure topic names the job.
import { checks as C } from './words.js';
const fr = (a, b) => `<span class="chalk-fr"><i>${a}</i><i>${b}</i></span>`, chalk = s => `<p class="quick-big">${s}</p>`;
const M = x => ({ big: x, text: ['m', 'मी'] });
const lamps = (a, b) => `<svg viewBox="0 0 340 150"><path class="q-ground" d="M10 118H330"/><path class="q-hut" d="M12 118V96h30v22zM6 98 27 82l21 16z"/>${[a, b].map(n => { const x = 27 + n * 34; return `<path class="q-post" d="M${x} 118V56"/><circle class="q-halo" cx="${x}" cy="50" r="24"/><circle class="q-lamp" cx="${x}" cy="50" r="8"/><text x="${x}" y="142">${n}</text>`; }).join('')}</svg>`;
const planks = (a, b) => `<svg viewBox="0 0 340 150">${[[a, 20, 34], [b, 20, 92]].map(([[n, d], x, y]) => `<g transform="translate(${x} ${y})"><rect class="q-plank" width="${300 * n / d}" height="26" rx="2"/><path class="q-grain" d="M6 9h${300 * n / d - 14}M10 18h${300 * n / d - 26}"/><foreignObject x="${300 * n / d + 8}" y="-14" width="90" height="56"><p xmlns="http://www.w3.org/1999/xhtml" class="q-lab">${fr(n, d)} <span class="l-en">m</span><span class="l-hi">मी</span></p></foreignObject></g>`).join('')}</svg>`;
const bars = l => `<div class="quick-bars">${l.map(n => `<p><i style="width:${n / 2.6}%"></i><b>${n}</b></p>`).join('')}</div>`;
const less = (n, pic, answer) => ({ ask: C.eight, pic: chalk(pic), rows: [{ cards: C.less(n), answer }] });
const two = (a, b, answer, ask = C.greater) => ({ ask, pic: chalk(`${a}<span class="q-or"></span>${b}`), rows: [{ across: true, cards: [{ big: a }, { big: b }], answer }] });
const pairs = (p, q) => ({ ask: C.greater2, rows: [p, q].map(([a, b, answer]) => ({ across: true, cards: [{ big: a }, { big: b }], answer })) });
const line = (n, at) => ({ ask: C.place(n), line: at });
const pct = (a, b, answer) => ({ ask: C.more, pic: bars([a[1], b[1]]), rows: [{ cards: [C.of(...a), C.of(...b)], answer }] });
export const TOPICS = [
  { id: 'lamps', ch: 1, qs: [{ ask: C.lamp, pic: lamps(4, 7), rows: [{ across: true, cards: [{ big: '4' }, { big: '7' }], answer: 1 }] }, { ask: C.lamp, pic: lamps(8, 5), rows: [{ across: true, cards: [{ big: '8' }, { big: '5' }], answer: 0 }] }] },
  { id: 'part', ch: 3, qs: [line('3/4', 0.75), line('5/4', 1.25)], probe: { ch: 1, q: { ask: C.same, pic: chalk('45'), rows: [{ across: true, cards: [{ big: '405' }, { big: '045' }], answer: 1 }] } } },   // unsure here: is it fractions, or the places of a number?
  { id: 'join', ch: 4, qs: [{ ask: C.plank, pic: planks([1, 2], [1, 3]), rows: [{ across: true, cards: [M('2/5'), M('5/6'), M('1/6')], answer: 1 }] }, { ask: C.plank, pic: planks([1, 4], [1, 2]), rows: [{ across: true, cards: [M('3/4'), M('2/6'), M('1/8')], answer: 0 }] }] },
  { id: 'of', ch: 5, qs: [less(8, `8 × ${fr(1, 2)}`, 0), less(6, `6 ÷ ${fr(1, 2)}`, 2)] },
  { id: 'decimal', ch: 6, qs: [pairs(['0.35', '0.5', 1], ['0.75', '0.6', 0]), pairs(['0.4', '0.27', 0], ['0.7', '0.86', 1])] },
  { id: 'percent', ch: 7, qs: [pct([50, 40], [20, 200], 1), pct([10, 300 / 2], [50, 40], 1)] },
  { id: 'below', ch: 2, qs: [two('−5', '−3', 1), two('−2', '−8', 0)] },
];
// Pure rules, so that a test can walk every path. answers: true (settled), false (a slip), null (not sure)
export function walk() {
  let t = 0, k = 0, probing = false, unsure = 0, pressed = 0,   // pressed: how often "Not sure" was said
     job = null, done = false;
  const next = () => { k = 0; probing = false; if (unsure === 2 || pressed === 2 || ++t === TOPICS.length) { done = true; job ??= 8; } };
  return {
    get q() { return done ? null : probing ? TOPICS[t].probe.q : TOPICS[t].qs[k]; }, get at() { return t; }, get id() { return done ? 'result' : `${TOPICS[t].id}-${probing ? 'probe' : k + 1}`; }, get job() { return done ? job : null; },
    answer(ok) {
      if (done) return; const T = TOPICS[t]; if (ok === null) pressed++;
      if (probing) { job = ok ? T.ch : T.probe.ch; return next(); }
      if (ok) return next(); if (ok === false && k === 0) { k = 1; return; }
      unsure++; if (job === null) { if (T.probe && pressed < 2) { probing = true; return; } job = T.ch; } next();
    },
  };
}
