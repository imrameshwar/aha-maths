// The table of The Gap Game, as numbers: how the view swells, flags fall, cloth opens and marks grow. No drawing, no rules.
// v = a place on the Line in 1/840 (see gap-rules.js). x = a place on the table; the open gap always fills SPAN of it.
export const SPAN = 8, HELD = 0.78, POST = 1.72, TALL = 1.12;
export class Soft {
  constructor(at = 0, stiff = 190, rest = 0.62) { this.at = this.goal = at; this.v = 0; this.stiff = stiff; this.rest = rest; }
  set(x) { this.at = this.goal = x; this.v = 0; return this; }
  step(dt) {
    for (let i = 0; i < 4; i++) { this.v += ((this.goal - this.at) * this.stiff - this.v * 2 * this.rest * Math.sqrt(this.stiff)) * dt / 4; this.at += this.v * dt / 4; }
    if (Math.abs(this.goal - this.at) < 0.0015 && Math.abs(this.v) < 0.01) { this.at = this.goal; this.v = 0; return false; } return true;
  }
}
let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

export class GapSim {
  constructor(a, b) { this.beat = () => {}; this.reset(a, b); }
  reset(a, b) {
    this.k = new Soft(1, 150, 0.8); this.from = this.to = [a, b]; this.flags = []; this.marks = []; this.specks = []; this.bands = [new Soft(0), new Soft(0)]; this.split = null;
    this.thump = new Soft(0, 520, 0.35); this.win = new Soft(0, 26, 1); this.source = 0; this.run = null; this.dust = []; this.ends = [a, b]; this.rest = 0; this.dark = new Soft(0, 90, 1); this.grain(1);
  }
  // ---- the view: which part of the Line fills the table ----
  get lo() { return this.from[0] + (this.to[0] - this.from[0]) * this.zoom; }
  get hi() { return this.from[1] + (this.to[1] - this.from[1]) * this.zoom; }
  get zoom() {   // even in size, not in distance: a gap swells at a steady rate
    const w0 = this.from[1] - this.from[0], w1 = this.to[1] - this.to[0], r = Math.log(w1 / w0), k = this.k.at; return Math.abs(r) < 0.02 ? k : (Math.exp(r * k) - 1) / (Math.exp(r) - 1);
  }
  X(v) { const { lo, hi } = this; return (v - lo) / (hi - lo) * SPAN - SPAN / 2; }
  xOf(f) { return this.X(f.v.at) + f.out.at; }                               // a flag outside the open gap is pushed right off the table: no half numbers at the edge
  fence(a, b, now) { for (const f of this.flags) { f.out.goal = f.at < a ? -1.7 : f.at > b ? 1.7 : 0; if (now) f.out.set(f.out.goal); } }
  see(a, b, now) {
    if (this.to[0] === a && this.to[1] === b) { if (now) this.k.set(1); return; } this.dark.goal = 0;
    const q = [this.lo, this.hi], out = b - a > q[1] - q[0]; this.from = q; this.to = [a, b]; this.k.set(0); this.k.goal = 1; if (now) this.k.set(1);
    this.specks = this.specks.filter(s => s.v > Math.min(a, q[0]) - 40 && s.v < Math.max(b, q[1]) + 40); if (!out || this.specks.length < 12) this.grain(out ? 1 : 0); for (const s of this.specks) if (s.w < (b - a) * 0.55) s.size.goal = 0;
  }
  grain(size) {   // small things on the table. After every zoom finer ones come into sight: there was room for them all the time.
    const [a, b] = this.to, w = b - a; for (let i = 0; i < 15; i++) this.specks.push({ w, v: a - w * 0.35 + rnd() * w * 1.7, z: rnd(), kind: Math.floor(rnd() * 3), turn: rnd() * 6, big: 0.6 + rnd() * 0.6, size: Object.assign(new Soft(size, 60, 0.9), { goal: 1 }) });
    if (this.specks.length > 44) this.specks.splice(0, this.specks.length - 44);
  }
  // The open sides are the ones beside the last flag. They glow; whatever is no longer in play goes dark (and then off the table).
  aim(a, b) { this.ends = [a, b]; this.rest = this.split === null ? 0 : 0.6; this.dark.goal = a > this.to[0] || b < this.to[1] ? 1 : 0; for (const s of this.bands) s.goal = this.rest; }
  // ---- flags ----
  flag(v, name, by, how = 'on') {   // how: 'on' stands · 'held' hangs over its place · 'drop' comes from above
    const f = { v: new Soft(v, 420, 0.8), at: v, name, by, how, t: 0, y: new Soft(how === 'on' ? 0 : how === 'drop' ? 5 : HELD + 0.5, 260, 0.6), tall: new Soft(1, 150, 0.7), open: new Soft(how === 'on' ? 1 : how === 'held' ? 0.2 : 0.16, 170, 0.36), lamp: new Soft(0, 60, 0.8), sway: new Soft(0, 70, 0.12), out: new Soft(0, 90, 1) };
    if (how === 'held') { f.y.goal = HELD; f.open.goal = 1; } this.flags.push(f); return f;
  }
  move(f, v, name) { f.v.goal = v; f.at = v; f.name = name; f.sway.v += 2.4; }
  drop(f) { f.how = 'fall'; f.t = 0; f.y0 = f.y.at; f.ms = f.y0 > 2 ? 0.24 : 0.16; f.wait = f.y0 > 2 ? 0 : 0.07; f.open.goal = 0.16; f.open.stiff = 900; }
  lift(f) { f.how = 'up'; f.t = 0; f.open.goal = 0.1; }                       // out of the board again, and away
  gone(f) { this.flags = this.flags.filter(x => x !== f); }
  last(f) { for (const x of this.flags) if (x.how !== 'up') x.tall.goal = x === f || x.how === 'held' ? 1 : 0; this.split = f ? f.at : null; }
  land(f) {
    f.how = 'on'; f.y.set(0); f.open.stiff = 170; f.open.goal = 1; f.sway.v += 5; this.thump.v -= 1.9; const x = this.X(f.at);
    for (const o of this.flags) if (o !== f) o.sway.v += 3.4 / (1 + Math.abs(this.X(o.at) - x));
    this.dust = Array.from({ length: 9 }, (_, i) => ({ x, y: 0.05, vx: (i - 4) * 0.55 + rnd() - 0.5, vy: 1.6 + rnd() * 1.7, t: 0 })); this.beat('plant', f);
  }
  // ---- marks of the tile in the hand: they grow outwards from the last flag ----
  mark(list, from) {
    const d = v => Math.abs(v - from), vs = list.map(m => m.v).sort((a, b) => a - b), w = this.to[1] - this.to[0], tight = vs.some((v, i) => i && (v - vs[i - 1]) / w * SPAN < 1.5);   // close together: their numbers stand in two rows
    this.marks = [...list].sort((a, b) => d(a.v) - d(b.v)).map((m, i) => ({ ...m, row: tight ? vs.indexOf(m.v) % 2 : 0, wait: i * 0.03 + 0.001, grow: new Soft(0, 330, 0.5), lit: new Soft(0, 200, 0.7) }));
    this.bands.forEach((b, i) => { b.goal = list.some(m => m.side === i && !m.out) ? 1 : list.length ? 0 : this.rest; });
  }
  light(v) { for (const m of this.marks) m.lit.goal = m.v === v ? 1 : 0; }
  halve(a, b) { this.run = { a, b, t: 0 }; }                                  // two lights run in from both ends and meet in the middle
  glow(v) { this.source = v; this.win.goal = 1; }

