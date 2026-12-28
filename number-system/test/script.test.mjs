// Every line of js/chapters/*.js that is marked as the script's must stand word for word in docs/number-system/.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';

const DOCS = new URL('../../docs/number-system/', import.meta.url).pathname, CH = new URL('../js/chapters/', import.meta.url).pathname;
const files = d => readdirSync(d).flatMap(f => (f === 'reviews' || f === 'checks' ? [] : statSync(d + f).isDirectory() ? files(d + f + '/') : /\.(md|json)$/.test(f) ? [d + f] : []));
const plain = s => s.replace(/[*_`"“”„]/g, '').replace(/’/g, "'").replace(/[\s\u00a0]+/g, ' ').replace(/ ([.,?!।:;])/g, '$1').trim().toLowerCase();
const all = files(DOCS).map(f => readFileSync(f, 'utf8')).join('\n');
const script = plain(all) + ' ' + plain(all.replace(/\*\*/g, '').replace(/([a-z]) \/ [\u0900-\u097F ]+(?=[.,])/g, '$1'));   // second time without "integers / पूर्णांक"
const has = s => script.includes(plain(s));
const isPair = x => Array.isArray(x) && x.length === 2 && x.every(y => typeof y === 'string') && /[ऀ-ॿ]/.test(x[1]);
function pairs(x, out = new Set(), seen = new Set()) {
  if (!x || typeof x !== 'object' || seen.has(x)) return out;
  seen.add(x);
  if (isPair(x)) out.add(x); else Object.values(x).forEach(v => pairs(v, out, seen));
  return out;
}
const { lines } = await import('../js/player/words.js');
const list = [['player/words.js', { default: lines, ours: [] }]];
for (const f of readdirSync(CH).filter(f => /^ch\d+\.js$/.test(f))) list.push([f, await import(CH + f)]);

for (const [name, m] of list) {
  test(`${name}: script lines are word for word`, () => {
    const ours = new Map(m.ours.map(o => [o.pair, o.kind])), bad = [];
    let checked = 0;
    for (const p of pairs(m.default)) {
      const kind = ours.get(p);
      if (kind === 'both') continue;
      checked++;
      if (!has(p[0])) bad.push('EN: ' + p[0]);
      if (kind !== 'hindi' && !has(p[1])) bad.push('HI: ' + p[1]);
    }
    assert.deepEqual(bad, [], `not in the script:\n${bad.join('\n')}`);
    console.log(`   ${name}: ${checked} script lines match; ${m.ours.length} Hindi or interface lines are ours (tools/our-words.mjs lists them)`);
  });
  test(`${name}: no hyphen used as a minus, both languages filled`, () => {
    for (const p of pairs(m.default)) { assert.ok(p[0].trim() && p[1].trim(), p.join('|')); assert.ok(!/(^|\s)-\d/.test(p.join(' ')), p.join('|')); }
  });
}
