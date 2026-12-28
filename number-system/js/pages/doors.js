// #doors: three ways in, one size. #doors-job: seven quick moves. #doors-puzzle: the puzzles behind the second door.
import { el, T, get, set, num, calm } from '../core.js';
import { button, tx } from '../ui/buttons.js';
import { choices } from '../ui/choose.js';
import { ask as question } from '../ui/words.js';
import { progress } from '../ui/where.js';
import { ico } from '../ui/icons.js';
import { CHAPTERS } from './start.js';
import { play, feel } from '../sound.js';
import { doors as D, job as J } from './words.js';
import { HARD, GAMES, gameArt, gameReady, chapterReady, pageReady } from './ready.js';
import { firstShift } from './shift.js';
import { top, aloud } from './top.js';

const svg = (box, s) => `<svg viewBox="${box}" aria-hidden="true">${s}</svg>`;
const INSIDE = {   // what the light behind each door falls on
  job: '<path d="M66 40v22" stroke="#3a2417" stroke-width="2"/><path d="M54 62h24l5 40H49z" fill="#27345c"/><path d="M60 62l6 9 6-9" fill="none" stroke="#c98a3c" stroke-width="2"/><path d="M66 71v31" stroke="#c98a3c" stroke-width="1.500"/><path d="M46 156h42v24H46z" fill="#9c3520"/><path d="M46 156h42v7H46z" fill="#e8674b"/><path d="M58 156v-8h18v8" fill="none" stroke="#3a2417" stroke-width="3.500"/><path d="M63 160h8v6h-8z" fill="#ffc977"/>',
  puzzle: '<path d="M72 0v84" stroke="#3a2417" stroke-width="2"/><path d="M54 84h36v50H54zM63 84v50M72 84v50M81 84v50" fill="none" stroke="#3a2417" stroke-width="3"/><path d="M52 80h40v5H52zM52 133h40v5H52z" fill="#3a2417"/><path d="M82 22c8 0 12 7 12 13S88 49 82 49s-12-8-12-14 4-13 12-13z" fill="#e8674b"/><path d="M82 49v32" stroke="#3a2417" stroke-width="1.200"/><text x="82" y="40" font-size="12">+1</text><path d="M57 154h20v20H57z" fill="#8fa0b0"/><path d="M67 138v16" stroke="#3a2417" stroke-width="1.500"/><text x="67" y="168" font-size="12">−1</text>',
  daily: '',
};
const door = (id, open) => {
  const b = el('button.way-door' + (open ? '' : '.shut'), { type: 'button' }, el('span.door-sign', {}, tx(D[id]))), pic = el('span.door-frame', { ariaHidden: 'true' });
  pic.innerHTML = `${svg('0 0 100 190', `<rect width="100" height="190" fill="url(#dr-in)"/>${INSIDE[id]}<path d="M0 180h100v10H0z" fill="#5f3c23"/>`)}<span class="door-leaf">${svg('0 0 100 190', `<rect width="100" height="190" fill="#2f5560"/><path d="M0 0h100v190H0z" fill="url(#dr-leaf)"/><g fill="none" stroke="#1c3640" stroke-width="2.500"><path d="M12 14h76v70H12zM12 98h76v78H12z"/></g><g fill="none" stroke="#5d8c96" stroke-width="1.200"><path d="M13.500 83V15.500H87M13.500 175V99.500H87"/></g><circle cx="90" cy="96" r="5" fill="#ffc977"/><circle cx="90" cy="96" r="5" fill="none" stroke="#7a4c12"/>`)}</span>`;
  b.append(pic, el('span.door-light')); if (!open) b.append(el('span.door-tag', {}, tx(D.soon))); b.dataset.act = 'door:' + id; return b;
};
const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><linearGradient id="dr-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e08a35"/><stop offset=".45" stop-color="#ffc66a"/><stop offset="1" stop-color="#d9832f"/></linearGradient><linearGradient id="dr-leaf"><stop offset="0" stop-color="#0d1826" stop-opacity=".55"/><stop offset="1" stop-color="#0d1826" stop-opacity="0"/></linearGradient></svg>';

