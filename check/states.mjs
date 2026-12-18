// node check/states.mjs live|vue   Measures the launch card's other states (see launchStates in parts.mjs) the same way as Default. Writes check/states-live.json or states-vue.json.
// live also photographs each card, up close and on the page with a red box. vue is part of npm run check.
import { spawn } from 'node:child_process';
import { copyFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launchStates, stateMeasure, stateParts, stateReady } from './parts.mjs';
const side = process.argv[2] === 'live' ? 'live' : 'vue', port = side === 'live' ? 9361 : 9362, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'states-'))}`, '--window-size=1440,1000', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
setTimeout(() => { console.log('Stopped after 50 seconds'); chrome.kill(); process.exit(1); }, 50000).unref();
try {
  let page; for (let i = 0; i < 60 && !page; i++) { await wait(200); page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null); }
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const open = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); open.get(d.id)?.(d); };
  const send = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => { const r = (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
  const screen = (deviceScaleFactor) => send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor, mobile: false }); // 1280 wide: there the live card is 298px, the width of the story
  const out = {}, temp = mkdtempSync(join(tmpdir(), 'state-pictures-')), files = [];
  await screen(2); if (side === 'live') await send('Page.navigate', { url: 'https://rea-insight.com/' });
  for (const s of launchStates) {
    if (side === 'vue') await send('Page.navigate', { url: `http://127.0.0.1:6007/iframe.html?viewMode=story&id=${s.story}&globals=theme:rea;device:phone` });
    let found; for (let i = 0; i < 60 && !found; i++) { await wait(300); if (side === 'live') await run('scrollBy(0, 400)'); found = await run(stateReady(s.title)).catch(() => false); }
    if (!found) throw new Error(`${s.title} not found (${side}). If it left the live site, pick another card in this state: parts.mjs, launchStates.`);
    await run('document.fonts.ready.then(() => 1)'); await wait(1200);
    out[s.name] = Object.fromEntries(Object.entries(await run(stateMeasure(s.title))).filter(([, v]) => v !== 'missing'));
    if (side !== 'live') continue;
    await screen(1); await run(`window.__card = ${stateParts(s.title)}.card; __card.scrollIntoView({ block: 'center', behavior: 'instant' }); 1`); await wait(1500);
    const r = await run('(() => { const r = __card.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, sy: scrollY }; })()'), file = s.name.replaceAll(' ', '-');
    const save = async (name, params) => { writeFileSync(join(temp, name), Buffer.from((await send('Page.captureScreenshot', { format: 'png', ...params })).result.data, 'base64')); files.push(name); };
    await save(`live-${file}.png`, { clip: { x: r.x - 12, y: r.y + r.sy - 12, width: r.w + 24, height: r.h + 24, scale: 2 } });
    await run(`(() => { const b = document.createElement('div'); b.id = 'red-box'; b.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;box-sizing:border-box;border:4px solid #E4002B;left:${r.x - 8}px;top:${r.y - 8}px;width:${r.w + 16}px;height:${r.h + 16}px'; document.body.append(b); })()`); await wait(200);
    await save(`live-page-${file}.png`); await run(`document.getElementById('red-box').remove()`); await screen(2);
  }
  writeFileSync(`check/states-${side}.json`, JSON.stringify(out, null, 1) + '\n'); for (const f of files) copyFileSync(join(temp, f), join('check/pictures', f));
  console.log(`${side}: ${Object.entries(out).map(([k, v]) => `${k} ${v.card.w} x ${v.card.h}, ${Object.keys(v).length} parts`).join('; ')} measured`);
} finally { chrome.kill(); }
process.exit(0);
