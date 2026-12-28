// How the shaft moves: weights, springs, the cage, the camera. Pure numbers, no drawing, so the 3D and the
// flat picture move alike. All lengths in floors. The maths comes from outside: this only shows what it is told.
export const X = { plate: -3.86, door: -2.84, cage: -1.2, rail: 0.12, slot: 0.68 };
export const MID = 0.45;   // the middle of a floor: where its number stands when the shaft lies down
const STEP = 0.79, PER = 5;

// where thing number i hangs on the rail, and how long its string is
export const slot = i => { const row = Math.floor(i / PER); return { x: X.slot + (i % PER) * STEP + (row % 2) * STEP / 2, len: 0.13 + row * 0.62 }; };

export class Soft {   // a value that travels to its goal like a thing with weight. w = how fast, d = 1 no swing, 0.3 swings
  constructor(at = 0, w = 6, d = 1) { this.at = this.goal = at; this.v = 0; this.w = w; this.d = d; }
  step(dt) {
    if (this.at === this.goal && !this.v) return false;
    for (let i = 0; i < 2; i++) { this.v += ((this.goal - this.at) * this.w * this.w - 2 * this.d * this.w * this.v) * dt / 2; this.at += this.v * dt / 2; }
    if (Math.abs(this.goal - this.at) < 0.0015 && Math.abs(this.v) < 0.01) { this.at = this.goal; this.v = 0; return false; } return true;
  }
  jump() { this.at = this.goal; this.v = 0; }
}

export class ShaftSim {
  constructor() {
    this.cage = { y: 3, goal: 3, v: 0, rest: true }; this.sway = new Soft(0, 13, 0.16); this.bow = new Soft(0, 15, 0.2);
    this.items = []; this.turn = new Soft(0, 3.1); this.marker = new Soft(0, 11, 0.6); this.light = new Soft(-1, 9); this.goat = { x: new Soft(-5.2, 2.2), y: 0 };
    this.floors = new Map(); this.cam = {}; this.ghost = new Soft(0, 8); this.beat = () => {}; this.drag = null; this.id = 0;
  }
  floor(n) { let f = this.floors.get(n); if (!f) this.floors.set(n, f = { lit: new Soft(0, 7), open: new Soft(0, 6.5, 0.55), minus: new Soft(0, 13, 0.7), ring: new Soft(0, 10, 0.6), sign: new Soft(0, 9, 0.4) }); return f; }

