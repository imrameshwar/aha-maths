// The lorry, its load and the hoist as numbers: pieces fly and land, stick to a thumb, squeeze into one, burst into ten. No drawing, no rules.
// Unit = one cube. x to the right, y up from the floor of the tray, z towards us (the load goes back from z = 0). Kinds: 0 block, 1 slab, 2 rod, 3 cube.
import { Soft } from '../gap/sim.js';
import { GROUND, DEEP, WALL, HIGH, BIG } from '../../models/loader.js';
export { Soft };
export const DOWN = 11.5, UP = 27, LIFT = 2.2;
const WIDE = [10.5, 10.5, 10.5, 4.5], HEAVY = [15, 7, 2.6, 0.7], smooth = k => k * k * (3 - 2 * k);
let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

export const layout = first => { const w = WIDE.map((v, b) => (b < first ? 0 : v)), all = w.reduce((a, v) => a + v, 0) + (5 - first) * WALL; let x = -all / 2 + WALL; const X = w.map((v, b) => { const at = x; if (b >= first) x += v + WALL; return at; }); return { x: X, w, first, pitch: first ? 0.42 : 0.54, left: -all / 2, right: all / 2 }; };

export class LoaderSim {
  constructor(first) { this.L = layout(first); this.beat = () => {}; this.quiet = false; this.waiting = []; this.clear(); }
  clear() {
    this.pieces = []; this.bay = [[], [], [], []]; this.hold = []; this.want = []; this.over = -1; this.since = 1; this.merge = null; this.plan = []; this.t = 0; this.hand = null; this.loose = false; this.scraps = []; this.bits = []; this.box = null;
    this.hook = new Soft(UP, 46, 0.85); this.sway = new Soft(0, 30, 0.12); this.tip = new Soft(0, 90, 0.7); this.bed = new Soft(0, 130, 0.24); this.bank = new Soft(0, 120, 0.2); this.lid = new Soft(1, 34, 0.62); this.stop = 0;
    this.win = new Soft(0, 26, 1); this.flash = new Soft(0, 60, 1); this.x = 0; this.roll = null;
  }
  // ---- places ----
  slot(b, i, n = this.bay[b].length) {      // a few slabs stand apart, so that they can be counted from their edges
    const x = this.L.x[b]; if (b === 0) return [x + 5.25, 5, -5 - i * 10];
    if (b === 1) return [x + 5.25, 5, -0.5 - i * Math.max(1.06, Math.min(2.3, 9.7 / Math.max(1, n - 1)))]; if (b === 2) return [x + 0.75 + i * 1.0, 5, -0.5]; return [x + 0.85 + (i % 3) * 1.4, 0.48 + Math.floor(i / 3) * 0.98, -0.6];
  }
  spin(b, i) { return b === 3 ? [0, ((i * 37) % 11 - 5) * 0.035, 0] : [0, 0, 0]; }
  get boxX() { return this.L.x[3] - 4.9; }
  berth(kind, i) { const rods = this.box?.want[0] ?? 0; return kind === 2 ? [0, 0.95 + i * 1.02, 0.05] : [-4.5 + i, 0.93 + rods * 1.05, 0.05]; }   // where a piece lies in the hoist's box
  atBox([x, y, z]) { const a = this.sway.at * 0.05 + this.tip.at, c = Math.cos(a), s = Math.sin(a), v = y - 5; return [this.boxX + x * c - v * s, this.hook.at + 5 + x * s + v * c, z]; }
  count(b) { return this.bay[b].filter(p => p.on).length; }
  // ---- pieces ----
  piece(kind, at, o = {}) { const p = { kind, p: [...at], r: [0, 0, 0], k: 1, m: null, on: false, made: false, own: null, sq: new Soft(0, 420, 0.3), grow: new Soft(1, 380, 0.45), ...o }; this.pieces.push(p); return p; }
  drop(p) { this.pieces = this.pieces.filter(x => x !== p); }
  go(p, to, { ms = 0.3, wait = 0, arc = 0, rot = [0, 0, 0], fall = false, then } = {}) { p.own = null; p.m = { from: null, to: [...to], r0: [...p.r], rot, t: -wait, ms, arc, fall, then }; }
  land(p, x) { p.on = true; p.sq.v = -5; const w = HEAVY[p.kind]; this.bed.v -= w * 0.55; this.bank.v -= x / 18 * w * 0.028; this.beat('land', p); }
  arrange(b) { this.bay[b].forEach((p, i) => { const s = this.slot(b, i); if (!p.on) return; if (Math.abs(s[0] - p.p[0]) + Math.abs(s[1] - p.p[1]) + Math.abs(s[2] - p.p[2]) > 0.05) this.go(p, s, { ms: 0.24, rot: this.spin(b, i), arc: 0.15 }); }); }
  into(b, p, o) { const front = b === 1; if (front) this.bay[b].unshift(p); else this.bay[b].push(p); const i = this.bay[b].indexOf(p), to = this.slot(b, i); if (front) this.arrange(b); this.go(p, to, { rot: this.spin(b, i), ...o, then: () => { this.land(p, to[0]); o?.then?.(); } }); }
  at(t, fn) { this.plan.push({ t: this.t + t, fn }); }
  lay(bays, { fresh = false, opens = 0 } = {}) {   // the whole load at once, or dropped in from above
    this.clear(); let k = 0; bays.forEach((n, b) => { for (let i = 0; i < n; i++) { const s = this.slot(b, i, n), p = this.piece(b, s, { r: this.spin(b, i) }); this.bay[b].push(p); if (!fresh) { p.on = true; continue; } p.p[1] += 17 + b * 2; this.go(p, s, { ms: 0.34, fall: true, wait: k++ * (b === 3 ? 0.03 : 0.09), rot: p.r, then: () => this.land(p, s[0]) }); } });
    for (let i = 0; i < opens; i++) this.scraps.push({ home: this.home(i), p: this.home(i), r: 0.5 * i, t: 1 });
  }
  home(i) { return [this.L.left + 2.2 + i * 3.1, GROUND, 3.4 + (i % 2) * 0.7]; }
  // ---- the hoist ----
  lower(want, full = 0) { this.box = { want, got: 0, cubes: 0, pieces: [] }; this.hook.set(UP); this.hook.goal = DOWN; this.sway.v = 5; this.beat('hook'); for (let i = 0; i < full; i++) { const p = this.piece(3, [0, 0, 0]); p.own = this.berth(3, i); this.box.pieces.push(p); } }
  pour(n) {   // a full box comes down, tips, and the cubes run out of it into the ones bay
    this.lower([0, n], n); this.box.pour = true; this.at(0.46, () => { this.tip.goal = -0.3; this.beat('tip'); });
    for (let i = 0; i < n; i++) this.at(0.6 + i * 0.075, () => { const p = this.box.pieces.pop(); this.into(3, p, { ms: 0.36, arc: 0.8, fall: true }); }); this.at(0.75 + n * 0.075, () => this.raise());
  }
  raise() { this.tip.goal = 0; this.hook.goal = UP; this.hook.v = -7; this.sway.v += 3; this.beat('raise'); }
  send(list, wait = 0) {   // pieces jump into the box, one after another
    let k = 0; for (const [b, n] of list) for (let j = 0; j < n; j++) this.at(wait + 0.085 * k++, () => {
      const p = this.bay[b].pop(), own = this.berth(b, b === 2 ? 0 : this.box.cubes++); p.on = false; this.bed.v += HEAVY[b] * 0.4;
      this.go(p, this.atBox(own), { ms: b === 2 ? 0.42 : 0.3, arc: 1.6, rot: b === 2 ? [0, 0, Math.PI / 2] : [0, 0, 0], then: () => { if (!this.box) return this.drop(p); p.own = own; this.box.pieces.push(p); this.box.got++; this.hook.v -= HEAVY[b] * 1.7; this.sway.v += own[0] * 0.25; this.beat('box', this.box.got); } });
    });
  }
  stow(rods, cubes) {   // what is in the box already, when somebody comes back in the middle of a job
    this.hook.set(DOWN); const put = (kind, i) => { const p = this.piece(kind, [0, 0, 0], { r: kind === 2 ? [0, 0, Math.PI / 2] : [0, 0, 0] }); p.own = this.berth(kind, i); p.p = this.atBox(p.own); this.box.pieces.push(p); this.box.got++; };
    for (let i = 0; i < rods; i++) put(2, i); for (let i = 0; i < cubes; i++) put(3, this.box.cubes++);
  }
  // ---- one becomes ten ----
  press(p, on = true) { p.grow.goal = on ? 1.1 : 1; }
  burst(b) {
    const p = b === 1 ? this.bay[b][0] : this.bay[b].at(-1); p.grow.goal = 1.13; p.grow.v = 3; this.beat('strain', p);
    this.at(0.15, () => {
      this.bay[b] = this.bay[b].filter(x => x !== p); this.drop(p); const [x, y, z] = p.p, i0 = this.bay[b + 1].length, home = this.home(this.scraps.length); this.beat('burst', p); this.flash.set(0.9); this.flash.goal = 0; this.spot = [x, y, 1];
      this.scraps.push({ home, from: [x, y, 1.4], p: [x, y, 1.4], r: 0, t: 0 }); this.spark(x, y, b === 2 ? 9 : 16, BIG[b]);
      for (let i = 0; i < 10; i++) { const at = b === 0 ? [x, y, z + 4.5 - i] : b === 1 ? [x - 4.5 + i, y, z + 0.4] : [x, y - 4.5 + i, z + 0.4], q = this.piece(b + 1, at); q.r = [0, 0, 0]; this.bay[b + 1].push(q); const to = this.slot(b + 1, i0 + i, i0 + 10); this.go(q, to, { ms: 0.36, wait: 0.05 + i * 0.022, arc: b === 0 ? 0.4 : 1.1, rot: this.spin(b + 1, i0 + i), then: () => this.land(q, to[0]) }); }
      this.bed.v += 2.4; this.arrange(b);
    });
  }
  spark(x, y, n, [w, h]) { for (let i = 0; i < n; i++) this.bits.push({ x: x + (rnd() - 0.5) * w, y: y + (rnd() - 0.5) * h, z: 1.2, vx: (rnd() - 0.5) * 9, vy: 2 + rnd() * 8, t: 0, big: 0.6 + rnd() * 0.7 }); if (this.bits.length > 46) this.bits.splice(0, this.bits.length - 46); }
  // ---- ten become one ---- the thumb is at hand; what it has touched sticks to it, one after another
  touch(x, y) { this.loose = false; this.hand = { x, y }; }
  letGo() { this.loose = true; }                                              // the thumb is lifted: what it has still to catch is caught first, then the pile rests over its bay
  rest() { this.loose = false; if (this.hand && !this.merge) { const b = this.over; this.hand = b < 0 ? null : { x: this.L.x[b] + this.L.w[b] / 2, y: b === 3 ? 6.8 : 5.5, rest: true }; } }
  ask(p) { if (!this.want.includes(p) && !this.hold.includes(p) && this.hold.length + this.want.length < 10) this.want.push(p); }
  catch(p) { this.bay[p.kind] = this.bay[p.kind].filter(x => x !== p); p.on = false; p.m = null; p.own = null; this.hold.push(p); p.sq.v = 6; this.since = 0; this.bed.v += HEAVY[p.kind] * 0.2; this.beat('catch', this.hold.length); if (this.hold.length === 10) { this.want = []; this.merge = { t: 0, kind: p.kind }; this.beat('ten', p); } }
  freeze() { for (const p of [...this.hold]) { this.into(p.kind, p, { ms: 0.2 }); } this.hold = []; this.want = []; this.hand = null; }
  grip(i, n) {   // where the i-th piece in the hand belongs
    const k = this.over, g = 1.09 - 0.09 * (this.merge ? smooth(Math.max(0, Math.min(1, (this.merge.t - 0.12) / 0.13))) : 0), L = this.L, half = k === 2 ? 5 : k === 1 ? 5 : 0.5, h = this.hand || { x: 0, y: 0 };
    const x = Math.max(L.left + half, Math.min(L.right - half, h.x)), y = Math.max(-1, Math.min(k === 3 ? 5 : 7, h.y));
    return k === 3 ? [x, y + LIFT + i * g, 1.8] : k === 2 ? [x + (i - (n - 1) / 2) * g, y + LIFT + 3, 1.8] : [x, y + LIFT + 3, 1.8 - i * g];
  }
  fuse() {
    const k = this.merge.kind, H = this.hold, mid = [0, 1, 2].map(a => H.reduce((s, p) => s + p.p[a], 0) / 10); this.merge = null; this.hold = []; this.hand = null; H.forEach(p => this.drop(p));
    const p = this.piece(k - 1, mid, { made: true }); p.grow.set(1.14); p.grow.goal = 1; this.flash.set(1); this.flash.goal = 0; this.spot = [mid[0], mid[1], 2]; this.spark(mid[0], mid[1], 12, BIG[k - 1]); this.beat('one', p);
    this.at(0.16, () => { this.into(k - 1, p, { ms: 0.4 + (3 - k) * 0.08, arc: 2.2 }); this.arrange(k); });
  }
  // ---- lid and road ----
  shut(jam) { this.lid.goal = jam ? 0.1 : -0.05; this.lid.v = -2.5; this.stop = jam ? 0.2 : 0; this.knocked = false; }
  lift() { this.lid.goal = 1; this.knocked = true; }
  drive(by, ms = 1.5) { this.roll = { t: 0, ms, from: this.x, to: this.x + by }; this.bank.v -= 0.5; this.beat('drive'); }

