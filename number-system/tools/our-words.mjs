// Lists the words that are not from the script, for a Hindi speaker to read: node tools/our-words.mjs > list.txt
import { readdirSync } from 'node:fs';
const CH = new URL('../js/chapters/', import.meta.url).pathname;
for (const f of readdirSync(CH).filter(f => /^ch\d+\.js$/.test(f))) {
  const { ours } = await import(CH + f);
  console.log(`\n== ${f} ==`);
  for (const { kind, pair } of ours) console.log(`${kind === 'hindi' ? '[English: script]' : '[both ours]      '} ${pair[0]}\n                  ${pair[1]}`);
}
const pages = await import('../js/pages/words.js');
console.log('\n== opening, doors, map, settings, family ==');
for (const { kind, pair } of pages.ours) console.log(`${kind === 'hindi' ? '[English: script]' : '[both ours]      '} ${pair[0]}\n                  ${pair[1]}`);
const { words } = await import('../js/player/words.js');
console.log('\n== player ==');
for (const p of Object.values(words)) console.log(`${p[0]}\n                  ${p[1]}`);
