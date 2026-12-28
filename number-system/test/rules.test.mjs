// Every level is searched completely: it can be solved, and the answer is the one the script promises.
//   node --test number-system/test/rules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const cage = await import('../js/cage-rules.js'), goat = await import('../js/goat-rules.js'), gap = await import('../js/gap-rules.js');
const { frac, strF } = await import('../js/core.js');

// ---- The Cage ----
function solve(stage, sacks = cage.SACKS[0], depth = 7) {
  const goal = s => cage.floorOf(s.rail, sacks) === stage.doors[0] && (!stage.exactly || cage.things(s.rail) === stage.exactly);
  let layer = [{ s: { rail: stage.rail, box: stage.box }, how: [] }]; const seen = new Set();
  for (let d = 0; d <= depth; d++) {
    const hit = layer.filter(x => goal(x.s));
    if (hit.length) return { d, how: [...new Set(hit.map(x => [...x.how].sort().join(' ')))] };
    const next = [];
    for (const { s, how } of layer) for (const [op, list] of [['hang', Object.keys(stage.box)], ['pull', stage.pull]]) for (const k of list) {
      const t = cage.move(s, op, k); if (!t) continue;
      const h = [...how, op + ':' + k], key = JSON.stringify([Object.entries(t.rail).sort(), [...h].sort()]);
      if (!seen.has(key)) { seen.add(key); next.push({ s: t, how: h }); }
    }
    layer = next;
  }
  return null;
}
test('cage: every door can be reached, in exactly the fewest moves shown', () => {
  const want = { 1: 4, 2: 3, 3: 3, 4: 4, 5: 4, 8: 3, 10: 5 };
  for (const L of cage.LEVELS) for (const st of L.stages) {
    if (!st.doors || st.trip) continue;
    const r = solve(st); assert.ok(r, `level ${L.id}`);
    assert.equal(r.d, st.fewest, `level ${L.id}`);
    assert.equal(r.how.length, 1, `level ${L.id} one fewest answer: ${r.how}`);
    if (want[L.id]) assert.equal(st.fewest, want[L.id]);
  }
});
test('cage: starts and doors match the script', () => {
  const f = i => cage.floorOf(cage.LEVELS[i - 1].stages[0].rail, cage.SACKS[0]);
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 10].map(f), [1, -4, -1, 3, -3, 0, 1, -8, 0]);
  assert.equal(cage.floorOf(cage.LEVELS[6].stages[1].rail), -7);
});
test('cage 6: three parcels in 8 floors, no shorter trip', () => {
  const st = cage.LEVELS[5].stages[0], perm = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const trips = perm.map(p => p.map(i => st.doors[i]).reduce(([d, at], x) => [d + Math.abs(x - at), x], [0, 0])[0]);
  assert.equal(Math.min(...trips), st.trip); assert.equal(trips.filter(t => t === 8).length, 1);
  let s = { rail: st.rail, box: st.box };                          // and that trip can really be made
  for (const [op, k, n] of [['pull', 's', 2], ['hang', 's', 3], ['hang', 's', 3]]) for (let i = 0; i < n; i++) s = cage.move(s, op, k);
  assert.equal(cage.floorOf(s.rail), -4);
});
test('cage 9: what the small sack shows is enough to find the big one', () => {
  for (const { b, small, big } of cage.SACKS) {
    const all = b - small - big, off = b - big, found = [];
    for (let x = 0; x < 20; x++) for (let y = 0; y < 20; y++) if (b - x - y === all && b - y === off) found.push([x, y]);
    assert.deepEqual(found, [[small, big]]); assert.ok(small < big);
  }
  assert.deepEqual([2 - 3 - 4, 2 - 4, 2 - 3], [-5, -2, -1]);
});
test('cage: sums are written correctly', () => {
  const M = (op, kind, n) => Array(n).fill({ op, kind });
  assert.equal(cage.asSum(1, M('hang', 's', 4), -3), '1 + (−4) = −3');
  assert.equal(cage.asSum(-4, M('pull', 's', 3), -1), '−4 − (−3) = −1');
  assert.equal(cage.asSum(1, M('hang', 'bag2', 3), -5), '1 + 3 × (−2) = −5');
  assert.equal(cage.asSum(-7, M('pull', 'bag2', 3), -1), '−7 + (−3) × (−2) = −1');
  // and they are true: read each one back as arithmetic
  let seed = 7; const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
  for (let i = 0; i < 3000; i++) {
    const L = cage.LEVELS[rnd(10)], sacks = cage.SACKS[rnd(4)], st = L.stages[rnd(L.stages.length)];
    let s = { rail: { ...st.rail }, box: st.box }; if (L.sacks) s.rail.b = sacks.b;
    const from = cage.floorOf(s.rail, sacks), done = [], [lo, hi] = cage.reach({ ...st, rail: s.rail }, sacks);
    for (let k = 0; k < 6; k++) {
      const opts = [...Object.keys(st.box).map(x => ['hang', x]), ...st.pull.map(x => ['pull', x])], [op, kind] = opts[rnd(opts.length)];
      const t = cage.move(s, op, kind); if (t) { s = t; done.push({ op, kind }); }
    }
    const to = cage.floorOf(s.rail, sacks), [l, r] = cage.asSum(from, done, to, sacks).replaceAll('−', '-').replaceAll('×', '*').split(' = ');
    assert.equal(eval(l), Number(r)); assert.ok(to >= lo && to <= hi, `level ${L.id}: ${to} in ${lo}..${hi}`);
  }
});

