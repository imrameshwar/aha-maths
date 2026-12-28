// Finds the way to a standing bridge from wherever the learner is. Used by Hint and by the test.
// → steps in order: { do:'take'|'lay', i, g } { do:'cut', g, v } { do:'new' } { do:'saw' } { do:'undo' } { do:'group', v } { do:'glue' }; null when nothing helps
import { lcm, gcd, cmpF, addF } from '../../core.js';
import { total, fits } from '../../goat-rules.js';

const sets = n => Array.from({ length: 2 ** n }, (_, m) => Array.from({ length: n }, (_, i) => i).filter(i => m >> i & 1));
export const least = planks => planks.reduce((c, p) => lcm(c, p.d), 1);
export const wayOf = (L, ids) => ids.map(i => `${L.rack[i].n}/${L.rack[i].d}`).sort().join();
export function ways(L, g, found = []) {   // every set of planks that is exactly as long as gap g
  return sets(L.rack.length).filter(s => s.length && (!L.exactly || s.length === L.exactly) && !found.includes(wayOf(L, s)) && cmpF(total(s.map(i => L.rack[i])), L.gaps[g]) === 0);
}
export const fewest = (L, g, found) => Math.min(...ways(L, g, found).map(s => { const p = s.map(i => L.rack[i]), c = Math.max(2, least(p)); return p.reduce((n, f) => n + f.n * c / f.d, 0); }));

export function solve(L, st) {
  if (L.kind === 'glue') {
    const g = gcd(st.bridge.n, st.bridge.d); if (st.bridge.n <= L.bolts) return []; if (g === 1 || (L.once && st.glued)) return [{ do: 'undo' }];
    return [...(st.group === g ? [] : [{ do: 'group', v: g }]), { do: 'glue' }];
  }
  if (L.kind === 'saw') {
    const off = addF(st.plank, { n: -L.gaps[0].n, d: L.gaps[0].d }); if (off.n < 0) return [{ do: 'new' }, ...solve(L, { ...st, plank: L.plank })]; if (!off.n) return fits(st.plank, st.cuts[0]) ? [] : [{ do: 'cut', g: 0, v: st.plank.d }];
    const c = lcm(st.plank.d, off.d), v = fits(st.plank, st.cuts[0]) && fits(off, st.cuts[0]) ? st.cuts[0] : c; return [...(v === st.cuts[0] ? [] : [{ do: 'cut', g: 0, v }]), ...Array.from({ length: off.n * v / off.d }, () => ({ do: 'saw' }))];
  }
  const like = (s, l) => s.filter(i => l.includes(i)).length - l.filter(i => !s.includes(i)).length, same = (a, b) => cmpF(L.rack[a], L.rack[b]) === 0;
  let best = null; const go = (g, plan, score) => {
    if (g === L.gaps.length) { if (!best || score > best.score) best = { plan, score }; return; }
    for (const s of ways(L, g, st.found || [])) if (!plan.flat().some(i => s.includes(i))) go(g + 1, [...plan, s], score + like(s, st.laid[g]) - least(s.map(i => L.rack[i])) / 1000);
  }; go(0, [], 0); if (!best) return null;
  const out = []; best.plan.forEach((s, g) => st.laid[g].filter(i => !s.includes(i)).forEach(i => out.push({ do: 'take', i, g })));
  best.plan.forEach((s, g) => { const p = s.map(i => L.rack[i]), c = Math.max(2, least(p)); if (!p.every(f => fits(f, st.cuts[g]))) out.push({ do: 'cut', g, v: c }); s.filter(i => !st.laid[g].includes(i)).forEach(i => out.push({ do: 'lay', i, g })); });
  return out;
}
