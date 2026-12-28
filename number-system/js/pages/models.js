// #models: the people and the props, turning slowly. For the team, not linked from the site.
import { makeStage, speed } from '../stage.js';
import { makeFigure, people } from '../models/people.js';
import * as P from '../models/props.js';

export default async function (root) {
  const host = document.createElement('div'); host.style.cssText = 'position:relative;width:100%;height:100vh;height:100dvh';
  const bar = document.createElement('div'); bar.style.cssText = 'position:absolute;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;gap:8px;padding:12px;justify-content:center';
  const read = document.createElement('p'); read.style.cssText = 'position:absolute;top:8px;left:16px;margin:0;opacity:.7;font-size:14px';
  root.append(host); host.append(bar, read);
  const S = await makeStage(host); if (!S) { host.append('No 3D here.'); return { dispose() {} }; }
  const wide = () => host.clientWidth > 700;
  S.lamp(0, { at: [-1.6, 2.3, 2.4], power: 3.2, reach: 8 }); S.lamp(1, { at: [2.8, 1.8, -1.4], color: '#6fa7c9', power: 1.2, reach: 6 }); S.lamp(2, { at: [-1.5, -0.4, 2.2], power: 2, reach: 5 });
  const spot = i => (wide() ? [-2.1 + i * 1.4, 0, 0] : [i % 2 ? 0.75 : -0.75, i < 2 ? 0 : -1.75, 0]);
  const F = ['vahida', 'noor', 'pakka', 'baaki'].map((n, i) => { const f = makeFigure(S, n, { seed: i * 2 }); S.shade({ at: [0, 0.01, 0], parent: f.group, size: [0.9, 0.7] }); return f; });
  const T = [P.balloon(), P.stone(), P.bag(3), P.bag(1, { sealed: true }), P.bunch(), P.lantern(), P.printer(), P.crate('304'), P.kettle(), P.mug(), P.bucket(), P.ink(), P.paper(), P.straw(), P.umbrella(), P.canopy()].map(s => S.mesh(s));
  const lay = () => { F.forEach((f, i) => f.group.position.set(...spot(i))); const n = wide() ? 8 : 4; T.forEach((m, i) => { m.position.set(((i % n) - (n - 1) / 2) * (wide() ? 0.75 : 0.72), (wide() ? -0.75 : -2.55) - Math.floor(i / n) * 0.85, 0); }); S.look({ box: wide() ? [-3.1, -2.1, 3.1, 1.9] : [-1.5, -5.4, 1.5, 1.85] }); };
  S.inset({ bottom: 120, top: 30 }); S.fit(lay);
  let a = 0; S.idle((t, dt) => { a += (dt || 0) * 0.5; F.forEach((f, i) => { f.group.rotation.y = Math.sin(a + i * 0.4) * (i === 3 ? 0.9 : 0.7); }); T.forEach(m => { m.rotation.y = a; }); S.moved(); read.textContent = `${speed.tris} triangles, ${speed.calls} draw calls`; });
  F.forEach(f => Object.keys(people(f.name).moves).forEach(m => { const b = document.createElement('button'); b.textContent = `${f.name}: ${m}`; b.dataset.act = `play:${f.name}:${m}`; b.style.cssText = 'min-height:44px'; b.onclick = () => f.play(m); bar.append(b); }));
  return { dispose: S.dispose };
}
