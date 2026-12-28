// Joins the three parts of a chapter: machine (what happens), place (the picture), words and thumb (the page).
import { el, T, get, set, lang, num, calm } from '../core.js';
import * as ui from '../ui/index.js';
import { makeMachine, readAct, nameAct } from './machine.js';
import { lines, labels as L, words as W } from './words.js';
import { makeReader } from './read.js';
import { trays } from './trays.js';
import { GAMES, gameReady, chapterReady } from '../pages/ready.js';

const { button, iconButton, plate, row, say, task, ask, sum, choices, sureness, dial, dials, keypad, slider, speaks } = ui;
const wide = () => matchMedia('(min-width:1000px) and (min-height:560px)').matches;
const alive = {};                                                             // chapter id → machine: a change of language goes on mid-step
const both = '<svg viewBox="0 0 60 40"><path d="M20 0c8 0 12 6 12 12S26 25 20 26C14 25 8 18 8 12S12 0 20 0z" fill="#F08A5D"/><path d="M20 26v4M44 8v5" stroke="#B8BCBC" stroke-width="2"/><path d="m32 15 22-2 4 22-27 2z" fill="#8FA0B0"/><path d="M4 38 56 2" stroke="#F4EDDD" stroke-width="3" stroke-linecap="round"/></svg>';
const lay = '<svg viewBox="0 0 60 40"><path d="M14 4v32M24 4v32M14 12h10M14 20h10M14 28h10" stroke="#B8BCBC" stroke-width="2.500" fill="none"/><path d="M32 8c12 0 18 7 18 18m-7-6 7 7 6-8" stroke="#FFB648" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const door = f => `<svg viewBox="0 0 60 40"><rect x="17" y="3" width="26" height="35" rx="2" fill="#17263A" stroke="#7088A3" stroke-width="2"/><text x="30" y="28" font-family="Yatra One" font-size="21" text-anchor="middle" fill="#F4EDDD">${Math.abs(f)}</text></svg>`;
const PLATES = {
  'hang:s': { sign: '+', art: ui.stoneArt, label: W.hang, name: ['Hang a stone', 'पत्थर टाँगिए'] }, 'pull:s': { sign: '−', art: ui.stoneArt, label: W.pull, name: ['Pull off a stone', 'पत्थर हटाइए'] },
  'hang:b': { sign: '+', art: ui.balloonArt, label: W.hang, name: ['Hang a balloon', 'गुब्बारा टाँगिए'] }, 'pull:b': { sign: '−', art: ui.balloonArt, label: W.pull, name: ['Pull off a balloon', 'गुब्बारा हटाइए'] },
  pair: { art: both, label: ['Cancel a pair', 'जोड़ी काटिए'] }, turn: { art: lay, label: ['Turn it', 'लिटाइए'] },
};
const plateFor = (a, own) => own?.[a] || PLATES[a] || { sign: '−', art: door(readAct(a).at), label: ['Chalk it', 'लगाइए'], name: [`Chalk a minus on the lower door ${-readAct(a).at}`, `नीचे के दरवाज़े ${-readAct(a).at} पर माइनस लगाइए`] };

