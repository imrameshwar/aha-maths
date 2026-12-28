// The 3D stage. One paint for everything (vertex colours, six lamps, mist, rim light, painted numbers),
// one draw call for all glows, shadows and mist, and nothing drawn when nothing moves.
// Returns null when 3D is off or not possible; the page then draws its flat view. Guide: design/3d.md
import { calm, get } from './core.js';
import { Shape, C, rgb, bend, loadMarks, ONE } from './models/shape.js';

export const speed = { frames: [], quality: 0, tris: 0, calls: 0, drawn: 0 };
const LAMPS = 6, BONES = 20;
const lin = c => rgb(c).map(v => v ** 2.2);

const SKY = `
uniform vec3 uTop, uMid, uLow; uniform vec4 uRes; uniform vec2 uHor;
float grain(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
vec3 sky(){ float t=gl_FragCoord.y/uRes.y; float a=clamp((t-uHor.x)/uHor.y,-1.,1.);
  return a>0. ? mix(uMid,uTop,1.-(1.-a)*(1.-a)) : mix(uMid,uLow,-a*(2.+a)); }
vec3 show(vec3 c){ c=c*(1.+c*.12)/(1.+c*.72); vec2 q=gl_FragCoord.xy/uRes.xy-.5; c*=1.-uRes.z*dot(q,q);
  return pow(c,vec3(.4545))+(grain(gl_FragCoord.xy)-.5)/170.; }`;

const VERT = `
attribute vec4 tint; attribute vec2 muv; varying vec3 vP,vN; varying vec4 vC; varying vec2 vU; varying float vD; uniform float uAway;
#ifdef BONED
attribute vec3 bone; uniform vec4 uBone[${BONES * 3}];
vec3 by(float b, vec4 v){ int i=int(b)*3; return vec3(dot(uBone[i],v),dot(uBone[i+1],v),dot(uBone[i+2],v)); }
#endif
void main(){ vec3 p=position,n=normal; vC=tint; vU=muv;
#ifdef BONED
  p=mix(by(bone.x,vec4(position,1.)),by(bone.y,vec4(position,1.)),bone.z); n=mix(by(bone.x,vec4(normal,0.)),by(bone.y,vec4(normal,0.)),bone.z);
#endif
#ifdef USE_INSTANCING
  p=(instanceMatrix*vec4(p,1.)).xyz; n=mat3(instanceMatrix)*n;
#endif
#ifdef USE_INSTANCING_COLOR
  vC.rgb*=instanceColor;
#endif
  vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=mat3(modelMatrix)*n; vec4 v=viewMatrix*w; vD=-v.z-uAway; gl_Position=projectionMatrix*v; }`;

const FRAG = `
varying vec3 vP,vN; varying vec4 vC; varying vec2 vU; varying float vD;
uniform vec4 uLampP[${LAMPS}]; uniform vec3 uLampC[${LAMPS}]; uniform vec3 uUp,uDown,uMoonD,uMoonC,uRim; uniform vec4 uFog; uniform vec2 uDeep; uniform vec4 uTone; uniform float uFade; uniform sampler2D uMarks;
${SKY}
void main(){ vec3 a=vC.rgb; float glow=vC.a, alpha=1.;
  if(vU.x>.0){ float m=texture2D(uMarks,vU).r;
#ifdef CLEAR
    alpha=m;
#else
    alpha=clamp((m-.5)/max(fwidth(m),.001)+.5,0.,1.); if(alpha<.03) discard;
#endif
  }
  a=pow(a,vec3(2.2))*uTone.rgb; glow=min(1.,glow+uTone.a);
  vec3 N=normalize(vN), V=normalize(cameraPosition-vP);
  vec3 L=mix(uDown,uUp,N.y*.5+.5)+uMoonC*max(dot(N,uMoonD),0.);
  for(int i=0;i<${LAMPS};i++){ vec3 d=uLampP[i].xyz-vP; float r=uLampP[i].w, q=length(d), w=max(0.,1.-q/r); L+=uLampC[i]*(w*w/(1.+6.*q*q/(r*r)))*max(0.,(dot(N,d)/max(q,.001)+.32)/1.32); }
  float e=1.-max(dot(N,V),0.); vec3 c=a*L+uRim*(e*e*e*(.35+.65*max(N.y,0.))*(1.-smoothstep(.8,.98,N.y)));   // flat ground has no rim
  c=mix(c,a*2.4,glow);
  float f=max(smoothstep(uFog.x,uFog.y,vD)*uFog.z, smoothstep(uDeep.x,uDeep.y,vP.y)); f=max(f,uFade);
  c=mix(c,sky(),f*(1.-glow*uFog.w));
  gl_FragColor=vec4(show(c),alpha); }`;

