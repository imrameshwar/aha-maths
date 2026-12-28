// Night Loader. A tray has four bays: blocks, slabs, rods, cubes. A bay holds nine at most, so the lid shuts only on a packed tray.
// Receiving drops loose cubes: ten in one bay must be packed into one bigger piece. Shipping takes cubes and rods out:
// where a bay is short, the nearest bigger piece is opened, and one becomes ten. The job card and its order are the learner's.
export const LEVELS = [
  { id: 1, tray: 304, cards: [-6, 2], want: 'fewest' },
  { id: 2, tray: 1000, cards: [-1, -2, 1], want: 'most' },
  { id: 3, tray: 1002, cards: [-8, -4, 7, 5], want: 'fewest' },
  { id: 4, tray: 103, cards: [-12, -5, 9, 8], want: 'fewest' },
  { id: 5, tray: 12, cards: [-5, 4], want: 'fewest' },   // the game of the See it path
];
export const SIZE = [1000, 100, 10, 1], ONES = 3;
export const bays = n => SIZE.map((v, i) => (i ? Math.floor(n / v) % 10 : Math.floor(n / v)));
export const total = b => b.reduce((s, n, i) => s + n * SIZE[i], 0);

// state: bays; left = numbers of the cards still to do; done = the ones done, in order; opens, packs;
// job = null, or { card, need: how many of each piece still have to go out }
export const start = L => ({ bays: bays(L.tray), left: L.cards.map((_, i) => i), done: [], opens: 0, packs: 0, job: null });
const change = (list, i, by) => list.map((n, k) => (k === i ? n + by : n));

export function take(L, s, i) {   // a job card is put on the tray
  if (s.job || !s.left.includes(i)) return s; const n = L.cards[i], t = { ...s, left: s.left.filter(x => x !== i) };
  return n > 0 ? { ...t, bays: change(s.bays, ONES, n), job: { card: i, need: [0, 0, 0, 0] } } : { ...t, job: { card: i, need: bays(-n) } };
}
// everything that can go out now: a list of [bay, how many]
export const ready = s => (s.job ? s.job.need.map((n, b) => [b, Math.min(n, s.bays[b])]).filter(x => x[1]) : []);
export function send(s) {
  return ready(s).reduce((t, [b, n]) => ({ ...t, bays: change(t.bays, b, -n), job: { ...t.job, need: change(t.job.need, b, -n) } }), s);
}
// the bay that is short, the bigger piece that opens for it, the bay with ten or more in it (−1 = none)
export const short = s => (s.job ? s.job.need.findLastIndex((n, b) => n > s.bays[b]) : -1);
export const opener = s => { const b = short(s); return b < 0 ? -1 : s.bays.findLastIndex((n, i) => i < b && n > 0); };
export const over = s => (s.job?.need.some(n => n) ? -1 : s.bays.findLastIndex((n, b) => b > 0 && n > 9));   // ten opened a moment ago are on their way out, not too many
export function open(s) {
  const b = opener(s); return b < 0 ? s : { ...s, bays: change(change(s.bays, b, -1), b + 1, 10), opens: s.opens + 1 };
}
export function pack(s) {
  const b = over(s); return b < 0 ? s : { ...s, bays: change(change(s.bays, b, -10), b - 1, 1), packs: s.packs + 1 };
}
export const fits = s => !!s.job && over(s) < 0 && s.job.need.every(n => !n);          // the job is done and the lid can shut
export const shut = s => (fits(s) ? { ...s, job: null, done: [...s.done, s.job.card] } : s);
export function finish(s) {   // plays the job on the tray to its end: there is only one way
  while (s.job) { if (over(s) >= 0) s = pack(s); else if (fits(s)) s = shut(s); else if (ready(s).length) s = send(s); else s = open(s); }
  return s;
}

// ---- every order, searched completely ----
export function orders(L, s = start(L)) {   // → [{ order: [card numbers], opens, packs, total }], from any position
  s = finish(s); if (!s.left.length) return [{ order: s.done, opens: s.opens, packs: s.packs, total: total(s.bays) }];
  return s.left.flatMap(i => orders(L, take(L, s, i)));
}
const memo = new Map();
export function range(L) { if (!memo.has(L)) { const n = orders(L).map(o => o.opens); memo.set(L, [Math.min(...n), Math.max(...n)]); } return memo.get(L); }
export const target = L => range(L)[L.want === 'most' ? 1 : 0];
export const won = (L, s) => !s.left.length && !s.job && s.opens === target(L);
export const canWin = (L, s) => orders(L, s).some(o => o.opens === target(L));
export const best = (L, s) => orders(L, s).find(o => o.opens === target(L))?.order[s.done.length + (s.job ? 1 : 0)] ?? null;   // the next card of a best order
