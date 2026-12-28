// #ch2-sample: Scene 1 of Chapter 2, finished. The pattern for the chapter player: picture, words, thumb.
import { el, T, get, num } from '../core.js';
import { button, iconButton, plate, stoneArt, row, say, ask, task, sum, speaks, choices, sureness, progress, openSettings } from '../ui/index.js';

const QUESTION = ['A cage at 3 goes down 5. Where is it?', 'पिंजरा मंज़िल 3 पर है और 5 मंज़िल नीचे जाता है। अब वह कहाँ है?'];
const GUESSES = [{ big: '2' }, { big: '0' }, { text: ['2 floors below 0', '0 से 2 मंज़िल नीचे'] }], FLOOR = [2, 0, -2];
const S0 = { cage: 3, balloons: 3, stones: 0, signs: [], guess: null, open: null, lit: [] };
const STEPS = [
  { id: 'q-guess', kind: 'choose' },
  { id: 'q-pakka', who: 'pakka', react: 'stamp', text: ['Three take away five? Not allowed. So I did five take away three. Floor 2. PAKKA!', 'तीन में से पाँच? मना है। तो पाँच में से तीन। मंज़िल 2। पक्का!'] },
  { id: 'q-vahida', who: 'vahida', text: ['Big number first. That has worked every time until now. Let us test it.', 'बड़ी संख्या पहले। अब तक यह हर बार चला है। देखो, यहाँ चलता है या नहीं।'] },
  { id: 's1-parcel', who: 'vahida', text: ['Nobody rides the cage. Pakka is a parcel.', 'पिंजरे में कोई नहीं बैठता। पक्का तो सामान है।'] },
  { id: 's1-hang5', kind: 'do', task: ['Hang 5 stones, one by one.', '5 पत्थर टाँगिए, एक-एक करके।'], need: 5 },
  { id: 's1-door', who: 'pakka', close: 'close', react: 'stamp', text: ['The door says 2! As I said!', 'दरवाज़े पर 2 लिखा है! मैंने कहा था न!'] },
  { id: 's1-windows', who: 'vahida', text: ['Floor 2 has windows.', 'मंज़िल 2 पर खिड़कियाँ हैं।'] },
  { id: 's1-bucket', who: 'pakka', close: 'close', react: 'doubt', text: ['...This one has a bucket.', '...यहाँ तो बाल्टी है।'] },
  { id: 's1-minus', who: 'vahida', signs: [-2], text: ['Two floors under zero. We write −2.', 'शून्य से दो मंज़िल नीचे। हम लिखते हैं −2।'], sum: true },
];
const mem = { at: 0, guess: null, stones: 0 };                                 // survives a change of language

