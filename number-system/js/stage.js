// The 3D stage every game shares. Returns null when 3D is off or not available;
// the game then draws its flat view instead.
import { calm, get } from './core.js';

export const speed = { frames: [], quality: 0, text: '' };

export async function makeStage(host, { fov = 34, sky = 0x123536, fog = [18, 46] } = {}) {
  if (get('flat', false)) return null;
  let T, renderer;
  try {
    T = await import('../lib/three.min.js');
    const dpr = window.devicePixelRatio || 1;
    renderer = new T.WebGLRenderer({ antialias: dpr < 2, powerPreference: 'low-power' });
  } catch { return null; }

  const scene = new T.Scene();
  scene.background = new T.Color(sky);
  scene.fog = new T.Fog(sky, ...fog);
  const camera = new T.PerspectiveCamera(fov, 1, 0.1, 120);
  scene.add(new T.HemisphereLight(0xdff3ea, 0x23403c, 1.9));
  const sun = new T.DirectionalLight(0xffe2b0, 2.1);
  sun.position.set(-4, 8, 9); scene.add(sun);
  host.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const ratios = [Math.min(window.devicePixelRatio || 1, 2), 1.25, 1, 0.75];
  let quality = 0, w = 0, h = 0, alive = true, last = 0, dirty = true;
  const tweens = new Set(), idle = new Set(), fits = new Set();
  speed.frames = []; speed.quality = 0;

  function resize() {
    w = host.clientWidth; h = host.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(ratios[quality]);
    renderer.setSize(w, h);
    camera.aspect = w / h;
    fits.forEach(f => f(w / h));
    camera.updateProjectionMatrix();
    dirty = true;
  }
  const watch = new ResizeObserver(resize); watch.observe(host);

  // Full speed while something moves; about 20 pictures a second when only idling.
  function frame(now) {
    if (!alive) return;
    requestAnimationFrame(frame);
    const dt = now - last;
    const moving = tweens.size > 0;
    if (!moving && !dirty && (calm() || dt < 48)) return;
    last = now;
    for (const t of [...tweens]) {
      t.start ??= now;
      const k = Math.min((now - t.start) / t.ms, 1);
      t.fn(t.ease(k));
      if (k === 1) { tweens.delete(t); t.done(); }
    }
    if (!calm()) idle.forEach(f => f(now / 1000));
    renderer.render(scene, camera);
    dirty = false;
    if (moving && dt > 0 && dt < 400) {
      speed.frames.push(dt);
      if (speed.frames.length > 240) speed.frames.shift();
      const recent = speed.frames.slice(-45);
      if (recent.length === 45 && quality < ratios.length - 1
          && recent.reduce((a, b) => a + b) / 45 > 28) {   // too slow: draw fewer pixels
        do quality++; while (quality < ratios.length - 1 && ratios[quality] >= ratios[quality - 1]);
        speed.quality = quality; speed.frames = []; resize();
      }
    }
  }
  requestAnimationFrame(frame);

  const smooth = k => k * k * (3 - 2 * k);
  const stage = {
    T, scene, camera, host,
    redraw: () => { dirty = true; },
    idle: f => idle.add(f),
    fit: f => { fits.add(f); resize(); },
    tween(ms, fn, ease = smooth) {
      if (calm() || ms <= 0) { fn(1); dirty = true; return Promise.resolve(); }
      return new Promise(done => tweens.add({ ms, fn, ease, done }));
    },
    dispose() {
      alive = false; watch.disconnect();
      tweens.forEach(t => t.done()); tweens.clear();
      scene.traverse(o => {
        o.geometry?.dispose();
        for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose(); }
      });
      renderer.dispose(); renderer.domElement.remove();
    },

    // ---- drawing helpers ----
    mat: (color, extra = {}) => new T.MeshLambertMaterial({ color, flatShading: true, ...extra }),
    glow: color => new T.MeshBasicMaterial({ color, fog: false }),
    mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene) {
      const m = new T.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m;
    },
    box: (a, b, c) => new T.BoxGeometry(a, b, c),
    label(text, { size = 1, color = '#f6f1e1', back = null, parent = scene, x = 0, y = 0, z = 0 } = {}) {
      const c = document.createElement('canvas'), g = c.getContext('2d');
      const font = '700 88px Mukta, "Noto Sans Devanagari", system-ui, sans-serif';
      g.font = font;
      c.width = Math.ceil(g.measureText(text).width) + 44; c.height = 116;
      g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (back) { g.fillStyle = back; g.beginPath(); g.roundRect?.(0, 0, c.width, c.height, 26); g.fill(); }
      g.fillStyle = color; g.fillText(text, c.width / 2, c.height / 2 + 6);
      const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace;
      const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthTest: false, fog: false }));
      s.scale.set(size * c.width / c.height, size, 1); s.position.set(x, y, z); s.renderOrder = 5;
      parent.add(s); return s;
    },
    clear(group) {
      for (const c of [...group.children]) {
        c.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); });
        group.remove(c);
      }
      dirty = true;
    },
    onTap(fn) {
      renderer.domElement.addEventListener('click', e => {
        const r = renderer.domElement.getBoundingClientRect();
        const p = new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
        const ray = new T.Raycaster(); ray.setFromCamera(p, camera);
        fn(ray, p);
      });
    },
  };
  return stage;
}

