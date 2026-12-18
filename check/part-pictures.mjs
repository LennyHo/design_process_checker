// node check/part-pictures.mjs live|vue <name> [part | 1/2 | 2/2]   A state of the launch card has its own name, such as "LaunchCard Price Up".
//   1/2 and 2/2 each take half the parts, so a big card can run as two at the same time.
// One picture of Chrome's Computed tab for every part of a component: its box, and the final value of each style
// that the Spec check page compares. Chrome Inspect shows one element at a time, so each part needs its own picture. Saved as check/pictures/part-<side>-<name>-<part>.png
import { spawn } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cardParts, launchParts, launchStates, stateParts, stateReady } from './parts.mjs';
import { simple } from './simple-list.mjs';
const [, , which, name, only] = process.argv;
const port = 9350 + ['LaunchCard', 'LoginButton', 'GlsCard', ...launchStates.map((s) => s.name)].indexOf(name) * 2 + (which === 'live' ? 0 : 1) + (only === '2/2' ? 20 : 0);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const every = JSON.parse(readFileSync('check/components.json', 'utf8')).components.find((c) => (!c.state || c.state === 'Default' ? c.name : `${c.name} ${c.state}`) === name).looks;
// The space around a card's text sits on a box inside the card, so that box gets a picture of its own.
const around = every[0].rows.find((r) => /^Inner padding/.test(r.spec)); if (around) every.push({ name: 'Card inner', rows: [{ ...around, spec: 'Padding' }] });
const half = Math.ceil(every.length / 2);
const looks = only === '1/2' ? every.slice(0, half) : only === '2/2' ? every.slice(half) : every.filter((l) => !only || l.name === only);
const css = { Width: ['width'], Height: ['height'], Font: ['font-family'], 'Text size': ['font-size'], 'Text weight': ['font-weight'], 'Line height': ['line-height'], 'Text colour': ['color'], Fill: ['background-color'], 'Border colour': ['border-top-color'], 'Border width': ['border-top-width'], 'Corner radius': ['border-top-left-radius'], Padding: ['padding-top', 'padding-right', 'padding-bottom', 'padding-left'], Opacity: ['opacity'], Shadow: ['box-shadow'], 'Inner edge': ['box-shadow'] };
const c = simple[name], state = launchStates.find((s) => s.name === name);
// Every place to visit, and how to find the parts there.
const places = state ? [{ story: state.story, ready: stateReady(state.title), parts: stateParts(state.title) }] : name === 'LaunchCard' ? [{ story: 'launchcard--default', ready: `[...document.querySelectorAll('p')].some((e) => e.textContent.trim() === 'Lucerne Grand') && document.body.textContent.includes('131 units available')`, parts: launchParts.trim() }]
  : c.views ? c.views.map((v) => ({ story: v.story, ready: v.root, parts: `({ ...${cardParts(v)}, root: ${v.root} })` }))
  : [{ story: c.story, ready: which === 'live' ? c.live : `document.querySelector('#storybook-root ${c.selector}')`, parts: `({ Normal: ${which === 'live' ? c.live : `document.querySelector('#storybook-root ${c.selector}')`} })` }];
