// node measure-page.mjs <url> <output.json>   Measures the card in a clean Chrome (no extensions) at 200% scale,
// so 1px borders are drawn as 1px. At 150% scaling Chrome draws them as 0.67px.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [url, output] = process.argv.slice(2);
const profile = mkdtempSync(join(tmpdir(), 'launch-card-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${profile}`, '--force-device-scale-factor=2', '--window-size=1440,1000', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let page;
  for (let i = 0; i < 40 && !page; i++) { await wait(250); page = await fetch('http://127.0.0.1:9333/json').then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0; const open = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); open.get(d.id)?.(d); };
  const send = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
  await send('Page.navigate', { url });
  let found = false;
  for (let i = 0; i < 60 && !found; i++) {
    await wait(500);
    await run('scrollBy(0, 400)'); // the live card only loads when scrolled to
    found = await run(`(() => { const p = [...document.querySelectorAll('p')].find((e) => e.textContent.trim() === 'Lucerne Grand'); p?.scrollIntoView({ block: 'center', behavior: 'instant' }); return !!p && document.body.textContent.includes('131 units available'); })()`);
  }
  if (!found) throw new Error('Card not found. Page title: ' + (await run('document.title')) + ' / ' + (await run('document.body.innerText.slice(0, 300)')));
  await run('document.fonts.ready.then(() => 1)');
  await wait(1500);
  // The live card stretches with the window. Find the window where it is 298px wide, the width of the copy.
  const measure = readFileSync(new URL('./measure.js', import.meta.url), 'utf8');
  let result;
  for (let width = 1440; width >= 1100; width -= 4) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 2, mobile: false });
    await wait(120);
    result = await run(measure);
    if (Math.abs(result.card.w - 298) <= 0.5) break;
  }
  writeFileSync(output, '{\n' + Object.entries(result).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n');
  console.log(output, 'scale', await run('devicePixelRatio'), 'window', await run('innerWidth'));
  ws.close();
} finally { chrome.kill(); }
process.exit(0);
