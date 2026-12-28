// First-load size of a page, compressed the way a host sends it. node test/weight.mjs [hash…]   Limit 300 KB.
import { chromium } from 'playwright'; import { gzipSync } from 'node:zlib'; import { BASE } from './browser.mjs';
const pages = process.argv.slice(2); if (!pages.length) pages.push('start', 'ch2', 'cage-1', 'goat-1'); const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=metal'] }); let bad = 0;
for (const hash of pages) for (const lang of ['en', 'hi']) {
  const x = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, serviceWorkers: 'block' }); await x.addInitScript(l => localStorage.setItem('aha-number-system', JSON.stringify({ lang: l })), lang);
  const p = await x.newPage(), got = []; p.on('response', r => got.push(r.body().then(d => [r.url().split('/').pop(), /woff2|png|jpg|webp/.test(r.url()) ? d.length : gzipSync(d, { level: 9 }).length]).catch(() => ['?', 0])));
  await p.goto(`${BASE}#${hash}`); await p.waitForFunction(() => document.documentElement.dataset.ready); await p.waitForTimeout(1500);
  const list = (await Promise.all(got)).sort((a, b) => b[1] - a[1]), sum = list.reduce((n, f) => n + f[1], 0) / 1024; if (sum > 300) bad++;
  console.log(`${hash} ${lang}: ${sum.toFixed(1)} KB${sum > 300 ? ' OVER 300' : ''} · ${list.length} files · ${list.slice(0, 9).map(f => `${f[0]} ${(f[1] / 1024).toFixed(1)}`).join(', ')}`); await x.close();
}
await b.close(); process.exit(bad ? 1 : 0);
