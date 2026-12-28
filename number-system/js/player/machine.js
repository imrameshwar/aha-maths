// Plays a chapter, without any page or graphics, so that every step can be tested.
// The page shows view() and calls the learner's moves: next, back, act, undo, set, check, sure, put, help …
import { lines } from './words.js';

export const ASKS = ['do', 'choose', 'dial', 'stamp', 'build', 'fork'];
const SLIDES = /^(light|marker):/;                                          // a slider is its own undo
const QUIET = new Set(['do', 'choose', 'dial', 'stamp', 'build', 'game', 'end']);

export const merge = (state, more = {}) => {
  const s = { ...state, ...more };
  for (const k in s) if (s[k] === null) delete s[k];
  return s;
};
export const readAct = a => {
  const [act, v] = a.split(':');
  return v === undefined ? { act } : /^-?[\d.]+$/.test(v) ? { act, at: +v } : { act, kind: v };
};
export const nameAct = e => [e.act, e.kind ?? e.at].filter(x => x !== undefined).join(':');
const allowed = (can, a) => can.includes(a) || can.includes(a.split(':')[0] + ':*');

const signed = v => (typeof v === 'number' && v < 0 ? `−${-v}` : `${v}`);
// answers that are let through without a word: a guess, a stamp, a way
export const isGuess = s => !!(s?.predict || s?.kind === 'stamp' || s?.kind === 'fork');

