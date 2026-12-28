// How The Cage moves: hands, weights, the brake, the ride, the camera. Pure numbers; 3D and flat both draw this.
// Lengths in floors. It never works out where the cage must go: index.js tells it, from cage-rules.js.
import { ShaftSim, Soft, X, slot } from '../../models/shaft-sim.js';
export { X, MID, Soft } from '../../models/shaft-sim.js';
export const isUp = k => k === 'b' || k === 'bunch3';
const LONG = { bag5: 0.1, big: 0.06, bunch3: 0.02 }, SNAP = 0.62;             // how far a string stretches before the knot gives

export class CageSim extends ShaftSim {
  constructor(from) {
    super(); this.base = from; this.cage.y = from; this.strain = new Soft(0, 17, 0.2); this.win = new Soft(0, 3.2, 1); this.items = []; this.hooks = [];
    this.ride = null; this.after = null; this.want = from; this.show = { door: null, t: 0 }; this.turn.at = this.turn.goal = 0; this.v = 0;
  }
  // ---- things on the rail ----
  place(up, prefer) { const used = new Set(this.items.filter(t => isUp(t.k) === up && t.slot >= 0 && t.phase !== 'out').map(t => t.slot)); if (prefer >= 0 && !used.has(prefer)) return prefer; let i = 0; while (used.has(i)) i++; return i; }
  // from: where in the world it starts (page → world), v: how fast it was thrown
  add(kind, { from, still, slot: at, v = [0, 0], wait = 0 } = {}) {
    const kinds = kind === 'pair' ? ['b', 's'] : [kind], made = []; let col = at;
    for (const [n, k] of kinds.entries()) {
      const up = isUp(k), t = { k, id: this.id++, slot: this.place(up, col), phase: still ? 'on' : 'fly', t: -wait, a: 0, va: 0, x: 0, y: 0, r: 0, pulse: 0, size: 1, lag: 0, dim: { at: 0 } }; col = t.slot;
      this.hooks = this.hooks.filter(h => !(isUp(h.k) === up && h.slot === t.slot));
      if (from) { t.x0 = from[0] + (kinds.length > 1 ? (n ? 0.12 : -0.12) : 0); t.y0 = from[1] - this.cage.y + (kinds.length > 1 ? (n ? -0.2 : 0.2) : 0); } else { t.x0 = 2.4; t.y0 = up ? -3 : -3.4; }
      const kn = this.knot(t); t.ms = still ? 0 : Math.min(0.4, 0.17 + 0.035 * Math.hypot(kn.x - t.x0, kn.y - t.y0)); t.throw = v; this.items.push(t); made.push(t);
    }
    if (made[1]) { made[0].mate = made[1]; made[1].mate = made[0]; } return made;
  }
  knot(t) { const s = slot(t.slot), up = isUp(t.k) ? 1 : -1, len = s.len + (LONG[t.k] || 0), hy = this.railY(s.x); return { x: s.x + Math.sin(t.a) * len, y: hy + up * Math.cos(t.a) * len, hx: s.x, hy, len }; }
  middle(t) { return [t.x, this.cage.y + t.y + (isUp(t.k) ? 0.4 : -0.34)]; }   // the middle of a thing, in the world
  hold(t, w) { t.phase = 'held'; t.slot = -1; t.to = w; t.vx = t.vy = 0; }
  grab(t, w) { t.grab = w; t.size = 1.1; }
  // the learner pulls: the string stretches, the rail follows a little; true when the knot gives
  tug(t, w) { t.grab = w; const k = this.knot({ ...t, a: 0 }), d = Math.hypot(w[0] - k.x, w[1] - this.cage.y - k.y - (isUp(t.k) ? 0.4 : -0.34)); return d > SNAP; }
  letGo(t) { if (t.grab) { t.va += (t.x - this.knot({ ...t, a: 0 }).x) * 9; this.bow.v += (t.y - this.knot({ ...t, a: 0 }).y) * 6; } t.grab = null; t.size = 1; }
  unhook(t) {   // off the rail: an empty string stays until the ride is over, so that you can see what is missing
    const up = isUp(t.k); if (t.slot >= 0) this.hooks.push({ k: t.k, slot: t.slot, a: t.a, va: (up ? 1 : -1) * 5, pulse: 0 }); if (t.mate) t.mate.mate = null; t.mate = null; t.grab = null; t.size = 1;
    this.bow.v += up ? -2.6 : 3.2; this.kick(up ? -1 : 1, 0.8); this.beat(up ? 'free' : 'unhook', t);
  }
  drop(t, v = [0, 0]) { const up = isUp(t.k); if (t.phase === 'out') return; if (t.phase !== 'held') { t.vx = 0.5; t.vy = up ? 0.6 : 1.1; } else { t.vx = v[0]; t.vy = v[1]; } t.phase = 'out'; t.slot = -1; t.t = 0; t.grab = null; }
  remove(t) { this.items = this.items.filter(x => x !== t); }
  // ---- the brake is on: the rope takes the load, the cage strains but stays ----
  load(net, want) { this.net = net; this.want = want; this.bow.goal = Math.max(-1, Math.min(1, net * 0.11)); this.pull(); }
  pull() { if (!this.ride) this.strain.goal = Math.max(-0.15, Math.min(0.15, (this.want - this.base) * 0.034)); }
  kick(dir, k = 1) { if (this.ride) return; this.strain.v += dir * 1.5 * k; this.sway.v += dir * 1.5 * k; }
  // ---- the ride ---- due: the things (or empty strings) that each pay for one floor, in order
  go(to, due = []) { return new Promise(done => { this.ride = { from: this.base, to, due, t: 0, phase: 'lean', dir: Math.sign(to - this.base), v: 0, n: 0, done }; this.strain.goal = 0; this.beat('start', to - this.base); this.sway.v -= Math.sign(to - this.base) * 1.6; }); }
  // the camera goes up to a door and whatever is behind it comes out
  reveal(door) { this.show = { door, t: 0 }; }
  back() { this.show = { door: null, t: 0 }; }