  step(dt) {
    let on = this.k.step(dt) | this.thump.step(dt) | this.win.step(dt) | this.dark.step(dt) | this.bands[0].step(dt) | this.bands[1].step(dt);
    for (const f of [...this.flags]) {
      f.t += dt; on |= f.v.step(dt) | f.tall.step(dt) | f.open.step(dt) | f.lamp.step(dt) | f.sway.step(dt) | f.out.step(dt);
      if (f.how === 'held') on |= f.y.step(dt);
      if (f.how === 'drop' && f.t > 0) this.drop(f);
      if (f.how === 'fall') { on = 1; const q = f.t - f.wait; f.y.at = q < 0 ? f.y0 + 0.16 * Math.sin((q / f.wait + 1) * Math.PI / 2) : (f.y0 + 0.16) * (1 - Math.min(1, q / f.ms) ** 2); if (q >= f.ms) this.land(f); }
      if (f.how === 'up') { on = 1; f.y.at += (2 + f.t * 46) * dt; if (f.y.at > 7) this.gone(f); }
    }
    for (const m of this.marks) { if (m.wait > 0) { m.wait -= dt; on = 1; if (m.wait <= 0) { m.grow.goal = 1; this.beat('mark', m); } } on |= m.grow.step(dt) | m.lit.step(dt); }
    for (const s of this.specks) on |= s.size.step(dt); this.specks = this.specks.filter(s => s.size.goal || s.size.at > 0.02);
    for (const d of this.dust) { d.t += dt; d.vy -= 9 * dt; d.x += d.vx * dt; d.y += d.vy * dt; } this.dust = this.dust.filter(d => d.t < 0.6); if (this.dust.length) on = 1;
    if (this.run) { this.run.t += dt / 0.5; on = 1; if (this.run.t > 1.15) this.run = null; }
    return !!on;
  }
  jump() {   // everything at its end at once
    for (const f of [...this.flags]) { if (f.how === 'up') this.gone(f); else if (f.how === 'fall' || f.how === 'drop') this.land(f); }
    for (const x of [this.k, this.thump, this.win, this.dark, ...this.bands, ...this.marks.flatMap(m => [m.lit]), ...this.specks.map(s => s.size), ...this.flags.flatMap(f => [f.v, f.tall, f.open, f.lamp, f.sway, f.out, f.y])]) x.set(x.goal);
    for (const m of this.marks) { m.wait = 0; m.grow.set(1); } this.dust = []; this.run = null;
  }
}