// Glows, mist, soft shadows and light beams: one set of squares, one draw call.
const CARD_V = `
attribute vec4 aAt,aSize,aCol,aHow; varying vec2 vQ; varying vec4 vC; varying vec4 vH; uniform float uTime;
void main(){ vQ=position.xy*2.; vC=aCol; vH=aHow; vec4 v;
  if(aHow.x>2.5){ vec3 A=(viewMatrix*vec4(aAt.xyz,1.)).xyz, B=(viewMatrix*vec4(aSize.xyz,1.)).xyz; vec3 s=normalize(cross(B-A,A)); float k=position.y+.5; v=vec4(mix(A,B,k)+s*vQ.x*mix(aAt.w,aSize.w,k)*.5,1.); }
  else if(aHow.x>1.5) v=viewMatrix*vec4(aAt.xyz+vec3(position.x*aSize.x,0.,position.y*aSize.y),1.);
  else { v=viewMatrix*vec4(aAt.xyz,1.); v.xy+=position.xy*aSize.xy; }
  gl_Position=projectionMatrix*v; vec4 n=projectionMatrix*(v+vec4(0.,0.,aAt.w*step(aHow.x,2.5),0.)); gl_Position.z=n.z/n.w*gl_Position.w; }`;
const CARD_F = `
varying vec2 vQ; varying vec4 vC; varying vec4 vH; uniform float uTime; ${SKY}
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }
void main(){ float r=length(vQ), k=max(0.,1.-r); vec3 c=vC.rgb; float d=(grain(gl_FragCoord.xy)-.5)/200.;
  if(vH.x<.5){ float g=vC.a*(k*k*k*.75+pow(k,14.)*vH.y); gl_FragColor=vec4(c*g+d*step(.001,g),0.); }
  else if(vH.x<1.5){ vec2 p=vQ*vec2(2.4,1.3)+vec2(vH.y*7.+uTime*vH.z,vH.y*3.); float m=(n2(p)*.65+n2(p*2.3+4.)*.35)*k*k*(3.-2.*k)*1.6*vC.a; m=clamp(m+d,0.,1.); gl_FragColor=vec4(c*m,m); }
  else if(vH.x<2.5){ float m=k*(2.-k)*k*vC.a; gl_FragColor=vec4(c*m,m); }
  else { float y=vQ.y*.5+.5, e=1.-abs(vQ.x); float g=vC.a*e*e*(3.-2.*e)*mix(1.,vH.y,y); gl_FragColor=vec4(c*g+d*step(.001,g),0.); } }`;
const KIND = { halo: 0, mist: 1, shade: 2, beam: 3 }, ORDER = [2, 1, 3, 0];

export const ease = {
  smooth: k => k * k * (3 - 2 * k),
  out: k => 1 - (1 - k) ** 3,
  in: k => k * k * k,
  heavy: k => (k < 0.16 ? -0.05 * Math.sin(k / 0.16 * Math.PI) : (q => q * q * (3 - 2 * q))((k - 0.16) / 0.84)),   // leans back, then goes
  land: k => { const q = 1 - k; return 1 - q * q * q * Math.cos(k * 9); },                                            // arrives and settles
};

