// The chapter player without a page: every path from first to last step, the help ladder, saving, switching.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { makeMachine, ASKS, isGuess } from '../js/player/machine.js';
import { lines } from '../js/player/words.js';
import { speakable, pickVoice } from '../js/player/read.js';

const CH = new URL('../js/chapters/', import.meta.url).pathname;
const chapters = await Promise.all(readdirSync(CH).filter(f => /^ch\d+\.js$/.test(f)).map(async f => [f, (await import(CH + f)).default]));
const ch2 = chapters.find(([f]) => f === 'ch2.js')[1];
const ch1 = chapters.find(([f]) => f === 'ch1.js')[1];
const said = (v, line) => v.note.some(l => l.text === line);

function answer(m, sure = 'confident') {                                  // the script's own answer, played as a learner would
  const v = m.view(), s = v.step;
  if (v.kind === 'do') for (const a of s.answer) assert.ok(m.act(a), `${s.id}: ${a}`);
  else if (v.kind === 'build') for (const t of s.order) assert.ok(m.put(t), `${s.id}: ${t}`);
  else if (v.kind === 'game') for (const l of s.levels) m.gameSolved(l);
  else if (ASKS.includes(v.kind)) { v.rows.forEach((r, i) => assert.ok(m.set(i, r.answer), s.id)); m.check(); if (m.view().asking) m.sure(sure); }
  if (ASKS.includes(v.kind)) assert.ok(m.view().solved, `${s.id} is solved by its answer`);
}
function playAll(m, each = () => {}) {
  const ids = [];
  for (let k = 0; k < 400; k++) {
    const v = m.view(); ids.push(v.id); each(v);
    if (v.kind === 'end') return ids;
    answer(m); assert.ok(m.next(), `stuck at ${v.id}`);
  }
  assert.fail('no end');
}
const at = (path, id, opts) => { const m = makeMachine(ch2, opts); m.start(path); assert.ok(m.goTo(id), id); return m; };

for (const [name, ch] of chapters) {
  test(`${name}: every path and way plays from first to last step`, () => {
    for (const path of ['see', 'work', 'break']) for (const mode of ['story', 'skip', 'practise']) {
      const m = makeMachine(ch); m.setMode(mode); m.start(path);
      const ids = playAll(m);
      assert.ok(ids.length > 8, `${path} ${mode}: ${ids.length} steps`);
      assert.ok(m.save().done);
    }
  });
  test(`${name}: ids are unique in a path, answers and cards agree`, () => {
    for (const path of ['see', 'work', 'break']) {
      const ids = ch.paths[path].flatMap(c => c.steps.map(s => s.id));
      assert.equal(new Set(ids).size, ids.length, `${path}: ${ids.filter((x, i) => ids.indexOf(x) !== i)}`);
      for (const s of ch.paths[path].flatMap(c => c.steps)) {
        for (const r of s.rows || []) if (r.cards) assert.ok(r.cards.some(c => c.id === r.answer), s.id);
        for (const e of [s.evidence].flat().flatMap(x => (x && typeof x === 'object' ? Object.values(x) : x || []))) assert.ok(ids.includes(e), `${s.id}: ${e}`);
        if (s.onlyIf) assert.ok(ids.includes(s.onlyIf[0]), s.id);
      }
    }
  });
  test(`${name}: any step can be opened from nothing, with the same picture`, () => {
    for (const path of ['see', 'work', 'break']) {
      const m = makeMachine(ch); m.start(path);
      playAll(m, v => {
        const again = makeMachine(ch, { saved: JSON.parse(JSON.stringify(m.save())) });
        assert.equal(again.view().id, v.id); assert.deepEqual(again.view().state, v.state, v.id);
      });
    }
  });
}

