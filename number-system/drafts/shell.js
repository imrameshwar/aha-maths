// DRAFT: opens without errors, never played through.
// The frame around every game: header, level row, picture, message, controls.
import { el, T, get, set, lang, soundOn, play } from '../js/core.js';
import { speed } from '../js/stage.js';

export const who = {
  pakka: () => T('Pakka', 'पक्का'), vahida: () => T('Vahida', 'वहीदा'), noor: () => T('Noor', 'नूर'),
};

export function shell(root, { id, title, count, level, names, onLevel }) {
  root.textContent = '';
  const done = get('done-' + id, []);
  const stage = el('div.stage');
  const say = el('p.say', { ariaLive: 'polite' });
  const task = el('h2.task');
  const panel = el('div.panel');
  const levels = el('nav.levels', { ariaLabel: T('Levels', 'स्तर') },
    Array.from({ length: count }, (_, i) => el('button' + (i + 1 === level ? '.now' : '') + (done.includes(i + 1) ? '.done' : ''), {
      onclick: () => onLevel(i + 1), title: names[i],
      ariaLabel: `${T('Level', 'स्तर')} ${i + 1}: ${names[i]}${done.includes(i + 1) ? T(', solved', ', हल हो गया') : ''}`,
    }, String(i + 1))));
  const sound = el('button.quiet', { onclick() { set('sound', !soundOn()); label(); play.clunk(); } });
  const label = () => { sound.textContent = soundOn() ? T('Sound on', 'आवाज़ चालू') : T('Sound off', 'आवाज़ बंद'); };
  label();
  const meter = el('output.meter');
  root.append(el('main.game', {},
    el('header', {}, el('a.back', { href: '#games' }, T('All games', 'सारे खेल')), el('h1', {}, title), sound),
    levels, el('div.table', {}, el('div.scene', {}, stage, meter), el('div.side', {}, task, say, panel))));
  levels.querySelector('.now')?.scrollIntoView({ block: 'nearest', inline: 'center' });

  let timer = 0;
  if (get('meter', false)) {
    const show = () => {
      const f = [...speed.frames].sort((a, b) => a - b);
      meter.textContent = f.length < 20 ? T('Speed: play a move', 'रफ़्तार: एक चाल चलिए')
        : `${Math.round(1000 / f[f.length >> 1])} fps · ${T('slowest', 'सबसे धीमा')} ${Math.round(1000 / f[Math.floor(f.length * 0.95)])}${speed.quality ? ` · ${T('sharpness lowered', 'बारीकी घटाई')} ×${speed.quality}` : ''}`;
    };
    show(); timer = setInterval(show, 700);
  }

  return {
    stage, panel,
    task: t => { task.textContent = t; },
    // say('text') or say('text', 'pakka')
    say(text, speaker) {
      say.replaceChildren(...(speaker ? [el('b', {}, who[speaker]() + ': '), text] : [text]));
      say.classList.toggle('empty', !text);
    },
    solved(n) {
      if (!done.includes(n)) { done.push(n); set('done-' + id, done); }
      levels.children[n - 1].classList.add('done');
    },
    stop: () => clearInterval(timer),
  };
}

export const button = (text, onclick, cls = '', props = {}) => el('button' + (cls ? '.' + cls : ''), { onclick, ...props }, text);

// Hints come only when asked for, one at a time.
export function hinter(ui, hints) {
  let i = 0;
  const b = button(T('Hint', 'इशारा'), () => {
    ui.say(hints[Math.min(i, hints.length - 1)]); i++;
    if (i >= hints.length) b.disabled = true;
    else b.textContent = i === hints.length - 1 ? T('Show me', 'करके दिखाइए') : T('Another hint', 'एक और इशारा');
  }, 'quiet');
  return b;
}
export { lang };
