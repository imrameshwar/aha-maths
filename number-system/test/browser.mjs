// Shared browser helper for tests and screenshots. Uses this Mac's real graphics card unless soft:true.
//   import { open, shot, close } from './browser.mjs'
//   const p = await open('ch2', { w:360, h:640, lang:'hi', flat:true, slow:6, save:{...} });
//   await shot(p, 'ch2-hi'); await p.locator('[data-act="hang:s"]').click(); console.log(p.faults); await close();
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

export const BASE = process.env.BASE || 'http://127.0.0.1:8080/number-system/index.html';
const SHOTS = new URL('../shots/', import.meta.url).pathname;
let browser;

export async function open(hash = '', { w = 360, h = 640, dpr = 2, lang = 'en', flat = false, calm = false, slow = 1, save = {}, soft = false, noStorage = false, text = 1 } = {}) {
  browser ??= await chromium.launch({ args: soft ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 800, isMobile: w < 800,
    reducedMotion: calm ? 'reduce' : 'no-preference', locale: lang === 'hi' ? 'hi-IN' : 'en-IN' });
  await ctx.addInitScript(([s, none]) => {
    if (none) Object.defineProperty(window, 'localStorage', { get() { throw new Error('storage is off'); } });
    else if (!localStorage.getItem('aha-number-system')) localStorage.setItem('aha-number-system', JSON.stringify(s));
  }, [{ lang, flat, ...save }, noStorage]);
  const page = await ctx.newPage();
  page.faults = [];
  page.on('pageerror', e => page.faults.push('error: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') page.faults.push('console: ' + m.text()); });
  page.on('requestfailed', r => page.faults.push('failed: ' + r.url()));
  page.on('response', r => { if (r.status() >= 400) page.faults.push(r.status() + ': ' + r.url()); });
  if (slow > 1) { const c = await ctx.newCDPSession(page); await c.send('Emulation.setCPUThrottlingRate', { rate: slow }); }
  await page.goto(BASE + (hash ? '#' + hash : ''), { waitUntil: 'load' });
  if (text !== 1) await page.addStyleTag({ content: `html{font-size:${text * 100}%!important}` });
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1', null, { timeout: 8000 }).catch(() => page.faults.push('never became ready'));
  return page;
}
export async function shot(page, name, opts = {}) {
  mkdirSync(SHOTS, { recursive: true });
  const path = `${SHOTS}${name}.png`; await page.screenshot({ path, ...opts }); return path;
}
export async function close() { await browser?.close(); browser = undefined; }

// Text that is cut off, off-screen or too small; controls under 44 px. Returns a list of plain sentences.
export const inspect = page => page.evaluate(() => {
  const out = [], W = innerWidth, seen = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > 0.05 && !e.closest('[hidden],[inert],.sr'); };
  const name = e => `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : ''} "${(e.textContent || '').trim().slice(0, 30)}"`;
  if (document.documentElement.scrollWidth > W + 1) out.push(`page scrolls sideways: ${document.documentElement.scrollWidth} > ${W}`);
  for (const e of document.querySelectorAll('body *')) {
    if (!seen(e) || e.closest('svg') && e.tagName !== 'text') continue;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e), own = [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
    if (own && !e.closest('[data-scroll-x]')) {
      if (r.right > W + 1 || r.left < -1) out.push(`off the side: ${name(e)}`);
      if (e.tagName !== 'text' && parseFloat(s.fontSize) < 13) out.push(`tiny text ${s.fontSize}: ${name(e)}`);
      if (['hidden', 'clip'].includes(s.overflowX) && e.scrollWidth > e.clientWidth + 1 || ['hidden', 'clip'].includes(s.overflowY) && e.scrollHeight > e.clientHeight + 2) out.push(`cut off: ${name(e)}`);
    }
    if (e.matches('button,a[href],input,select,[role=button],[role=slider]') && (r.width < 43.5 || r.height < 43.5) && !e.closest('p')) out.push(`small target ${Math.round(r.width)}x${Math.round(r.height)}: ${name(e)}`);
  }
  return [...new Set(out)];
});