  // what must be true at the end; step() brings it about
  set(s, animate) {
    for (const k of ['b', 's']) {
      const have = this.items.filter(t => t.k === k && t.phase !== 'out'), want = s[k] || 0;
      for (let i = have.length; i < want; i++) this.items.push({ k, seal: k === 's' && !!s.sealed, id: this.id++, i, phase: 'in', t: -(i - have.length) * 0.16, a: 0, va: 0, x: 0, y: 0, dim: new Soft(0, 7), at: new Soft(i, 9) });
      for (let i = have.length - 1; i >= want; i--) { const t = have[i]; t.phase = 'out'; t.t = 0; t.vx = k === 's' ? 0.35 : 0.25; t.vy = k === 's' ? 0.6 : 0.4; if (animate) { this.beat(k === 's' ? 'unhook' : 'free', t); this.bow.v += k === 's' ? 1.5 : -1.2; } }
      this.items.filter(t => t.k === k && t.phase !== 'out').forEach((t, i) => { t.i = i; t.at.goal = i; t.dim.goal = i < (s.cancelled || 0) ? 1 : 0; });
    }
    this.want = s.cage; this.loads = [s.b || 0, s.s || 0];
    this.bow.goal = Math.max(-1, Math.min(1, ((s.b || 0) - (s.s || 0)) * 0.11));
    for (const n of s.minus || []) this.floor(n).minus.goal = 1;
    for (const [n, f] of this.floors) {
      f.minus.goal = (s.minus || []).includes(n) ? 1 : 0; f.lit.goal = [s.lit].flat().includes(n) ? 1 : 0; f.ring.goal = s.chalk === n ? 1 : 0;
    }
    if (s.lit !== undefined && s.lit !== null) for (const n of [s.lit].flat()) this.floor(n).lit.goal = 1;
    if (s.chalk !== undefined && s.chalk !== null) this.floor(s.chalk).ring.goal = 1;
    this.openAt = s.open ? s.cage : null; for (const [n, f] of this.floors) if (n !== this.openAt) f.open.goal = 0;
    this.turn.goal = s.turned ? 1 : 0; if (s.marker !== undefined) this.marker.goal = s.marker; if (s.light !== undefined && s.light !== null) this.light.goal = s.light; else this.light.goal = -1;
    if (s.goat !== undefined && s.goat !== null) { if (this.goat.y !== s.goat) { this.goat.x.at = -5.2; this.goat.y = s.goat; } this.goat.x.goal = -2.92; } else this.goat.x.goal = -5.2;
    if (!animate) this.jump();
  }
  jump() {
    this.items = this.items.filter(t => t.phase !== 'out'); for (const t of this.items) { t.phase = 'on'; t.a = t.va = 0; t.dim.jump(); t.at.jump(); }
    const c = this.cage; c.y = c.goal = this.want ?? c.y; c.v = 0; c.rest = true; if (this.openAt !== null && this.openAt !== undefined) this.floor(this.openAt).open.goal = 1;
    for (const o of [this.sway, this.bow, this.turn, this.marker, this.light, this.goat.x, ...Object.values(this.cam)]) o.jump();
    for (const f of this.floors.values()) for (const k in f) f[k].jump();
  }
  look(shot, now) { for (const [k, v] of Object.entries({ x0: shot.box[0], y0: shot.box[1], x1: shot.box[2], y1: shot.box[3], yaw: shot.yaw || 0, pitch: shot.pitch || 0, fov: shot.fov || 18 })) { const s = this.cam[k] ||= new Soft(v, 6.5); s.goal = v; if (now) s.jump(); } }
  get aim() { const c = this.cam; return { box: [c.x0.goal, c.y0.goal, c.x1.goal, c.y1.goal], yaw: c.yaw.goal, pitch: c.pitch.goal, fov: c.fov.goal }; }   // where the camera is going
  get shot() { const c = this.cam; return { box: [c.x0.at, c.y0.at, c.x1.at, c.y1.at], yaw: c.yaw.at, pitch: c.pitch.at, fov: c.fov.at }; }

  railY(x) { const k = Math.max(0, (x - X.rail) / 4.2); return 0.52 + this.bow.at * 0.34 * k ** 1.5; }   // a bar held at one end bends
  // the knot of a thing (where it is tied), beside the cage, in floors
  knot(t) { const s0 = slot(Math.floor(t.at.at)), s1 = slot(Math.ceil(t.at.at)), k = t.at.at % 1, x = s0.x + (s1.x - s0.x) * k, len = s0.len + (s1.len - s0.len) * k, up = t.k === 'b' ? 1 : -1; return { x: x + Math.sin(t.a) * len, y: this.railY(x) + up * Math.cos(t.a) * len, hx: x, hy: this.railY(x), len }; }