export function shuffled(list, random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function makeMachine(chapter, { saved = {}, random = Math.random } = {}) {
  const paths = { ...chapter.paths, jump: [{ id: 'jump', steps: chapter.jump?.steps || [] }] };
  const flat = {};
  for (const [name, scenes] of Object.entries(paths)) {
    flat[name] = scenes.flatMap(c => c.steps.map(s => ({ scene: c.id, step: s })));
  }
  const m = {
    path: 'see', base: 'see', mode: 'story', at: null, far: {}, picked: {}, sure: {}, miss: 0, offered: false,
    again: [], done: false, jumped: false, levels: {}, ...saved,
  };
  if (m.lost) { m.path = m.base; m.at = null; delete m.lost; }
  if (!flat[m.path]) m.path = 'see';
  if (m.at && !flat[m.path].some(x => x.step.id === m.at)) m.at = null;     // the chapter was edited since
  let here;                                                                  // everything about the open step

  const list = () => flat[m.path];
  const index = () => list().findIndex(x => x.step.id === m.at);
  const step = () => list()[index()]?.step;
  const valueOf = id => m.picked[id]?.[0];
  const nots = s => (!s.notIf ? [] : typeof s.notIf[0] === 'string' ? [s.notIf] : s.notIf);
  const is = ([id, value, row = 0]) => m.picked[id]?.[row] === value;     // [step, card, row]
  const meets = s => (!s.onlyIf || is(s.onlyIf)) && !nots(s).some(is);
  const face = s => (s.face === 'floor' ? 'chalk' : s.face);                // the picture shows what is being picked, as state[face]
  const wanted = s => {
    if (s.modes) return s.modes.includes(m.mode) && meets(s);
    if (m.path === 'jump' || m.mode === 'story') return meets(s);
    if (m.mode === 'skip') return (!s.story || !!s.spine) && meets(s);
    return (s.spine || QUIET.has(s.kind)) && !s.story && meets(s);
  };

  const after = (state, acts) => acts.reduce((s, a) => chapter.move(s, readAct(a)) || s, state);
  const enter = (state, s) => {
    let now = merge(state, s.set);
    if (s.run) now = after(merge(now, s.run.from), s.run.acts);
    return now;
  };
  const settle = (state, s) => {
    let now = enter(state, s);
    if (s.kind === 'do') now = after(now, s.answer);
    if (s.face) now = merge(now, { [face(s)]: valueOf(s.id) ?? null });
    return merge(merge(now, s.show), s.then);
  };
  function stateBefore(i, path = m.path) {
    return flat[path].slice(0, i).filter(x => meets(x.step)).reduce((s, x) => settle(s, x.step), { ...chapter.first });
  }

  const rowsOf = s => s.rows || [];
  const isRight = (s, vals) => rowsOf(s).every((r, i) => vals?.[i] === r.answer);
  // A guess is never judged where it is made. When the picture has answered, some steps later, one line sets the guess
  // beside what happened (told: one line with {n}, or a line for each answer), and only then comes the praise.
  const proves = (p, id) => (typeof p.evidence === 'object' ? p.evidence[m.picked[p.id]?.join()] : p.evidence) === id;
  const spoken = (p, v, k) => { const c = rowsOf(p)[k]?.cards?.find(x => x.id === v), t = c?.big ?? c?.text ?? signed(v); return Array.isArray(t) ? t : [t, t]; };
  const owed = s => list().filter(x => x.step.evidence && m.picked[x.step.id] && meets(x.step) && proves(x.step, s.id)).flatMap(({ step: p }) => {
    const vals = m.picked[p.id], right = isRight(p, vals), t = Array.isArray(p.told) ? p.told : p.told?.[vals.join()], own = spoken(p, vals[0], 0);
    return [...(t ? [{ guess: true, right, late: true, text: t.map((x, i) => x.replace('{n}', own[i])) }] : []), ...(right && m.sure[p.id] === 'maybe' ? [{ who: 'vahida', late: true, text: lines.maybeRight }] : [])];
  });

  const full = (state, run) => run && { from: merge(state, run.from), acts: run.acts };
  function open() {
    const s = step(), i = index();
    delete m.lost;
    if (!s) return;
    const before = stateBefore(i);
    here = {
      state: enter(before, s), before, past: [], misses: 0, only: null, point: null, note: [], solved: false, asking: false,
      values: rowsOf(s).map(() => null), locked: rowsOf(s).map(() => false), out: rowsOf(s).map(() => []),
      order: rowsOf(s).map(r => (r.cards ? (r.fixed ? r.cards : shuffled(r.cards, random)) : [])),
      tiles: s.kind === 'build' ? shuffled(s.tiles, random) : [], chain: [], away: [], tried: rowsOf(s).map(() => []), run: s.run ? full(merge(before, s.set), s.run) : null,
    };
    here.start = here.state;
    const seen = i < (m.far[m.path] ?? -1);
    here.seen = seen;
    if (seen && m.picked[s.id]) here.values = [...m.picked[s.id]];
    if (!ASKS.includes(s.kind)) here.note = owed(s);
    if (s.kind === 'end') m.done = true;
  }
  function goTo(i) {
    m.far[m.path] = Math.max(m.far[m.path] ?? -1, index());
    if (m.path === 'work' && m.miss >= 2) m.offered = true;                  // said once; walking on is an answer too
    m.at = list()[i].step.id;
    open();
  }
  const find = (from, dir) => {
    for (let i = from + dir; i >= 0 && i < list().length; i += dir) if (wanted(list()[i].step)) return i;
    return -1;
  };

  function finish(extra = []) {
    const s = step();
    here.solved = true; here.only = null; here.point = null; here.asking = false;
    if (s.show) here.state = merge(here.state, s.show);   // the picture answers too, at once (`then` waits for Next)
    const tell = (s.why || []).map(l => (Array.isArray(l) ? { who: 'narrator', text: l } : l));
    here.note = [...extra, ...tell, ...owed(s)];
    if (here.misses >= 3) { here.note.push({ who: 'vahida', text: lines.meetAgain }); if (!m.again.includes(s.id)) m.again.push(s.id); }
  }
  // The three looks of an answer: 'guess' (picked, not judged: chalk) · 'right' (green, with a tick) · 'tried' (not it: struck out)
  const lookOf = (s, k) => {
    const v = here.values[k];
    if (v === null || v === undefined) return null;
    if (here.lost) return 'tried';
    if (isGuess(s)) return 'guess';
    return here.solved || here.locked[k] ? 'right' : here.tried[k].includes(v) ? 'tried' : 'guess';
  };
  const lineFor = (text, level) => text && [{ who: level >= 3 ? 'vahida' : 'narrator', text }];

  // Miss 1 points, miss 2 does one step together, miss 3: Vahida does it aloud and leaves the last move.
  function missed(slip, row = 0) {
    const s = step(), n = ++here.misses, level = Math.min(n, 3);
    if (m.path === 'work') m.miss++;
    const hints = rowsOf(s)[row]?.hints || s.hints || [];
    here.note = (n === 1 && slip ? lineFor(slip, 1) : lineFor(hints[level - 1] || slip, level)) || [];
    here.run = null;
    if (s.kind === 'do') {
      if (level === 1) here.point = s.swap ? null : here.past.length && slip && !SLIDES.test(here.past.at(-1).act) ? 'undo' : nextRight();
      if (level >= 2) {
        const acts = level === 2 ? [] : s.answer.slice(0, -1);
        here.past = [];
        here.state = after(here.start, acts);
        if (acts.length) here.run = { from: here.start, acts };
        here.only = here.point = s.answer[acts.length];
      }
    }
    if (s.kind === 'dial' && level >= 3) {
      rowsOf(s).forEach((r, i) => {
        if (here.locked[i]) return;
        here.values[i] = r.keys ? Math.trunc(r.answer / 10) : r.answer - (r.answer > (r.start ?? 0) ? 1 : -1);
      });
      here.only = 'last';
      if (s.face) here.state = merge(here.state, { [face(s)]: here.values[0] });
    }
    if (s.kind === 'dial' && level === 2 && s.demo) here.run = full(here.state, s.demo);
    if (s.kind === 'choose' && level >= 3) {
      rowsOf(s).forEach((r, i) => { if (!here.locked[i]) here.out[i] = r.cards.map(c => c.id).filter(id => id !== r.answer); });
    }
    if (s.kind === 'build') {
      if (level === 2) here.point = nextTile(s);
      if (level >= 3) { while (here.chain.length < s.order.length - 1) here.chain.push(nextTile(s)); here.away = s.tiles.map(t => t.id).filter(id => !s.order.includes(id)); }
    }
  }
  // A reason may be placed once the reasons it leans on are there. s.after names them; without it, the one before.
  const follows = (s, t, have) => { const i = s.order.indexOf(t); return i >= 0 && !have.includes(t) && (s.after?.[t] || s.order.slice(0, i)).every(x => have.includes(x)); };
  const nextTile = s => s.order.find(t => follows(s, t, here.chain)) ?? null;
  // the next act on the script's own way that has not been done yet
  function nextRight() {
    const todo = [...step().answer];
    for (const p of here.past) { const i = todo.indexOf(p.act); if (i >= 0) todo.splice(i, 1); }
    return todo[0] ?? null;
  }

  function judge() {
    const s = step(), vals = [...here.values];
    m.picked[s.id] = vals;
    here.asking = false;
    const right = isRight(s, vals), sure = m.sure[s.id];
    if (isGuess(s)) {
      finish(sure === 'confident' && !right ? [{ who: 'vahida', text: lines.worthTesting }] : []);
      return right;
    }
    if (s.one) {
      m.jumped = true;
      if (right) finish(); else { delete m.picked[s.id]; if (s.show) here.state = merge(here.state, s.show); here.solved = here.lost = m.lost = true; here.note = s.missed ? [{ who: 'narrator', text: s.missed }] : []; }
      return right;
    }
    if (right) { finish(sure === 'maybe' && !here.misses ? [{ who: 'vahida', text: lines.maybeRight }] : []); return true; }
    let first = -1;
    rowsOf(s).forEach((r, i) => {
      if (vals[i] === r.answer) here.locked[i] = true;
      else {
        if (first < 0) first = i;
        if (r.cards) { here.out[i].push(vals[i]); here.values[i] = null; } else here.tried[i] = [...new Set([...here.tried[i], vals[i]])];
      }
    });
    const r = rowsOf(s)[first], v = vals[first];
    const firstTry = here.misses === 0, slip = r.slips?.find(x => x.value === v);
    missed(r.replies?.[v]?.text || r.replies?.[v] || r.slips?.find(x => x.value === v)?.text, first);
    if (r.replies?.[v]) here.note = lineFor(r.replies[v].text || r.replies[v], 1);
    if (r.replies?.[v]?.run) here.run = full(here.state, r.replies[v].run);
    here.trial = here.misses < 3 && slip?.trial || null;
    if (firstTry && sure === 'confident') here.note.unshift({ who: 'vahida', text: lines.worthTesting });
    return false;
  }

  const api = {
    chapter,
    step, stateBefore, flat,
    save: () => JSON.parse(JSON.stringify(m)),
    get path() { return m.path; }, get mode() { return m.mode; }, get at() { return m.at; },

    // ---- moving through the story ----
    start(path = m.path, { fresh = false } = {}) {
      m.path = path; if (path !== 'jump') m.base = path;
      if (fresh || !m.at) { m.at = null; const i = find(-1, 1); if (i >= 0) { m.at = list()[i].step.id; open(); } } else open();
    },
    door() { m.at = null; here = null; delete m.lost; },
    canNext() {
      const s = step();
      if (!s || s.kind === 'end') return false;
      if (s.kind === 'game') return here.seen || here.solved || !s.required;
      return !ASKS.includes(s.kind) || here.solved || here.seen;
    },
    next() {
      if (!api.canNext()) return false;
      if (here.lost) { api.start(m.base, { fresh: true }); return true; }   // one go, missed: the story shows why
      const i = find(index(), 1);
      if (i < 0) return false;
      goTo(i); return true;
    },
    back() {
      const i = m.at ? find(index(), -1) : -1;
      if (i < 0) { api.door(); return false; }
      goTo(i); return true;
    },
    // Same step if the other path has it; otherwise just after the last step both paths share.
    switchPath(to) {
      if (to === m.path || !flat[to]) return;
      const old = list(), from = index(), other = flat[to];
      m.path = to; m.base = to === 'jump' ? m.base : to;
      if (from < 0) return;
      if (to === 'break' && old[from].step.kind === 'end') { m.at = chapter.breakFrom; return open(); }
      if (to === 'work' && old[from].step.kind === 'end') { m.at = other[0].step.id; return open(); }   // See it is over: the same night again, now with numbers
      let k = from, j = -1;
      while (k >= 0 && (j = other.findIndex(x => x.step.id === old[k].step.id)) < 0) k--;
      if (k !== from) j++;
      j = Math.min(Math.max(j, 0), other.length - 1);
      m.far[to] = Math.max(m.far[to] ?? -1, j);
      m.at = other[j].step.id;
      if (!wanted(other[j].step)) { const n = find(j, 1); if (n >= 0) m.at = other[n].step.id; }
      open();
    },
    setMode(mode) {
      m.mode = mode;
      if (!m.at || wanted(step())) return;
      const n = find(index(), 1), i = n >= 0 ? n : find(index(), -1);
      if (i >= 0) goTo(i);
    },
    goTo(id) {
      const i = list().findIndex(x => x.step.id === id);
      if (i >= 0) goTo(i);
      return i >= 0;
    },
    goScene(scene) {
      const all = list().filter(x => x.scene === scene).map(x => x.step);
      if (!all.some(wanted)) for (const s of all) for (const [id] of nots(s)) delete m.picked[id];   // a shortcut was taken past it: open the way again
      const i = list().findIndex(x => x.scene === scene && wanted(x.step));
      if (i >= 0) goTo(i);
      return i >= 0;
    },
    jump() { m.base = m.path === 'jump' ? m.base : m.path; m.path = 'jump'; m.at = null; delete m.far.jump; api.start('jump', { fresh: true }); },
    afterJump(what) {                                   // the three equal buttons at the end
      if (what === 'break') { m.path = m.base = 'break'; m.at = chapter.breakFrom; open(); } else api.start(m.base === 'break' ? 'work' : m.base, { fresh: true });
    },
    takeOffer(yes) { m.offered = true; if (yes) api.switchPath('see'); },

    // ---- answering ----
    act(name) {
      const s = step();
      if (s?.kind !== 'do' || here.solved || here.point === 'undo') return false;
      const can = here.only ? [here.only] : s.can;
      if (!allowed(can, name)) return false;
      const now = chapter.move(here.state, readAct(name));
      if (!now) return false;
      here.past.push({ act: name, state: here.state }); here.state = now; here.point = null; here.run = null;
      const together = here.only && here.misses < 3;
      if (together) here.only = null;
      here.note = [];
      const said = s.echo?.(now, name);
      if (said) here.note = [said.who ? said : { who: 'narrator', text: said }];
      if (s.until(now)) { finish(said ? here.note : []); return true; }
      const slip = s.slips?.find(x => x.when(now, name));
      if (slip) missed(slip.text);
      return true;
    },
    undo() {
      const p = here?.past?.pop();
      if (!p || here.solved) return false;
      here.state = p.state; here.run = null; here.point = here.misses ? nextRight() : null;
      return true;
    },
    set(row, value) {
      const s = step();
      if (!here || here.solved || here.locked[row] || here.asking) return false;
      const r = rowsOf(s)[row];
      if (r.cards && here.out[row].includes(value)) return false;
      if (s.kind === 'dial' && here.only === 'last') {
        const v = here.values[row], good = r.keys ? value === r.answer : Math.abs(r.answer - value) < Math.abs(r.answer - v);
        if (!good) return false;
      }
      if (!r.cards && !r.keys && s.kind === 'dial' && value !== null && (value < (r.min ?? -12) || value > (r.max ?? 12))) return false;
      here.values[row] = value;
      if (s.face) here.state = merge(here.state, { [face(s)]: value });
      return true;
    },
    ready: () => !!here && !here.solved && !here.asking && here.values.length > 0 && here.values.every(v => v !== null),
    check() {
      if (!api.ready()) return null;
      const s = step();
      if (s.commit && !m.sure[s.id]) { here.asking = true; return null; }
      return judge();
    },
    sure(how) {
      if (!here?.asking) return null;
      m.sure[step().id] = how;
      return judge();
    },
    put(tile) {
      const s = step();
      if (s?.kind !== 'build' || here.solved || here.chain.includes(tile) || here.away.includes(tile)) return false;
      if (here.misses >= 3 && tile !== nextTile(s)) return false;
      here.chain.push(tile); here.point = null; here.note = [];
      if (here.chain.length < s.order.length) return true;
      if (here.chain.every((t, i) => follows(s, t, here.chain.slice(0, i)))) { finish(); return true; }
      const bad = here.chain.find(t => !s.order.includes(t)), ok = here.chain.findIndex((t, i) => !follows(s, t, here.chain.slice(0, i)));
      here.chain = here.chain.slice(0, ok);
      if (bad) here.away.push(bad);
      missed(bad ? s.falseReply : null);
      if (bad) { here.note = lineFor(s.falseReply, 1); here.run = full(here.state, s.falseRun) || null; }
      return true;
    },
    tryIt() { if (!here?.trial || here.solved) return false; here.run = full(here.state, here.trial.run); return true; },   // the moves the reply talks about, played
    unput() { if (!here?.chain?.length || here.solved || here.misses >= 3) return false; here.chain.pop(); return true; },
    help() {                                            // the learner asks: the same ladder, one rung on
      if (!here || here.solved || here.asking || !ASKS.includes(step().kind)) return;
      if (isGuess(step())) { here.note = lineFor(step().hints?.[0], 1) || []; return; }
      const miss = m.miss; missed(null, Math.max(0, here.locked.indexOf(false))); m.miss = miss;
    },
    gameSolved(level) {
      const s = step();
      if (s?.kind !== 'game') return;
      const won = m.levels[s.id] = [...new Set([...(m.levels[s.id] || []), level])];
      if (s.levels.every(l => won.includes(l))) here.solved = true;
    },

    // ---- what the page shows ----
    view() {
      const s = step();
      if (!s) return { kind: 'door', can: [], rows: [], note: [], chain: [], won: [], path: m.path, mode: m.mode, jumped: m.jumped, done: m.done, state: { ...chapter.first } };
      const i = index(), rests = list().filter(x => x.step.kind === 'rest');
      const upTo = list().slice(0, i + 1).filter(x => meets(x.step)).map(x => x.step);
      const won = m.levels[s.id] || [];
      return {
        kind: s.kind, id: s.id, step: s, scene: list()[i].scene, path: m.path, mode: m.mode, state: here.state, start: here.start,
        note: here.note, solved: here.solved, lost: !!here.lost, guess: isGuess(s) && s.kind !== 'fork', asking: here.asking, misses: here.misses, sure: m.sure[s.id],
        can: s.kind === 'do' && !here.solved ? (here.point === 'undo' ? [] : here.only ? [here.only] : s.can) : [],
        point: here.point, only: here.only, undo: s.kind === 'do' && !here.solved && here.past.length > 0 && !s.swap && !SLIDES.test(here.past.at(-1).act),
        rows: rowsOf(s).map((r, k) => ({ ...r, value: here.values[k], locked: here.locked[k] || here.solved, out: here.out[k], tried: here.tried[k], cards: here.order[k],
          look: lookOf(s, k) })),
        tiles: here.tiles, chain: here.chain, away: here.away, run: here.run, trial: here.trial && !here.solved ? here.trial : null, ready: api.ready(),
        level: s.kind === 'game' ? s.levels.find(l => !won.includes(l)) ?? s.levels.at(-1) : undefined, won,
        canNext: api.canNext(), canBack: true, seen: here.seen,
        offer: m.path === 'work' && m.miss >= 2 && !m.offered && !here.solved && !here.asking,
        strip: upTo.filter(x => x.strip).at(-1)?.strip || chapter.strip,
        wall: upTo.filter(x => x.sum && x.kind === 'write').map(x => x.sum),
        stop: Math.min(rests.filter(x => list().indexOf(x) < i).length + 1, rests.length || 1), stops: rests.length || 1,
        part: (i + 1) / list().length,
      };
    },
  };
  if (m.at) open();
  return api;
}
