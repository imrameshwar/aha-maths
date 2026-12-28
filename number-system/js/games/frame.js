// The frame round every game: bar, picture, one line of words, plates, Hint, Undo, Go. The same for all nine.
// A game fills it; it never touches the layout. Guide: design/games.md, section 1.
import { el, T, get, set, calm } from '../core.js';
import { tx, button, iconButton, plate, row, say, task, sum, levels, sheet, openSettings } from '../ui/index.js';
import { play, feel } from '../sound.js';

export const wide = () => matchMedia('(min-width:1000px) and (min-height:560px)').matches;
const long = s => { const e = sum(s, { small: true }); if (e.textContent.length > 23) e.classList.add('long'); return e; };
const solvedOf = id => get('done-' + id, []);

export function makeFrame(root, { id, title, names, level, story, leave, app }) {
  // story: false, or { at: 2, of: 3 }, the round played inside a chapter
  const more = story && story.at < story.of, count = names.length, host = el('div.host'), wall = el('div.wall', { ariaLive: 'off' }), over = el('div.over');
  const words = el('section.words', { ariaLive: 'polite' }), plates = el('div.plates'), base = row(), thumb = el('div.thumb', {}, plates, base), past = el('div.aside-top');
  const worded = (b, text) => { b.classList.add('worded'); b.append(el('span', { ariaHidden: 'true' }, tx(text))); return b; };
  const go = n => { if (story) return; location.hash = `${id}-${n}`; };
  const openLevels = () => {
    const nav = levels({ count, now: level, done: solvedOf(id), names, onpick: n => { d.shut(); if (n !== level) go(n); } }), called = el('p.level-name', {}, tx(names[level - 1]));
    const d = sheet({ title, body: [nav, called] });
  };
  const name = story ? el('p.game-name', {}, tx(title))
    : el('button.game-name', { type: 'button', onclick: openLevels }, el('span', {}, tx(title)), el('b', {}, `${level}`));
  if (!story) { name.dataset.act = 'levels'; name.setAttribute('aria-label', `${tx(title)}. ${T('Level', 'स्तर')} ${level}: ${tx(names[level - 1])}. ${T('All levels', 'सारे स्तर')}`); }
  const pic = el('div.pic', {}, host, wall, over, el('div.bar', {},
    iconButton({ icon: story ? 'back' : 'map', label: story ? ['Back to the story', 'कहानी पर वापस'] : ['Map', 'नक्शा'], act: 'leave', onPic: true, onclick: () => leave?.() }), name,
    iconButton({ icon: 'settings', label: ['Settings', 'सेटिंग'], act: 'settings', onPic: true, onclick: () => openSettings(app) })));
  const box = el('div.scene.game', {}, pic, past, words, thumb); box.dataset.game = id; root.append(box);
  let hinted = 0, plan = [], timer = 0, since = 0, end = null, lastMain = '', shut = 0;
  const guard = () => { base.inert = true; clearTimeout(shut); shut = setTimeout(() => { base.inert = false; }, 400); }; thumb.addEventListener('pointerdown', () => base.inert && guard());   // as long as they go on tapping
  // pointerup, not down: whatever comes next must not be pressed by the same touch
  box.addEventListener('pointerup', e => { if (since && performance.now() - since > 300 && !e.target.closest('.bar')) { f.speed = 4; end?.(); } }, true);

  const f = {
    host, pic, over, words, thumb,
    // the free part of the picture, in px: everything that matters stays inside it
    get inset() { return wide() ? { top: 66, right: 96, bottom: 66, left: 20 } : { top: Math.max(54, pic.querySelector(':scope > .bar').firstChild.offsetHeight + 4), right: innerWidth > innerHeight ? 56 : 4, bottom: 42, left: 4 }; },

    // While the player can do nothing: hold() … free(). Any touch then hurries: speed goes from 1 to 4 and a pause ends.
    // read: words have to be read, so it stays long with less movement too.
    speed: 1,
    hold() { since = performance.now(); f.speed = 1; }, free() { since = 0; f.speed = 1; },
    pause(ms, read) { return new Promise(done => { const stop = () => { clearTimeout(t); if (end === stop) end = null; done(); }, t = setTimeout(stop, read ? ms : calm() ? Math.min(ms, 40) : ms / f.speed); end = stop; }); },
    // One line at a time: the task, or whatever somebody says instead of it.
    task(text) { f.taskText = text; words.replaceChildren(task(text)); past.replaceChildren(); },
    say(text, who) { words.replaceChildren(say({ who, text })); if (f.taskText) past.replaceChildren(el('p.say.past', {}, tx(f.taskText))); },
    again() { if (f.taskText) f.task(f.taskText); },
    // The learner's own moves in chalk, on the wall of the picture. sum(null) wipes it.
    sum(parts) { const s = parts && long(parts); if (s && wall.firstChild) s.style.animation = 'none'; wall.replaceChildren(...(s ? [s] : [])); },

    // list: [{ sign, art, count, label, name, act, disabled, onclick, ondown(e) }]
    plates(list) {
      const have = [...plates.children], same = have.length === list.length && list.every((p, i) => have[i].dataset.act === p.act);
      if (same) list.forEach((p, i) => { have[i].disabled = !!p.disabled; have[i].count(p.count); });
      else plates.replaceChildren(...list.map(p => { const b = plate(p); if (p.ondown) b.addEventListener('pointerdown', e => !b.disabled && e.button < 1 && p.ondown(e, b)); return b; }));
      plates.hidden = !list.length;
    },
    plate: act => [...plates.children].find(b => b.dataset.act === act),
    // the row under the plates: Hint, Undo, and the one amber thing to do
    row({ hint, undo, canUndo = false, main, more }) {
      const kids = [];
      if (hint) { f.hintButton = worded(iconButton({ icon: 'hint', label: hinted ? ['Another hint', 'एक और इशारा'] : ['Hint', 'इशारा'], act: 'hint', onclick: hint }), ['Hint', 'इशारा']); kids.push(f.hintButton); }
      if (undo) kids.push(worded(iconButton({ icon: 'undo', label: ['Undo', 'वापस लीजिए'], act: 'undo', disabled: !canUndo, onclick: undo }), ['Undo', 'वापस']));
      if (more) kids.push(button({ kind: 'quiet', ...more }));
      if (main) { const b = button({ wide: true, ...main }); b.classList.add('grow'); kids.push(b); }
      thumb.style.minHeight = kids.length ? '' : `${thumb.offsetHeight}px`;   // nothing to press for a moment: the room stays, so the picture does not jump twice
      base.replaceChildren(...kids);
      // somebody who is still tapping Go must not press what has just taken its place
      const act = main?.act || ''; if (act !== lastMain && /^(next|again|halve|swap)$/.test(act)) guard(); else if (act !== lastMain) { clearTimeout(shut); base.inert = false; } lastMain = act;
    },
    // Hints wait until they are asked for: point, then one step, then all of it. list: [{ text, do }]
    hints(list) { plan = list; hinted = 0; },
    hint() { const h = plan[Math.min(hinted, plan.length - 1)]; hinted++; if (h) { f.say(h.text); h.do?.(); } return hinted; },
    // Something quietly asks to be touched. point(null) stops it. No words, so it also works in the first seconds.
    point(target, after = 0) { clearTimeout(timer); box.querySelectorAll('.here').forEach(e => e.classList.remove('here')); if (target) timer = setTimeout(() => target.classList.add('here'), after); },
    nudge(e) { e?.animate?.([{ transform: 'none' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 160 }); },

    // The last screen: the learner's moves as sums, one true sentence, the dare. No prize: a lamp is on.
    done({ sums, line, dare, again, next, nextText }) {
      const all = solvedOf(id); if (!all.includes(level)) set('done-' + id, [...all, level]);
      f.point(null); f.sum(null); plates.replaceChildren(); plates.hidden = true; past.replaceChildren(); box.classList.add('is-done');
      words.replaceChildren(el('div.sums', {}, sums.map(s => { const e = long(s); if (sums.length < 2 && e.textContent.length < 18) e.classList.remove('small'); return e; })), ...(line ? [el('p.why', {}, tx(line))] : []), ...(dare ? [el('p.dare', {}, tx(dare))] : []));
      const on = nextText || (more ? [`Next round (${story.at + 1} of ${story.of})`, `अगला दौर (${story.of} में से ${story.at + 1})`] : story ? ['Back to the story', 'कहानी पर वापस'] : level < count ? ['Next level', 'अगला स्तर'] : ['All levels', 'सारे स्तर']);
      f.row({ more: { text: ['Again', 'फिर से'], act: 'again', onclick: () => { box.classList.remove('is-done'); again(); } }, main: { text: on, act: 'next', onclick: next || (() => (story ? leave?.(more ? 'next-round' : undefined) : level < count ? go(level + 1) : openLevels())) } });
    },
    fresh() { box.classList.remove('is-done'); },
    dispose() { clearTimeout(timer); clearTimeout(shut); end?.(); box.remove(); },
  };
  return f;
}
// ---- one finger on a picture or a plate. Every game uses this, so that all of them answer alike. ----
//   drag(element, { down(p, e) → anything to hold, or null, move(p, held), up(p, held, moved) })   p = page pixels
export function drag(target, { down, move, up }) {
  let held = null, id = null, from = null, moved = false;
  const p = e => ({ x: e.clientX, y: e.clientY });
  const on = e => { if (e.pointerId !== id) return; const q = p(e); if (!moved && Math.hypot(q.x - from.x, q.y - from.y) > 7) moved = true; if (moved) move?.(q, held); };
  const off = e => { if (e.pointerId !== id) return; const h = held; id = held = null; removeEventListener('pointermove', on); removeEventListener('pointerup', off); removeEventListener('pointercancel', off); up?.(p(e), h, moved, e.type === 'pointercancel'); };
  const start = (e, given) => {
    if (id !== null || e.button > 0) return; const h = given ?? down?.(p(e), e); if (!h) return;
    held = h; id = e.pointerId; from = p(e); moved = false; addEventListener('pointermove', on); addEventListener('pointerup', off); addEventListener('pointercancel', off);
  };
  target?.addEventListener('pointerdown', start);
  return { start, get busy() { return id !== null; } };
}
export { play, feel };
