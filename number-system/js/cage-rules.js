// The Cage: floor = balloons − stones. No graphics here, so every level can be tested.

// what one thing does to the cage, and what it is made of on the rail
export const KINDS = {
  b: { pull: 1 }, s: { pull: -1 }, pair: { pull: 0, gives: { b: 1, s: 1 } },
  bag1: { pull: -1, group: 1 }, bag2: { pull: -2, group: 2 }, bag3: { pull: -3, group: 3 }, bag5: { pull: -5, group: 5 },
  bunch3: { pull: 3, group: 3 }, small: { pull: 0, sealed: true }, big: { pull: 0, sealed: true },
};

export const SACKS = [{ b: 2, small: 3, big: 4 }, { b: 3, small: 2, big: 5 }, { b: 2, small: 1, big: 4 }, { b: 4, small: 2, big: 6 }];

// stage: rail at the start, box to hang from, pull = what may come off, doors to reach
export const LEVELS = [
  { id: 1, stages: [{ rail: { b: 2, s: 1 }, box: { s: 8 }, pull: [], doors: [-3], fewest: 4 }] },
  { id: 2, stages: [{ rail: { b: 2, s: 6 }, box: {}, pull: ['b', 's'], doors: [-1], fewest: 3 }] },
  { id: 3, stages: [{ rail: { b: 2, s: 3 }, box: { b: 2 }, pull: ['b', 's'], doors: [2], exactly: 4, fewest: 3 }] },
  { id: 4, stages: [{ rail: { b: 3 }, box: { pair: 4 }, pull: ['b', 's'], doors: [5], fewest: 4 }] },
  { id: 5, stages: [{ rail: { s: 3 }, box: { pair: 4 }, pull: ['b', 's'], doors: [-5], fewest: 4 }] },
  { id: 6, stages: [{ rail: { b: 2, s: 2 }, box: { s: 8 }, pull: ['b', 's'], doors: [-4, 2, -1], trip: 8 }] },
  { id: 7, autoHint: true, stages: [
    { rail: { b: 1 }, box: { bag2: 4 }, pull: ['bag2'], doors: [-5], fewest: 3 },
    { rail: { b: 1, bag2: 4 }, box: {}, pull: ['bag2'], doors: [-1], fewest: 3, extra: true },
    { rail: { bag1: 1 }, box: {}, pull: ['bag1'], doors: [0], fewest: 1 } ] },
  { id: 8, stages: [{ rail: { b: 4, bag2: 3, bag3: 2 }, box: {}, pull: ['bag2', 'bag3'], doors: [-1], fewest: 3 }] },
  { id: 9, sacks: true, stages: [
    { rail: { b: 0, small: 1, big: 1 }, box: {}, pull: ['small'], watch: true },
    { rail: { b: 0, small: 1, big: 1 }, box: {}, pull: ['big'], predict: true } ] },
  { id: 10, stages: [{ rail: {}, box: { bunch3: 4, bag5: 3 }, pull: ['bunch3', 'bag5'], doors: [-1], bonus: 1, fewest: 5 }] },
];

export function weigh(kind, sacks) {
  return kind === 'small' || kind === 'big' ? -sacks[kind] : KINDS[kind].pull;
}
export function floorOf(rail, sacks) {
  return Object.entries(rail).reduce((f, [k, n]) => f + n * weigh(k, sacks), 0);
}
export const things = rail => Object.values(rail).reduce((a, b) => a + b, 0);

// one move: hang or pull off one thing. Returns the new { rail, box }, or null if it cannot be done.
export function move(state, op, kind) {
  const rail = { ...state.rail }, box = { ...state.box };
  if (op === 'hang') {
    if (!(box[kind] > 0)) return null;
    box[kind]--;
    for (const [k, n] of Object.entries(KINDS[kind].gives || { [kind]: 1 })) rail[k] = (rail[k] || 0) + n;
  } else {
    if (!(rail[kind] > 0)) return null;
    rail[kind]--;
  }
  return { rail, box };
}

const m = n => (n < 0 ? `(−${-n})` : `${n}`);
const plain = n => (n < 0 ? `−${-n}` : `${n}`);
// the learner's own moves, written as one sum
export function asSum(start, moves, end, sacks) {
  const groups = [];
  for (const { op, kind } of moves) {
    const g = groups.find(x => x.op === op && x.kind === kind);
    if (g) g.n++; else groups.push({ op, kind, n: 1 });
  }
  let out = plain(start);
  for (const { op, kind, n } of groups) {
    const on = op === 'hang', K = KINDS[kind];
    if (kind === 'pair') out += ` + ${n} + (−${n})`;
    else if (K.group) out += ` + ${on ? n : `(−${n})`} × ${m(K.pull)}`;
    else if (K.sealed) out += ` − (−${sacks[kind]})`;
    else if (kind === 'b') out += on ? ` + ${n}` : ` − ${n}`;
    else out += on ? ` + (−${n})` : ` − (−${n})`;
  }
  return `${out} = ${plain(end)}`;
}

// lowest and highest door this stage could ever reach
export function reach(stage, sacks) {
  const start = floorOf(stage.rail, sacks); let lo = start, hi = start;
  for (const [k, n] of Object.entries(stage.box)) {
    for (const [p, c] of Object.entries(KINDS[k].gives || { [k]: 1 })) {
      const w = weigh(p, sacks) * n * c; if (w < 0) lo += w; else hi += w;
    }
  }
  for (const k of stage.pull) { const w = weigh(k, sacks) * (stage.rail[k] || 0); if (w < 0) hi -= w; else lo -= w; }
  return [Math.min(lo, 0), Math.max(hi, 0)];
}
