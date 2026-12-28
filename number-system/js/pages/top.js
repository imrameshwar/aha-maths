// The first line of the plain pages: home, title, language.
import { el, get, set, lang } from '../core.js';
import { button, iconButton, tx } from '../ui/buttons.js';
export function top(app, { back = 'start', title } = {}) {
  const other = lang() === 'hi' ? 'en' : 'hi', b = button({ text: other === 'hi' ? 'हिंदी' : 'English', kind: 'text', act: 'lang', onclick() { set('lang', other); app.redraw(); } }); b.lang = other;
  return el('header.page-top', {}, iconButton({ icon: back === 'start' ? 'home' : 'back', label: back === 'start' ? ['Start page', 'पहला पन्ना'] : ['Back', 'पीछे'], act: 'home', onclick: () => app.go(back) }), title ? el('h1', {}, tx(title)) : el('span'), b);
}
// Read to me, if it is on. Silent when the phone has no voice: the opening and the chapters say so.
let reader;
export async function aloud(texts) { if (!texts || !get('read', false)) return reader?.stop(); reader ||= (await import('../player/read.js')).makeReader(); reader.say(texts.map(tx), lang()); }
