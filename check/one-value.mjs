// node check/one-value.mjs live|vue|page <folder>   Pictures for the walkthrough: one value, "Project name, from left", measured and marked.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [which, out] = process.argv.slice(2);
const port = { live: 9341, vue: 9342, page: 9343 }[which];
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'one-value-'))}`, '--window-size=1440,1000', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
setTimeout(() => { console.log('Stopped after 60 seconds'); chrome.kill(); process.exit(1); }, 60000).unref();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const find = `const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\\s+/g, ' ').trim();
  const name = [...document.querySelectorAll('p')].find((e) => own(e) === 'Lucerne Grand'); if (!name) return null;
  let card = name; while (card && !(card.querySelector('img') && getComputedStyle(card).overflow === 'hidden' && card.textContent.includes('Avg. Transacted'))) card = card.parentElement; if (!card) return null;`;
const box = `(() => { ${find} card.scrollIntoView({ block: 'center', behavior: 'instant' }); const c = card.getBoundingClientRect(), n = name.getBoundingClientRect();
  return { x: c.x + scrollX, y: c.y + scrollY, w: c.width, h: c.height, cardLeft: c.x, nameLeft: n.x, fromLeft: +(n.x - c.x).toFixed(1), nx: n.x + scrollX, ny: n.y + scrollY, nh: n.height }; })()`;
try {
  let page;
  for (let i = 0; i < 60 && !page; i++) { await wait(200); page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0; const open = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); open.get(d.id)?.(d); };
  const send = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
  const size = (width, height = 1000) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: false });
  const shot = async (name, x, y, width, height, scale = 1) => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: which === 'page', clip: { x, y, width, height, scale } }); writeFileSync(join(out, name), Buffer.from(r.result.data, 'base64')); console.log('saved', name); };
  if (which === 'page') {
    await size(1100);
    await send('Page.navigate', { url: 'http://127.0.0.1:6007/iframe.html?id=spec-check-overview--docs&viewMode=docs' });
    const at = `(() => { const h = [...document.querySelectorAll('h3')].find((e) => e.textContent.trim() === 'Project name'); if (!h) return null; const t = h.parentElement.querySelector('table'); t.querySelector('tbody tr').style.outline = '3px solid #E4002B'; const a = h.getBoundingClientRect(), b = t.getBoundingClientRect(); return { x: b.x + scrollX, y: a.y + scrollY, w: b.width, h: b.bottom - a.y }; })()`;
    let r; for (let i = 0; i < 60 && !r; i++) { await wait(400); r = await run(at); }
    await wait(800); r = await run(at);
    await shot('spec-check.png', r.x - 12, r.y - 12, r.w + 24, r.h + 24);
  } else {
    await size(1440);
    await send('Page.navigate', { url: which === 'live' ? 'https://rea-insight.com/' : 'http://127.0.0.1:6007/iframe.html?id=launchcard--default&viewMode=story' });
    let b; for (let i = 0; i < 60 && !b; i++) { await wait(400); await run('scrollBy(0, 400)'); b = await run(box); }
    if (!b) throw new Error('Card not found');
    await run('document.fonts.ready.then(() => 1)'); await wait(1200);
    for (let w = 1440; which === 'live' && w >= 1100; w -= 4) { await size(w); await wait(100); b = await run(box); if (Math.abs(b.w - 298) <= 0.5) break; }
    await wait(700); b = await run(box);
    console.log(which, JSON.stringify({ cardWidth: b.w, cardLeft: b.cardLeft, nameLeft: b.nameLeft, fromLeft: b.fromLeft }));
    console.log(which, await run(`(() => { ${find} const out = []; let e = name; while (e) { const s = getComputedStyle(e), r = e.getBoundingClientRect(); out.push([e.tagName, 'left ' + r.x, 'padding ' + s.paddingLeft, 'border ' + s.borderLeftWidth].join(' ')); if (e === card) break; e = e.parentElement; } return out.join(' | '); })()`));
    await shot(`${which}-card.png`, b.x - 16, b.y - 16, b.w + 32, b.h + 32);
    await shot(`${which}-zoom.png`, b.x - 12, b.ny - 14, 130, 48, 4);
  }
  ws.close();
} finally { chrome.kill(); }
process.exit(0);