test('the cage is always balloons minus stones', () => {
  for (const path of ['see', 'work', 'break']) {
    const m = makeMachine(ch2); m.start(path);
    playAll(m, ({ state: s, id }) => { if (!s.turned && s.marker === undefined) assert.equal(s.cage, s.b - s.s, `${path} ${id}`); });
  }
});
test('the story spine: every route meets the belt wire and WE ARE COMING', () => {
  for (const path of ['see', 'work', 'break']) for (const mode of ['story', 'skip', 'practise']) {
    const m = makeMachine(ch2); m.setMode(mode); m.start(path); const ids = playAll(m);
    for (const id of ['s4-biscuits', 's4-hooks', 's4-coming']) assert.ok(ids.includes(id), `${path} ${mode} ${id}`);
  }
  const m = makeMachine(ch2); m.start('work'); m.jump(); assert.ok(playAll(m).includes('s4-hooks'));
});
test('Work it and Break it, and Jump ahead, cannot pass Cage level 7', () => {
  const m = at('work', 's3-bags'); assert.equal(m.next(), false); m.gameSolved(7); assert.ok(m.next());
  const j = makeMachine(ch2); j.start('break'); j.jump(); j.goTo('s3-bags'); assert.equal(j.next(), false);
  const g = at('work', 's3-game'); assert.ok(g.canNext(), 'the other levels may be left');
});
const praise = v => v.note.filter(l => !l.guess).length;
test('commit: praise for Maybe waits for the evidence; Confident and not right; silence', () => {
  const play = (guess, how) => { const m = at('work', 'open-guess'); m.set(0, guess); m.check(); assert.ok(m.view().asking); m.sure(how); const now = m.view(); while (m.at !== 's1-minus') { if (!m.view().solved) answer(m); m.next(); } answer(m); return [now, m.view(), m]; };
  let [now, later] = play(-2, 'maybe'); assert.equal(now.note.length, 0); assert.ok(said(later, lines.maybeRight));
  [now, later] = play(2, 'confident'); assert.ok(said(now, lines.worthTesting)); assert.ok(!said(later, lines.maybeRight));
  [now, later] = play(-2, 'confident'); assert.equal(praise(now) + praise(later), 0);
  [now, later] = play(0, 'maybe'); assert.equal(praise(now) + praise(later), 0);
});
test('the learner who chose what Pakka chose hears Vahida; the others do not', () => {
  const ids = g => { const m = at('work', 'open-guess'); m.set(0, g); m.check(); m.sure('maybe'); m.next(); m.next(); return m.at; };
  assert.equal(ids(2), 'open-same'); assert.equal(ids(0), 's1-landing');
});
test('ladder, moving things: a miss points, then one step together, then the last move', () => {
  const m = at('work', 's2-pull');
  m.act('pull:b'); let v = m.view(); assert.equal(v.state.cage, -6); assert.equal(v.point, 'undo'); assert.equal(v.can.length, 0); assert.ok(m.undo());
  assert.equal(m.view().state.cage, -5); assert.equal(m.view().point, 'pull:s');
  m.act('pull:b'); v = m.view(); assert.deepEqual(v.can, ['pull:s']); assert.equal(v.state.cage, -5); m.act('pull:s'); assert.equal(m.view().can.length, 2);
  m.act('pull:b'); v = m.view(); assert.equal(v.state.cage, -4); assert.deepEqual(v.can, ['pull:s']); assert.equal(v.note[0].who, 'vahida');
  m.act('pull:s'); v = m.view(); assert.ok(v.solved && said(v, lines.meetAgain)); assert.deepEqual(m.save().again, ['s2-pull']);
});
test('ladder, dials: the script answers each listed mistake; right rows stay; the last click is the learner’s', () => {
  const m = at('work', 'quick'), q = ch2.paths.work.flatMap(c => c.steps).find(s => s.id === 'quick');
  m.set(0, -2); m.set(1, 6); m.check(); m.sure('confident');
  assert.ok(said(m.view(), q.rows[0].slips[0].text)); assert.ok(said(m.view(), lines.worthTesting));
  m.set(0, 6); m.check(); let v = m.view(); assert.ok(v.rows[0].locked && !v.rows[1].locked); assert.equal(m.set(0, 1), false);
  m.check(); v = m.view(); assert.equal(v.only, 'last'); assert.equal(v.rows[1].value, -5); assert.equal(m.set(1, -4), false); assert.ok(m.set(1, -6)); m.check(); assert.ok(m.view().solved);
});
test('cards: a missed card is set aside with the script’s reply, and nobody is ever stuck', () => {
  const m = at('work', 'task-slate');
  m.set(0, 'plus'); m.check(); let v = m.view(); assert.deepEqual(v.rows[0].out, ['plus']); assert.ok(v.run); assert.equal(m.set(0, 'plus'), false);
  m.set(0, 'fewer'); m.check(); m.set(0, 'each'); m.check(); assert.ok(m.view().solved);
});
test('cards are shuffled, once per visit', () => {
  const seen = new Set(); for (let i = 0; i < 40; i++) { const m = at('work', 'task-slate'), a = m.view().rows[0].cards.map(c => c.id).join(); assert.equal(a, m.view().rows[0].cards.map(c => c.id).join()); seen.add(a); } assert.ok(seen.size > 3);
});
test('proof: the false tile goes away with its reason, a wrong order keeps what was right', () => {
  const m = at('break', 'bk-build'); ['zero', 'hang', 'false', 'off'].forEach(t => m.put(t)); let v = m.view(); assert.deepEqual(v.chain, ['zero', 'hang']); assert.deepEqual(v.away, ['false']); assert.ok(v.run);
  m.put('stay'); m.put('off'); assert.deepEqual(m.view().chain, ['zero', 'hang']); assert.equal(m.view().point, 'off'); m.put('off'); m.put('stay'); assert.ok(m.view().solved);
});
test('“Want to move things instead?” comes once, after two misses in Work it, and keeps the place', () => {
  const m = at('work', 'quick'); const miss = () => { m.set(0, 1); m.set(1, 1); m.check(); if (m.view().asking) m.sure('maybe'); };
  miss(); assert.ok(!m.view().offer); miss(); assert.ok(m.view().offer); m.takeOffer(true); assert.equal(m.path, 'see'); assert.equal(m.view().scene, 's4');
  m.switchPath('work'); assert.ok(!m.view().offer);
  const s = at('see', 'quick'); s.set(0, 'on'); s.check(); assert.ok(!s.view().offer);
});
test('switching path keeps the place in the story, at every step', () => {
  for (const [a, b] of [['see', 'work'], ['work', 'see'], ['work', 'break'], ['break', 'see']]) {
    for (const c of ch2.paths[a]) for (const s of c.steps) {
      if (s.onlyIf) continue;
      const m = at(a, s.id); m.switchPath(b); const v = m.view();
      if (c.id !== 'more' && s.kind !== 'end') assert.equal(v.scene, c.id, `${a}→${b} at ${s.id} lands in ${v.scene}`);
      answer(m); if (v.kind !== 'end') assert.ok(m.next());
    }
  }
});
test('Skip story and Practise only can be switched on and off at any step', () => {
  for (const c of ch2.paths.work) for (const s of c.steps) { if (s.onlyIf) continue; const m = at('work', s.id); m.setMode('practise'); const v = m.view(); assert.ok(v.id); m.setMode('story'); assert.equal(m.view().id, v.id); }
});
test('going back never undoes work', () => {
  const m = at('work', 's1-hang'); answer(m); m.next(); m.back(); assert.equal(m.at, 's1-hang'); assert.ok(m.canNext()); assert.ok(m.next()); assert.equal(m.view().state.s, 5);
});
test('Jump ahead: one go. Missed: one calm line with the answer, then the chapter opens. Solved: recap, level 7, three ways on', () => {
  const m = makeMachine(ch2); m.start('work'); m.door(); m.jump(); m.set(0, 1); m.check(); let v = m.view(); assert.equal(v.id, 'jump-sacks'); assert.ok(v.lost && v.note.length === 1 && v.note[0].text[0].startsWith('It is −2.')); assert.equal(v.rows[0].value, 1); assert.equal(v.rows[0].look, 'tried'); assert.equal(v.state.cage, -2);
  assert.equal(makeMachine(ch2, { saved: m.save() }).view().kind, 'door', 'no second go after a reload'); m.next(); assert.equal(m.at, 'open-taps'); assert.equal(m.view().note.length, 0); assert.ok(m.save().jumped);
  const j = makeMachine(ch2); j.start('work'); j.jump(); const ids = playAll(j); assert.equal(ids.at(-1), 'jump-end'); assert.ok(ids.includes('s3-bags'));
  j.afterJump('break'); assert.equal(j.at, 'bk-sacks'); const k = makeMachine(ch2); k.start('see'); k.jump(); playAll(k); k.afterJump('story'); assert.equal(k.at, 'open-taps'); assert.equal(k.path, 'see');
});
test('an address opens a scene; an edited chapter does not break a saved place', () => {
  const m = makeMachine(ch2); m.start('work'); assert.ok(m.goScene('s3')); assert.equal(m.at, 's3-bell');
  assert.equal(makeMachine(ch2, { saved: { path: 'work', at: 'gone' } }).view().kind, 'door');
});
test('reading aloud: signs become words, a phone without the voice says so', () => {
  assert.equal(speakable('−5 − (−2) = −3', 'en'), 'minus 5 minus minus 2 equals minus 3');
  assert.equal(speakable('I AM NOT A FAULT.', 'en'), 'i am not a fault.');
  assert.match(speakable('0 से 2, −1 पर', 'hi'), /माइनस 1/);
  const v = [{ lang: 'en-IN', localService: true, name: 'a' }, { lang: 'hi-IN', localService: false, name: 'b' }];
  assert.equal(pickVoice(v, 'en').name, 'a'); assert.equal(pickVoice(v, 'hi'), null);
});
// ---- Chapter 1 ----
const one = (id, picks = {}) => { const m = makeMachine(ch1, { saved: { path: 'work', base: 'work', at: id, picked: picks } }); assert.equal(m.at, id); return m; };
const ids1 = (m, stop = 'end') => { const ids = []; for (let k = 0; k < 200; k++) { ids.push(m.at); if (m.at === stop || m.view().kind === 'end') return ids; if (!m.canNext()) answer(m); assert.ok(m.next(), m.at); } };
test('Chapter 1: every route meets the rope and “How does a fault know my crate numbers?”', () => {
  for (const path of ['see', 'work', 'break']) for (const mode of ['story', 'skip', 'practise']) { const m = makeMachine(ch1); m.setMode(mode); m.start(path); const ids = playAll(m); assert.ok(ids.includes('s1-knows'), `${path} ${mode}`); if (path !== 'see') assert.ok(ids.includes('s1-packing')); }
  const m = makeMachine(ch1); m.start('work'); m.jump(); assert.ok(playAll(m).includes('s1-knows'));
});
test('Chapter 1: 298 opens the choice; aiming at once goes past the loading, both ways; an address still opens it', () => {
  const m = one('way', { ahead: [298] }); m.set(0, 'aim'); m.check(); m.next(); assert.equal(m.at, 'cards'); m.set(0, 'no'); m.check(); m.next(); assert.equal(m.at, 's4-dial'); m.back(); assert.equal(m.at, 'cards');
  m.set(0, 'yes'); m.check(); m.next(); assert.equal(m.at, 'hard-cards'); m.back(); m.back(); m.set(0, 'load'); m.check(); m.next(); assert.equal(m.at, 's2-bays');
  const g = one('way', { ahead: [298] }); g.set(0, 'aim'); g.check(); g.next(); assert.ok(g.goScene('s2')); assert.equal(g.at, 's2-bays');
  const n = one('ahead'); n.set(0, 302); n.check(); n.sure('maybe'); n.next(); assert.equal(n.at, 'ahead-see'); n.next(); assert.equal(n.at, 's2-bays');
});
test('Chapter 1: the first dial is kept, and answered only beside the tray', () => {
  for (const [v, want] of [[34, ['s2-was-34', 's2-was-34b', 's2-was-34c']], [3004, ['s2-was-3004']], [340, ['s2-was-340']], [304, []], [7, []]]) {
    const m = one('open-dial'); m.set(0, v); m.check(); assert.equal(m.view().note.length, 0); const ids = ids1(m, 's2-034'); assert.deepEqual(ids.filter(x => x.startsWith('s2-was')), want); assert.equal(ids.includes('open-same'), v === 34);
    const b = one('s2-shut', { 'open-dial': [v] }); assert.equal(b.view().state.slip, v);
  }
});
test('Chapter 1: plates always tell the truth about the tray, and any order of opening feeds the Finder', () => {
  const m = one('s3-task'), worth = s => 100 * s.h + 10 * s.t + s.u; for (const a of ['feed', 'feed', 'feed', 'feed', 'open:h', 'open:t', 'feed', 'feed']) { assert.ok(m.act(a), a); const s = m.view().state; assert.equal(worth(s) + s.fed, 304); if (!s.n.includes(' ')) assert.equal(+s.n, worth(s)); }
  assert.ok(m.view().solved); assert.equal(worth(m.view().state), 298);
  const p = one('s2-plate'); assert.ok(p.act('plate:5')); assert.equal(p.view().state.ghost, 5); assert.ok(!p.view().undo); p.act('plate:0'); assert.ok(p.view().solved); assert.equal(p.view().state.ghost, undefined);
});
test('Chapter 1: the light always answers one tap at 0 and 1, two from 2 on; the lamps can be tried in any order', () => {
  const m = one('s4-try'); for (const n of [9, 0, 5, 3, 2, 1]) { m.act(`aim:${n}`); assert.equal(m.view().state.taps[n], n < 2 ? 1 : 2); } assert.ok(m.view().solved);
});
test('Chapter 1: 120 in pieces is 3, 12, 21 or 30, whatever is opened', () => {
  for (const w of [['h', 't', 't'], ['t', 't', 'h'], ['t', 'h', 't']]) { const m = one('open-dial'); m.start('break', { fresh: true }); m.goTo('bk-try'); w.forEach((k, i) => { m.act('open:' + k); const s = m.view().state; assert.equal(s.h + s.t + s.u, 12 + 9 * i); }); assert.ok(m.view().solved); }
});

