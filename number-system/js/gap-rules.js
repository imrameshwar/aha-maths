// The Gap Game. Every mark from halves to eighths is a whole number of 1/840,
// so the game is played on whole numbers: 1 is 840, 5/4 is 1050.
import { frac } from './core.js';
export const U = 840;
export const toF = v => frac(v, U);

export const LEVELS = [
  { id: 1, a: U, b: 2 * U, rack: [2, 3, 4], rival: 'pakka', starts: 'you' },
  { id: 2, a: U, b: 2 * U, rack: [2, 3, 4, 5], rival: 'noor-eating', starts: 'you' },
  { id: 3, a: U, b: 1.5 * U, rack: [3, 4, 5, 6], rival: 'noor', starts: 'you' },
  { id: 4, a: U, b: 2 * U, rack: [2, 3, 4, 5, 6], rival: 'noor', starts: 'ask' },
  { id: 5, a: U, b: 1.5 * U, rack: [3, 4, 5, 6, 7], rival: 'noor', starts: 'ask' },
  { id: 6, a: U, b: 2 * U, rack: [2, 3, 4, 5, 6, 7, 8], rival: null, starts: 'ask' },
];

// state: gaps = the one or two spaces open to play, rack = tiles left
export const start = L => ({ gaps: [[L.a, L.b]], rack: L.rack });
export function marks([a, b], n) {
  const step = U / n, out = [];
  for (let v = (Math.floor(a / step) + 1) * step; v < b; v += step) out.push(v);
  return out;
}
export function moves(s) {
  return s.gaps.flatMap((g, side) => s.rack.flatMap(n => marks(g, n).map(v => ({ n, v, side }))));
}
export function play(s, m) {
  const [a, b] = s.gaps[m.side];
  return { gaps: [[a, m.v], [m.v, b]], rack: s.rack.filter(t => t !== m.n) };
}

const memo = new Map();
export function canWin(s) {   // can the player to move force a win? (no move left = lost)
  const key = s.gaps.join('|') + ':' + s.rack.join();
  if (!memo.has(key)) memo.set(key, moves(s).some(m => !canWin(play(s, m))));
  return memo.get(key);
}
export function pakkaMove(s) {   // always the biggest number, with the smallest tile number that shows it
  return moves(s).reduce((x, m) => (!x || m.v > x.v || (m.v === x.v && m.n < x.n) ? m : x), null);
}
export function canBeatPakka(s) {
  return moves(s).some(m => {
    const t = play(s, m), r = pakkaMove(t);
    return !r || canBeatPakka(play(t, r));
  });
}
const pick = (list, rnd) => list[Math.floor(rnd() * list.length)];
export function rivalMove(rival, s, isFirst, rnd = Math.random) {
  const all = moves(s);
  if (!all.length) return null;
  if (rival === 'pakka') return pakkaMove(s);
  if (rival === 'noor-eating' && isFirst) return pick(all, rnd);
  const good = all.filter(m => !canWin(play(s, m)));
  if (good.length) return pick(good, rnd);
  // she cannot force it: leave the learner as few winning answers as possible
  const answers = m => { const t = play(s, m); return moves(t).filter(r => !canWin(play(t, r))).length; };
  const least = Math.min(...all.map(answers));
  return pick(all.filter(m => answers(m) === least), rnd);
}
export const learnerCanWin = (rival, s) => (rival === 'pakka' ? canBeatPakka(s) : canWin(s));