export async function makeStage(host, { fov = 18, deep = false } = {}) {
  if (get('flat', false)) return null;
  let T, renderer; const dpr = window.devicePixelRatio || 1;
  try {
    [T] = await Promise.all([import('../lib/three.min.js'), loadMarks()]);
    renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power', stencil: false });
  } catch { return null; }
  if (!host.isConnected && !host.parentNode) { renderer.dispose(); return null; }
  const { loadMarks: _, marks } = await import('./models/shape.js');
  const canvas = renderer.domElement; canvas.setAttribute('aria-hidden', 'true'); canvas.style.cssText = 'display:block;touch-action:pan-y'; host.append(canvas);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(fov, 1, 0.5, 400), bin = new Set();

  const V = c => new T.Vector3(...lin(c)), map = new T.CanvasTexture(marks.canvas); map.generateMipmaps = true; map.minFilter = T.LinearMipmapLinearFilter; map.anisotropy = 4; bin.add(map);
  const U = {   // shared by every mesh
    uTop: { value: V('#060c17') }, uMid: { value: V('#1b3347') }, uLow: { value: V(C.night1) }, uRes: { value: new T.Vector4(1, 1, 0.5, 0) }, uHor: { value: new T.Vector2(0.42, 0.7) },
    uUp: { value: V('#5f7f9f') }, uDown: { value: V('#141c2b') }, uMoonD: { value: new T.Vector3(-0.45, 0.6, 0.66) }, uMoonC: { value: V('#4d6a88') }, uRim: { value: V('#5b87a8') },
    uFog: { value: new T.Vector4(4, 40, 1, 0.6) }, uDeep: { value: new T.Vector2(-9998, -9999) }, uAway: { value: 10 }, uTime: { value: 0 }, uMarks: { value: map },
    uLampP: { value: Array.from({ length: LAMPS }, () => new T.Vector4(0, 0, 0, 0.001)) }, uLampC: { value: Array.from({ length: LAMPS }, () => new T.Vector3()) },
  };
  const material = (o = {}) => {
    const m = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: { ...(o.bones && { BONED: 1 }), ...(o.clear && { CLEAR: 1 }) }, transparent: !!o.clear, depthWrite: !o.clear, alphaToCoverage: !!o.marked, side: o.both ? T.DoubleSide : T.FrontSide,
      uniforms: { ...U, uTone: { value: new T.Vector4(1, 1, 1, 0) }, uFade: { value: 0 }, ...(o.bones && { uBone: { value: Array.from({ length: BONES * 3 }, (_, i) => new T.Vector4(...ONE.slice(i % 3 * 4, i % 3 * 4 + 4))) } }) } });
    if (o.clear) { m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; }
    bin.add(m); return m;
  };
  const geometry = (s, bones) => {
    const g = new T.BufferGeometry(), n = s.count, A = (name, arr, k, norm) => g.setAttribute(name, new T.BufferAttribute(arr, k, norm));
    A('position', new Float32Array(s.p), 3);
    const nn = new Int8Array(n * 4), cc = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) nn[i * 4 + k] = Math.round(s.n[i * 3 + k] * 127); for (let k = 0; k < 4; k++) cc[i * 4 + k] = Math.round(Math.max(0, Math.min(1, s.c[i * 4 + k])) * 255); }
    g.setAttribute('normal', new T.BufferAttribute(nn, 4, true)); A('tint', cc, 4, true);
    if (s.u.some(v => v > 0)) A('muv', new Float32Array(s.u), 2);
    if (bones) A('bone', new Float32Array(s.b), 3);
    bin.add(g); return g;
  };

  // sky
  const skyMesh = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...U, uStars: { value: deep ? 0 : 1 } },
    vertexShader: 'void main(){ gl_Position=vec4(position.xy,1.,1.); }',
    fragmentShader: `${SKY} uniform float uStars; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c=sky(); vec2 p=gl_FragCoord.xy/uRes.w/7., i=floor(p); float s=h(i); if(s>.985){ vec2 o=vec2(h(i+3.),h(i+7.))*.6+.2; float t=gl_FragCoord.y/uRes.y; c+=vec3(.5,.62,.75)*uStars*smoothstep(.16,.0,length(p-i-o))*smoothstep(uHor.x+.15,1.,t)*(.25+.75*h(i+9.)); } gl_FragColor=vec4(show(c),1.); }` }));
  skyMesh.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  skyMesh.frustumCulled = false; skyMesh.renderOrder = -10; scene.add(skyMesh); bin.add(skyMesh.geometry).add(skyMesh.material);

  // cards
  const MAX = 160, cards = new Set(), cg = new T.InstancedBufferGeometry(), buf = {};
  cg.setAttribute('position', new T.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
  for (const k of ['aAt', 'aSize', 'aCol', 'aHow']) { cg.setAttribute(k, buf[k] = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4)); buf[k].setUsage(T.DynamicDrawUsage); }
  const cardMesh = new T.Mesh(cg, new T.ShaderMaterial({ vertexShader: CARD_V, fragmentShader: CARD_F, uniforms: U, transparent: true, depthWrite: false, premultipliedAlpha: true, side: T.DoubleSide }));
  cardMesh.frustumCulled = false; cardMesh.renderOrder = 20; scene.add(cardMesh); bin.add(cg).add(cardMesh.material);
  let cardsNew = true;
  function layCards() {
    cardsNew = false; let i = 0; const list = [...cards].filter(c => c.power > 0.002).sort((a, b) => ORDER.indexOf(KIND[a.kind]) - ORDER.indexOf(KIND[b.kind]));
    for (const c of list) {
      if (i === MAX) break; const k = KIND[c.kind], q = i++ * 4, sz = typeof c.size === 'number' ? [c.size, c.size] : c.size, p = c.parent ? c.parent.localToWorld(new T.Vector3(...c.at)).toArray() : c.at, col = rgb(c.color);
      if (k === 3) { const to = c.parent ? c.parent.localToWorld(new T.Vector3(...c.to)).toArray() : c.to; buf.aAt.array.set([...p, sz[0]], q); buf.aSize.array.set([...to, sz[1]], q); } else { buf.aAt.array.set([...p, c.near ?? (k === 2 ? 0.02 : sz[0] * 0.25)], q); buf.aSize.array.set([sz[0], sz[1], 0, 0], q); }
      buf.aCol.array.set([...col, c.power], q); buf.aHow.array.set([k, k === 0 ? c.core ?? 1 : k === 3 ? c.end ?? 0 : c.seed ?? 1, c.drift ?? 0.02, 0], q);
    }
    cg.instanceCount = i; for (const k in buf) buf[k].needsUpdate = true;
  }

  // ---- time ----
  const ratios = [Math.min(dpr, 2), 1.5, 1.2, 1, 0.8].filter((r, i, a) => i === 0 || r < a[0]);
  let quality = 0, w = 0, h = 0, alive = true, shut = false, onScreen = true, req = 0, last = 0, clock = 0, restAt = 0, dirty = true, before = 0;
  const tweens = new Set(), frames = new Set(), idle = new Set(), fits = new Set(); let inset = { top: 0, right: 0, bottom: 0, left: 0 };
  speed.frames = []; speed.quality = 0;
  const go = () => { if (alive && !shut && onScreen && !document.hidden && !req) { last = 0; req = requestAnimationFrame(frame); } };
  const draw = () => { dirty = true; go(); };
  const wake = () => { restAt = performance.now() + 14000; go(); };

  function resize() {
    w = host.clientWidth; h = host.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(ratios[quality]); renderer.setSize(w, h);
    U.uRes.value.set(w * ratios[quality], h * ratios[quality], U.uRes.value.z, ratios[quality]);
    camera.aspect = w / h; aim(); fits.forEach(f => f(S.free(), w, h)); draw();
  }
  function frame(now) {
    req = 0; if (!alive || shut) return;
    const gap = last ? now - last : 16, dt = Math.min(gap, 50) / 1000 * S.rate;
    const busy = tweens.size > 0 || frames.size > 0, living = !calm() && idle.size > 0 && now < restAt;
    if (!busy && !dirty && living && gap < 31) { last ||= now; req = requestAnimationFrame(frame); return; }   // resting breath: 30 pictures a second are plenty
    last = now;
    for (const t of [...tweens]) { t.at += dt * 1000; const k = Math.min(t.at / t.ms, 1); t.fn(t.ease(k), k); if (k === 1) { tweens.delete(t); t.done(); } }
    for (const f of [...frames]) if (f(dt, now / 1000) !== true) frames.delete(f);
    if (living || (idle.size && !calm() && busy)) { const life = Math.min(1, Math.max(0.0, (restAt - now) / 3000)); clock += dt * (busy ? 1 : life); U.uTime.value = clock; idle.forEach(f => f(clock, dt)); }
    if (cardsNew) { scene.updateMatrixWorld(); layCards(); }
    renderer.render(scene, camera); dirty = false;
    speed.tris = renderer.info.render.triangles; speed.calls = renderer.info.render.calls; speed.drawn++;
    if (busy && gap > 4 && gap < 400) {
      speed.frames.push(gap); if (speed.frames.length > 240) speed.frames.shift();
      const r = speed.frames.slice(-40), mean = r.reduce((a, b) => a + b, 0) / r.length;
      if (r.length === 40 && mean > 25 && quality < ratios.length - 1 && quality !== -1) {   // too slow: draw fewer points
        if (before && mean > before * 0.9 && quality === 1) { quality = 0; ratios.length = 1; } else { before = mean; quality++; }   // fewer points did not help: go back
        speed.quality = quality; speed.frames = []; resize();
      }
    }
    if (tweens.size || frames.size || dirty || (!calm() && idle.size && now < restAt)) req ||= requestAnimationFrame(frame);
  }

  // ---- camera: say which rectangle of the world must be seen; it is fitted into the free part of the page ----
  // shot: { box:[x0,y0,x1,y1], z, fov, yaw, pitch }. fov 18 with yaw 0 and pitch 0 = square-on, "judge here".
  let shot = { box: [-5, -5, 5, 5], z: 0, fov, yaw: 0, pitch: 0 };
  function aim() {
    if (!w) return; const f = S.free(), [x0, y0, x1, y1] = shot.box, px = Math.min(f.w / (x1 - x0), f.h / (y1 - y0));
    const d = h / 2 / px / Math.tan(shot.fov * Math.PI / 360), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, a = shot.yaw, b = shot.pitch;
    camera.fov = shot.fov; camera.near = Math.max(0.2, d - 60); camera.far = d + 260; U.uAway.value = d;
    camera.position.set(cx + Math.sin(a) * Math.cos(b) * d, cy + Math.sin(b) * d, shot.z + Math.cos(a) * Math.cos(b) * d); camera.lookAt(cx, cy, shot.z);
    camera.setViewOffset(w, h, w / 2 - (f.x + f.w / 2), h / 2 - (f.y + f.h / 2), w, h); S.scale = px;
  }

  const S = {
    T, scene, camera, host, canvas, uniforms: U, rate: 1, scale: 1, Shape,
    free: () => ({ x: inset.left, y: inset.top, w: Math.max(40, w - inset.left - inset.right), h: Math.max(40, h - inset.top - inset.bottom) }),
    inset(o) { inset = { ...inset, ...o }; resize(); },
    fit(f) { fits.add(f); if (w) f(S.free(), w, h); },
    redraw: draw, wake,
    idle(f) { idle.add(f); wake(); return () => idle.delete(f); },
    frame(f) { frames.add(f); go(); return () => frames.delete(f); },
    tween(ms, fn, e = ease.smooth) {
      if (calm() || ms <= 0 || shut) { fn(1, 1); draw(); return Promise.resolve(); }
      return new Promise(done => { tweens.add({ ms, fn, ease: e, done, at: 0 }); wake(); });
    },
    // A value on a spring: s.to(5); s.kick(2); fn(value) is called while it moves. stiff = pull, slow = 0..1 how soon it rests.
    spring(value, fn, { stiff = 90, rest = 0.28 } = {}) {
      let v = 0, goal = value, on = false; const run = dt => { const n = 3, q = dt / n; for (let i = 0; i < n; i++) { v += ((goal - s.at) * stiff - v * 2 * rest * Math.sqrt(stiff)) * q; s.at += v * q; } on = Math.abs(goal - s.at) > 0.0008 || Math.abs(v) > 0.004; if (!on) { s.at = goal; v = 0; } fn(s.at); return on; };
      const start = () => { if (calm()) { s.at = goal; v = 0; fn(goal); draw(); } else if (!on) { on = true; S.frame(run); wake(); } };
      const s = { at: value, to(x) { goal = x; start(); }, kick(x) { if (!calm()) { v += x; start(); } }, set(x) { goal = s.at = x; v = 0; fn(x); draw(); } }; return s;
    },
    look(next, ms = 0, e = ease.smooth) {
      const from = { ...shot, box: [...shot.box] }, to = { ...shot, ...next }, L = (a, b, k) => a + (b - a) * k;
      const zoom = Math.log((to.box[3] - to.box[1]) / (from.box[3] - from.box[1]));
      return S.tween(ms, k => {
        const s = Math.exp(zoom * k), q = Math.abs(zoom) < 0.01 ? k : (s - 1) / (Math.exp(zoom) - 1);   // zoom at an even rate
        shot = { box: from.box.map((v, i) => L(v, to.box[i], q)), z: L(from.z, to.z, k), fov: L(from.fov, to.fov, k), yaw: L(from.yaw, to.yaw, k), pitch: L(from.pitch, to.pitch, k) }; aim(); dirty = true;
      }, e);
    },
    get shot() { return shot; },
    air({ top, mid, low, horizon, spread, near, far, amount, deep: dp, up, down, moon, moonFrom, rim, vignette, stars } = {}) {
      const set = (u, c) => c && u.value.set(...lin(c)); set(U.uTop, top); set(U.uMid, mid); set(U.uLow, low); set(U.uUp, up); set(U.uDown, down); set(U.uMoonC, moon); set(U.uRim, rim);
      if (horizon !== undefined) U.uHor.value.x = horizon; if (spread) U.uHor.value.y = spread; if (near !== undefined) U.uFog.value.x = near; if (far !== undefined) U.uFog.value.y = far; if (amount !== undefined) U.uFog.value.z = amount;
      if (dp) U.uDeep.value.set(...dp); if (moonFrom) U.uMoonD.value.set(...moonFrom).normalize(); if (vignette !== undefined) U.uRes.value.z = vignette; if (stars !== undefined) skyMesh.material.uniforms.uStars.value = stars; draw();
    },
    lamp(i, { at, color, power, reach }) {   // reach = where its light ends
      const L = lampState[i] = { color: '#ffcb88', power: 1, ...lampState[i], ...(at && { at }), ...(color && { color }), ...(power !== undefined && { power }), ...(reach && { reach }) };
      U.uLampP.value[i].set(...(L.at || [0, 0, 0]), L.reach || 4); U.uLampC.value[i].set(...lin(L.color)).multiplyScalar(L.power * 3); dirty = true; return L;
    },
    // kind: halo (a glow), mist, shade (soft shadow on the floor), beam (from `at` to `to`, size [start, end])
    card(o) {
      const c = { kind: 'halo', at: [0, 0, 0], size: 1, color: C.amber, power: 1, ...o }; cards.add(c); cardsNew = true;
      return { set(n) { Object.assign(c, n); cardsNew = true; dirty = true; }, get power() { return c.power; }, get at() { return c.at; }, remove() { cards.delete(c); cardsNew = true; draw(); } };
    },
    moved() { cardsNew = true; dirty = true; },   // call when a group that carries cards has moved
    halo: o => S.card(o), shade: o => S.card({ kind: 'shade', color: '#02060c', power: 0.7, ...o }), mist: o => S.card({ kind: 'mist', color: '#22394d', power: 0.5, ...o }), beam: o => S.card({ kind: 'beam', ...o }),
    // A Shape as a mesh. rig = bones → mesh.pose({...}); count = many copies → mesh.put(i, at, rot, k), mesh.dye(i, colour);
    // clear = only the marks are seen, with nothing behind them.
    mesh(s, { at, rot, k, parent = scene, rig, count, clear, both } = {}) {
      const mat = material({ bones: !!rig, clear, both, marked: !clear && s.u.some(v => v > 0) }), geo = geometry(s, !!rig), m = count ? new T.InstancedMesh(geo, mat, count) : new T.Mesh(geo, mat);
      if (at) m.position.set(...at); if (rot) m.rotation.set(...rot); if (k) m.scale.setScalar(k);
      m.tone = (c = '#ffffff', glow = 0) => { mat.uniforms.uTone.value.set(...lin(c), glow); draw(); }; m.fade = v => { mat.uniforms.uFade.value = v; m.visible = v < 0.995; draw(); };
      if (rig) { m.frustumCulled = false; m.pose = p => { bend(rig, p).forEach((b, i) => { for (let r = 0; r < 3; r++) mat.uniforms.uBone.value[i * 3 + r].set(b[r * 4], b[r * 4 + 1], b[r * 4 + 2], b[r * 4 + 3]); }); dirty = true; }; }
      if (count) {
        const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), sc = new T.Vector3(); m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage);
        m.put = (i, a, r = [0, 0, 0], z = 1) => { M.compose(p.set(...a), q.setFromEuler(e.set(...r)), typeof z === 'number' ? sc.setScalar(z) : sc.set(...z)); m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true; dirty = true; };
        m.dye = (i, c) => { m.setColorAt(i, new T.Color().setRGB(...rgb(c))); m.instanceColor.needsUpdate = true; dirty = true; };
        for (let i = 0; i < count; i++) m.put(i, [0, 0, 0], [0, 0, 0], 0);
      }
      parent.add(m); draw(); return m;
    },
    group(at, parent = scene) { const g = new T.Group(); if (at) g.position.set(...at); parent.add(g); return g; },
    // Page pixel of a point in the world, or of a point inside `inside`.
    project(p, inside) { const v = Array.isArray(p) ? new T.Vector3(...p) : p.clone(); if (inside) { inside.updateWorldMatrix(true, false); inside.localToWorld(v); } camera.updateMatrixWorld(); v.project(camera); const r = canvas.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; },
    ray(e) { const r = canvas.getBoundingClientRect(), c = new T.Raycaster(); camera.updateMatrixWorld(); c.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); return c; },
    pick(e, objects) { scene.updateMatrixWorld(); const hit = S.ray(e).intersectObjects([objects].flat(), true)[0]; return hit && { object: hit.object, point: hit.point, index: hit.instanceId }; },
    ground(e, z = 0) { const c = S.ray(e).ray, k = (z - c.origin.z) / c.direction.z; return c.origin.clone().addScaledVector(c.direction, k); },   // where a touch meets the picture plane
    remove(o) { o.traverse?.(x => { for (const y of [x.geometry, x.material]) if (y) { y.dispose(); bin.delete(y); } }); o.removeFromParent(); draw(); },
    onLost: null,   // called when the phone took the graphics card away for good: change to the flat view
    dispose() {
      if (!alive) return; alive = false; cancelAnimationFrame(req); watch.disconnect(); seen.disconnect(); clearTimeout(lostTimer);
      document.removeEventListener('visibilitychange', go); host.removeEventListener('pointerdown', wake); canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('webglcontextrestored', back);
      tweens.forEach(t => t.done()); tweens.clear(); frames.clear(); idle.clear(); bin.forEach(x => x.dispose()); bin.clear(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    },
  };
  const lampState = []; let lostTimer = 0;
  const lost = e => { e.preventDefault(); shut = true; lostTimer = setTimeout(() => S.onLost?.(), 2500); }, back = () => { clearTimeout(lostTimer); shut = false; resize(); };
  canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', back);
  document.addEventListener('visibilitychange', go); host.addEventListener('pointerdown', wake);
  const watch = new ResizeObserver(resize); watch.observe(host);
  const seen = new IntersectionObserver(l => { onScreen = l.at(-1).isIntersecting; go(); }); seen.observe(host);
  resize(); wake(); return S;
}
