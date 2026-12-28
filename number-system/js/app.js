// Shell and router. Pages are loaded only when they are needed.
import { el, get, set, lang, T } from './core.js';

const root = document.getElementById('app'), html = document.documentElement;
const PAGES = [                                                           // [address, module, stylesheet]
  [/^$|^start$/, 'start', 'start'],
  [/^opening$/, 'opening', 'opening'], [/^doors(-|$)/, 'doors', 'doors'], [/^map$/, 'map', 'map'], [/^setup$/, 'settings', 'settings'], [/^family$/, 'family', 'family'],
  [/^kit$/, 'kit', 'kit'],
  [/^ch2-sample$/, 'sample', null],
  [/^ch\d$|^ch\d-/, 'chapter', 'chapter'],
  [/^(loader|cage|stride|goat|lens|dive|drop|gap|thread)(-|$)/, 'game', null],
];
let page, turn = 0;
const here = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* a broken link */ } return h || (get('opened') || get('last') ? 'start' : 'opening'); };

function css(name) {
  const href = new URL(`../css/${name}.css`, import.meta.url).href;
  if ([...document.styleSheets].some(s => s.href === href)) return;
  return new Promise(done => document.head.append(el('link', { rel: 'stylesheet', href, onload: done, onerror: done })));
}
// Fetches a page before it is asked for. After a touch, a browser that is busy with a moving picture lets new files wait for seconds.
// next: a chapter that may follow, with its place.
function ahead(hashes, next) {
  for (const h of hashes) { const [, name, sheet] = PAGES.find(([r]) => r.test(h)) || []; if (name) { import(`./pages/${name}.js`).catch(() => {}); if (sheet) css(`pages/${sheet}`); } }
  if (next) import(`./chapters/ch${next}.js`).then(c => c.default.place()).catch(() => {});
}
const app = {
  css, ahead,
  go(hash) { if (location.hash.slice(1) === hash) show(); else location.hash = hash; },
  title(en, hi) { document.title = en ? `${T(en, hi)} · ${T('Not on the Map', 'नक्शे पर नहीं')}` : T('Not on the Map', 'नक्शे पर नहीं'); },
  redraw() { show({ keep: true }); },
};
async function show({ keep = false } = {}) {
  const me = ++turn, hash = here();
  const [, name, sheet] = PAGES.find(([r]) => r.test(hash)) || [null, 'soon', null];
  delete html.dataset.ready;
  html.lang = lang(); html.toggleAttribute('data-calm', get('calm', false)); html.style.fontSize = get('text', 1) === 1 ? '' : get('text') * 100 + '%'; html.toggleAttribute('data-big', innerWidth / parseFloat(getComputedStyle(html).fontSize) < 17);
  let make;
  try { [make] = await Promise.all([import(`./pages/${name}.js`).then(m => m.default), sheet && css(`pages/${sheet}`)]); }
  catch (e) { console.error(e); if (me === turn) root.replaceChildren(el('p', { style: 'padding:2rem 1.25rem' }, T('This page did not load. Check the connection and tap again.', 'यह पेज नहीं खुला। इंटरनेट देखकर फिर से दबाइए।'))); return; }
  if (me !== turn) return;
  try { page?.dispose?.(); } catch (e) { console.error(e); }
  html.dataset.page = name; const y = keep ? scrollY : 0;
  root.replaceChildren(); window.__aha = { page: name, step: null, state: () => null }; app.title();
  page = await make(root, hash.split('-').slice(1), app);
  if (me !== turn) return page?.dispose?.();
  scrollTo(0, y); html.dataset.ready = '1';
  if (/^(opening|chapter|game)$/.test(name)) setTimeout(() => me === turn && ahead(['map', 'setup', 'start']), 2500);
}
addEventListener('hashchange', () => show());
document.addEventListener('touchstart', () => {}, { passive: true });     // lets iPhones show the pressed look
window.__aha = { page: null, step: null, state: () => null };
show();
export { app, set };
