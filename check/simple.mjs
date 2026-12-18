// Measures components that are one single element, such as a button: normal and under the pointer. Also cards, part by part.
// node check/simple.mjs        measures Storybook. Part of npm run check.
// node check/simple.mjs live   measures the live site.
// To add one: a line in simple-list.mjs and its source in ui.mdx.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { simple } from './simple-list.mjs';
const which = process.argv[2] === 'live' ? 'live' : 'vue', port = which === 'live' ? 9336 : 9335;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const read = `(e) => { const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = (v) => { c.clearRect(0, 0, 1, 1); c.fillStyle = v; c.fillRect(0, 0, 1, 1); const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data; return !a ? 'None' : 'rgb(' + [r, g, b].join(', ') + ')' + (a < 255 ? ' ' + Math.round(a / 2.55) + '%' : ''); };
  const s = getComputedStyle(e), r = e.getBoundingClientRect(), t = document.createRange(); t.selectNodeContents(e);
  const shadow = s.boxShadow.split(/,(?![^(]*\\))/).map((x) => x.trim().match(/^(\\w+\\(.*?\\)) (.*)$/)).filter((m) => m && rgb(m[1]) !== 'None' && !/^0px 0px 0px 0px/.test(m[2])).map((m) => m[2] + ' ' + rgb(m[1])).join(', ');
  return { Width: +r.width.toFixed(1), Height: +r.height.toFixed(1), Padding: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(parseFloat).join(' '), 'Text from left': +(t.getBoundingClientRect().x - r.x).toFixed(1),
    Fill: rgb(s.backgroundColor), 'Corner radius': s.borderTopLeftRadius, 'Border width': s.borderTopWidth, Shadow: shadow || 'None',
    Font: s.fontFamily.split(',')[0].replace(/"/g, ''), 'Text size': s.fontSize, 'Text weight': s.fontWeight, 'Line height': s.lineHeight, 'Text colour': rgb(s.color) }; }`;
// One part of a card. Only what the part has: no fill, border or padding means no row for it.
const readParts = `(root, parts) => { const read = ${read}; const o = root.getBoundingClientRect();
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\\s+/g, ' ').trim();
  const text = (t) => { const e = [...root.querySelectorAll('*')].find((e) => own(e) === t); return e?.dataset.slot === 'label' ? e.parentElement : e; };
  const up = (e, test) => { while (e && !test(getComputedStyle(e))) e = e.parentElement; return e; };
  return Object.fromEntries(Object.entries(parts(root, text, up)).map(([name, e]) => { if (!e) return [name, {}];
    const v = read(e), s = getComputedStyle(e), r = e.getBoundingClientRect(), n = (x) => +x.toFixed(1);
    const out = { ...(e !== root && { 'From left': n(r.x - o.x), 'From top': n(r.y - o.y) }), Width: v.Width, Height: v.Height };
    if (v.Fill !== 'None') out.Fill = v.Fill;
    if (s.borderTopWidth !== '0px') Object.assign(out, { 'Border width': s.borderTopWidth, 'Border colour': rgbOf(s.borderTopColor) });
    if (s.borderTopLeftRadius !== '0px') out['Corner radius'] = s.borderTopLeftRadius;
    if (v.Padding !== '0 0 0 0') out.Padding = v.Padding;
    if (e === root) out['Inner padding (around the text)'] = getComputedStyle(up(root.querySelector('p:last-of-type'), (t) => parseFloat(t.paddingLeft) > 0)).padding;
    if (s.opacity !== '1') out.Opacity = s.opacity;
    if (v.Shadow !== 'None') out.Shadow = v.Shadow;
    if (own(e) || e.querySelector(':scope > [data-slot=label]')) for (const k of ['Font', 'Text size', 'Text weight', 'Line height', 'Text colour']) out[k] = v[k];
    return [name, out]; })); }`.replace('rgbOf(s.borderTopColor)', "(() => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = s.borderTopColor; c.fillRect(0, 0, 1, 1); return 'rgb(' + [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).join(', ') + ')'; })()");
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'simple-'))}`, '--window-size=1440,1000', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
setTimeout(() => { console.log('Stopped after 50 seconds'); chrome.kill(); process.exit(1); }, 50000).unref();
try {
  let page; for (let i = 0; i < 60 && !page; i++) { await wait(200); page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null); }
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const open = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); open.get(d.id)?.(d); };
  const send = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => { const { result } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (result?.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description); return result?.result?.value; };
  const out = { takenOn: new Date().toLocaleDateString('en-CA') };
  if (which === 'live') await send('Page.navigate', { url: 'https://rea-insight.com/' });
  const point = async (find) => { const at = await run(`(() => { const r = (${find}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`); await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at }); await wait(700); };
  for (const [name, c] of Object.entries(simple).filter(([, c]) => c.views)) {
    // 1280 wide: there the live GLS card is 285px, the width of the story.
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
    out[name] = {};
    // The view without a map is measured first: scrolling to a live card loads its map.
    for (const v of [...c.views].reverse()) {
      if (which === 'vue') await send('Page.navigate', { url: `http://127.0.0.1:6007/iframe.html?viewMode=story&id=${v.story}&globals=theme:rea;device:phone` });
      let found; for (let i = 0; i < 60 && !found; i++) { await wait(250); if (which === 'live') await run('scrollBy(0, 300)'); found = await run(`!!(${v.root})`).catch(() => false); }
      if (!found) throw new Error(`${v.story} not found (${which})`);
      if (v.hover) { await run(`(${v.root}).scrollIntoView({ block: 'center', behavior: 'instant' })`); for (let i = 0; i < 40 && !(await run(`!!(${v.root}).querySelector('img, canvas')`)); i++) await wait(250); }
      await run('document.fonts.ready.then(() => 1)'); await wait(800);
      const measure = `(${readParts})(${v.root}, (root, text, up) => (${v.parts}))`;
      out[name] = { ...(await run(measure)), ...out[name] };
      if (v.hover) { await point(v.root); const h = await run(measure); for (const [part, spec] of Object.entries(v.hover)) out[name][`${part}, under the pointer`] = { [spec]: h[part][spec] ?? (spec === 'Opacity' ? '1' : 'None') }; await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 900 }); }
    }
    await send('Emulation.clearDeviceMetricsOverride'); await run('scrollTo(0, 0)');
  }
  for (const [name, c] of Object.entries(simple).filter(([, c]) => !c.views)) {
    if (which === 'vue') await send('Page.navigate', { url: `http://127.0.0.1:6007/iframe.html?viewMode=story&id=${c.story}&globals=theme:rea;device:phone` });
    const find = which === 'live' ? c.live : `document.querySelector('#storybook-root ${c.selector}')`;
    let found; for (let i = 0; i < 60 && !found; i++) { await wait(250); found = await run(`!!(${find})`).catch(() => false); }
    if (!found) throw new Error(`${name} not found (${which})`);
    await run('document.fonts.ready.then(() => 1)'); await wait(800);
    const normal = await run(`(${read})(${find})`);
    const at = await run(`(() => { const r = (${find}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...at }); await wait(700); // the colour fades in
    const hover = await run(`(${read})(${find})`);
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1, y: 900 });
    out[name] = { Normal: normal, 'Under the pointer': Object.fromEntries(['Fill', 'Shadow', 'Text colour'].map((k) => [k, hover[k]])) };
  }
  writeFileSync(`check/simple-${which}.json`, JSON.stringify(out, null, 1) + '\n');
  console.log(`${which}: ${Object.keys(simple).join(', ')} measured`);
} finally { chrome.kill(); }
process.exit(0);
