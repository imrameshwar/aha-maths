// How Goat Bridge moves: planks, the dial, bolts, the saw and Baaki. Pure numbers in metres; 3D and flat both draw this.
// It never decides whether a bridge is right: index.js tells it, from goat-rules.js.
import { Soft } from '../../models/shaft-sim.js';
import { T } from '../../models/bridge.js';
export { T };
export const HOME = -0.33, HOOF = 0.13, ISLAND = 0.44, SIZE = 0.5;       // where she waits; front hooves ahead of her middle; ground between two gaps
export const smooth = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3, land = k => { const q = 1 - k; return 1 - q * q * q * Math.cos(k * 9); };

const both = (a, b = a) => ({ fl: [0, 0, a], fr: [0, 0, a], bl: [0, 0, b], br: [0, 0, b] });
const stride = a => ({ fl: [0, 0, a], br: [0, 0, a], fr: [0, 0, -a], bl: [0, 0, -a], neck: [0, 0, -Math.abs(a) * 0.3], head: [0, 0, a * 0.12] });
export const POSE = {
  stand: {}, a: stride(0.4), b: stride(-0.4),
  lift: { fr: [0, 0, 0.85], neck: [0, 0, -0.75], head: [0, 0, -0.3], body: [0, 0, 0.03] }, tap: { fr: [0, 0, 0.3], neck: [0, 0, -0.85], head: [0, 0, -0.35], body: [0, 0, -0.03] },
  down: { neck: [0, 0, -1.2], head: [0, 0, -0.55], body: [0, 0, -0.09], ...both(0.09, 0.09) },
  glance: { neck: [0, 0, 0.12], head: [0, -0.35, 0.12], earL: [-0.4, 0, 0], earR: [0.4, 0, 0] },
  sit: { body: [0, 0, 0.95, -0.23, -0.27], neck: [0, 0, -0.77], head: [0, -0.5, -0.12], fl: [0, 0, -0.52], fr: [0, 0, -0.48], bl: [0, 0, 0.42], br: [0, 0, 0.46], tail: [0, 0, -1.2] },
  queen: { body: [0, 0, 0.13, 0, 0.005], neck: [0, 0, 0.26], head: [0, 0, 0.2], fl: [0, 0, 0.62], fr: [0, 0, -0.13], bl: [0, 0, -0.13], br: [0, 0, -0.13], tail: [0, 0, 0.6] },
  hop: { body: [0, 0, 0.1, 0, 0.03], neck: [0, 0, 0.2], head: [0, 0, 0.15], ...both(0.35, -0.25), earL: [-0.7, 0, 0], earR: [0.7, 0, 0] },
  low: { body: [0, 0, 0.02], neck: [0, 0, -1.28], head: [0, 0, -0.12] }, chew: { neck: [0, 0, -1.2], head: [0, 0, -0.1], jaw: [0, 0, -0.32] }, munch: { jaw: [0, 0, -0.28] },
};
const NAMES = ['body', 'neck', 'head', 'earL', 'earR', 'jaw', 'fl', 'fr', 'bl', 'br', 'tail'];
const full = p => Object.fromEntries(NAMES.map(n => [n, [0, 1, 2, 3, 4, 5].map(i => p[n]?.[i] || 0)]));

