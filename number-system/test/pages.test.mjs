// The entry check, the list of what is open, and the words of the opening and the plain pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { walk, TOPICS } from '../js/pages/checks.js';
import { READY, GAMES } from '../js/pages/ready.js';
import * as words from '../js/pages/words.js';
const src = f => readFileSync(new URL('../js/' + f, import.meta.url), 'utf8'), run = f => { const w = walk(); let n = 0; while (!w.job) { w.answer(f(w.id, n++)); assert.ok(n < 30); } return [w.job, n]; };

test('all seven right: chapter 8, after exactly seven moves', () => assert.deepEqual(run(() => true), [8, 7]));
test('one slip is not held against anyone', () => assert.deepEqual(run(id => !id.endsWith('-1')), [8, 14]));
test('the first unsure topic names the job, two unsure topics end it', () => {
  for (const T of TOPICS) { const [job] = run(id => (id.startsWith(T.id) ? (id.endsWith('probe') ? true : null) : true)); assert.equal(job, T.ch, T.id); }
  assert.equal(run(id => (id.startsWith('part') ? (id.endsWith('probe') ? false : null) : true))[0], 1);
  assert.deepEqual(run(id => (/^(join|of)/.test(id) ? null : true)), [4, 4]);
  assert.deepEqual(run(() => null), [1, 2]);
});
test('the answers of the check are true', () => {
  const v = s => { const [n, d = 1] = s.replace(' m', '').replace('−', '-').split('/').map(Number); return n / d; }, q = Object.fromEntries(TOPICS.map(t => [t.id, t.qs])), big = (r, f = v) => { const x = r.cards.map(c => f(c.big)); return x.indexOf(Math.max(...x)); };
  for (const id of ['lamps', 'below', 'decimal']) for (const x of q[id]) for (const r of x.rows) assert.equal(r.answer, big(r), id);
  assert.equal(v(q.join[0].rows[0].cards[q.join[0].rows[0].answer].big), 5 / 6); assert.equal(v(q.join[1].rows[0].cards[q.join[1].rows[0].answer].big), 3 / 4);
  for (const x of q.percent) { const n = x.rows[0].cards.map(([en]) => { const [, p, of] = /(\d+)% of (\d+)/.exec(en); return p * of / 100; }); assert.equal(x.rows[0].answer, n.indexOf(Math.max(...n))); assert.notEqual(n[0], n[1]); }
});
test('ready.js agrees with the pages', () => {
  const list = f => JSON.parse(/READY = (\[[^\]]*\])/.exec(src(f))[1].replace(/'/g, '"'));
  assert.deepEqual(list('pages/chapter.js'), READY.chapters); assert.deepEqual(list('pages/game.js').sort(), [...READY.games].sort());
  for (const n of READY.chapters) assert.ok(existsSync(new URL(`../js/chapters/ch${n}.js`, import.meta.url))); for (const g of READY.games) assert.ok(GAMES[g]);
});
test('script lines of the pages are word for word, both languages filled', () => {
  const plain = s => s.replace(/[*_`"“”]/g, '').replace(/[\s\u00a0]+/g, ' ').toLowerCase(), docs = plain(['world', 'daily'].map(f => readFileSync(new URL(`../../docs/number-system/${f}.md`, import.meta.url), 'utf8')).join('\n'));
  const ours = new Map(words.ours.map(o => [o.pair, o.kind])), seen = new Set(), bad = []; let n = 0;
  (function go(x) { if (!x || typeof x !== 'object' || seen.has(x)) return; seen.add(x); if (Array.isArray(x) && x.length === 2 && x.every(y => typeof y === 'string')) { assert.ok(x[0] && x[1]); const k = ours.get(x); if (k !== 'both') { n++; if (!docs.includes(plain(x[0]))) bad.push(x[0]); if (!k && !docs.includes(plain(x[1]))) bad.push(x[1]); } } else Object.values(x).forEach(go); })(words);
  assert.deepEqual(bad, []); assert.ok(n > 15);
});
