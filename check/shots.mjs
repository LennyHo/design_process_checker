// node check/shots.mjs <folder>   Screenshots for the evidence: the live card, the Vue card, its code and the check pages.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const out = process.argv[2];
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9335', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'shots-'))}`, '--window-size=1440,1000', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const findCard = `(() => { const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\\s+/g, ' ').trim();
  let r = [...document.querySelectorAll('p')].find((e) => own(e) === 'Lucerne Grand'); if (!r) return null;
  while (!(r.querySelector('img') && getComputedStyle(r).overflow === 'hidden' && r.textContent.includes('Avg. Transacted'))) r = r.parentElement;
  r.scrollIntoView({ block: 'center', behavior: 'instant' }); const b = r.getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, w: b.width, h: b.height }; })()`;
try {
  let page;
  for (let i = 0; i < 40 && !page; i++) { await wait(250); page = await fetch('http://127.0.0.1:9335/json').then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0; const open = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); open.get(d.id)?.(d); };
  const send = (method, params = {}) => new Promise((r, no) => { open.set(++id, r); setTimeout(() => no(new Error('No answer: ' + method)), 30000).unref(); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
  const size = (width, height = 1000) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: false });
  const shot = async (name, c, pad = 16) => {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: c.x - pad, y: c.y - pad, width: c.w + pad * 2, height: c.h + pad * 2, scale: 1 } });
    writeFileSync(join(out, name), Buffer.from(r.result.data, 'base64')); console.log('saved', name);
  };
  const open_ = async (url, ready) => { await send('Page.navigate', { url }); for (let i = 0; i < 80; i++) { await wait(400); if (await run(ready)) break; } await run('document.fonts.ready.then(() => 1)'); await wait(1200); };

  if (!process.env.SKIP_CARDS) {
  // 1. Live site, at the window width where the card is 298px wide, like the copy.
  await size(1440);
  await send('Page.navigate', { url: 'https://rea-insight.com/' });
  let card;
  for (let i = 0; i < 60 && !card; i++) { await wait(500); await run('scrollBy(0, 400)'); card = await run(findCard); }
  if (!card) throw new Error('Live card not found');
  await run('document.fonts.ready.then(() => 1)'); await wait(1500);
  for (let w = 1440; w >= 1100; w -= 4) { await size(w); await wait(120); card = await run(findCard); if (Math.abs(card.w - 298) <= 0.5) break; }
  await wait(800); card = await run(findCard);
  await shot('1-live-card.png', card);

  // 2. The Vue copy in Storybook.
  await size(1000);
  await open_('http://localhost:6007/iframe.html?id=launchcard--default&viewMode=story', `!!(${findCard})`);
  await shot('2-vue-card.png', await run(findCard));
  }

  // 3. Its code, as Storybook shows it under "Show code".
  await open_('http://localhost:6007/iframe.html?id=launchcard--docs&viewMode=docs', `[...document.querySelectorAll('button')].some((b) => b.textContent.trim() === 'Show code')`);
  await run(`[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Show code').click()`); await wait(1200);
  await shot('3-vue-card-code.png', await run(`(() => { const r = document.querySelector('.sbdocs-preview').getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height }; })()`), 8);

  // 4 and 5. The check pages, top part.
  for (const [n, sid] of [['4-spec-check.png', 'spec-check-overview--docs'], ['5-sync-status.png', 'sync-status--docs']]) {
    await open_(`http://localhost:6007/iframe.html?id=${sid}&viewMode=docs`, `!!document.querySelector('table')`);
    await shot(n, { x: 0, y: 0, w: 1000, h: n.startsWith('4') ? 1000 : 900 }, 0);
  }
  // 6. The component's own code file, as it is in VS Code.
  const src = (await import('node:fs')).readFileSync(new URL('../src/LaunchCard.vue', import.meta.url), 'utf8');
  const lines = src.split('\n'); const start = lines.findIndex((l) => l.startsWith('<template>'));
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const html = `<html><body style="margin:0;background:#1e1e1e;color:#d4d4d4;font:13px/1.55 Consolas,monospace"><div style="padding:12px 0;color:#9cdcfe;font:600 13px Segoe UI;padding-left:16px">C:\\nuxt_ui_practice\\src\\LaunchCard.vue</div><pre id="c" style="margin:0;padding:0 16px 16px">${lines.slice(start, start + 46).map((l, i) => `<span style="color:#858585;display:inline-block;width:36px">${start + i + 1}</span>${esc(l)}`).join('\n')}</pre></body></html>`;
  writeFileSync(join(out, 'code.html'), html);
  await size(1000);
  await open_('file:///' + join(out, 'code.html').replace(/\\/g, '/'), `!!document.getElementById('c')`);
  await shot('6-launch-card-source.png', await run(`(() => { const r = document.body.getBoundingClientRect(); return { x: 0, y: 0, w: Math.min(document.getElementById('c').scrollWidth, 1000), h: r.height }; })()`), 0);
  ws.close();
} finally { chrome.kill(); }
process.exit(0);
