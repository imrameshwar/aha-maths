// A plain drawing with the same contract as js/places/chN.js, until the real picture of Chapter 2 is there.
import { num } from '../core.js';
import { stoneArt, balloonArt } from '../ui/buttons.js';
export async function makePlace(host) {
  let s = { balloons: 3, stones: 0 }, can = null, told = () => {};
  const cage = () => s.cage ?? s.balloons - s.stones, y = f => 28 + (3 - f) * 46;
  const draw = () => {
    const fl = [3, 2, 1, 0, -1, -2].map(f => `<rect x="30" y="${y(f)}" width="110" height="42" fill="${f > 0 ? '#17263A' : '#101B2B'}"/><text x="16" y="${y(f) + 28}" font-family="Yatra One" font-size="20" text-anchor="middle" fill="${f < 0 && !s.signs?.includes(f) ? '#7088A3' : '#F4EDDD'}">${f < 0 && !s.signs?.includes(f) ? num(-f) : num(f)}</text>${s.guess === f ? `<path d="M108 ${y(f) + 12}l18 18m0-18-18 18" stroke="#57D3BE" stroke-width="4" stroke-linecap="round"/>` : ''}`).join('');
    const hung = [...Array(s.balloons)].map((_, i) => `<g transform="translate(${175 + i * 40} 40) scale(.9)">${balloonArt}</g>`).join('') + [...Array(s.stones)].map((_, i) => `<g transform="translate(${170 + i * 36} 104) scale(.8)">${stoneArt}</g>`).join('');
    host.innerHTML = `<svg viewBox="0 0 360 340" role="img"><rect width="360" height="340" fill="#0D1826"/>${fl}<path d="M160 100H350" stroke="#7088A3" stroke-width="4"/><rect x="58" y="${y(cage())}" width="44" height="40" rx="3" fill="none" stroke="#FFB648" stroke-width="3"/><rect x="70" y="${y(cage()) + 14}" width="20" height="24" fill="#E8674B"/><path d="M80 0V${y(cage())}" stroke="#7088A3" stroke-width="2"/>${s.people === false ? '' : '<circle cx="270" cy="196" r="13" fill="#8a5b3e"/><path d="M246 290c0-60 8-80 24-80s24 20 24 80z" fill="#33243f"/>'}</svg>`;
    host.querySelectorAll('svg svg').forEach(g => { g.setAttribute('width', 44); g.setAttribute('height', 40); });
  };
  draw();
  return {
    async show(n) { s = { ...s, ...n }; draw(); }, can(n) { can = n; }, on(f) { told = f; }, async view() {}, say: () => ['', ''], dispose() { host.replaceChildren(); },
    at: n => ({ pakka: [0.222, (y(cage()) + 6) / 340], vahida: [0.75, 0.52] })[n] || null,
    async do(act) { if (!can) return false; const [v, k] = act.split(':'); s[k === 's' ? 'stones' : 'balloons'] += v === 'hang' ? 1 : -1; s.cage = undefined; draw(); told({ act: v, kind: k, state: { ...s, cage: cage() } }); return true; },
  };
}