// The people of the story, in few shapes so that cheap phones cope.
export function makeGoat(S) {
  const { T, mesh, mat, box } = S, g = new T.Group();
  const coat = mat(0xf4ead6), dark = mat(0x5b4636), horn = mat(0xc9a56a);
  const body = new T.Group(); g.add(body);
  const trunk = mesh(new T.CapsuleGeometry(0.34, 0.6, 3, 8), coat, 0, 0.82, 0, body); trunk.rotation.z = Math.PI / 2;
  mesh(new T.SphereGeometry(0.2, 7, 6), dark, -0.12, 0.98, 0.2, body);
  const head = new T.Group(); head.position.set(0.66, 1.22, 0); body.add(head);
  mesh(box(0.44, 0.3, 0.28), coat, 0.1, 0, 0, head);
  mesh(box(0.14, 0.18, 0.2), dark, 0.36, -0.04, 0, head);
  mesh(new T.ConeGeometry(0.07, 0.26, 5), coat, 0.18, -0.26, 0, head).rotation.x = Math.PI;
  for (const s of [-1, 1]) {
    const h = mesh(new T.ConeGeometry(0.055, 0.36, 5), horn, -0.08, 0.28, s * 0.08, head); h.rotation.z = 0.5;
    const ear = mesh(box(0.08, 0.1, 0.22), dark, -0.1, 0.04, s * 0.22, head); ear.rotation.x = s * 0.4;
    mesh(new T.SphereGeometry(0.035, 6, 5), mat(0x15100c), 0.2, 0.06, s * 0.145, head);
  }
  const tail = mesh(new T.ConeGeometry(0.07, 0.24, 5), coat, -0.7, 1.08, 0, body); tail.rotation.z = 0.7;
  const legs = [];
  for (const [x, z] of [[0.34, 0.17], [0.34, -0.17], [-0.34, 0.17], [-0.34, -0.17]]) {
    const leg = new T.Group(); leg.position.set(x, 0.6, z); g.add(leg);
    mesh(new T.CylinderGeometry(0.065, 0.055, 0.6, 6), coat, 0, -0.3, 0, leg);
    mesh(new T.CylinderGeometry(0.07, 0.08, 0.1, 6), dark, 0, -0.55, 0, leg);
    legs.push(leg);
  }
  g.userData = { body, head, legs };
  return g;
}

export function makePakka(S) {
  const { T, mesh, mat, box, glow } = S, g = new T.Group();
  const tin = mat(0xd9603f), pale = mat(0xf3e6cb), dark = mat(0x2b3a3a);
  mesh(box(0.7, 0.62, 0.5), tin, 0, 0.45, 0, g);
  mesh(box(0.4, 0.26, 0.04), pale, 0, 0.47, 0.26, g);
  mesh(box(0.56, 0.4, 0.44), tin, 0, 1.0, 0, g);
  mesh(box(0.44, 0.2, 0.04), dark, 0, 1.02, 0.23, g);
  const eyes = [-0.11, 0.11].map(x => mesh(new T.SphereGeometry(0.05, 8, 6), glow(0xffe39a), x, 1.02, 0.26, g));
  mesh(new T.CylinderGeometry(0.015, 0.015, 0.26, 5), dark, 0, 1.32, 0, g);
  mesh(new T.SphereGeometry(0.06, 7, 6), glow(0xffe39a), 0, 1.46, 0, g);
  for (const x of [-0.2, 0.2]) mesh(new T.CylinderGeometry(0.09, 0.09, 0.14, 8), dark, x, 0.07, 0, g);
  const arm = new T.Group(); arm.position.set(0.42, 0.62, 0.05); g.add(arm);
  mesh(box(0.1, 0.36, 0.1), dark, 0, -0.14, 0, arm);
  mesh(box(0.24, 0.08, 0.2), mat(0x7b2f25), 0, -0.36, 0, arm);
  g.userData = { arm, eyes };
  return g;
}
