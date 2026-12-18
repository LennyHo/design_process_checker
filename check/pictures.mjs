// node check/pictures.mjs live|vue [name] [computed]   The pictures on the Spec check pages. Opens Chrome's own Inspect panel on each component,
// puts a red box on its line and on one of its styles, and saves it in check/pictures. live also photographs the component on the site.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { simple } from './simple-list.mjs';
const which = process.argv[2], only = process.argv[3], out = 'check/pictures', computedOnly = process.argv[4] === 'computed'; // only: one component, so the other pictures stay as they are
// The style to mark in the Inspect panel.
const rules = {
  live: { LaunchCard: '.p-8px {' },
  vue: { LaunchCard: '.sm\\:p-\\(--space-sm\\) {' },
};
const stories = { LaunchCard: ['launchcard--default', '[data-slot=body]'] };
for (const [name, c] of Object.entries(simple)) { rules.live[name] = c.liveRule; rules.vue[name] = c.vueRule; stories[name] = [c.story, c.selector]; }
// The line to show in the Computed tab: the final value of the style in the red box.
const computed = { LaunchCard: 'padding-left', LoginButton: 'background-color', GlsCard: 'border-top-left-radius' };
const wanted = (name) => !only || name === only;
const port = which === 'live' ? 9337 : 9338;
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, '--remote-allow-origins=*', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'inspect-'))}`, '--window-size=1440,1000', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
setTimeout(() => { console.log('Stopped after 100 seconds'); chrome.kill(); process.exit(1); }, 100000).unref();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}`;
const connect = async (url) => {
  const ws = new WebSocket(url); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const open = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); open.get(d.id)?.(d); };
  const send = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); return r.result?.exceptionDetails ? 'ERR ' + (r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text) : r.result?.result?.value; };
  return { send, run };
};
const mark = `(() => { const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  const name = [...document.querySelectorAll('p')].find((e) => own(e) === 'Lucerne Grand'); if (!name) return null;
  let card = name; while (card && !(card.querySelector('img') && getComputedStyle(card).overflow === 'hidden' && card.textContent.includes('Avg. Transacted'))) card = card.parentElement; if (!card) return null;
  let body = name.parentElement; while (body !== card && getComputedStyle(body).paddingLeft === '0px') body = body.parentElement;
  card.scrollIntoView({ block: 'center', behavior: 'instant' });
  window.__parts = { ...window.__parts, LaunchCard: body, card };
  return Object.entries(window.__parts).map(([k, e]) => k + ': ' + e?.className); })()`;
