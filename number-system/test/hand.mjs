// A person's hand on the real site: a browser that stays open between commands, one page per name.
//   node test/hand.mjs serve                         (keep running in the background)
//   node test/hand.mjs NAME open [hash] [hi] [flat] [calm] [tablet|wide] [text=2]   a fresh phone, nothing saved
//   node test/hand.mjs NAME tap "Next"  |  tap 180,300  |  drag 60,300 200,120  |  key Tab  |  wait 1500
//   node test/hand.mjs NAME scroll 300  |  back  |  reload  |  see  |  go map       (several: … tap "Next" , tap "Next")
// Every call answers with the words and buttons now on the screen, and saves shots/hand-NAME-N.png.
import { createServer, request } from 'node:http';
import { open, shot } from './browser.mjs';
const PORT = 8097, SIZES = { tablet: { w: 768, h: 1024 }, wide: { w: 1280, h: 800 } }, [name, ...args] = process.argv.slice(2);

const read = () => {
  const top = document.querySelector('dialog[open]') || document.body, W = innerWidth, H = innerHeight;
  const seen = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W && s.visibility !== 'hidden' && +s.opacity > 0.05 && !e.closest('[hidden],[inert],.sr'); };
  const words = [...top.querySelectorAll('*')].filter(e => !e.closest('button,a,svg,script,style') && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && seen(e)).map(e => e.innerText?.trim()).filter(Boolean);
  const buttons = [...top.querySelectorAll('button,a[href],input,[role=slider],[role=button]')].filter(seen).map(e => { const r = e.getBoundingClientRect(); return `[${(e.innerText || e.getAttribute('aria-label') || e.title || '').trim().replace(/\s+/g, ' ')}]${e.disabled || e.getAttribute('aria-disabled') === 'true' ? ' (off)' : ''} ${Math.round(r.x + r.width / 2)},${Math.round(r.y + r.height / 2)}`; });
  const root = document.scrollingElement;
  return { at: location.hash, words: words.filter((w, i) => !words.slice(0, i).some(b => b.includes(w))), buttons, more: root.scrollHeight > H + 2 ? `page is ${root.scrollHeight} tall, now at ${Math.round(scrollY)}` : '' };
};
const target = want => { const seen = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden],[inert]'); };
  const all = [...(document.querySelector('dialog[open]') || document).querySelectorAll('button,a[href],input,[role=button]')].filter(seen), label = e => [e.innerText, e.getAttribute('aria-label'), e.title].filter(Boolean).map(s => s.trim().replace(/\s+/g, ' '));
  const e = all.find(e => label(e).includes(want)) || all.find(e => label(e).some(l => l.toLowerCase().includes(want.toLowerCase())));
  if (!e) return null; let r = e.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) { e.scrollIntoView({ block: 'center' }); r = e.getBoundingClientRect(); } return [r.x + r.width / 2, r.y + r.height / 2]; };

if (name === 'serve') {
  const people = {};
  const LIMIT = +(process.env.CALLS || 75), used = {};           // a reviewer's budget; the lead has none
  const act = async (who, [cmd, ...a]) => {
    const me = people[who] ??= { n: 0 }; let p = me.page;
    if (cmd === 'open') { await p?.context().close(); const hash = a.find(x => !/^(hi|flat|calm|tablet|wide|text=.*)$/.test(x)) || '';
      me.page = await open(hash, { ...SIZES[a.find(x => SIZES[x])], lang: a.includes('hi') ? 'hi' : 'en', flat: a.includes('flat'), calm: a.includes('calm'), text: +(a.find(x => x.startsWith('text='))?.slice(5) || 1) }); return; }
    if (!p) return 'open a page first';
    const xy = s => s.split(',').map(Number), touch = p.viewportSize().width < 800;
    if (cmd === 'tap') { const at = /^\d+,\d+$/.test(a[0]) ? xy(a[0]) : await p.evaluate(target, a[0]); if (!at) return `nothing here says "${a[0]}"`; await (touch ? p.touchscreen.tap(...at) : p.mouse.click(...at)); }
    else if (cmd === 'drag') { const [x, y] = xy(a[0]), [u, v] = xy(a[1]), c = await p.context().newCDPSession(p), at = t => [{ x: x + (u - x) * t, y: y + (v - y) * t }];
      const send = (type, t) => touch ? c.send('Input.dispatchTouchEvent', { type: { d: 'touchStart', m: 'touchMove', u: 'touchEnd' }[type], touchPoints: type === 'u' ? [] : at(t) }) : type === 'd' ? p.mouse.move(x, y).then(() => p.mouse.down()) : type === 'm' ? p.mouse.move(at(t)[0].x, at(t)[0].y) : p.mouse.up();
      await send('d', 0); for (let i = 1; i <= 14; i++) { await send('m', i / 14); await p.waitForTimeout(22); } await send('u'); await c.detach(); }
    else if (cmd === 'key') await p.keyboard.press(a[0]);
    else if (cmd === 'wait') return void await p.waitForTimeout(Math.min(+a[0] || 1000, 15000));
    else if (cmd === 'scroll') await p.evaluate(y => scrollBy(0, y), +a[0]);
    else if (cmd === 'back') await p.goBack(); else if (cmd === 'reload') await p.reload();
    else if (cmd === 'go') await p.evaluate(h => { location.hash = h; }, a[0]);
    else if (cmd !== 'see') return `no such command: ${cmd}`;
    if (cmd !== 'see') await p.waitForTimeout(700);
  };
  createServer((q, r) => { let s = ''; q.on('data', d => { s += d; }); q.on('end', async () => { let out = '';
    try { const { who, list } = JSON.parse(s); used[who] = (used[who] || 0) + 1; const free = who === 'lead' || who.startsWith('fix');
      if (!free && used[who] > LIMIT) return void r.end(`Your ${LIMIT} calls are used. Write your review now, and say what you did not reach.\n`); if (!free) out += `call ${used[who]} of ${LIMIT}\n`; for (const c of list) { const e = await act(who, c); if (e) { out += `! ${e}\n`; break; } }
      const me = people[who]; if (me?.page) { const v = await me.page.evaluate(read), png = await shot(me.page, `hand-${who}-${++me.n}`); out += `${v.at || '(start)'}  ${png}\n${v.words.join('\n')}\n${v.buttons.join('  ')}\n${v.more}${me.page.faults.length ? '\nFAULTS ' + me.page.faults.splice(0).join(' | ') : ''}`; }
    } catch (e) { out += '! ' + e.message.split('\n')[0]; } r.end(out + '\n'); }); }).listen(PORT, '127.0.0.1', () => console.log('ready'));
} else {
  const list = [[]]; for (const a of args) a === ',' ? list.push([]) : list.at(-1).push(a);
  const q = request({ port: PORT, host: '127.0.0.1', method: 'POST' }, r => { r.setEncoding('utf8'); r.on('data', d => process.stdout.write(d)); }); q.on('error', () => console.log('the hand is not running: node test/hand.mjs serve')); q.end(JSON.stringify({ who: name, list }));
}