// ---- Goat Bridge ----
const subsets = (list, k = null) => Array.from({ length: 2 ** list.length }, (_, i) => list.filter((_, j) => i >> j & 1)).filter(s => s.length && (k === null || s.length === k));
const lowestCut = ps => { for (let c = 1; ; c++) if (ps.every(p => goat.fits(p, c))) return c; };
const name = ps => ps.map(strF).join(' + ');
test('goat: planks that fit are exactly the ones in the script', () => {
  const found = id => { const L = goat.LEVELS[id - 1]; return subsets(L.rack, L.exactly ?? null).filter(s => goat.judge(s, L.gaps[0]) === 0); };
  const say = id => found(id).map(s => `${name(s)} @${lowestCut(s)}`);
  assert.deepEqual([...new Set(say(1))], ['1/4 + 1/4 @4']);
  assert.deepEqual(say(2), ['1/2 + 1/4 @4']);
  assert.deepEqual(say(3), ['2/3 + 1/4 @12']);
  assert.deepEqual(say(5).sort(), ['1/2 + 1/4 @4', '1/3 + 1/4 + 1/6 @12']);
  assert.deepEqual(say(9), ['1/2 + 1/3 + 1/6 @6']);
  assert.deepEqual(say(10), ['1/2 + 1/4 + 1/6 + 1/12 @12']);
  for (const L of goat.LEVELS) if (L.rack) assert.ok(L.rack.every(p => goat.fits(p, 1) || p.d <= L.max));
});
test('goat 8: one way to stand both bridges at once', () => {
  const L = goat.LEVELS[7]; const both = [];
  for (const a of subsets(L.rack)) for (const b of subsets(L.rack))
    if (!a.some(x => b.includes(x)) && goat.judge(a, L.gaps[0]) === 0 && goat.judge(b, L.gaps[1]) === 0) both.push([name(a), name(b)]);
  assert.deepEqual(both, [['1/2 + 1/6', '1/3 + 1/4']]);
});
test('goat 4, 6, 7: sawing and gluing', () => {
  const { plank, gaps: [g] } = goat.LEVELS[3];
  const cuts = Array.from({ length: 24 }, (_, i) => i + 1).filter(c => goat.fits(plank, c) && goat.fits(g, c));
  assert.deepEqual(cuts, [12, 24]); assert.equal(goat.pieces(plank, 12) - goat.pieces(g, 12), 3);
  const g6 = [2, 3, 4, 5, 6].map(k => goat.glue({ n: 6, d: 8 }, k)).filter(Boolean); assert.deepEqual(g6, [{ n: 3, d: 4 }]);
  const g7 = [2, 3, 4, 5, 6, 7, 8, 9].map(k => [k, goat.glue({ n: 12, d: 18 }, k)]).filter(x => x[1] && goat.nothingLeftToGlue(x[1]));
  assert.deepEqual(g7, [[6, { n: 2, d: 3 }]]);
  assert.deepEqual(frac(6, 8), { n: 3, d: 4 });
});

// ---- The Gap Game ----
const wins = L => gap.moves(gap.start(L)).filter(m => !gap.canWin(gap.play(gap.start(L), m))).map(m => `${strF(gap.toF(m.v))} by ${m.n}`);
test('gap: sure openings are the ones in the script', () => {
  assert.deepEqual(wins(gap.LEVELS[1]).sort(), ['3/2 by 4', '4/3 by 3', '5/3 by 3']);
  assert.deepEqual(wins(gap.LEVELS[2]), ['5/4 by 4']);
  assert.deepEqual(wins(gap.LEVELS[3]), []); assert.deepEqual(wins(gap.LEVELS[4]), []);
  assert.deepEqual(wins(gap.LEVELS[5]), ['3/2 by 8']);
  const s = gap.start(gap.LEVELS[0]);
  const ok = gap.moves(s).filter(m => { const t = gap.play(s, m), r = gap.pakkaMove(t); return !r || gap.canBeatPakka(gap.play(t, r)); }).map(m => `${strF(gap.toF(m.v))} by ${m.n}`);
  for (const w of ['3/2 by 2', '4/3 by 3', '5/4 by 4', '7/4 by 4']) assert.ok(ok.includes(w), w);
});
test('gap: a learner who plays well always beats Noor where the script says so; rivals only make legal moves', () => {
  let seed = 11; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (const [i, learnerStarts] of [[1, true], [2, true], [3, false], [4, false]]) for (let g = 0; g < 150; g++) {
    const L = gap.LEVELS[i]; let s = gap.start(L), me = learnerStarts, first = true;
    for (;;) {
      const all = gap.moves(s);
      if (!all.length) { assert.equal(me, false, `level ${L.id}: learner stuck`); break; }
      let m;
      if (me) m = all.find(x => !gap.canWin(gap.play(s, x))) ?? all[0];
      else { m = gap.rivalMove(L.rival, s, first, rnd); first = false; }
      assert.ok(all.some(x => x.n === m.n && x.v === m.v && x.side === m.side));
      const [a, b] = s.gaps[m.side]; assert.ok(a < m.v && m.v < b);
      s = gap.play(s, m); me = !me;
    }
  }
});
test('goat: the saw takes one whole piece, and never the last one', () => {
  assert.deepEqual(goat.sawOff({ n: 5, d: 6 }, 12), { n: 3, d: 4 });
  assert.equal(goat.sawOff({ n: 5, d: 6 }, 7), null);
  assert.equal(goat.sawOff({ n: 1, d: 6 }, 6), null);
});
