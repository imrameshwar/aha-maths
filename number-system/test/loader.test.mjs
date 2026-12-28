// Night Loader: every order of every level, against the script and its own check (docs/number-system/checks/ch1.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as R from '../js/loader-rules.js';
import * as W from '../js/games/loader/text.js';

const found = L => R.orders(L).map(o => [o.order.map(i => L.cards[i]).join(' '), o.opens]);
const of = (L, n) => found(L).filter(x => x[1] === n).map(x => x[0]);
const [L1, L2, L3, L4, L5] = R.LEVELS;
const step = (n, k) => { const L = { tray: n, cards: [k] }, s = R.finish(R.take(L, R.start(L), 0)); return [R.total(s.bays), s.opens, s.packs]; };

test('loader: the answers of the script, and only those', () => {
  assert.deepEqual(found(L1), [['-6 2', 2], ['2 -6', 0]]);
  assert.equal(R.orders(L2).length, 6); assert.deepEqual(of(L2, 6), ['-1 1 -2']); assert.equal(R.target(L2), 6);
  assert.equal(R.orders(L3).length, 24); assert.deepEqual(of(L3, 0), ['7 -8 5 -4']); assert.equal(R.range(L3)[1], 6);
  assert.equal(R.orders(L4).length, 24); assert.deepEqual(of(L4, 0), ['9 -12 8 -5']); assert.equal(R.range(L4)[1], 3);
  assert.deepEqual(found(L5), [['-5 4', 1], ['4 -5', 0]]);
});
test('loader: the steps named in the answer key', () => {
  assert.deepEqual(step(304, -6), [298, 2, 0]); assert.deepEqual(step(306, -6), [300, 0, 0]);
  assert.deepEqual(step(1000, -1), [999, 3, 0]); assert.deepEqual(step(999, 1), [1000, 0, 3]); assert.deepEqual(step(1000, -2), [998, 3, 0]);
  for (const [a, k, b, p] of [[1002, 7, 1009, 0], [1009, -8, 1001, 0], [1001, 5, 1006, 0], [1006, -4, 1002, 0], [103, 9, 112, 1], [112, -12, 100, 0], [100, 8, 108, 0], [108, -5, 103, 0]]) assert.deepEqual(step(a, k), [b, 0, p]);
  assert.equal(R.finish(R.take({ tray: 1002, cards: [12] }, R.start({ tray: 1002, cards: [12] }), 0)).bays.join(), '1,0,1,4');   // receiving everything first: 14 cubes pack themselves away
});
test('loader: opening and packing never change how many cubes there are, and never pass nine', () => {
  for (const L of R.LEVELS) (function go(s, seen) {
    assert.ok(s.bays.every(n => n >= 0)); if (!s.job) assert.ok(s.bays.every(n => n < 10));
    const was = R.total(s.bays); if (s.job) { const o = R.opener(s), p = R.over(s); assert.ok(o < 0 || p < 0); if (o >= 0) assert.equal(R.total(R.open(s).bays), was); if (p >= 0) assert.equal(R.total(R.pack(s).bays), was); }
    if (!s.job) { const now = L.tray + s.done.reduce((a, i) => a + L.cards[i], 0); assert.equal(was, now); s.left.forEach(i => go(R.take(L, s, i), seen + 1)); return; }
    assert.ok(seen < 200); go(R.fits(s) ? R.shut(s) : R.over(s) >= 0 ? R.pack(s) : R.ready(s).length ? R.send(s) : R.open(s), seen + 1);
  })(R.start(L), 0);
});
test('loader: the hint is right from every position that can still be won', () => {
  for (const L of R.LEVELS) (function go(s) { if (!s.left.length) return; const b = R.best(L, s); assert.equal(b !== null, R.canWin(L, s)); if (b !== null) assert.ok(R.canWin(L, R.finish(R.take(L, s, b)))); s.left.forEach(i => go(R.finish(R.take(L, s, i)))); })(R.start(L));
});
test('loader: lines marked with § are word for word from the chapter, and nothing is left empty', () => {
  const plain = s => s.replace(/[*_`"“”]/g, '').replace(/[\s\u00a0]+/g, ' ').toLowerCase(), doc = plain(readFileSync(new URL('../../docs/number-system/chapters/ch1.md', import.meta.url), 'utf8'));
  for (const p of W.SCRIPT) for (const x of p) assert.ok(doc.includes(plain(x)), x); for (const x of W.SCRIPT_EN) assert.ok(doc.includes(plain(x)), x);
  (function go(x) { if (typeof x === 'string') assert.ok(x.trim()); else if (typeof x === 'function') go(x(2)); else Object.values(x).forEach(go); })({ ...W });
});