  step(dt) {
    let on = false; const c = this.cage;
    // things
    for (const t of this.items) {
      t.t += dt; on = t.at.step(dt) || on; on = t.dim.step(dt) || on; const s = this.knot({ ...t, a: 0 }), up = t.k === 'b';
      if (t.phase === 'in') {
        on = true; const k = Math.max(0, Math.min(1, t.t / 0.36)), e = 1 - (1 - k) ** 2; t.hide = t.t < 0;
        t.x = s.x + (1 - e) * (up ? 1.5 : 2.3); t.y = s.y + (up ? -(1 - k) * 2.2 : (1 - e) * 1.2 + Math.sin(k * Math.PI) * 0.35); t.r = (1 - k) * (up ? 0.3 : -0.5);
        if (k === 1) { t.phase = 'on'; t.a = 0; t.va = up ? 1.6 : -2.4; this.bow.v += up ? 2.2 : -3.4; this.items.forEach(o => { if (o !== t && o.phase === 'on') o.va += (o.x > t.x ? 1 : -1) * 0.7; }); this.beat(up ? 'tie' : 'hang', t); }
      } else if (t.phase === 'out') {
        on = true; t.vy += (up ? 7 : -15) * dt; if (up) t.vy = Math.min(t.vy, 4.2); t.x += (t.vx + (up ? Math.sin(t.t * 7) * 0.4 : 0)) * dt; t.y += t.vy * dt; t.r = (t.r || 0) + (up ? Math.cos(t.t * 7) * 0.8 : -2.6) * dt; if (Math.abs(t.y) > 9) t.gone = true;
      } else {
        const g = 46 / (t.wob || (t.wob = 0.9 + (t.id % 3) * 0.12)), pull = -c.a * 0.05 || 0; t.va += (-t.a * g - t.va * 1.7 + pull * Math.sin(t.id * 2.1)) * dt; t.a += t.va * dt; if (Math.abs(t.a) > 0.003 || Math.abs(t.va) > 0.02) on = true; else t.a = t.va = 0;
        const n = this.knot(t); t.x = n.x; t.y = n.y; t.r = up ? -t.a * 0.7 : t.a * 0.7;
      }
    }
    if (this.items.some(t => t.gone)) this.items = this.items.filter(t => !t.gone);
    // the cage moves only when a thing has really landed on the rail, or has let go
    const flying = this.items.filter(t => t.phase === 'in'); c.goal = (this.want ?? 0) + flying.filter(t => t.k === 's').length - flying.filter(t => t.k === 'b').length;
    const d = c.goal - c.y, before = c.v;
    if (Math.abs(d) > 0.004 || Math.abs(c.v) > 0.1) {
      if (c.rest) { c.rest = false; this.sway.v += -Math.sign(d) * 1.1; this.beat('start', d); }
      on = true; const top = 2.5 + Math.min(2, Math.abs(d) * 0.25), vd = Math.sign(d) * Math.min(top, Math.sqrt(18 * Math.abs(d))), was = c.y;
      c.v += Math.max(-24 * dt, Math.min(24 * dt, vd - c.v)); c.y += c.v * dt;
      if (Math.floor(c.y + 1e-4) !== Math.floor(was + 1e-4) && Math.abs(d) > 0.3) this.beat('floor', Math.round(c.y));
      if (Math.sign(c.goal - c.y) !== Math.sign(d) && Math.abs(c.v) < 1.6) { c.y = c.goal; c.v = 0; }
    } else if (!c.rest) { c.y = c.goal; c.v = 0; if (!flying.length) { c.rest = true; this.sway.v += Math.sign(before || d) * 1.6; this.items.forEach(t => { t.va += (t.id % 2 ? 1 : -1) * 0.8; }); this.beat('stop', c.goal); if (this.openAt === c.goal) this.floor(c.goal).open.goal = 1; } }
    else if (this.openAt === c.y && this.floor(c.y).open.goal !== 1) { this.floor(c.y).open.goal = 1; this.beat('door', c.y); }
    c.a = (c.v - before) / Math.max(dt, 0.001);
    for (const o of [this.sway, this.bow, this.marker, this.light, this.goat.x, this.ghost]) on = o.step(dt) || on;
    if (!this.drag) on = this.turn.step(dt) || on;
    for (const f of this.floors.values()) for (const k in f) on = f[k].step(dt) || on;
    this.busy = !c.rest || this.items.some(t => t.phase === 'in') || [this.turn, this.marker, this.light].some(o => o.at !== o.goal); for (const o of Object.values(this.cam)) on = o.step(dt) || on;   // busy = still happening; swinging to rest and the camera do not count
    return on;
  }
}
// upright shaft → lying down: the same place in the world while the shaft turns by k (0..1)
export const lie = (x, y, k) => { const a = -k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
export const mixn = (a, b, k) => a + (b - a) * k;
export const lampAt = (n, k) => [mixn(X.door, X.cage, k), mixn(n + 0.9, n + MID, k)];     // before turning
export const LOW = 1.62;   // when the shaft lies down, the numbers stand this far under the middle line
export const plateAt = (n, k) => [mixn(X.plate, LOW, k), n + MID];
