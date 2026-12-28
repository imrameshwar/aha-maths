// Goat Bridge: planks can be counted together only when one CUT fits them all.
import { frac, sumF, cmpF, gcd } from './core.js';

const u = (...d) => d.map(x => ({ n: 1, d: x }));
export const LEVELS = [
  { id: 1, kind: 'join', gaps: [frac(1, 2)], rack: [...u(4, 4, 4, 4)], max: 12 },
  { id: 2, kind: 'join', gaps: [frac(3, 4)], rack: u(2, 3, 4), max: 24 },
  { id: 3, kind: 'join', gaps: [frac(11, 12)], rack: [frac(1, 3), frac(2, 3), frac(1, 4), frac(3, 4)], crates: true, max: 24 },
  { id: 4, kind: 'saw', gaps: [frac(7, 12)], plank: frac(5, 6), max: 24 },
  { id: 5, kind: 'join', gaps: [frac(3, 4)], rack: u(2, 3, 4, 5, 6), crates: true, ways: 2, max: 60 },
  { id: 6, kind: 'glue', start: { n: 6, d: 8 }, bolts: 4 },
  { id: 7, kind: 'glue', start: { n: 12, d: 18 }, once: true, bolts: 2 },
  { id: 8, kind: 'join', gaps: [frac(2, 3), frac(7, 12)], rack: u(2, 3, 4, 6), crates: true, max: 24 },
  { id: 9, kind: 'join', gaps: [frac(1, 1)], rack: u(2, 3, 4, 5, 6), crates: true, exactly: 3, max: 60 },
  { id: 10, kind: 'join', gaps: [frac(1, 1)], rack: u(2, 4, 5, 6, 8, 12), crates: true, max: 120 },
];

export const pieces = (f, cut) => f.n * cut / f.d;                       // how many pieces of 1/cut
export const fits = (f, cut) => cut > 0 && f.n * cut % f.d === 0;
export const total = planks => sumF(planks);
// −1 too short, 0 exact, 1 too long
export const judge = (planks, gap) => Math.sign(cmpF(total(planks), gap));
// the saw takes one whole piece of 1/cut off; null when the cut does not fit or nothing would be left
export const sawOff = (f, cut) => (fits(f, cut) && pieces(f, cut) > 1 ? sumF([f, { n: -1, d: cut }]) : null);
export function glue(f, g) { return g > 1 && f.n % g === 0 && f.d % g === 0 ? { n: f.n / g, d: f.d / g } : null; }
export const nothingLeftToGlue = f => gcd(f.n, f.d) === 1;
