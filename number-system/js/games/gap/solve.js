// The best next flag for the learner from any position: a sure one, and of those the one that ends soonest. Rules: gap-rules.js.
import { moves, play, canWin, canBeatPakka, pakkaMove, learnerCanWin } from '../../gap-rules.js';
const memo = new Map();
const length = (rival, s) => {   // flags until the other side has no tile, if the learner plays the best move from s; Infinity if there is no sure way
  const key = (rival === 'pakka' ? 'p' : 'n') + s.gaps.join('|') + ':' + s.rack.join(); if (memo.has(key)) return memo.get(key);
  const b = best(rival, s), n = b ? b.length : Infinity; memo.set(key, n); return n;
};
export function best(rival, s) {
  let top = null;
  for (const m of moves(s)) {
    const t = play(s, m); let n;
    if (rival === 'pakka') { const r = pakkaMove(t); if (r && !canBeatPakka(play(t, r))) continue; n = r ? 2 + length(rival, play(t, r)) : 1; }
    else { if (canWin(t)) continue; const all = moves(t); n = all.length ? 2 + Math.max(...all.map(r => length(rival, play(t, r)))) : 1; }
    if (!top || n < top.length) top = { ...m, length: n };
  }
  return top;
}
export const open = (rival, s) => learnerCanWin(rival, s);
export const sureOpenings = (rival, s) => moves(s).filter(m => { const t = play(s, m); if (rival !== 'pakka') return !canWin(t); const r = pakkaMove(t); return !r || canBeatPakka(play(t, r)); });