// ---- a guess is never judged where it is made (site review, round 1: S1 to S3, S6) ----
for (const [name, ch] of chapters) test(`${name}: a wrong guess keeps the learner's own answer, gets no tick, and is set beside what happened`, () => {
  let count = 0;
  for (const path of ['see', 'work', 'break']) for (const mode of ['story', 'practise']) for (const right of [false, true]) {
    const m = makeMachine(ch); m.setMode(mode); m.start(path); const open = {};
    for (let k = 0; k < 400; k++) {
      const v = m.view(), s = v.step; for (const l of v.note) if (l.guess) { assert.equal(l.right, right, v.id); assert.ok(!/\{|undefined/.test(l.text.join()), l.text[0]); }
      if (v.kind === 'end') break;
      if (isGuess(s) && s.kind !== 'fork') {
        count++; const mine = v.rows.map(r => (right ? r.answer : s.kind === 'stamp' ? (r.answer === 'stamp' ? 'send-back' : 'stamp') : r.cards.length ? r.cards.find(c => c.id !== r.answer).id : 34));
        mine.forEach((x, i) => m.set(i, x)); assert.ok(m.view().rows.every(r => r.look === 'guess')); m.check(); if (m.view().asking) m.sure('maybe');
        const now = m.view(); assert.ok(now.solved); assert.deepEqual(now.rows.map(r => r.value), mine, `${v.id}: the answer was changed`); assert.ok(now.rows.every(r => r.look === 'guess'), `${v.id}: judged too early`);
        open[v.id] = true; assert.ok(s.evidence && s.told, `${v.id}: nothing answers this guess`);
      } else if (!v.solved) answer(m);
      const at = m.view(); for (const { step: g } of m.flat[path]) if (open[g.id] && [g.evidence, ...Object.values(Object(g.evidence))].includes(at.id) && at.note.some(l => l.guess)) delete open[g.id];
      m.next();
    }
    assert.deepEqual(Object.keys(open), [], `${path} ${mode}: a guess that nobody came back to`);
  }
  assert.ok(count > 10);
});
test('a question that is judged: picked is chalk, right is right, a missed number stays as written', () => {
  const m = one('fresh'); m.set(0, 405); assert.equal(m.view().rows[0].look, 'guess'); m.check(); let v = m.view(); assert.equal(v.rows[0].look, 'tried'); assert.equal(v.rows[0].value, 405); assert.match(v.note[0].text[0], /other 9/);
  m.set(0, 495); assert.equal(m.view().rows[0].look, 'guess'); m.check(); v = m.view(); assert.equal(v.rows[0].look, 'right'); assert.deepEqual(v.rows[0].tried, [405]);
});
test('proof: the first two reasons of Chapter 1 may come in either order; a reason still needs what it leans on', () => {
  for (const w of [['three', 'nine', 'counts', 'none'], ['nine', 'three', 'counts', 'none']]) { const m = one('open-dial'); m.start('break', { fresh: true }); m.goTo('bk-build'); w.forEach(t => m.put(t)); assert.ok(m.view().solved && !m.view().misses, w.join()); }
  const m = one('open-dial'); m.start('break', { fresh: true }); m.goTo('bk-build'); ['nine', 'counts', 'three', 'none'].forEach(t => m.put(t)); assert.deepEqual(m.view().chain, ['nine']);
});
test('the moves a reply speaks of can be played: 4 stones off, 4 stones on', () => {
  const m = at('work', 'quick'); m.set(0, -2); m.set(1, -6); m.check(); m.sure('maybe'); assert.ok(m.view().trial); assert.ok(m.tryIt()); assert.equal(m.view().run.acts.length, 4);
});