const partKeys = { Card: 'card', Photo: 'photo', 'Tags row': 'tags', 'New tag': 'tagNew', 'Tenure tag': 'tagPlain', 'Completion tag': 'tagLast', 'Project name': 'name', Address: 'address', 'Sale RealValue label': 'label', 'Help icon': 'helpIcon', 'Sale price': 'value', 'Red change badge': 'changeDown', 'Green change badge': 'changeDown', 'Grey change badge': 'changeNone', 'Sales bar': 'bar', 'Sold share': 'barSold', 'Available share': 'barLeft', 'Sold text': 'sold', 'Units sold text': 'soldUnits', 'Units available text': 'available', 'Transactions panel': 'box', 'Transactions number': 'boxValue' };
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, '--remote-allow-origins=*', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'parts-'))}`, '--window-size=1440,1000', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
setTimeout(() => { console.log('Stopped after 100 seconds'); chrome.kill(); process.exit(1); }, 100000).unref();
const base = `http://127.0.0.1:${port}`;
const connect = async (url) => {
  const ws = new WebSocket(url); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const open = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); open.get(d.id)?.(d); };
  const send = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text); return r.result?.result?.value; };
  return { send, run };
};
// Storybook reloads its pages whenever a file in this project changes, so the pictures wait in a temporary folder until the end.
const waiting = mkdtempSync(join(tmpdir(), 'part-pictures-')), files = [];
let place, saved = 0, compared = 0; const off = [], hidden = [];
try {
  let list; for (let i = 0; i < 60 && !list?.length; i++) { await wait(200); list = await fetch(base + '/json').then((r) => r.json()).then((l) => l.filter((t) => t.type === 'page')).catch(() => null); }
  const page = await connect(list[0].webSocketDebuggerUrl);
  await page.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
  const open = async (p) => {
    if (which === 'vue' || !(await page.run('location.href')).includes('rea-insight')) await page.send('Page.navigate', { url: which === 'live' ? 'https://rea-insight.com/' : `http://127.0.0.1:6007/iframe.html?viewMode=story&id=${p.story}&globals=theme:rea;device:phone` });
    for (let i = 0; ; i++) { if (i > 80) throw new Error('Not found: ' + p.story); await wait(250); if (which === 'live') await page.run('scrollBy(0, 300)'); if (await page.run(`document.readyState !== 'loading' && !!(${p.ready})`).catch(() => false)) break; }
    await wait(1200); await page.run(`window.__parts = ${p.parts}; 1`);
  };
  place = places[0]; await open(place); if (process.env.SLOW) console.log(Math.round(performance.now()), 'page open');
  const front = await fetch(`${base}/json/new?${encodeURIComponent(`${base}/devtools/inspector.html?ws=127.0.0.1:${port}/devtools/page/${list[0].id}&panel=elements`)}`, { method: 'PUT' }).then((r) => r.json());
  const dt = await connect(front.webSocketDebuggerUrl);
  await dt.send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 640, deviceScaleFactor: 2, mobile: false });
  await dt.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  for (let i = 0; i < 60 && !(await dt.run(`location.pathname.includes('inspector') && document.readyState !== 'loading'`).catch(() => false)); i++) await wait(200);
  await wait(800); await dt.run(`for (const [k, v] of [['screencast-enabled', 'false'], ['screencastEnabled', 'false'], ['ui-theme', '"default"'], ['uiTheme', '"default"']]) localStorage.setItem(k, v)`);
  await dt.send('Page.reload'); await wait(3500);
  await dt.run(`window.__all = (sel) => { const o = []; const go = (n) => { for (const e of n.querySelectorAll('*')) { if (e.matches(sel)) o.push(e); if (e.shadowRoot) go(e.shadowRoot); } }; go(document); return o; };
    window.__pause = (ms) => new Promise((r) => setTimeout(r, ms)); window.__shown = (e) => e.getBoundingClientRect().width > 0;
    window.__press = (e) => { for (const k of ['mousedown', 'mouseup', 'click']) e.dispatchEvent(new MouseEvent(k, { bubbles: true, composed: true, button: 0 })); }; 1`);
  const select = async (key, hover) => { for (let i = 0; ; i++) { try { return await dt.run(`(async () => { const SDK = await import('/devtools/core/sdk/sdk.js'); const Common = await import('/devtools/core/common/common.js');
    const t = SDK.TargetManager.TargetManager.instance().primaryPageTarget(), dom = t.model(SDK.DOMModel.DOMModel), cssModel = t.model(SDK.CSSModel.CSSModel); await dom.requestDocument();
    const get = async (x) => dom.pushNodeToFrontend((await t.runtimeAgent().invoke_evaluate({ expression: x })).result.objectId);
    if (window.__forced) { cssModel.forcePseudoState(window.__forced, 'hover', false); window.__forced = null; }
    const node = await get('window.__parts[' + JSON.stringify(${JSON.stringify(key)}) + ']');
    if (${!!hover}) { window.__forced = await get('window.__parts.root ?? window.__parts[' + JSON.stringify(${JSON.stringify(key)}) + ']'); cssModel.forcePseudoState(window.__forced, 'hover', true); }
    await Promise.race([Common.Revealer.reveal(node), new Promise((_, no) => setTimeout(() => no(new Error('reveal took too long')), 3000))]); return node.nodeName(); })()`); } catch (e) { if (process.env.SLOW) console.log(key, String(e.message).slice(0, 160)); if (i > 8) throw e; await wait(400); await page.run(`window.__parts = ${place.parts}; 1`); } } };
  let ready = false; const done = new Set();
  for (const p of places) {
    if (p !== places[0] || which === 'vue') { place = p; await open(p); await wait(500); }
    for (const l of looks) {
      const base = l.name.split(', under the pointer')[0], hover = /under the pointer/i.test(l.name), key = l.name === 'Card inner' ? 'inner' : name.startsWith('LaunchCard') ? partKeys[l.name] : name === 'LoginButton' ? 'Normal' : base;
      if (done.has(l.name) || !(await page.run(`!!window.__parts[${JSON.stringify(key)}]`))) continue;
      done.add(l.name); await select(key, hover);
      const want = [...new Set(l.rows.flatMap((r) => css[r.spec] ?? []))];
      await dt.run(`(async () => {
        if (!${ready}) { __press(__all('[role=tab]').find((e) => __shown(e) && e.textContent.trim() === 'Computed')); await __pause(1200); }
        const filter = __all('[contenteditable], input').filter((e) => __shown(e) && e.getBoundingClientRect().x > 600)[0];
        if (!${ready}) __press(__all('button, devtools-button').find((e) => __shown(e) && /regular expression/i.test(e.title + ' ' + (e.getAttribute('aria-label') ?? ''))));
        filter.focus(); document.execCommand('selectAll'); document.execCommand('insertText', false, ${JSON.stringify(`^(${want.join('|')})$`)}); })()`);
      // The panel follows the selected part with a delay. Wait until every line in it, and its box, is what the page itself says about this part, twice in a row.
      let got, calm = 0;
      for (let i = 0; i < 25 && calm < 2; i++) {
        await wait(120);
        const real = await page.run(`(() => { const s = getComputedStyle(window.__parts[${JSON.stringify(key)}]), o = {}; for (const k of ${JSON.stringify(want)}) o[k] = s.getPropertyValue(k); const n = (k) => parseFloat(s.getPropertyValue(k)) || 0;
          o.box = s.width === 'auto' ? null : s.boxSizing === 'border-box' ? n('width') - n('padding-left') - n('padding-right') - n('border-left-width') - n('border-right-width') : n('width'); return o; })()`);
        got = await dt.run(`(() => { const rows = __all('.computed-style-property').filter(__shown).map((e) => [e.querySelector('.webkit-css-property')?.textContent, e.textContent.replace(/\\s+/g, ' ').trim()]).map(([k, t]) => [k, t.slice(k?.length ?? 0).trim()]);
          const fonts = __all('.font-stats-item, .font-usage').filter(__shown).at(-1), last = __all('li').filter((e) => __shown(e) && e.getBoundingClientRect().x > 670).at(-1);
          return { rows: Object.fromEntries(rows.filter(([k]) => k)), box: __all('div').filter((e) => e.childElementCount < 6 && e.getBoundingClientRect().x > 670 && __shown(e) && /^\\s*[\\d.]+\\s*×\\s*[\\d.]+\\s*$/.test(e.textContent)).at(-1)?.textContent.trim(), end: Math.max(...[fonts, last].filter(Boolean).map((e) => e.getBoundingClientRect().bottom)) }; })()`);
        const tidy = (x) => String(x).replace(/[\s"']/g, '');
        const same = Object.keys(got.rows).length && Object.entries(got.rows).every(([k, v]) => tidy(v) === tidy(real[k])) && (real.box === null || got.box && Math.abs(parseFloat(got.box) - real.box) < 0.6);
        calm = same ? calm + 1 : 0;
        if (i === 24) off.push(`${l.name}: the panel never settled. Panel ${JSON.stringify(got)}, page ${JSON.stringify(real)}`);
      }
      ready = true;
      const r = await dt.send('Page.captureScreenshot', { format: 'png', clip: { x: 677, y: 28, width: 323, height: Math.min(612, Math.max(300, got.end - 28 + 10)), scale: 1 } });
      files.push(`part-${which}-${name.replaceAll(' ', '-')}-${l.name.replace(/[^A-Za-z]+/g, '-')}.png`); writeFileSync(join(waiting, files.at(-1)), Buffer.from(r.result.data, 'base64')); saved++;
      if (process.env.SLOW) console.log(Math.round(performance.now() / 100) / 10, l.name, calm, off.at(-1)?.slice(0, 1500) ?? '');
      // The numbers in the picture must be the numbers in the table.
      for (const r of l.rows) {
        const keys = css[r.spec], value = r[which]; if (!keys || value === undefined || r.spec === 'Shadow' || r.spec === 'Inner edge') continue;
        const seen = keys.map((k) => got.rows[k]).filter((x) => x !== undefined); if (!seen.length || seen[0] === 'auto') { hidden.push(`${l.name}, ${r.spec}`); continue; }
        compared++;
        const want = String(value).split(' '), four = r.spec === 'Padding' ? [want[0], want[1] ?? want[0], want[2] ?? want[0], want[3] ?? want[1] ?? want[0]].map(parseFloat).join() : null;
        const ok = four ? seen.length < 4 || seen.map(parseFloat).join() === four : r.spec === 'Font' ? seen[0].replace(/"/g, '').startsWith(value) : typeof value === 'number' ? Math.abs(parseFloat(seen[0]) - value) <= 1 : seen[0].replace(/\s/g, '') === String(value).split(/ (?!\d+[,)])/)[0].replace(/\s/g, '') || seen[0].startsWith(value);
        if (!ok) off.push(`${l.name}, ${r.spec}: table ${value}, picture ${seen.join(' ')}`);
      }
    }
  }
} finally { chrome.kill(); }
for (const f of files) copyFileSync(join(waiting, f), join(process.env.OUT ?? 'check/pictures', f)); // OUT: another folder, for when several runs go at the same time
console.log(`${which} ${name}: ${saved} of ${looks.length} pictures, ${compared - off.length} of ${compared} numbers are the same as in the table`); for (const x of off) console.log('  differs: ' + x); if (hidden.length) console.log('  not listed by Chrome: ' + hidden.join('; '));
process.exit(saved === looks.length ? 0 : 1);