export class GoatSim {
  constructor(lens) {   // lens: how long each gap is
    let x = 0; this.gaps = lens.map(len => { const g = { x, len, end: x + len, cut: new Soft(2, 21, 0.5), tilt: new Soft(0, 15, 0.34), dip: new Soft(0, 24, 0.24), spark: 0, group: 0, on: new Soft(1, 9) }; x += len + ISLAND; return g; });
    this.last = this.gaps.at(-1).end; this.now = 0; this.planks = []; this.bits = []; this.rings = []; this.segs = []; this.id = 0; this.calm = false; this.beat = () => {};
    this.goat = { x: HOME, y: 0, turn: new Soft(-0.36, 11, 0.75), pose: full({}), gaze: new Soft(0, 9, 0.8), lean: 0, hop: 0, name: 'stand' }; this.pid = this.wid = 0; this.foot = 1;
    this.lamp = new Soft(0, 3.2, 1); this.stay = Math.min(0.44, 1.3 - this.last); this.pakka = new Soft(this.last + Math.max(0.3, this.stay), 7, 0.8); this.cam = {}; this.saw = null; this.meal = Promise.resolve(); this.steps = [];
  }
  // ---- time: seg(ms, fn) runs fn(0…1) and keeps its promise ----
  seg(ms, fn, e = smooth) { if (this.calm) { fn(1); return Promise.resolve(); } return new Promise(done => this.segs.push({ ms: ms / 1000, t: 0, fn, e, done })); }
  rest(ms) { return this.seg(ms, () => {}); }
  look(box, now) { ['x0', 'y0', 'x1', 'y1'].forEach((k, i) => { const c = this.cam[k] ||= new Soft(box[i], 5.2, 1); c.goal = box[i]; if (now) c.jump(); }); }
  get box() { return ['x0', 'y0', 'x1', 'y1'].map(k => this.cam[k].at); }

  // ---- planks ---- x = left end of the plank in the world, y = height of its top above the deck
  on(g) { return this.planks.filter(p => p.g === g && p.phase !== 'out' && p.phase !== 'held').sort((a, b) => a.order - b.order); }
  length(g) { return this.on(g).reduce((s, p) => s + p.len, 0); }
  add(key, len, { g = this.now, at, from, still, order, col = 0 } = {}) {
    const p = { id: this.id++, key, len, g, col, order: order ?? this.on(g).length, x: new Soft(0, 19, 0.62), y: 0, r: 0, size: 1, phase: still ? 'on' : at ? 'held' : 'fly', t: 0, bolts: [], cold: new Soft(0, 12, 0.7), to: at, hit: 0 };
    this.planks.push(p); if (at) { p.x.at = p.x.goal = at[0] - len / 2; p.y = at[1]; } this.lay(g); if (still) p.x.jump(); else if (!at) this.fly(p, from || [p.x.goal + len / 2, -0.9]); if (still) this.weigh(g); return p;
  }
  lay(g) { let x = this.gaps[g].x; for (const p of this.on(g)) { p.x.goal = x; x += p.len; } }
  fly(p, from) { p.phase = 'fly'; p.t = 0; p.from = from ? [from[0] - p.len / 2, from[1]] : [p.x.at, p.y]; const d = Math.hypot(p.from[0] - p.x.goal, p.from[1]); p.ms = Math.min(0.36, 0.13 + 0.16 * d); p.r0 = p.r || (p.id % 2 ? 0.16 : -0.13); p.x.at = p.from[0]; p.y = p.from[1]; this.lay(p.g); }
  weigh(g) { const G = this.gaps[g], over = this.on(g).filter(p => p.phase === 'on').reduce((s, p) => s + p.len, 0) - G.len; G.tilt.goal = over > 0.0009 ? T / G.len : 0; }
  hold(p, w) { p.phase = 'held'; p.to = w; p.bolts = []; this.lay(p.g); this.weigh(p.g); }
  away(p, to) { p.phase = 'out'; p.how = 'home'; p.t = 0; p.from = [p.x.at, p.y]; p.end = to || [p.x.at + p.len / 2, -1]; p.bolts = []; this.lay(p.g); this.weigh(p.g); }
  drown(p) { p.phase = 'out'; p.how = 'fall'; p.t = 0; p.vy = 0; p.vr = (p.x.at + p.len / 2 < this.gaps[p.g].x + this.gaps[p.g].len / 2 ? 1 : -1) * 1.6; p.bolts = []; this.lay(p.g); this.weigh(p.g); }
  dust(x, y, n, col, { up = 0.5, wide = 0.5, size = 0.013 } = {}) { if (this.calm) return; for (let i = 0; i < n && this.bits.length < 60; i++) this.bits.push({ x: x + (Math.random() - 0.5) * 0.02, y, z: 0.2 + Math.random() * 0.05, vx: (Math.random() - 0.5) * wide, vy: up * (0.3 + Math.random() * 0.9), r: Math.random() * 6, s: size * (0.6 + Math.random() * 0.9), t: 0, col }); }
  // the equal pieces of a plank under the dial as it stands now: how many whole ones, what is left over, where the saw lines are
  divide(p) { const G = this.gaps[p.g], c = Math.max(1, G.cut.at), whole = Math.floor(p.len * c + 0.02), left = p.len - whole / c; return { c, whole, left: left < 0.0016 ? 0 : left }; }
  turn(g, cut, quiet) { const G = this.gaps[g]; if (G.cut.goal === cut) return; G.cut.goal = cut; if (quiet) return G.cut.jump(); G.spark = 1; for (const p of this.on(g)) { const { whole, c } = this.divide(p); for (let k = 1; k <= Math.min(whole, 5); k++) if (k / c < p.len) this.dust(p.x.at + k / c, -T, 1, '#edcf9b', { up: -0.1, wide: 0.12, size: 0.008 }); } }
  cold(p, is) { p.cold.goal = is ? 1 : 0; }

