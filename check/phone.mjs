// node check/phone.mjs phone|duo|states   The launch card at mobile width (375px), all three states, on both iPhone Duo screens (Default only), and its hover, focus, loading and error. Needs Storybook running.
// Writes check/phone.json and the pictures phone-*, hover-*, focus-*, loading-live and error-live. Loading and error only hold back or fail the site's data in this one browser.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launchStates, stateMeasure, stateParts, stateReady } from './parts.mjs';
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), files = [], open_ = []; let port = 9420;
const states = [{ state: 'Default', title: 'Lucerne Grand', story: 'launchcard--default' }, ...launchStates];
const stop = () => open_.forEach((c) => c.kill());
setTimeout(() => { console.log('Stopped after 75 seconds'); stop(); process.exit(1); }, 75000).unref();
/** Its own browser, because Chrome slows down tabs that are not in front. hold: 'wait' leaves the site's data hanging, 'fail' makes it fail. */
const tab = async (url, { phone, hold }) => {
  const at = port++, chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${at}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'phone-'))}`, '--window-size=1280,1000', '--no-first-run', 'about:blank'], { stdio: 'ignore' }); open_.push(chrome);
  let t; for (let i = 0; i < 80 && !t; i++) { await wait(200); t = await fetch(`http://127.0.0.1:${at}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === 'page')).catch(() => null); }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const open = new Map(), send = (method, params = {}) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  ws.onmessage = (m) => { const d = JSON.parse(m.data); open.get(d.id)?.(d); if (d.method === 'Fetch.requestPaused' && hold === 'fail') send('Fetch.failRequest', { requestId: d.params.requestId, errorReason: 'Failed' }); };
  const run = async (expression) => { const r = (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
  const photo = async (name, clip) => { if (await run(`!!document.querySelector('vite-error-overlay')`)) throw new Error(`${name}: Storybook shows an error, so no picture was saved`); files.push([name, (await send('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 } })).result.data]); };
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: phone ? phone.width : 1280, height: phone ? phone.height : 1000, deviceScaleFactor: 2, mobile: !!phone });
  const agent = (await send('Browser.getVersion')).result.userAgent.replace('Headless', '');
  await send('Emulation.setUserAgentOverride', { userAgent: phone ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' : agent });
  if (hold) await send('Fetch.enable', { patterns: [{ urlPattern: '*/graphql*' }] });
  await send('Page.navigate', { url }); return { send, run, photo, close: () => chrome.kill() };
};
const section = `[...document.querySelectorAll('h1,h2,h3')].find((e) => e.textContent.trim() === 'Recently Launched')?.closest('section')`;
const around = (what, by = 8) => `(() => { const r = ${what}.getBoundingClientRect(); return { x: Math.max(0, r.x + scrollX - ${by}), y: r.y + scrollY - ${by}, width: r.width + ${by * 2}, height: r.height + ${by * 2} }; })()`;
/** Opens the card, on the live site or in Storybook. The live site shows a few cards at a time, so it presses "next" until the card is there. */
const card = async (s, options) => {
  const p = await tab(options.width || options.vue ? `http://127.0.0.1:6007/iframe.html?viewMode=story&id=${s.story}&globals=theme:rea;device:phone` : 'https://rea-insight.com/', options); let found;
  for (let i = 0; i < 160 && !found; i++) {
    await wait(300); found = await p.run(stateReady(s.title)).catch(() => false);
    if (!found && !options.vue) await p.run(`(() => { const s = ${section}; if (!s) return scrollBy(0, 300); s.scrollIntoView({ block: 'start', behavior: 'instant' }); if (!s.querySelector('a[id$=card]')) return; window.__seen = (window.__seen || 0) + 1; if (__seen % 6 === 0) [...s.querySelectorAll('button')].filter((b) => !b.disabled && !b.textContent.trim()).at(-1)?.click(); })()`).catch(() => 0);
  }
  if (!found) throw new Error(`${s.title} not found. If it left the live site, pick another card: parts.mjs, launchStates.`);
  if (options.width) await p.run(`[...document.querySelectorAll('#storybook-root div')].find((d) => d.style.width === '298px').style.width = '${options.width}px'; 1`);
  await p.run('document.fonts.ready.then(() => 1)'); await wait(800);
  await p.run(`window.__parts = ${stateParts(s.title)}; window.__card = __parts.card; __card.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }); 1`); await wait(1500);
  return p;
};
const texts = `Object.fromEntries(Object.entries(__parts).filter(([k, e]) => e && (k === 'value' || !e.querySelector('p, img'))).map(([k, e]) => [k, e.textContent.replace(/\\s+/g, ' ').trim()]))`; // e.g. { name: 'Lucerne Grand' }
const look = `(() => { const c = getComputedStyle(__card), a = getComputedStyle(__card.closest('a')), shadow = c.boxShadow.split(/,(?![^(]*\\))/).map((x) => x.trim()).filter((x) => !/ 0px 0px 0px 0px$/.test(x) && x !== 'none').map((x) => x.match(/(-?[\\d.]+px ?){4}$/)?.[0]).join(', '); return { shadow, tags: getComputedStyle(__parts.tags).opacity, outline: a.outlineStyle === 'none' ? 'none' : [a.outlineWidth, a.outlineColor, a.outlineOffset, a.borderRadius === '0px' ? 'square corners' : 'round corners'].join(' | ') }; })()`;
const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1 : a === b);
const mobile = { width: 375, height: 812 };
// iPhone Duo in points: the outer screen is 1398 x 2034 pixels and the inner one 2007 x 2853 as drawn, both at 3 pixels to a point.
const duo = [{ name: 'iPhone Duo, outer screen', width: 466, height: 678 }, { name: 'iPhone Duo, inner screen', width: 669, height: 951 }];
/** The whole "Recently Launched" section: sizes the design has to follow. */
const layout = `(() => { const s = ${section}, b = (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y - s.getBoundingClientRect().y, r.width, r.height].map((v) => +v.toFixed(1)); }; const h = [...s.querySelectorAll('h1,h2,h3')].find((e) => e.textContent.trim() === 'Recently Launched'), c = getComputedStyle(h); return { section: b(s), padding: getComputedStyle(s).padding, heading: [...b(h), c.fontSize, c.fontWeight, c.lineHeight, c.color], cards: [...s.querySelectorAll('a[id$=card]')].map(b).filter((r) => r[0] > -20 && r[0] < innerWidth), buttons: [...s.querySelectorAll('button, [role=combobox]')].map((e) => [...b(e), e.textContent.trim(), getComputedStyle(e).borderRadius]), more: [...s.querySelectorAll('a')].filter((e) => e.textContent.trim() === 'View More').map((e) => [...b(e), getComputedStyle(e).fontSize, getComputedStyle(e).color]) }; })()`;
const onPhone = async (s, size = mobile) => {
  const name = size === mobile ? s.state.replaceAll(' ', '-') : `duo-${size.width}`, live = await card(s, { phone: size }), a = await live.run(stateMeasure(s.title)), at = await live.run(texts), width = await live.run('__card.getBoundingClientRect().width');
  await live.photo(`phone-live-${name}`, await live.run(around('__card'))); const plan = await live.run(layout); if (s.state === 'Default') await live.photo(size === mobile ? 'phone-page' : `phone-page-${size.width}`, { x: 0, y: await live.run('scrollY'), width: size.width, height: size.height }); live.close(); console.log(name, 'live done');
  const vue = await card(s, { phone: size, vue: true, width }), b = await vue.run(stateMeasure(s.title)), bt = await vue.run(texts); await vue.photo(`phone-vue-${name}`, await vue.run(around('__card'))); vue.close();
  const rows = Object.keys(a).filter((k) => a[k] !== 'missing').flatMap((part) => Object.keys(a[part]).map((spec) => ({ part, spec, live: a[part][spec], vue: b[part]?.[spec], ...(at[part] !== bt[part] && { liveText: at[part], vueText: bt[part] }) })));
  return { state: s.state, ...(size !== mobile && { screen: size.name }), width: size.width, height: size.height, plan, live: a, vue: b, liveText: at, vueText: bt, card: a.card.w, tags: a.tags.h, total: rows.length, differences: rows.filter((r) => !same(r.live, r.vue)) };
};
const onComputer = async (vue) => {
  const p = await card(states[0], { vue }), side = vue ? 'vue' : 'live', clip = await p.run(around('__card')), move = (x, y) => p.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await move(2, 2); await wait(600); const normal = await p.run(look), [x, y] = await p.run('(() => { const r = __card.getBoundingClientRect(); return [r.x + r.width / 2, r.y + 190]; })()');
  await move(x, y); await wait(900); const hover = await p.run(look); await p.photo(`hover-${side}`, clip); await move(2, 2); await wait(600);
  for (const type of ['keyDown', 'keyUp']) await p.send('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  await p.run(`__card.closest('a').focus({ preventScroll: true }); 1`); await wait(600); const focus = await p.run(look); await p.photo(`focus-${side}`, clip); p.close(); console.log(side, 'hover and focus done'); return { normal, hover, focus };
};
const held = async (hold, name, text) => {
  const p = await tab('https://rea-insight.com/', { hold }); let ok; for (let i = 0; i < 60 && !ok; i++) { await wait(300); ok = await p.run(`(() => { const s = ${section}; s?.scrollIntoView({ block: 'center', behavior: 'instant' }); return !!s && s.innerText.includes(${JSON.stringify(text)}); })()`).catch(() => false); }
  if (!ok) throw new Error(`${name}: "${text}" not found`); await wait(6000); await p.photo(`${name}-live`, await p.run(around(section, 0))); const said = await p.run(`${section}.innerText.replace(/\\s+/g, ' ')`); p.close(); console.log(name, 'done'); return said;
};
try {
  const out = {};
  if (process.argv[2] === 'phone') out.phone = await Promise.all(states.map((s) => onPhone(s)));
  else if (process.argv[2] === 'duo') out.duo = await Promise.all(duo.map((size) => onPhone(states[0], size)));
  else { const [live, vue, loading, error] = await Promise.all([onComputer(false), onComputer(true), held('wait', 'loading', 'Loading'), held('fail', 'error', "Couldn't load")]); Object.assign(out, { live, vue, loading, error }); }
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Singapore' });
  for (const [name, png] of files) writeFileSync(`check/pictures/${name}.png`, Buffer.from(png, 'base64')); writeFileSync('check/phone.json', JSON.stringify({ ...JSON.parse(readFileSync('check/phone.json', 'utf8')), ...out, day }, null, 1) + '\n');
  for (const p of out.phone ?? out.duo ?? []) console.log(p.state, `card ${p.card}, tags ${p.tags}, ${p.total - p.differences.length}/${p.total}`, JSON.stringify(p.differences)); if (out.live) console.log(JSON.stringify(out, null, 1));
} finally { stop(); }
process.exit(0);
