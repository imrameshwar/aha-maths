import { el, T } from '../core.js';
import { button } from '../ui/buttons.js';
export default async function (root, params, app) {
  root.append(el('section', { style: 'min-height:100svh;display:grid;place-content:center;justify-items:center;gap:1.5rem;padding:2rem;text-align:center' },
    el('h1', {}, T('This part is still being built.', 'यह हिस्सा अभी बन रहा है।')),
    button({ text: ['Back to the start', 'शुरुआत पर लौटिए'], act: 'home', onclick: () => app.go('start') })));
}