  // ---- bolts ---- one for each piece, from the left. n = how many to drive, all of them unless they run out
  async bolt(g, cut, { most = 999, onone } = {}) {
    const list = this.on(g).flatMap(p => Array.from({ length: Math.round(p.len * cut) }, (_, i) => [p, (i + 0.5) / cut])), pace = Math.min(90, 1150 / list.length); let n = 0;
    for (const [p, x] of list) { if (n >= most) break; n++; const b = { x, k: 0, r: Math.min(0.026, 0.3 / cut), pop: 0 }; p.bolts.push(b); const nth = n; this.seg(pace + 70, k => { b.k = k; }, k => k * k).then(() => { b.k = 1; this.gaps[g].dip.v -= 0.32; onone?.(nth); this.beat('bolt', { n: nth, of: list.length }); }); await this.rest(pace); }
    await this.rest(120); return n;
  }
  async skid(p, at) { const b = { x: at, k: 0, r: 0.022, pop: 0 }; p.bolts.push(b); await this.seg(170, k => { b.k = k * 0.8; }, k => k * k); this.beat('skid'); this.gaps[p.g].dip.v -= 0.4; this.dust(p.x.at + at, -T / 2, 5, '#ffd28a', { up: 0.7, wide: 1 }); await this.seg(330, k => { b.k = 0.8 - k * 0.7; b.pop = k; }, k => k); p.bolts = p.bolts.filter(x => x !== b); }
  unbolt(g) { let any = false; for (const p of this.on(g)) for (const b of p.bolts) { any = true; b.pop ||= 0.01; } if (this.calm) this.on(g).forEach(p => { p.bolts = []; }); return any; }