let run = null;                                                            // the check in hand: a change of language does not lose it
export default async function (root, params, app) {
  window.__aha = { page: 'doors', step: params[0] || 'doors', state: () => null };
  if (params[0] === 'job') return check(root, app); if (params[0] === 'puzzle') return puzzles(root, app);
  app.title(...D.title); run = null; let timer = 0;
  const row = el('div.three-doors'), daily = pageReady('daily'); row.innerHTML = DEFS;
  const go = { job: 'doors-job', puzzle: get('puzzled', false) ? 'doors-puzzle' : HARD[0][2], daily: 'daily-1' };     // the first time, a real level at once
  for (const id of ['job', 'puzzle', 'daily']) { const b = door(id, id !== 'daily' || daily); b.onclick = () => { if (b.classList.contains('opening')) return; b.classList.add('opening'); play.door?.(); feel('soft'); timer = setTimeout(() => { if (id === 'puzzle') set('puzzled', true); firstShift(app, () => app.go(go[id])); }, calm() ? 0 : 420); }; row.append(b); }
  root.append(el('section.planks', {}, top(app), el('h1', {}, tx(D.title)), row));
  aloud([D.title, D.job, D.puzzle, D.daily]); return { dispose() { clearTimeout(timer); aloud(); } };
}

// ---- seven quick moves ----
async function check(root, app) {
  const { walk } = await import('./checks.js'); run ||= walk(); let timer = 0, value = 0.2, picks = [];
  const box = el('section.quick'), wire = progress({ stops: Array(7).fill('scene'), at: Math.min(run.at, 6) }), pic = el('div.quick-pic'), words = el('div.quick-q', { ariaLive: 'polite' }), base = el('div.quick-base'); app.title(...D.job);
  root.append(box); box.append(top(app, { back: 'doors' }), pic, words, base); box.querySelector('.page-top').children[1].replaceWith(wire);
  window.__aha = { page: 'doors', step: run.id, state: () => ({ id: run.id, job: run.job, answers: run.q?.rows?.map(r => r.answer), line: run.q?.line, value }) };
  const settle = ok => { base.querySelectorAll('button').forEach(b => { b.disabled = true; }); timer = setTimeout(() => { run.answer(ok); draw(); }, calm() ? 0 : 420); };
  function draw() {
    window.__aha.step = run.id; picks = []; scrollTo(0, 0); if (run.job) return result(); const q = run.q; wire.set(run.at);
    const ask = question(q.ask), unsure = button({ text: J.sure, kind: 'text', act: 'not-sure', onclick: () => settle(null) });
    ask.tabIndex = -1; words.replaceChildren(ask, ...(run.at ? [] : [el('p.quiet.calm-line', {}, tx(J.calm))])); pic.classList.toggle('bare', !q.pic && q.line === undefined);
    if (q.line !== undefined) {
      value = 0.2; pic.innerHTML = '<div class="line2"><span class="mk"></span><i></i><b>0</b><b>2</b></div>';
      const mk = pic.querySelector('.mk'), sl = el('input', { type: 'range', min: 0, max: 2, step: 0.01, value }), move = v => { value = +v; mk.style.left = v * 50 + '%'; };
      sl.dataset.act = 'mark'; sl.setAttribute('aria-label', tx(J.mark)); sl.oninput = () => move(sl.value); move(value);
      const track = pic.querySelector('.line2'); track.prepend(sl); let on = false; const at = e => { const r = track.getBoundingClientRect(); sl.value = Math.max(0, Math.min(2, (e.clientX - r.left) / r.width * 2)); move(sl.value); };
      track.onpointerdown = e => { on = true; track.setPointerCapture(e.pointerId); at(e); }; track.onpointermove = e => on && at(e); track.onpointerup = track.onpointercancel = () => { on = false; };
      base.replaceChildren(button({ text: J.here, act: 'here', wide: true, onclick: () => settle(Math.abs(value - q.line) <= 0.14) }), unsure);
    } else {
      pic.innerHTML = q.pic || '';
      const rows = q.rows.map((r, k) => { const c = choices({ items: r.cards, across: r.across, label: q.ask, onpick: i => { if (!q.rows[1]) play.tick?.(); picks[k] = i; if (q.rows.every((_, n) => picks[n] !== undefined)) settle(q.rows.every((x, n) => picks[n] === x.answer)); } });
        if (q.rows[1]) c.querySelectorAll('.card').forEach((b, i) => { b.dataset.act = `choice${k + 1}:${i}`; }); return c; });
      base.replaceChildren(...rows, unsure);
    }
    aloud([q.ask, ...(q.rows || []).flatMap(r => r.cards.map(c => c.big || c))]); if (document.activeElement === document.body) ask.focus({ preventScroll: true });
  }
  function result() {
    const ch = run.job, open = chapterReady(ch), other = [1, 2].filter(n => n !== ch && chapterReady(n)); wire.style.visibility = 'hidden'; pic.className = 'quick-pic job-done'; pic.innerHTML = '';
    pic.append(el('div.job-card', {}, el('span.nail'), el('h1', {}, tx(J.your)), el('p', {}, tx(J.work[ch])), el('small', {}, `${tx(J.chapter)} ${ch}. ${tx(CHAPTERS[ch - 1])}`)));
    words.replaceChildren(el('p.quiet', {}, tx(open ? J.all : J.building))); aloud([J.your, J.work[ch]]);
    const go = (text, hash, act, kind = 'quiet') => button({ text, kind, act, wide: true, onclick: () => app.go(hash) });
    const puzzle = kind => go(D.puzzle, 'doors-puzzle', 'puzzle', kind), dare = ch === 8;     // all seven right: the hard door first, until Chapter 8 is there
    const list = open ? [go(D.start, 'ch' + ch, 'start-job', 'main')] : [dare && puzzle('main'), ...other.map((n, i) => go(`${n}. ${tx(CHAPTERS[n - 1])}`, 'ch' + n, 'start-job', i || dare ? 'quiet' : 'main')), !dare && puzzle()].filter(Boolean);
    base.replaceChildren(...list, el('div.row.quick-ends', {}, button({ text: J.again, kind: 'text', act: 'again', onclick: () => { run = null; app.redraw(); } }), button({ text: J.map, kind: 'text', act: 'map', onclick: () => app.go('map') })));
  }
  draw(); return { dispose() { clearTimeout(timer); aloud(); } };
}

// ---- behind the second door ----
function puzzles(root, app) {
  app.title(...D.puzzle); set('puzzled', true);
  const fresh = HARD.find(([id, n]) => gameReady(id) && !get('done-' + id, []).includes(n))?.[0];
  root.append(el('section.planks.hatch-wall', {}, top(app, { back: 'doors' }), el('h1', {}, tx(D.puzzle)), el('div.hatches', {}, HARD.map(([id, n, hash]) => {
    const [, en, hi] = GAMES[id], ok = gameReady(id), done = get('done-' + id, []).includes(n), art = el('span.arch'); art.innerHTML = gameArt[id];
    const b = el('button.hatch' + (ok ? '' : '.shut') + (id === fresh ? '.now' : '') + (done ? '.done' : ''), { type: 'button', onclick: () => app.go(hash) }, art, el('span', {}, el('b', {}, T(en, hi)), el('small', {}, ok ? `${tx(D.level)} ${n}` + (id === 'goat' ? `. ${tx(D.plank)}` : '') : tx(id === 'thread' ? D.light : D.soon)), !ok && el('small.tagline', {}, tx(D.soon))), done ? ico('tick') : ico('next'));
    b.dataset.act = 'puzzle:' + id; return b; }))));
  return { dispose() {} };
}