  jump() {   // calm mode, or a jump to a state: everything at its end at once
    this.items = this.items.filter(t => t.phase !== 'out'); for (const t of this.items) { if (t.phase === 'fly') t.phase = 'on'; t.a = t.va = 0; t.size = 1; t.pulse = 0; if (t.phase === 'on') { const n = this.knot(t); t.x = n.x; t.y = n.y; t.r = 0; } }
    const r = this.ride; if (r) { this.base = r.to; this.ride = null; this.hooks = []; this.floor(r.to).open.goal = 1; }
    for (const o of [this.strain, this.sway, this.bow, this.win, ...Object.values(this.cam)]) o.jump(); for (const f of this.floors.values()) for (const k in f) f[k].jump();
    this.cage.y = this.base + this.strain.at; if (this.show.door !== null) this.show.t = 9; if (r) r.done();
  }
  step(dt) {
    let on = false; const hz = dt * 60;
    for (const t of this.items) {
      const up = isUp(t.k); t.pulse *= 0.9 ** hz; if (t.pulse > 0.01) on = true; else t.pulse = 0;
      if (t.phase === 'fly') {
        on = true; t.t += dt; const k = Math.max(0, Math.min(1, t.t / t.ms)), e = 1 - (1 - k) ** 2, n = this.knot({ ...t, a: 0 }); t.hide = t.t < 0;
        t.x = t.x0 + (n.x - t.x0) * e; t.y = t.y0 + (n.y - t.y0) * e + Math.sin(k * Math.PI) * (up ? 0.12 : 0.34); t.r = (1 - k) * (up ? 0.25 : -0.45);
        if (k === 1) { t.phase = 'on'; t.a = 0; t.va = up ? 2.2 : -3; this.bow.v += up ? 3 : -4.2; this.kick(up ? 1 : -1, up ? 0.8 : 1.1); for (const o of this.items) if (o !== t && o.phase === 'on') o.va += Math.sign(o.x - t.x || 1) * 0.9 / (1 + Math.abs(o.x - t.x)); this.beat(up ? 'tie' : 'hang', t); }
      } else if (t.phase === 'held') {
        on = true; const px = t.x, py = t.y, f = 1 - Math.exp(-dt * 26); t.x += (t.to[0] - t.x) * f; t.y += (t.to[1] - (up ? 0.4 : -0.34) - this.cage.y - t.y) * f; t.vx = (t.x - px) / dt; t.vy = (t.y - py) / dt; t.r += (Math.max(-0.7, Math.min(0.7, -t.vx * 0.09)) - t.r) * f * 0.6; t.size += (1.12 - t.size) * f;
      } else if (t.phase === 'out') {
        on = true; t.t += dt; t.vy += (up ? 8 : -19) * dt; if (up) t.vy = Math.min(t.vy, 3.8); t.x += (t.vx + (up ? Math.sin(t.t * 6) * 0.5 : 0)) * dt; t.y += t.vy * dt; t.r += (up ? Math.cos(t.t * 6) * 0.7 : -2.4) * dt; t.size += (1 - t.size) * 0.2; if (Math.abs(t.y) > 10) t.gone = true;
      } else if (t.grab) {
        on = true; const n = this.knot({ ...t, a: 0 }), dx = t.grab[0] - n.x, dy = t.grab[1] - this.cage.y - n.y - (up ? 0.4 : -0.34), d = Math.hypot(dx, dy) || 1, s = Math.min(0.42, d * 0.62) / d, f = 1 - Math.exp(-dt * 30);
        t.x += (n.x + dx * s - t.x) * f; t.y += (n.y + dy * s - t.y) * f; t.r = -dx * s * 0.8; t.a = Math.atan2(t.x - n.hx, Math.abs(t.y - n.hy) || 0.1); this.bow.at += (this.bow.goal + dy * s * 0.5 - this.bow.at) * f * 0.5;
      } else {
        const g = 46 / (0.9 + (t.id % 3) * 0.12); t.va += (-t.a * g - t.va * 1.5) * dt; t.a += t.va * dt; if (Math.abs(t.a) > 0.003 || Math.abs(t.va) > 0.02) on = true; else t.a = t.va = 0;
        const n = this.knot(t), lag = up ? -Math.max(0, this.v) * 0.035 - Math.min(0, this.v) * 0.012 : 0; t.lag += (lag - t.lag) * Math.min(1, dt * 10); t.x = n.x; t.y = n.y + t.lag; t.r = up ? -t.a * 0.7 : t.a * 0.7; if (t.size !== 1) { t.size += (1 - t.size) * Math.min(1, dt * 16); if (Math.abs(t.size - 1) < 0.005) t.size = 1; }
      }
    }
    if (this.items.some(t => t.gone)) this.items = this.items.filter(t => !t.gone);
    for (const h of this.hooks) { h.pulse *= 0.9 ** hz; h.va += (-h.a * 60 - h.va * 2.2) * dt; h.a += h.va * dt; if (Math.abs(h.va) > 0.03 || h.pulse > 0.01) on = true; }

    const r = this.ride; this.v = 0;
    if (r) {
      on = true; r.t += dt;
      if (r.phase === 'lean') { const k = Math.min(1, r.t / 0.2); r.off = -r.dir * 0.085 * Math.sin(k * Math.PI * 0.5); this.base = r.from + r.off; if (k === 1) { r.phase = r.dir ? 'run' : 'stop'; r.t = 0; if (!r.dir) { this.strain.v += 1.2; this.sway.v += 1.8; } } }
      else if (r.phase === 'run') {
        const d = r.to - this.base, top = 2.7 + 0.32 * Math.abs(r.to - r.from), vd = r.dir * Math.min(top, Math.sqrt(26 * Math.abs(d)) + 0.25), was = this.base; r.v += Math.max(-26 * dt, Math.min(17 * dt, (vd - r.v) * r.dir)) * r.dir; this.base += r.v * dt; this.v = r.v;
        const passed = Math.min(Math.floor((this.base - r.from) * r.dir + 0.04), Math.abs(r.to - r.from)); while (r.n < passed) { r.n++; const o = r.due[r.n - 1]; if (o) { o.pulse = 1; if (o.a !== undefined) o.va += 1.4; } const f = r.from + r.dir * r.n; if (r.n < Math.abs(r.to - r.from)) { this.floor(f).lit.v += 7; this.beat('floor', r.n); } }
        if (this.items.length && Math.random() < 0.2 * hz) this.items[Math.floor(Math.random() * this.items.length)].va += (Math.random() - 0.5) * 1.6;
        if ((r.to - this.base) * r.dir <= 0.004 || Math.abs(r.to - was) < 0.01) { this.base = r.to; r.phase = 'stop'; r.t = 0; this.strain.v += r.dir * 2.1; this.sway.v += r.dir * 2.8; this.bow.v -= r.dir * 3.2; this.items.forEach(t => { t.va += (t.id % 2 ? 1 : -1) * 1.7; }); const o = r.due[r.n]; if (r.n < Math.abs(r.to - r.from) && o) o.pulse = 1; this.beat('stop', r.to); }
      } else if (r.phase === 'stop' && r.t > 0.36) { this.floor(r.to).open.goal = 1; this.beat('door', r.to); r.phase = 'open'; r.t = 0; } else if (r.phase === 'open' && r.t > 0.2) { this.ride = null; this.hooks = []; this.pull(); r.done(); }
    }
    if (this.show.door !== null) { this.show.t += dt; if (this.show.t < 4) on = true; }
    for (const o of [this.strain, this.sway, this.bow, this.win]) on = o.step(dt) || on;
    for (const f of this.floors.values()) for (const k in f) on = f[k].step(dt) || on;
    for (const o of Object.values(this.cam)) on = o.step(dt) || on;
    this.cage.y = this.base + this.strain.at; return on;
  }
}