  // ---- the saw: the last piece comes off and is thrown to Baaki ----
  async sever(p, piece) {
    const x = p.len - piece; this.saw = { x: p.x.at + x, k: 0, p }; this.beat('saw'); await this.seg(430, k => { if (this.saw) this.saw.k = k; if (Math.random() < 0.5) this.dust(p.x.at + x, -T * k, 1, '#edcf9b', { up: 0.3, wide: 0.5, size: 0.009 }); }, k => k); this.saw = null;
    const bit = { id: this.id++, key: 'bit', len: piece, g: p.g, col: p.col, x: new Soft(p.x.at + x, 19), y: (p.x.at + x - this.gaps[p.g].x) * this.gaps[p.g].tilt.at, r: 0, size: 1, phase: 'bit', t: 0, bolts: [], cold: new Soft(0), order: 99, hit: 0 };
    p.len = x; this.planks.push(bit); this.weigh(p.g); this.beat('off'); return bit;
  }
  feed(bit) {   // she eats one after another, however fast the saw is
    const from = [bit.x.at, bit.y]; this.seg(430, k => { bit.x.at = bit.x.goal = from[0] + (-0.1 - from[0]) * k; bit.y = from[1] + (T * 0.5 - from[1]) * k + Math.sin(k * Math.PI) * 0.42; bit.r = k * Math.PI * 2; }, k => k).then(() => { bit.r = 0; this.beat('drop'); });
    return this.meal = this.meal.then(async () => {
      await this.rest(300); await this.pose(POSE.low, 210); for (let i = 0; i < 2; i++) { await this.pose(POSE.chew, 85); if (i === 0) this.beat('crunch'); this.dust(-0.06, 0.05, 4, '#edcf9b', { up: 0.8, wide: 0.7, size: 0.01 }); bit.size = i ? 0 : 0.6; await this.pose(POSE.low, 85); }
      this.planks = this.planks.filter(p => p !== bit); await this.pose(POSE.stand, 260); for (let i = 0; i < 2; i++) { await this.pose(POSE.munch, 90); await this.pose(POSE.stand, 90); }
    });
  }

  // ---- Baaki ----
  pose(key, ms, e = smooth) { const id = ++this.pid, from = this.goat.pose, to = full(key); this.goat.name = Object.keys(POSE).find(k => POSE[k] === key); return this.seg(ms, k => { if (id !== this.pid) return; this.goat.pose = Object.fromEntries(NAMES.map(n => [n, to[n].map((v, i) => from[n][i] + (v - from[n][i]) * k)])); }, e); }
  ground(x) { for (const [i, G] of this.gaps.entries()) if (x > G.x && x < G.x + this.length(i)) return (x - G.x) * G.tilt.at + G.dip.at * 0.6; return 0; }
  async step(x, ms, beat) { const from = this.goat.x, id = this.wid; this.foot *= -1; this.pose(this.foot > 0 ? POSE.a : POSE.b, ms, k => k); await this.seg(ms, k => { if (id !== this.wid) return; this.goat.x = from + (x - from) * k; this.goat.hop = Math.sin(k * Math.PI) * 0.022; }, k => k); if (beat && id === this.wid) beat(); }
  // she tests with one hoof, then takes one step for each piece. counts = pieces of each plank; r = −1 short, 0 right, 1 long
  async cross(g, { counts, cut, r, onstep }) {
    const G = this.gaps[g], n = counts.reduce((a, b) => a + b, 0), L = n / cut, id = ++this.wid; this.goat.gaze.goal = 0; this.goat.turn.goal = -0.36; const start = G.x - HOOF - 0.05;
    const far = Math.abs(start - this.goat.x), m = Math.max(1, Math.round(far / 0.16)); for (let i = 1, a = this.goat.x; i <= m; i++) await this.step(a + (start - a) * i / m, 125, () => this.beat('walk'));
    await this.pose(POSE.lift, 150); await this.pose(POSE.tap, 90); this.beat('test'); G.dip.v -= 0.55; await this.rest(130);
    const pace = Math.max(60, Math.min(215, 1650 / n)), many = Math.ceil(n * 62 / 1650); let i = 0;
    for (const [q, c] of counts.entries()) {
      for (let k = 0; k < c; k++) { i++; onstep?.(i); if (i % many === 0 || i === n) await this.step(G.x + (i - 0.5) / cut - HOOF, pace, () => { G.dip.v -= 0.3; this.beat('piece', { i, n }); this.lit = { g, i, k: 1 }; }); }
      if (n <= 12 && q < counts.length - 1) await this.rest(pace * 0.5);
    }
    if (id !== this.wid) return;
    if (r === 0) { if (G.end === this.last) this.pakka.goal = this.last + 0.66; await this.step(G.end + 0.02 - HOOF + 0.05, 170, () => this.beat('stone')); await this.step(G.end + 0.15, 200, () => this.beat('walk')); await this.pose(POSE.stand, 140); return; }
    if (r < 0) {
      await this.step(G.x + L - HOOF - 0.035, 150); await this.pose(POSE.down, 300); this.beat('peer'); this.dust(G.x + L, -T, 2, '#8fa0b0', { up: -0.1, wide: 0.1 }); await this.rest(330);
      await this.pose(POSE.glance, 260); this.beat('glance'); await this.rest(280); this.beat('sit'); await this.pose(POSE.sit, 420, land); this.dust(this.goat.x - 0.1, 0.01, 5, '#cdbfa6', { up: 0.35, wide: 0.7 }); return;
    }
    await this.step(G.x + L - HOOF - 0.05, 190); await this.pose(POSE.stand, 120); this.goat.turn.goal = -0.95; this.beat('queen'); await this.pose(POSE.queen, 460, land);
  }
  async home(quick) { this.pakka.goal = this.last + Math.max(0.3, this.stay);   // back to her own side, at a trot
    const id = ++this.wid, from = this.goat.x; this.goat.gaze.goal = 0; if (Math.abs(from - HOME) < 0.02 || quick) { this.goat.x = HOME; this.goat.hop = 0; this.goat.turn.goal = -0.36; if (this.goat.name !== 'stand') this.pose(POSE.stand, 180); return; }
    this.goat.turn.goal = -2.8; const m = Math.max(2, Math.round((from - HOME) / 0.24)); for (let i = 1; i <= m; i++) { if (id !== this.wid) return; await this.step(from + (HOME - from) * i / m, 95, () => this.beat('walk')); } if (id !== this.wid) return; this.goat.turn.goal = -0.36; await this.pose(POSE.stand, 160);
  }
  async flinch(k) { if (this.goat.name !== 'stand' || this.calm) return; await this.pose(POSE.hop, 70); await this.pose(POSE.stand, 190 + 60 * k, land); }
  watch(w) { const dx = w ? w[0] - this.goat.x - 0.2 : 1, a = w ? Math.atan2(w[1] - 0.45, Math.max(0.12, Math.abs(dx))) : 0; this.goat.gaze.goal = w && !this.goat.busy ? Math.max(-0.7, Math.min(0.55, a)) : 0; }

