// Looks for the shortest way to win from wherever the learner is. Used by Hint, and to notice a dead end.
import { move, floorOf, things } from '../../cage-rules.js';

const key = s => JSON.stringify([s.rail, s.box]);
function search(state, st, door, sacks) {
  const ok = s => floorOf(s.rail, sacks) === door && (!st.exactly || things(s.rail) === st.exactly);
  const seen = new Set([key(state)]); let list = [{ s: state, moves: [] }]; if (ok(state)) return list[0];
  for (let deep = 0; deep < 14 && list.length; deep++) {
    const next = [];
    for (const { s, moves } of list) for (const [op, kinds] of [['hang', Object.keys(st.box)], ['pull', st.pull]]) for (const kind of kinds) {
      const n = move(s, op, kind); if (!n) continue; const k = key(n); if (seen.has(k)) continue; seen.add(k);
      const o = { s: n, moves: [...moves, { op, kind }] }; if (ok(n)) return o; next.push(o);
    }
    list = next;
  }
  return null;
}
// → { moves, door } for the next door, or null when nothing here leads there. left = doors still waiting
export function solve(state, st, left, sacks) {
  if (st.watch || st.predict) return state.rail[st.pull[0]] ? { moves: [{ op: 'pull', kind: st.pull[0] }], door: null } : null;
  let best = null; const trip = (s, rest, floors, first) => {
    if (!rest.length) { if (!best || floors < best.floors) best = { floors, ...first }; return; }
    for (const d of rest) { const r = search(s, st, d, sacks); if (r) trip(r.s, rest.filter(x => x !== d), floors + Math.abs(d - floorOf(s.rail, sacks)), first || { moves: r.moves, door: d }); }
  };
  trip(state, left, 0, null); return best;
}