  get active() { return this.plan.length > 0 || !!this.merge || !!this.roll || this.want.length > 0 || this.loose || this.pieces.some(p => p.m) || (this.lid.goal < 0.5 && !this.knocked); }
  done() { return new Promise(r => { this.waiting.push(r); if (!this.active) this.tell(); }); }
  tell() { const w = this.waiting; this.waiting = []; w.forEach(r => r()); }

  step(dt) {
    this.t += dt; let on = 0; for (const q of [...this.plan].sort((a, b) => a.t - b.t)) if (q.t <= this.t) { this.plan = this.plan.filter(x => x !== q); q.fn(); }
    on |= this.hook.step(dt) | this.sway.step(dt) | this.tip.step(dt) | this.bed.step(dt) | this.bank.step(dt) | this.win.step(dt) | this.flash.step(dt) | this.lid.step(dt);
    if (this.lid.at <= this.stop && this.lid.v < 0) { const hard = this.lid.v < -1; this.lid.at = this.stop; this.lid.v *= -0.22; if (!this.knocked) { this.knocked = true; if (hard) this.bed.v -= 7; this.beat(this.stop ? 'jam' : 'lid'); if (this.stop) this.lid.goal = 1; else this.lid.goal = 0; } }
    if (this.box && this.hook.goal === UP && this.hook.at > UP - 3) { this.box.pieces.forEach(p => this.drop(p)); this.box = null; }
    this.since += dt; if (this.want.length && this.since > 0.042 && !this.merge) this.catch(this.want.shift());
    if (this.loose && !this.want.length && this.since > 0.12) this.rest();
    if (this.merge) { this.merge.t += dt; if (this.merge.t > 0.27) this.fuse(); }
    if (this.hold.length) { on = 1; this.hold.forEach((p, i) => { const g = this.grip(i, this.hold.length), k = 1 - Math.exp(-dt * (this.merge ? 34 : 30 - i * 1.7)); let far = 0; for (let a = 0; a < 3; a++) { far += Math.abs(g[a] - p.p[a]); p.p[a] += (g[a] - p.p[a]) * k; p.r[a] *= 1 - k; } p.still = far < 0.02; }); if (!this.merge && !this.want.length && this.hold.every(p => p.still)) on = 0; }
    for (const p of this.pieces) {
      on |= p.sq.step(dt) | p.grow.step(dt); if (p.own) p.p = this.atBox(p.own);
      const m = p.m; if (!m) continue; on = 1; m.t += dt; if (m.t < 0) continue; m.from ||= [...p.p]; const k = Math.min(1, m.t / m.ms), e = smooth(k), f = m.fall ? k * k : e;
      p.p = [m.from[0] + (m.to[0] - m.from[0]) * (m.fall ? k : e), m.from[1] + (m.to[1] - m.from[1]) * f + m.arc * 4 * k * (1 - k), m.from[2] + (m.to[2] - m.from[2]) * e]; p.r = m.r0.map((r, a) => r + (m.rot[a] - r) * e); if (k === 1) { p.m = null; m.then?.(); }
    }
    for (const s of this.scraps) if (s.t < 1) { on = 1; s.t = Math.min(1, s.t + dt / 0.62); const k = s.t; s.p = [s.from[0] + (s.home[0] - s.from[0]) * k, s.from[1] + (s.home[1] - s.from[1]) * k * k + 5 * k * (1 - k), s.from[2] + (s.home[2] - s.from[2]) * k]; s.r = k * 7; if (k === 1) this.beat('scrap'); }
    for (const b of this.bits) { b.t += dt; b.vy -= 22 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } this.bits = this.bits.filter(b => b.t < 0.55); if (this.bits.length) on = 1;
    if (this.roll) { on = 1; const r = this.roll; r.t += dt; const k = Math.min(1, r.t / r.ms), d = r.to - r.from; this.x = r.from + d * (k < 0.15 ? -0.035 * Math.sin(k / 0.15 * Math.PI) : smooth((k - 0.15) / 0.85)); if (k === 1) { this.roll = null; this.bank.v += 0.55; this.bed.v -= 3; this.beat('stop'); } }
    if (this.waiting.length && !this.active) this.tell(); return !!on || this.active;
  }
  jump() { if (this.quiet) return; this.quiet = true; for (let i = 0; i < 900 && this.step(1 / 40); i++); this.quiet = false; }
}
export const top = HIGH, deep = DEEP;