  jump() {   // calm mode, or a jump to a state: everything at its end at once
    for (let n = 0; n < 40 && this.segs.length; n++) { const l = this.segs; this.segs = []; l.forEach(s => { s.fn(1); s.done(); }); }
    this.planks = this.planks.filter(p => p.phase !== 'out' && p.phase !== 'bit'); for (const p of this.planks) if (p.phase === 'fly') { p.phase = 'on'; p.y = p.r = 0; } this.gaps.forEach((G, i) => this.weigh(i));
    for (const p of this.planks) { if (p.phase === 'on') p.x.jump(); p.cold.jump(); p.bolts.forEach(b => { b.k = 1; }); p.bolts = p.bolts.filter(b => !b.pop); } for (const G of this.gaps) { for (const k of ['cut', 'tilt', 'dip', 'on']) G[k].jump(); G.spark = 0; }
    for (const o of [this.lamp, this.pakka, this.goat.turn, this.goat.gaze, ...Object.values(this.cam)]) o.jump(); this.bits = []; this.rings = []; this.lit = null; this.goat.hop = 0; this.stand();
  }
  stand() { const g = this.goat, a = this.ground(g.x + HOOF), b = this.ground(g.x - HOOF); g.y = (a + b) / 2; g.lean = Math.atan2(a - b, HOOF * 2); }
  step1(s, dt) { s.t += dt; const k = Math.min(1, s.t / s.ms); s.fn(s.e(k)); if (k < 1) return true; s.done(); return false; }
  tick(dt) {
    let on = this.segs.length > 0; const l = this.segs; this.segs = []; const stay = l.filter(s => this.step1(s, dt)); this.segs = [...stay, ...this.segs];
    for (const p of this.planks) {
      on = p.cold.step(dt) || on; p.hit *= 0.86 ** (dt * 60); if (p.hit > 0.01) on = true; else p.hit = 0;
      for (const b of p.bolts) if (b.pop && b.pop < 1 && b.k === 1) { b.pop += dt * 5; on = true; } p.bolts = p.bolts.filter(b => !(b.pop >= 1 && b.k === 1));
      if (p.phase === 'fly') { on = true; p.t += dt; const k = Math.min(1, p.t / p.ms), e = k * k * (1.6 - 0.6 * k); p.x.at = p.from[0] + (p.x.goal - p.from[0]) * out(k); p.y = p.from[1] * (1 - out(k)) + Math.sin(k * Math.PI) * (p.from[1] < 0 ? 0.3 : 0.06) * (1 - e * 0.4); p.r = p.r0 * (1 - k);
        if (k === 1) { p.phase = 'on'; p.y = p.r = 0; p.x.jump(); p.hit = 1; const G = this.gaps[p.g]; G.dip.v -= 0.55 + p.len * 1.7; this.weigh(p.g); this.dust(p.x.at, 0, 4, '#b9a98f', { wide: 0.9, up: 0.45 }); this.dust(p.x.at + p.len, 0, 4, '#b9a98f', { wide: 0.9, up: 0.45 }); this.beat('land', p); } }
      else if (p.phase === 'held') { on = true; const f = 1 - Math.exp(-dt * 27), x = p.to[0] - p.len / 2, px = p.x.at; p.x.at += (x - p.x.at) * f; p.y += (p.to[1] - p.y) * f; p.r += (Math.max(-0.32, Math.min(0.32, -(p.x.at - px) / dt * 0.07)) - p.r) * f * 0.5; p.size += (1.04 - p.size) * f; }
      else if (p.phase === 'out') { on = true; p.t += dt;
        if (p.how === 'home') { const k = Math.min(1, p.t / 0.27); p.x.at = p.from[0] + (p.end[0] - p.len / 2 - p.from[0]) * smooth(k); p.y = p.from[1] + (p.end[1] - p.from[1]) * k * k + Math.sin(k * Math.PI) * 0.2; p.r = 0.3 * k; p.size = 1 - 0.35 * k; if (k === 1) p.gone = true; }
        else { p.vy -= 7.5 * dt; p.y += p.vy * dt; p.r += p.vr * dt; if (p.y < -0.62) { p.gone = true; const x = p.x.at + p.len / 2; this.rings.push({ x, t: 0 }); this.dust(x, -0.56, 12, '#a9cfe0', { up: 1.9, wide: 1.3, size: 0.014 }); this.beat('splash', p); } } }
      else if (p.phase === 'on') { on = p.x.step(dt) || on; p.y = p.r = 0; p.size += (1 - p.size) * 0.3; }
    }
    if (this.planks.some(p => p.gone)) this.planks = this.planks.filter(p => !p.gone);
    if (this.lit) { on = true; this.lit.k *= 0.9 ** (dt * 60); if (this.lit.k < 0.02) this.lit = null; }
    for (const G of this.gaps) { for (const k of ['cut', 'tilt', 'dip', 'on']) on = G[k].step(dt) || on; G.spark *= 0.9 ** (dt * 60); if (G.spark > 0.01) on = true; else G.spark = 0; }
    for (const b of this.bits) { on = true; b.t += dt; b.vy -= 5.5 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += dt * 5; } this.bits = this.bits.filter(b => b.y > -0.75 && b.t < 1.4); for (const r of this.rings) { on = true; r.t += dt; } this.rings = this.rings.filter(r => r.t < 1.1);
    for (const o of [this.lamp, this.pakka, this.goat.turn, this.goat.gaze, ...Object.values(this.cam)]) on = o.step(dt) || on; this.stand(); return on;
  }
}