const goTo = (id, selector) => `(() => { const e = document.querySelector('#storybook-root ${selector}'); if (!e || !location.href.includes('${id}')) return null; window.__parts = { it: e }; return 1; })()`;
try {
  let list; for (let i = 0; i < 60 && !list?.length; i++) { await wait(200); list = await fetch(base + '/json').then((r) => r.json()).then((l) => l.filter((t) => t.type === 'page')).catch(() => null); }
  const target = list[0]; const page = await connect(target.webSocketDebuggerUrl);
  // 1280 wide: there the live launch card is 298px, the size it was measured at.
  await page.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
  // Up close, with no red box: it would cover the edge you want to see.
  const photo = async (name, part, pad) => {
    if (computedOnly) return;
    const box = await page.run(`(() => { const e = ${part}, r = e.getBoundingClientRect(); return { x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height }; })()`);
    await wait(300);
    const shot = await page.send('Page.captureScreenshot', { format: 'png', clip: { x: box.x - pad, y: box.y - pad, width: box.width + 2 * pad, height: box.height + 2 * pad, scale: 2 } });
    writeFileSync(join(out, name), Buffer.from(shot.result.data, 'base64')); console.log('saved', name, JSON.stringify(box));
  };
  // The whole screen, with the component in a red box.
  const wholePage = async (name, part) => {
    if (computedOnly) return;
    // A separate box on top of the page: an outline is cut off when the list around a card hides what sticks out.
    await page.run(`(() => { const r = ${part}.getBoundingClientRect(), b = document.createElement('div'); b.id = 'red-box'; b.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;box-sizing:border-box;border:4px solid #E4002B;left:' + (r.x - 8) + 'px;top:' + (r.y - 8) + 'px;width:' + (r.width + 16) + 'px;height:' + (r.height + 16) + 'px'; document.body.append(b); })()`); await wait(300);
    const whole = await page.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, `live-page-${name}.png`), Buffer.from(whole.result.data, 'base64'));
    await page.run(`document.getElementById('red-box').remove()`);
  };
  const first = stories[only] ?? Object.values(stories)[0];
  const open = async ([id, selector]) => { await page.send('Page.navigate', { url: `http://127.0.0.1:6007/iframe.html?viewMode=story&id=${id}&globals=theme:rea;device:phone` }); for (let i = 0; i < 60; i++) { await wait(250); if (await page.run(goTo(id, selector)) === 1) return; } throw new Error('Not found: ' + id); };
  if (which === 'live') {
    await page.send('Page.navigate', { url: 'https://rea-insight.com/' }); await wait(2500);
    for (const [name, c] of Object.entries(simple).filter(([n]) => wanted(n))) {
      const part = `window.__parts.${name}`; let found; for (let i = 0; i < 40 && found !== true; i++) { await wait(250); if (c.views) await page.run('scrollBy(0, 400)'); found = await page.run(`!!((window.__parts ??= {}).${name} = ${c.live})`); }
      if (found !== true) throw new Error('Not on the live page: ' + name);
      if (c.views) { for (const pause of [5000, 1000]) { await page.run(`${part}.scrollIntoView({ block: 'center', behavior: 'instant' })`); await wait(pause); } } // the map loads, and what loads above the card pushes it down
      await wait(1500); await photo(`live-${name}.png`, part, 12); await wholePage(name, part);
    }
    if (wanted('LaunchCard')) {
    let m; for (let i = 0; i < 50 && !Array.isArray(m); i++) { await wait(400); await page.run('scrollBy(0, 400)'); m = await page.run(mark); }
    console.log(Array.isArray(m) ? m.join('\n') : m); await wait(1500); await page.run(mark);
    await photo('live-LaunchCard.png', 'window.__parts.card', 12);
    await wholePage('LaunchCard', 'window.__parts.card');
    }
  } else await open(first);
  const front = await fetch(`${base}/json/new?${encodeURIComponent(`${base}/devtools/inspector.html?ws=127.0.0.1:${port}/devtools/page/${target.id}&panel=elements`)}`, { method: 'PUT' }).then((r) => r.json());
  const dt = await connect(front.webSocketDebuggerUrl);
  await dt.send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 420, deviceScaleFactor: 2, mobile: false });
  await dt.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  await wait(1500); await dt.run(`localStorage.setItem('screencast-enabled', 'false'); localStorage.setItem('screencastEnabled', 'false'); localStorage.setItem('ui-theme', '"default"'); localStorage.setItem('uiTheme', '"default"')`);
  await dt.send('Page.reload'); await wait(3500);
  console.log('devtools:', await dt.run('document.title + " " + location.href.slice(0, 80)'));
  const select = (part) => dt.run(`(async () => { const SDK = await import('/devtools/core/sdk/sdk.js'); const Common = await import('/devtools/core/common/common.js');
    const t = SDK.TargetManager.TargetManager.instance().primaryPageTarget(); const dom = t.model(SDK.DOMModel.DOMModel); await dom.requestDocument();
    const r = await t.runtimeAgent().invoke_evaluate({ expression: 'window.__parts.${part}' }); const node = await dom.pushNodeToFrontend(r.result.objectId);
    await Common.Revealer.reveal(node); return node.nodeName(); })()`);
  for (const name of Object.keys(rules[which]).filter(wanted)) {
    const part = which === 'live' ? name : 'it';
    if (which === 'vue') { await open(stories[name]); await wait(700); }
    let n; for (let i = 0; i < 8; i++) { n = await select(part); if (!String(n).startsWith('ERR')) break; await wait(700); }  await wait(800);
    console.log(name, JSON.stringify(await dt.run(`(async () => { await new Promise((r) => setTimeout(r, 1500)); const all = (root, sel) => { const o = []; const go = (n) => { for (const e of n.querySelectorAll('*')) { if (e.matches(sel)) o.push(e); if (e.shadowRoot) go(e.shadowRoot); } }; go(root); return o; };
      all(document, '[data-red]').forEach((e) => { e.style.outline = ''; e.removeAttribute('data-red'); });
      const red = (e) => { e.setAttribute('data-red', ''); e.style.outline = '3px solid #E4002B'; e.style.outlineOffset = '-3px'; };
      const li = all(document, 'li.selected').find((e) => e.getBoundingClientRect().width > 100 && e.textContent.includes('class')); if (li) { li.scrollIntoView({ block: 'center' }); red(li); }
      const want = ${JSON.stringify(rules[which][name])};
      let secs, hit; for (let i = 0; i < 12 && !hit; i++) { await new Promise((r) => setTimeout(r, 300)); secs = all(document, '.styles-section'); hit = secs.find((e) => e.textContent.replace(/[\\u200b]/g, '').replace(/\\s+/g, ' ').includes('Class-like: ' + want)); }
      if (hit) { hit.scrollIntoView({ block: 'center' }); red(hit); }
      return { line: li?.textContent.slice(0, 160), rule: hit?.textContent.replace(/\\s+/g, ' ').slice(0, 200), first: hit ? '' : secs.slice(0, 5).map((e) => e.textContent.replace(/\\s+/g, ' ').slice(0, 90)) }; })()`)));
    await wait(400);
    const r = await dt.send('Page.captureScreenshot', { format: 'png' }); if (!computedOnly) writeFileSync(join(out, `inspect-${which}-${name}.png`), Buffer.from(r.result.data, 'base64'));
    // The same element in the Computed tab, filtered to one line.
    const box = await dt.run(`(async () => { const all = (sel) => { const o = []; const go = (n) => { for (const e of n.querySelectorAll('*')) { if (e.matches(sel)) o.push(e); if (e.shadowRoot) go(e.shadowRoot); } }; go(document); return o; }, pause = (ms) => new Promise((r) => setTimeout(r, ms)), shown = (e) => e.getBoundingClientRect().width > 0;
      const tab = (t) => all('[role=tab]').find((e) => shown(e) && e.textContent.trim() === t); const press = (e) => { for (const k of ['mousedown', 'mouseup', 'click']) e.dispatchEvent(new MouseEvent(k, { bubbles: true, composed: true, button: 0 })); };
      press(tab('Computed')); await pause(1200);
      const filter = all('[contenteditable], input').filter((e) => shown(e) && e.getBoundingClientRect().x > 600)[0];
      if (!filter) return 'no filter box';
      filter.focus(); document.execCommand('insertText', false, '${computed[name]}'); await pause(1200);
      return { x: 677, y: 28, width: 323, height: 300 }; })()`);
    console.log('computed', JSON.stringify(box));
    const c = await dt.send('Page.captureScreenshot', { format: 'png', ...(box?.width && { clip: { ...box, scale: 1 } }) }); writeFileSync(join(out, `computed-${which}-${name}.png`), Buffer.from(c.result.data, 'base64'));
    await dt.run(`document.execCommand('selectAll'); document.execCommand('delete')`);
  }
} finally { chrome.kill(); }
process.exit(0);