export default async function (root, params, app) {
  app.title('The Floor Under Zero', 'शून्य के नीचे की मंज़िल');
  const host = el('div.host'), words = el('section.words', { ariaLive: 'polite' }), thumb = el('div.thumb'), past = el('div.aside-top');
  const wire = progress({ stops: ['scene', 'scene', 'rest', 'scene', 'rest', 'scene', 'rest'], at: 0 });
  const pic = el('div.pic', {}, host, el('div.bar', {},
    iconButton({ icon: 'map', label: ['Map', 'नक्शा'], act: 'map', onPic: true, onclick: () => app.go('start') }), wire,
    iconButton({ icon: 'settings', label: ['Settings', 'सेटिंग'], act: 'settings', onPic: true, onclick: () => openSettings(app) })));
  root.append(el('div.scene', {}, pic, past, words, thumb));

  const flat = get('flat', false) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const place = await import('../places/ch2.js').catch(() => import('./stand-in.js')).then(m => m.makePlace(host, { flat, inset: matchMedia('(min-width:1000px) and (min-height:560px)').matches ? { top: 60, right: 90, bottom: 24, left: 16 } : { top: 52, right: 0, bottom: 30, left: 0 } }));
  let picture = {};
  const after = i => i > 4;                                                    // is the learner past the five stones?
  const state = i => ({ ...S0, guess: i < 4 ? mem.guess : null, stones: after(i) ? 5 : i === 4 ? mem.stones : 0, cage: after(i) ? -2 : 3 - (i === 4 ? mem.stones : 0), open: after(i) ? -2 : null, signs: STEPS[i].signs || [] });
  const sumNow = n => (n < 4 ? ['3 − ', { mine: `${n}` }, ` = ${num(3 - n)}`] : ['3 − ', { mine: `${n}` }, ' = ?']);

  const next = text => button({ text: text || ['Next', 'आगे'], act: 'next', iconAfter: text ? undefined : 'next', wide: true, onclick: () => to(mem.at + 1) });
  const back = () => iconButton({ icon: 'back', label: ['Back', 'पीछे'], act: 'back', disabled: mem.at === 0, onclick: () => to(mem.at - 1) });
  const line = kids => row(back(), el('div.grow', {}, kids));
  const tip = () => el('p.keys-tip', { ariaHidden: 'true' }, el('kbd', {}, '←'), el('kbd', {}, '→'), T('or the space bar', 'या स्पेस बार'));

  function history(i) {
    past.replaceChildren(...STEPS.slice(0, i).filter(s => s.who && (s.text)).slice(-2).map(s => say({ ...s, past: true })));
  }
  async function to(i, animate = true) {
    if (i < 0) return; if (i >= STEPS.length) { Object.assign(mem, { at: 0, guess: null, stones: 0 }); return to(0); }
    mem.at = i; const s = STEPS[i]; app.step = s.id; window.__aha.step = s.id;
    if (i === 3) mem.stones = 0;
    history(i); place.can(null); speaks(pic, null); wire.set(i < 5 ? 0 : 1);
    if (s.kind === 'choose') choose(); else if (s.kind === 'do') hang(s); else {
      words.replaceChildren(say(s), ...(s.sum ? [sum(['3 − 5 = ', { mine: '−2' }])] : []));
      thumb.replaceChildren(line(next(i === STEPS.length - 1 && ['Start again', 'फिर से'])), tip());
    }
    picture = state(i);
    const now = i;
    place.view?.(s.close || (s.who && !after(i) ? 'wide' : null)); if (s.react && animate) place.react?.(s.who, s.react);
    await place.show(picture, { animate });
    if (mem.at === now && s.who && s.who !== 'narrator') speaks(pic, place.at?.(s.who));
  }
  function choose() {
    const sure = sureness({ onpick: v => { mem.sure = v; to(1); } }); sure.lock(mem.guess === null);
    const box = choices({ items: GUESSES, across: true, label: QUESTION, chosen: FLOOR.indexOf(mem.guess), onpick: k => { mem.guess = FLOOR[k]; sure.lock(false); place.show(picture = { ...state(0), guess: mem.guess }); } });
    words.replaceChildren(ask(QUESTION), box); thumb.replaceChildren(sure);
  }
  function hang(s) {
    const wall = el('div'), n = () => mem.stones;
    const add = plate({ sign: '+', art: stoneArt, label: ['Hang', 'टाँगिए'], name: ['Hang a stone', 'पत्थर टाँगिए'], act: 'hang:s', onclick: () => place.do('hang:s') });
    const off = plate({ sign: '−', art: stoneArt, label: ['Pull off', 'हटाइए'], name: ['Pull off a stone', 'पत्थर हटाइए'], act: 'pull:s', onclick: () => place.do('pull:s') });
    const draw = () => {
      wall.replaceChildren(sum(sumNow(n()))); off.disabled = n() === 0; add.disabled = n() === s.need;
      const done = n() === s.need;
      thumb.replaceChildren(done ? line(next()) : el('div.plates', {}, off, add));
      if (done) { place.can(null); thumb.querySelector('.btn-main').focus({ preventScroll: true }); }
    };
    words.replaceChildren(task(s.task), wall); draw();
    if (n() < s.need) place.can(['hang:s', 'pull:s']);
    place.on(e => {                                                      // the picture reports the touch; the page does the sum
      if (STEPS[mem.at] !== s) return;
      mem.stones = Math.max(0, Math.min(s.need, n() + (e.act === 'hang' ? 1 : -1))); draw();
      place.show(picture = state(mem.at));
    });
  }
  const keys = e => {
    if (e.target.closest?.('dialog,input') || document.querySelector('dialog[open]')) return;
    const b = q => thumb.querySelector(`[data-act="${q}"]`);
    if (e.key === 'ArrowRight' || (e.key === ' ' && !e.target.closest('button'))) { b('next')?.click(); if (b('next')) e.preventDefault(); }
    if (e.key === 'ArrowLeft') b('back')?.click();
  };
  addEventListener('keydown', keys);
  words.addEventListener('click', e => { if (!e.target.closest('button') && innerWidth < 700) thumb.querySelector('[data-act=next]')?.click(); });
  window.__aha.state = () => ({ ...picture, ...mem });
  await to(mem.at, false);
  return { dispose() { removeEventListener('keydown', keys); place.dispose(); } };
}