export async function playChapter(root, chapter, { scene, app }) {
  const key = 'ch' + chapter.id, reader = makeReader();
  const m = alive[key] ||= makeMachine(chapter, { saved: get(key, {}) });
  app.title(...chapter.title);
  if (scene) { if (!m.at) m.start(m.path); m.goScene(scene); history.replaceState(null, '', '#' + key); }

  // ---- the page: picture, words, thumb ----
  const host = el('div.host'), still = el('div.still'), words = el('section.words', { ariaLive: 'polite' }), thumb = el('div.thumb'), past = el('div.aside-top');
  const stops = p => m.flat[p].reduce((list, { scene: s, step }, i, all) => { if (i && s !== all[i - 1].scene || !i) list.push({ kind: 'scene', from: i }); if (step.kind === 'rest') list.push({ kind: 'rest', from: i }); return list; }, []);
  let wire = el('span.grow'), wirePath = null;
  const bar = el('div.bar', {}, iconButton({ icon: 'map', label: W.map, act: 'map', onPic: true, onclick: () => app.go('start') }), wire, aloudButton(),
    iconButton({ icon: 'settings', label: W.ways, act: 'settings', onPic: true, onclick: menu }));
  const pic = el('div.pic', {}, host, still, bar), box = el('div.scene.play', {}, pic, past, words, thumb);
  root.append(box);

  let place = null, shown = null, running = 0, game = null, gone = false, sig = '', live = () => {}, warned = false, doorPage = 1, heard = '', begun = null;
  // the little book: the lines are read aloud from here on
  function aloudButton() {
    const b = iconButton({ icon: 'read', label: L.readToMe, act: 'read-to-me', onPic: true, pressed: get('read', false), onclick: () => { const on = !get('read', false); set('read', on); b.setAttribute('aria-pressed', on); if (on) { warned = false; readNow(m.view(), true); } else reader.stop(); } });
    return b;
  }
  const flat = () => get('flat', false) || calm();
  async function openPlace() {
    const mine = begun = {}, { makePlace } = await chapter.place();
    if (gone || begun !== mine) return;
    const p = await makePlace(host, { flat: flat(), inset: wide() ? { top: 60, right: 90, bottom: 24, left: 16 } : { top: 52, right: 0, bottom: 30, left: 0 } });
    if (gone || begun !== mine) return p.dispose();
    place = p; shown = null; place.on(e => doAct(nameAct(e))); paint(false);
  }
  const closePlace = () => { begun = null; place?.dispose(); place = null; };

  // ---- moves ----
  const save = () => { set(key, m.save()); if (m.at) set('last', key); if (m.save().done && !get('done', []).includes(chapter.id)) set('done', [...get('done', []), chapter.id]); };
  const after = (moved = false) => { save(); render(moved); };
  function next() { if (m.next()) after(true); }
  function back() { m.back(); doorPage = 1; after(true); }
  function doAct(name) {
    const v = m.view();
    if (v.kind === 'choose' && v.step.face === 'floor') { const at = readAct(name).at, i = v.rows[0].cards.findIndex(c => c.id === at); if (i >= 0) thumb.querySelector(`[data-act="choice:${i}"]`)?.click(); return; }
    if (m.act(name)) after(); else { paint(); live(m.view()); }
  }
  const judge = () => { m.check(); after(); };

  // ---- the picture ----
  // what a guess is measured by is said when the picture has stopped, not before
  const settled = () => words.querySelectorAll('.late').forEach(e => e.classList.remove('late'));
  async function paint(animate = true) {
    const v = m.view();
    if (!place || game || v.step?.pic || v.step?.noPic) settled();
    if (!place || game) return;
    const s = v.step, me = ++running, who = s?.who, final = v.run ? v.run.acts.reduce((x, a) => chapter.move(x, readAct(a)) || x, v.run.from) : v.state;
    const act = v.can.length || (v.kind === 'choose' && s.face === 'floor' && !v.solved && !v.asking);
    speaks(pic, null);
    place.can(v.can.length ? v.can : act ? s.rows[0].cards.map(c => `chalk:${c.id}`) : [], { point: v.kind === 'do' && v.point !== 'undo' ? v.point : null });
    place.view(v.kind === 'door' ? 'front' : s.view || null); place.at('cage');   // at(): the camera learns its new aim now, not a frame later
    const want = JSON.stringify([v.id, v.misses, final]);
    if (want !== shown || v.run) {
      shown = want;
      if (v.run && animate && !v.run.done && !calm()) {
        v.run.done = true; let x = v.run.from; await place.show(x, { animate: true });
        for (const a of v.run.acts) { if (running !== me || !place) return; x = chapter.move(x, readAct(a)); await place.show(x, { animate: true }); }
      } else await place.show(final, { animate });
    }
    if (running !== me || !place) return;
    settled();
    const [w, move] = Array.isArray(s?.react) ? s.react : [who, s?.react];
    if (move && animate) place.react(w, move);
    if (who && who !== 'narrator' && who !== 'you' && !v.solved) speaks(pic, place.at(who));
  }

  // ---- words and thumb ----
  const backButton = () => iconButton({ icon: 'back', label: W.back, act: 'back', onclick: back });
  const nextRow = (text, more) => row(backButton(), more || null, el('div.grow', {}, button({ text: text || W.next, act: 'next', iconAfter: text ? undefined : 'next', wide: true, onclick: next })));
  const tip = () => el('p.keys-tip', { ariaHidden: 'true' }, el('kbd', {}, '←'), el('kbd', {}, '→'), T('or the space bar', 'या स्पेस बार'));
  const helpButton = () => iconButton({ icon: 'hint', label: W.help, word: W.hint, act: 'help', onclick: () => { m.help(); after(); } });
  const pair = x => (Array.isArray(x) && typeof x[0] === 'string' && x.length === 2 ? x : null);
  const small = l => {
    const e = l.guess ? el('p.measured' + (l.right ? '.right' : ''), {}, l.right && ui.ico('tick'), el('span', {}, T(...l.text))) : say(l);
    if (!l.guess) e.classList.add('reply'); if (l.late) e.classList.add('late'); return e;
  };
  // "Your guess", in chalk, under what was picked. Its place is kept from the start.
  const guessTag = v => { const e = el('p.guess-tag', {}, T(...W.guess)); e.show = x => { e.style.visibility = x.rows.some(r => r.value !== null) ? '' : 'hidden'; }; e.show(v); return e; };
  const typed = (r, of, more) => (r.look === 'right' ? el('p.sum.settled' + (more ? '.small' : ''), {}, of ? of + ' = ' : '= ', el('span.mine', {}, num(r.answer)), ui.ico('tick'))
    : el('div.guessed-sum', {}, of && sum(of), el('p.sum.ringed' + (r.look === 'tried' ? '.tried' : ''), {}, num(r.value)), el('p.guess-tag', {}, T(...(r.look === 'tried' ? W.tried : W.guess)))));
  const trial = v => v.trial && button({ text: v.trial.text, kind: 'quiet', act: 'trial', onclick: () => { m.tryIt(); paint(); } });
  const notes = v => (v.note.length ? el('div.note', {}, v.note.map(small)) : null);
  const offer = v => v.offer && el('div.offer', {}, el('p', {}, T(...lines.offerSee)), button({ text: W.yes, kind: 'quiet', act: 'offer:yes', onclick: () => { m.takeOffer(true); after(true); } }), iconButton({ icon: 'close', label: W.notNow, act: 'offer:no', onclick: () => { m.takeOffer(false); after(); } }));
  const readouts = v => v.step.read && el('dl.readouts', {}, v.step.read(v.state).map(([k, x]) => el('div', {}, el('dt', {}, T(...k)), el('dd', {}, x))));
  // a dial of numbers and Go: the light goes to that lamp
  function aimer(v) {
    const only = v.can.filter(a => a !== 'aim:*').map(a => +a.slice(4)), lo = only.length ? Math.min(...only) : 0, hi = only.length ? Math.max(...only) : 9, at = v.only ? lo : Math.min(hi, Math.max(lo, v.state.at ?? v.step.from ?? 5));
    let now = at; const d = dial({ value: at, min: lo, max: hi, act: 'dial', label: W.lamp, onchange: x => { now = x; } });
    return { box: el('div.aimer', {}, d, button({ text: L.go, act: 'go', onclick: () => (place ? place.do(`aim:${now}`) || doAct(`aim:${now}`) : doAct(`aim:${now}`)) })) };
  }
  const put = (w, t) => { words.replaceChildren(...w.flat().filter(Boolean)); thumb.replaceChildren(...t.flat().filter(Boolean)); words.scrollTop = 0; const n = words.querySelector('.note'); if (n && words.scrollHeight > words.clientHeight + 4) words.scrollTop = Math.max(0, n.offsetTop + n.offsetHeight - words.offsetTop - words.clientHeight + 12); };

  const kinds = {
    say(v) {
      const s = v.step, line = s.card ? el('p.card-up', {}, T(...s.text)) : s.text && say(s);
      put([!s.lead && s.sum && sum(s.sum), line, s.lead && sum(s.sum), notes(v)], [nextRow(s.send ? W.sendWire : null), tip()]);
    },
    do(v) {
      const s = v.step, wall = el('div.live'), said = el('div.said'), slide = !v.solved && v.can.find(a => /^(marker|light):/.test(a));
      const fill = x => { wall.replaceChildren(...[s.live && sum(s.live(x.state)), readouts(x)].filter(Boolean)); said.replaceChildren(...[notes(x)].filter(Boolean)); };
      fill(v);
      if (v.solved) return put([task(s.task), wall, said], [nextRow(), tip()]);
      const tools = [backButton(), v.step.hints && helpButton(), v.point !== 'undo' && (s.can.length > 1 || v.undo) ? iconButton({ icon: 'undo', label: W.undo, word: W.undoShort, act: 'undo', disabled: !v.undo, onclick: () => { m.undo(); after(); } }) : null];
      const goOn = v.canNext && el('div.grow', {}, button({ text: W.next, kind: 'quiet', act: 'next', wide: true, onclick: next }));
      let hand, drag; const aim = !v.solved && v.can.every(a => a.startsWith('aim:')) && aimer(v);
      if (v.point === 'undo') hand = button({ text: W.undo, icon: 'undo', act: 'undo', wide: true, onclick: () => { m.undo(); after(); } });
      else if (slide) {
        const name = slide.split(':')[0], light = name === 'light', goal = +v.only?.split(':')[1];
        drag = slider({ label: light ? ['Light', 'रोशनी'] : ['Marker', 'निशान'], min: light ? -2 : -5, max: light ? 2 : 5, step: light ? 0.5 : 1, value: v.state[name], show: x => num(x), act: name, oninput: x => place?.show({ ...m.view().state, [name]: x }) });
        drag.input.addEventListener('change', () => { const x = +drag.input.value; doAct(`${name}:${Number.isFinite(goal) && Math.sign(x - m.view().state[name]) === Math.sign(goal - m.view().state[name]) ? goal : x}`); });
        hand = drag;
      } else if (aim) hand = aim.box;
      else if (v.can[0] === 'plate:*') hand = el('div.plates.digits', {}, Array.from({ length: 10 }, (_, i) => { const b = button({ text: [`${i}`, `${i}`], kind: 'quiet', act: `plate:${i}`, onclick: () => (place ? place.do(`plate:${i}`) || doAct(`plate:${i}`) : doAct(`plate:${i}`)) }); return b; }));
      else hand = el('div.plates', {}, [...v.can].sort((a, b) => /^pull/.test(b) - /^pull/.test(a)).map(a => { const b = plate({ ...plateFor(a, chapter.plates), act: a, onclick: () => (place ? place.do(a) || doAct(a) : doAct(a)) }); if (v.point === a) b.classList.add('here'); return b; }));
      put([task(s.task), wall, said, offer(v)], [hand, row(tools.filter(Boolean), goOn || null)]);
      live = x => { fill(x); if (drag) { const k = slide.split(':')[0]; drag.input.value = x.state[k]; } thumb.querySelectorAll('.plate').forEach(b => { const a = b.dataset.act; b.disabled = !chapter.move(x.state, readAct(a)); }); const u = thumb.querySelector('.btn-icon[data-act=undo]'); if (u) u.disabled = !x.undo; };
      live(v);
    },
    // The question and the reply stand over the cards; the cards stay by the thumb, so that a reply never moves them.
    choose(v) {
      const s = v.step, one = v.rows.length === 1, sure = s.commit && !v.sure && !v.solved ? sureness({ onpick: how => { if (!m.view().asking) m.check(); m.sure(how); after(); } }) : null, tag = v.guess && guessTag(v);
      const check = !one && !v.solved && button({ text: W.check, act: 'check', wide: true, disabled: !v.ready, onclick: judge });
      sure?.lock(!v.ready && !v.asking);
      const cards = v.rows.map((r, k) => {
        const b = choices({ items: r.cards.map(c => (c.big ? c : c.text)), across: r.across, label: r.ask, chosen: r.cards.findIndex(c => c.id === r.value), onpick: i => { if (!m.set(k, r.cards[i].id)) return; if (one && !s.commit) return judge(); save(); paint(); live(m.view()); } });
        if (r.cards.length > 3 && r.across) b.classList.add('four');
        [...b.children].forEach((c, i) => { c.dataset.act = one ? `choice:${i}` : `choice${k + 1}:${i}`; if (v.solved || r.locked || r.out.includes(r.cards[i].id)) c.disabled = true; if (r.out.includes(r.cards[i].id)) c.classList.add('aside'); if (r.look === 'right' && r.cards[i].id === r.value) c.classList.add('right'); });
        if (v.solved || v.asking) b.classList.add('drawn');
        return one ? b : el('div.asked', {}, ask(r.ask), r.sum && sum(r.sum), b);
      });
      put([one && ask(v.rows[0].ask), one && v.rows[0].sum && sum(v.rows[0].sum), readouts(v), notes(v), offer(v)],
        [cards, tag, sure || (v.solved ? nextRow() : [check, row(backButton(), one || s.hints ? helpButton() : null, v.canNext ? el('div.grow', {}, button({ text: W.next, kind: 'quiet', act: 'next', wide: true, onclick: next })) : null)])]);
      live = x => { sure?.lock(!x.ready && !x.asking); if (check) check.disabled = !x.ready; tag?.show?.(x); };
    },
    dial(v) {
      const s = v.step, one = v.rows.length === 1, wake = !!s.commit && !v.sure && !v.solved, sure = wake ? sureness({ onpick: how => { if (!m.view().asking) m.check(); m.sure(how); after(); } }) : null;
      const check = !v.solved && !wake && button({ text: W.check, act: 'check', wide: true, disabled: !v.ready, onclick: judge }), looks = [];
      const made = v.rows.map((r, k) => {
        const of = [r.sum].flat()[0] || '', text = r.ask && !one && ask(r.ask);
        if (r.locked) return el('div.dialcol', {}, text, typed(r, of, !one && !v.solved));
        const act = one ? 'dial' : `dial${k + 1}`;
        if (r.keys) {
          // when only the last digit is left, the others are already there and stay there
          let filling = true;
          const tapKey = d => pad.querySelector(`[data-act="key:${d}"]`).click(), pad = keypad({ max: 4, onchange: x => {
            if (filling) return;
            if (m.set(k, x === '' ? null : +x)) return live(m.view());
            const keep = String(m.view().rows[k].value); filling = true;
            if (x.length > keep.length) tapKey('del'); else tapKey(keep.at(-1));
            filling = false;
          } });
          for (const d of r.value === null ? '' : String(r.value)) tapKey(d);
          filling = false; const note = el('span.beside'); pad.prepend(note);
          looks.push(x => { const now = x.rows[k]; pad.classList.toggle('tried', now.look === 'tried'); note.replaceChildren(...(x.guess ? [T(...W.guess)] : now.tried.filter(n => n !== now.value).slice(-2).map(n => el('s', {}, num(n))))); });
          return pad;
        }
        const d = dial({ value: r.value ?? r.start ?? 0, min: r.min, max: r.max, small: !one, act, label: of || r.ask, onchange: x => { if (!m.set(k, x)) d.set(m.view().rows[k].value ?? r.start ?? 0); live(m.view()); } });
        looks.push(x => d.classList.toggle('tried', x.rows[k].look === 'tried'));
        return el('div.dialcol', {}, text, of && !one && sum(of, { small: true }), d);
      });
      sure?.lock(!v.ready && !v.asking);
      const numbers = one ? made : v.rows.some(r => r.locked) ? el('div.solved-rows', {}, made) : dials(...made), first = one && [v.rows[0].ask && ask(v.rows[0].ask), v.rows[0].sum && !v.solved && sum(v.rows[0].sum)].filter(Boolean);
      put([first || null, v.solved && numbers, notes(v), trial(v), offer(v)].flat(),
        [!v.solved && numbers, sure || (v.solved ? nextRow(v.lost ? L.showStory : null) : [row(backButton(), s.one ? null : helpButton(), el('div.grow', {}, check)), v.canNext ? button({ text: W.next, kind: 'text', act: 'next', onclick: next }) : null])]);
      live = x => { sure?.lock(!x.ready && !x.asking); if (check) check.disabled = !x.ready; looks.forEach(f => f(x)); };
      live(v);
    },
    stamp(v) {
      const s = v.step, one = v.rows.length === 1, line = say({ who: 'pakka', text: s.offer });
      if (v.solved) return put([line, v.rows.map(r => el('p.stamped.' + (r.value === 'stamp' ? 'is-stamp' : 'is-back'), {}, r.label ? T(...r.label) + ': ' : '', el('b', {}, T(...(r.value === 'stamp' ? L.stamp : L.sendBack))))), el('p.guess-tag', {}, T(...W.guess)), notes(v)], [nextRow()]);
      const asks = v.rows.map((r, k) => ui.verdict({ act: one ? '' : `:${k + 1}`, onpick: x => { m.set(k, x); if (m.ready()) judge(); else after(); } }));
      if (one) return put([line], [asks, row(backButton())]);
      put([line, v.rows.map((r, k) => el('div.two', {}, el('p', {}, T(...r.label)), r.value ? el('p.stamped', {}, el('b', {}, T(...(r.value === 'stamp' ? L.stamp : L.sendBack)))) : asks[k]))], [row(backButton())]);
    },
    build(v) {
      const s = v.step, box2 = el('div.cards.tiles', { role: 'group' });
      box2.append(...v.tiles.filter(t => !v.away.includes(t.id)).map(t => {
        const at = v.chain.indexOf(t.id), c = el('button.card', { type: 'button', disabled: v.solved, onclick: () => { if (at >= 0) { while (m.view().chain.length > at) if (!m.unput()) break; } else m.put(t.id); after(); } }, el('span.ord', {}, at < 0 ? '' : `${at + 1}`), el('span', {}, T(...t.text)));
        c.setAttribute('aria-pressed', at >= 0); if (at < v.chain.length - 1 || v.solved) c.classList.add('drawn'); c.dataset.act = `tile:${t.id}`; if (v.point === t.id) c.classList.add('here'); return c;
      }));
      if (v.solved) box2.classList.add('right');
      put([task(s.task), !v.note.length && el('p.quiet', {}, T(...W.buildHow)), notes(v)], [box2, v.solved ? nextRow() : row(backButton(), helpButton())]);
    },
    game(v) {
      const s = v.step, done = v.solved || v.won.length === s.levels.length, some = v.won.length > 0, name = el('h2.game-title', {}, T(...GAMES[s.game].slice(1)));
      if (!gameReady(s.game)) return put([name, el('p.goal', {}, T(...W.gameSoon))], [nextRow()]);
      fetchGame(s.game).catch(() => {});                                   // a failure is told when Play is pressed
      const go = done || some && !s.required;                              // one round won is enough: the story goes on, the next round is an offer
      put([name, el('p.goal', {}, T(...(s.goal || ['stop the cage at the lit door.', 'पिंजरे को रोशनी वाले दरवाज़े पर रोकिए।']))), el('div.lamps', { ariaHidden: 'true' }, s.levels.map(l => el('i' + (v.won.includes(l) ? '.on' : '')))), s.required && !done && el('p.quiet', {}, T(...W.required))],
        [button({ text: go ? W.next : W.play, act: go ? 'next' : 'play', wide: true, onclick: go ? next : () => openGame(v.level) }), row(backButton(), done ? button({ text: W.playAgain, kind: 'quiet', act: 'play', onclick: () => openGame(s.levels[0]) }) : go ? button({ text: W.nextRound, kind: 'quiet', act: 'play', onclick: () => openGame(v.level) }) : !s.required && button({ text: W.skipGame, kind: 'text', act: 'skip', onclick: next }))]);
    },
    rest(v) {
      put([ui.rest({ stop: v.step.stop, of: v.step.of, text: v.step.text })], [button({ text: W.carryOn, act: 'next', wide: true, onclick: next }), button({ text: W.restHere, kind: 'text', act: 'stop', onclick: () => app.go('start') })]);
    },
    strip(v) {
      const a = chapter.strip, b = v.step.strip, s = ui.strip(a);
      put([s], [nextRow(), tip()]);
      setTimeout(() => { if (!s.isConnected) return; if (String(a.marks) === String(b.marks)) s.shrink(b.dark, b); else { const lit = ui.strip({ ...a, ...b, dark: [[b.from, b.to]] }); s.replaceWith(lit); lit.shrink(b.dark, b); } }, calm() ? 0 : 700);   // the lamps come out of the fog
    },
    end(v) {
      if (chapterReady(chapter.id + 1)) app.ahead?.([], chapter.id + 1);
      const nextCh = button({ text: L.nextChapter, act: 'next-chapter', wide: true, onclick: () => app.go('ch' + (chapter.id + 1)) }), jump = v.path === 'jump';
      const way = (text, act, f) => { const b = button({ text, kind: 'quiet', act, onclick: f }); b.classList.add('grow'); return b; }, hard = () => app.go(`${chapter.hard.game}-${chapter.hard.level}`);
      if (jump) return put([say({ who: 'vahida', text: lines.crew }), gameReady(chapter.hard.game) && button({ text: W.play, kind: 'text', act: 'hard', onclick: hard })],
        [el('div.three', {}, way(L.nextChapter, 'next-chapter', () => app.go('ch' + (chapter.id + 1))), way(L.break, 'go-break', () => { m.afterJump('break'); after(true); }), way(L.showStory, 'go-story', () => { m.afterJump('story'); after(true); }))]);
      put([el('p.aha', {}, T(...chapter.aha)), row(button({ text: W.book, kind: 'text', act: 'book', onclick: book }))],
        [nextCh, row(backButton(), v.path === 'break' ? way(W.fromTop, 'from-top', again) : (to => way(L[to], 'go-' + to, () => { m.switchPath(to); after(true); }))(v.path === 'see' ? 'work' : 'break'))]);
    },
    door(v) {
      if (doorPage === 1) return put([el('h1.chapter', {}, ui.glue(chapter.title)), ui.log(chapter.log)], [button({ text: W.start, act: 'open-door', wide: true, onclick: () => { doorPage = 2; render(true); } })]);
      const card = (k, how, i) => { const b = el('button.start-card', { type: 'button', onclick: () => { m.start(k, { fresh: true }); after(true); } }, ui.ico(i), el('b', {}, T(...L[k])), el('span', {}, T(...how))); b.dataset.act = 'path:' + k; return b; };
      put([ask(lines.howStart), el('div.starts', {}, card('see', L.seeHow, 'hand'), card('work', L.workHow, 'chalk')), el('p.quiet', {}, T(...lines.changeAnyTime))],
        [!v.jumped && chapter.jump && button({ text: L.jump, kind: 'quiet', act: 'jump', wide: true, label: [`${L.jump[0]}. ${W.jumpHow[0]}`, `${L.jump[1]}. ${W.jumpHow[1]}`], onclick: () => { m.start('work', { fresh: true }); m.jump(); after(true); } }), modes()]);
    },
  };
  kinds.fork = v => put([v.step.text && say(v.step), notes(v)], [el('div.three', {}, v.rows[0].cards.map(c => { const b = button({ text: c.text, kind: 'quiet', act: `way:${c.id}`, wide: true, onclick: () => { m.set(0, c.id); m.check(); next(); } }); return b; })), row(backButton())]);
  kinds.write = kinds.say;
  const again = () => { m.start(m.path === 'jump' ? 'see' : m.path, { fresh: true }); after(true); };
  const setMode = k => { m.setMode(m.mode === k ? 'story' : k); after(true); };
  // Skip story and Practise only: always side by side
  function modes(done = () => {}) {
    return row(...[['skip', L.skipStory], ['practise', L.practiseOnly]].map(([k, text]) => { const b = button({ text, kind: 'text', act: 'mode:' + k, onclick: () => { setMode(k); done(); } }); b.classList.add('mode'); b.setAttribute('aria-pressed', m.mode === k); return b; }));
  }
  function book() {
    ui.sheet({ title: W.book, body: el('dl.book', {}, chapter.textbook.map(([a, b]) => el('div', {}, el('dt', {}, T(...a)), el('dd', {}, T(...b))))) });
  }
  async function menu() {
    const shut = () => document.querySelector('dialog[open]')?.shut?.();
    const way = m.path === 'jump' ? 'work' : m.path;
    const d = await ui.openSettings(app, m.at ? [
      button({ text: W.book, kind: 'text', act: 'book', onclick: () => { shut(); book(); } }), button({ text: W.fromTop, kind: 'text', act: 'from-top', onclick: () => { shut(); again(); } })] : []);
    if (!m.at) return;
    d.querySelector('header').after(ui.paths({ value: way, onpick: k => { shut(); m.switchPath(k); after(true); } }), modes(shut),
      ...(way === 'see' && !m.save().jumped && chapter.jump ? [button({ text: W.jumpSmall, kind: 'text', act: 'jump', onclick: () => { shut(); m.jump(); after(true); } })] : way !== 'see' && !m.save().jumped && chapter.jump ? [button({ text: L.jump, kind: 'quiet', act: 'jump', onclick: () => { shut(); m.jump(); after(true); } })] : []));
  }

  // ---- a game takes the whole screen, and gives it back ----
  // Fetched while the learner reads the card: after a touch, a browser that is busy with the moving picture lets files wait for seconds.
  const fetchGame = id => Promise.all([import(`../games/${id}/index.js`).then(x => x.default), app.css('games/frame'), app.css(`games/${id}`)]);
  async function openGame(level) {
    const id = m.view().step.game, s = m.view().step;
    if (game) return;
    game = { level }; reader.stop(); thumb.querySelector('[data-act=play]')?.busy?.(true);
    let mount;
    try { [mount] = await fetchGame(id); }
    catch (e) { console.error(e); game = null; words.append(small({ text: ['The game did not load. Check the connection and tap again.', 'खेल नहीं खुला। इंटरनेट देखकर फिर से दबाइए।'] })); thumb.querySelector('[data-act=play]')?.busy?.(false); return; }
    if (gone) return;
    closePlace(); box.hidden = true;
    const holder = el('div.game-holder'); root.append(holder); let won = false;
    const round = { at: s.levels.indexOf(level) + 1, of: s.levels.length };
    const leave = async (on) => {                                           // on: the learner asked for the next round
      game.page?.dispose?.(); holder.remove(); window.__aha.state = tell; window.__aha.where = where; window.__aha.game = null; app.title(...chapter.title); const v = m.view(); game = null;
      if (on === 'next-round' && !v.solved) return openGame(v.level);
      box.hidden = false; sig = ''; if (won && (v.solved || !s.required)) m.next(); after(true); openPlace();
    };
    game.page = await mount(holder, { level, story: round, app, solved: () => { won = true; m.gameSolved(level); save(); }, leave });
    window.__aha.game = level; if (gone) game.page?.dispose?.();
  }

  // ---- drawing it all ----
  function stillLife(v) {
    const p = v.step?.pic && (v.step.opened ? v.step.again : v.step.pic);
    const again = v.step?.again && !v.solved && button({ text: L.showAgain, kind: 'text', act: 'show-again', onclick: () => { v.step.opened = !v.step.opened; stillLife(m.view()); } });   // it belongs to the picture, so it stands there
    still.replaceChildren(...[p && trays(p, v.step.names), again].filter(Boolean)); still.hidden = !p; box.classList.toggle('no-pic', !!v.step?.noPic);
  }
  function history2() {
    const list = m.flat[m.path], i = list.findIndex(x => x.step.id === m.at);
    past.replaceChildren(...list.slice(0, Math.max(0, i)).map(x => x.step).filter(s => s.text && s.kind === 'say' && !s.onlyIf).slice(-2).map(s => say({ ...s, past: true })));
  }
  function render(moved = false) {
    const v = m.view(), now = JSON.stringify([v.id, v.kind, v.path, v.solved, v.asking, v.misses, v.offer, v.point, v.only, v.canNext, v.chain, v.won, v.kind === 'do' ? 0 : v.note, v.kind === 'stamp' && v.rows.map(r => r.value), doorPage, m.mode]);
    window.__aha.step = app.step = v.id || 'door';
    if (now !== sig) {
      if (JSON.parse(sig || '[0]')[0] !== v.id && v.step) delete v.step.opened;
      sig = now; live = () => {};
      box.dataset.kind = v.kind; box.classList.toggle('much', v.kind === 'build' || v.kind === 'stamp' && v.rows.length > 1);
      (kinds[v.kind] || kinds.say)(v); stillLife(v); history2();
      if (wirePath !== v.path && v.id) { const w = ui.progress({ stops: stops(v.path).map(s => s.kind) }); wire.replaceWith(w); wire = w; wirePath = v.path; }
      wire.style.visibility = v.id ? '' : 'hidden';
      if (v.id) { const i = m.flat[v.path].findIndex(x => x.step.id === v.id); wire.set(Math.max(0, stops(v.path).filter(s => s.from <= i).length - 1)); }
      if (moved || v.solved) thumb.querySelector('.btn-main')?.focus({ preventScroll: true });
    } else live(v);
    paint(); readNow(v);
  }
  async function readNow(v, force = false) {
    if (!get('read', false)) return;
    const s = v.step, texts = v.kind === 'door' ? [doorPage === 1 ? chapter.title : lines.howStart] : v.note.length ? [...(ASKING.has(v.kind) ? [] : [s.text]), ...v.note.map(x => x.text)] : [s.text || s.offer || s.task || (v.kind === 'end' ? chapter.aha : null), ...(s.rows || []).flatMap(r => [r.ask, r.sum && [r.sum[0], r.sum[0]]])];
    const all = texts.filter(Boolean).map(x => T(...x)), id = [v.id, doorPage, lang(), ...all].join('|');
    if (id === heard && !force) return;
    heard = id;
    const how = await reader.say(all, lang());
    if (gone || how === 'ok' || warned) return;
    warned = how === 'none'; words.append(el('p.quiet.voice-note', { role: 'status' }, T(...(how === 'none' ? W.noVoice : W.voiceStuck))));
  }
  const ASKING = new Set(['do', 'choose', 'dial', 'stamp', 'build']);

  const keys = e => {
    if (game || e.target.closest?.('dialog,input') || document.querySelector('dialog[open]')) return;
    const b = q => thumb.querySelector(`[data-act="${q}"]`);
    if (e.key === 'ArrowRight' || (e.key === ' ' && !e.target.closest?.('button'))) { if (b('next')) { e.preventDefault(); b('next').click(); } }
    if (e.key === 'ArrowLeft') b('back')?.click();
    if (/^\d$/.test(e.key)) thumb.querySelector(`[data-act="key:${e.key}"]`)?.click();
  };
  addEventListener('keydown', keys);
  words.addEventListener('click', e => { if (!e.target.closest('button,input,.dial') && innerWidth < 700 && ['say', 'write', 'strip'].includes(m.view().kind)) next(); });
  const tell = () => { const v = m.view(); return { ...v.state, path: v.path, mode: v.mode, kind: v.kind, solved: v.solved, answer: v.step?.answer, rows: v.rows?.map(r => ({ answer: r.answer, value: r.value, cards: r.cards?.map(c => c.id), locked: r.locked, look: r.look })), guess: v.guess, note: v.note?.map(l => l.text[0]), won: v.won, order: v.step?.order, game: v.level }; };
  window.__aha.state = tell; const where = window.__aha.where = a => place?.where?.(a);
  render(); save();
  await openPlace().catch(e => { console.error(e); });
  return { dispose() { gone = true; removeEventListener('keydown', keys); reader.stop(); game?.page?.dispose?.(); closePlace(); } };
}
