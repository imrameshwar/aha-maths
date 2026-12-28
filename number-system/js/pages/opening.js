// #opening: the first minute (world.md, section 3). One light answers; a map has no place for it; the learner gets the job.
import { el, T, get, set, lang, calm } from '../core.js';
import { button, iconButton } from '../ui/buttons.js';
import { say, task, speaks } from '../ui/words.js';
import { makePlace } from '../places/opening.js';
import { makeReader } from '../player/read.js';
import { words as W } from '../player/words.js';
import { play, setSound, soundOn, feel } from '../sound.js';
import { opening as O } from './words-first.js';
import { mapSheet } from './paper.js';
import { firstShift } from './shift.js';

const STEPS = ['light', 'window', 'answered', 'map', 'slipped', 'pakka', 'choose'];
const SCENE = { light: 'light', window: 'window', answered: 'window', map: 'line', slipped: 'line', pakka: 'line', choose: 'choose' };
const wide = () => innerWidth >= 1000 && innerHeight >= 560 || innerWidth >= 600 && innerHeight <= 480;

export default async function (root, params, app) {
  let step = STEPS.includes(get('opening', '')) ? get('opening') : 'light', taps = 0, alive = true, timer = 0, sheet = null, turn = 0;
  const reader = makeReader(), $words = el('div.op-words', { ariaLive: 'polite' }), $thumb = el('div.op-thumb'), host = el('div.op-host'), about = el('p.sr');
  const light = el('button.op-light', { type: 'button', ariaLabel: T(...O.light), onclick: e => { if (e.detail === 0) place.do('tap'); } }); light.dataset.act = 'light';
  const readIcon = iconButton({ icon: 'read', label: O.read, act: 'read-icon', onPic: true, pressed: get('read', false), onclick: toggleRead });
  const sound = iconButton({ icon: soundOn() ? 'soundOn' : 'soundOff', label: O.sound, act: 'sound', onPic: true, pressed: soundOn(), onclick() { setSound(!soundOn()); sound.icon(soundOn() ? 'soundOn' : 'soundOff'); sound.setAttribute('aria-pressed', soundOn()); } });
  const other = lang() === 'hi' ? 'en' : 'hi', langs = button({ text: other === 'hi' ? 'हिंदी' : 'English', kind: 'text', act: 'lang', onclick() { set('lang', other); app.redraw(); } }); langs.lang = other;
  const skip = button({ text: O.skip, kind: 'text', act: 'skip', onclick: () => to('choose') });
  const box = el('section.op', {}, host, about, el('div.bar', {}, skip, el('span.gap'), langs, readIcon, sound), el('div.op-low', {}, $words, $thumb));
  root.append(box); app.title();

  const inset = { get top() { return 56; }, get left() { return wide() ? 24 : 10; }, get right() { return wide() ? Math.round(Math.min(480, Math.max(288, innerWidth * 0.37))) : 10; }, get bottom() { return wide() ? 44 : Math.round(innerHeight * Math.min(0.52, (innerWidth >= 600 ? 0.27 : 0.345) * (parseFloat(getComputedStyle(document.documentElement).fontSize) / 16) ** 0.6)); } };
  const place = await makePlace(host, { flat: get('flat', false) || calm(), inset });
  if (!alive) return { dispose: () => place.dispose() };
  host.append(light);
  place.on(e => {
    if (e.act === 'tap') { taps = e.n; if (step === 'light') { clearTimeout(timer); to('window'); } }
    if (e.act === 'answer' && step === 'window') to('answered');
  });

  // ---- reading aloud ----
  let lines = [];
  async function read() {
    if (!get('read', false)) return reader.stop();
    const r = await reader.say(lines.map(x => T(...x)), lang());
    if (alive && r !== 'ok') { set('read', false); marks(); $words.append(el('p.quiet.small', {}, T(...(r === 'none' ? W.noVoice : W.voiceStuck)))); }
  }
  function marks() { const on = get('read', false); readIcon.setAttribute('aria-pressed', on); $thumb.querySelector('[data-act=read]')?.setAttribute('aria-pressed', on); }
  function toggleRead() { set('read', !get('read', false)); marks(); read(); }

  // ---- the steps ----
  const next = (go, act = 'next') => button({ text: O.next, act, wide: true, onclick: () => to(go) });
  const put = (list, words, thumb, spoken) => { lines = list; $words.replaceChildren(...words); $thumb.replaceChildren(...thumb); if (spoken !== false) read(); };
  const readMe = () => { const b = button({ text: O.read, kind: 'quiet', icon: 'read', act: 'read', wide: true, onclick: toggleRead }); b.setAttribute('aria-pressed', get('read', false)); return b; };
  const PAGES = {
    light() { put([O.first], [say({ text: O.first })], [readMe()]); },
    window() { put([O.tap], [task(O.tap)], [readMe()]); },
    answered() { put([O.never], [say({ who: 'vahida', text: O.never })], [next('map')]); },
    map() { put([O.drag], [task(O.drag)], [button({ text: O.put, kind: 'quiet', act: 'pin-put', wide: true, onclick: () => sheet?.put() })]); },
    slipped() { put([O.noPlace], [say({ text: O.noPlace })], [next('pakka')]); },
    pakka() { put([O.pakka], [say({ who: 'pakka', text: O.pakka })], [next('choose')]); },
    choose() {
      set('opened', true); skip.hidden = true;
      app.ahead?.(['doors', 'ch1'], 1);
      const out = hash => { set('opening', null); firstShift(app, () => app.go(hash)); };
      put([O.find], [say({ who: 'vahida', text: O.find })], [button({ text: O.start, act: 'from-start', wide: true, onclick: () => out('ch1') }), button({ text: O.other, kind: 'quiet', act: 'doors', wide: true, onclick: () => out('doors') })]);
    },
  };
  const spot = () => { const a = place.at('light'); light.hidden = !a || step === 'choose' || !!sheet; if (a) { light.style.left = a[0] * 100 + '%'; light.style.top = a[1] * 100 + '%'; } };
  async function to(id, { animate = true } = {}) {
    const me = ++turn, late = step === 'light' && id === 'window' && animate, had = document.activeElement?.closest?.('.op-thumb'); clearTimeout(timer); step = id; set('opening', id); box.dataset.step = id; if (window.__aha) window.__aha.step = id;
    const paper = SCENE[id] === 'line'; if (!paper && sheet) { sheet.away(); sheet = null; }
    speaks(host, null); place.can(SCENE[id] === 'light' || SCENE[id] === 'window' ? ['tap'] : []);
    if (!late) PAGES[id](); if (had) $thumb.querySelector('button')?.focus({ preventScroll: true });
    const moved = place.show({ scene: SCENE[id] }, { animate }); about.textContent = T(...place.say()); spot(); await moved;
    if (!alive || me !== turn) return; spot(); if (late) PAGES[id]();   // the first line stays until the window is there
    if (paper && !sheet) { sheet = mapSheet(box, { light: () => place.at('light'), inset, onslip: () => { if (step === 'map') to('slipped'); } }); spot(); }
    sheet?.pakka(id === 'pakka');
    if (id === 'choose') speaks(host, place.at('vahida'));
    if (id === 'light') timer = setTimeout(() => step === 'light' && to('window'), 1300);
  }
  const key = e => { if ((e.key === 'ArrowRight' || e.key === ' ') && (document.activeElement === document.body || !document.activeElement)) { const b = $thumb.querySelector('[data-act=next]'); if (b) { e.preventDefault(); b.click(); } } };
  const foot = () => box.style.setProperty('--foot', wide() ? '3.5rem' : inset.bottom + 18 + 'px'); foot();                   // where the paper ends and the words begin
  const size = () => { foot(); spot(); if (step === 'choose') speaks(host, place.at('vahida')); };
  addEventListener('keydown', key); addEventListener('resize', size);
  window.__aha = { page: 'opening', step, state: () => ({ taps, scene: SCENE[step], slips: sheet?.slips ?? 0, pin: sheet?.pin ?? null, busy: sheet?.busy ?? false }), where: n => { const p = n === 'light' ? place.at('light') : null, r = host.getBoundingClientRect(); return p ? [r.left + p[0] * r.width, r.top + p[1] * r.height] : sheet?.where(n); } };
  to(step, { animate: false });
  return { dispose() { alive = false; clearTimeout(timer); reader.stop(); removeEventListener('keydown', key); removeEventListener('resize', size); sheet?.dispose(); place.dispose(); } };
}
