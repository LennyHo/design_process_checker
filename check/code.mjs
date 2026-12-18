// node check/code.mjs live|vue [states|html]   states: only the launch card's other states, the rest stays as saved. html: only check/html-live.json.
// For every value on the Spec check pages: the style exactly as it is written in the code, and how it becomes that value.
// The style is copied from Chrome, letter by letter. Only the explanation is made here. Writes check/code-live.json and check/code-vue.json.
// Also each part's own HTML, exactly as Chrome has it: check/html-live.json. Without what is inside it, unless that is only text.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cardParts, launchStates, stateParts, stateReady } from './parts.mjs';
import { simple } from './simple-list.mjs';
const which = process.argv[2] === 'live' ? 'live' : 'vue', port = which === 'live' ? 9345 : 9346;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const sides = ['top', 'right', 'bottom', 'left'];
// Which styles make which value. Each entry: one property and the short ways to write it.
const props = {
  Width: [['width'], ['min-width']], Height: [['height'], ['min-height']],
  Fill: [['background-color', 'background']], 'Border colour': [['border-top-color', 'border-color', 'border']], 'Border width': [['border-top-width', 'border-width', 'border']],
  'Corner radius': [['border-top-left-radius', 'border-radius']], Opacity: [['opacity']], Shadow: [['box-shadow']],
  Padding: sides.map((s) => [`padding-${s}`, s === 'top' || s === 'bottom' ? 'padding-block' : 'padding-inline', 'padding']),
  Font: [['font-family', 'font']], 'Text size': [['font-size', 'font']], 'Text weight': [['font-weight', 'font']], 'Line height': [['line-height', 'font']], 'Text colour': [['color']],
};
props['Inner padding (around the text)'] = props.Padding;
const inherits = ['Font', 'Text size', 'Text weight', 'Line height', 'Text colour'];
// The launch card has its own short names for the same values.
const short = { w: 'Width', h: 'Height', font: 'Font', size: 'Text size', weight: 'Text weight', line: 'Line height', color: 'Text colour', bg: 'Fill', border: 'Border colour', radius: 'Corner radius', padding: 'Padding', borderWidth: 'Border width', innerPadding: 'Padding', opacity: 'Opacity', shadow: 'Shadow' };
const tokenFiles = ['semantic', 'primitives'].map((n) => [`${n}.css`, readFileSync(`C:/design_testing_2/src/tokens/${n}.css`, 'utf8').split(/\r?\n/)]);
const place = (name) => { for (const [file, lines] of tokenFiles) { const from = lines.indexOf(file[0] === 'p' ? ':root {' : name.startsWith('--color') ? "[data-theme='rea'] {" : "[data-device='phone'] {"); const at = lines.findIndex((l, i) => i > from && l.startsWith(`  ${name}:`)); if (at >= 0) return `${file}, line ${at + 1}`; } return null; };
// Nuxt UI's own names, such as --ui-bg, point at a design system token in src/main.css.
const points = (name) => readFileSync('src/main.css', 'utf8').match(new RegExp(`^\\s*${name}: var\\((--[\\w-]+)\\)`, 'm'))?.[1];
let proved = 0; const wrong = [];
const n = (x) => +(+x).toFixed(2);
const weights = { 400: 'regular', 500: 'medium', 600: 'semi-bold', 700: 'bold' };
/** In words: how the written style becomes the value. f: text size, rem: the page's base size, room: width or height of the box around it, got: the final value. */
const explain = (spec, texts, { vars, f, rem, room, got }) => {
  const out = [];
  for (const text of texts) {
    let value = text.slice(text.indexOf(':') + 1).replace(/!important|;/g, '').trim();
    const names = [...new Set([...value.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]))];
    if (spec === 'Shadow') { out.push(names.some((x) => x.startsWith('--shadow')) ? `${names.find((x) => x.startsWith('--shadow'))} is a shadow in the design system (styles.css)` : 'Several shadow variables added together. Chrome works out the value below'); continue; }
    const part = { Font: 'font-family', 'Text size': 'font-size', 'Text weight': 'font-weight', 'Line height': 'line-height' }[spec];
    const used = text.startsWith('font:') ? names.filter((x) => x.endsWith(part)) : names.filter((x) => !x.startsWith('--tw-') || names.length === 1 && value.startsWith('var('));
    for (const x of used) { const to = which === 'vue' && points(x), where = place(to || x); out.push(`${x}${to ? ` points at ${to}, which` : ''} is ${vars[x]}${where ? ` in the design system (${where})` : ''}`); value = text.startsWith('font:') ? vars[x] : value.replace(new RegExp(`var\\(${x}[^()]*\\)`), () => vars[x]); }
    if (spec === 'Font') { if (!used.length) out.push('The first name is the font. The others are only used if it is missing'); continue; }
    if (spec === 'Text weight') { if (weights[value]) out.push(`${value} means ${weights[value]}`); continue; }
    if (spec === 'Opacity') { const seen = value.endsWith('%') ? parseFloat(value) : n(value * 100); out.push(seen === 100 ? 'Fully visible' : `${value} means ${seen}% visible, so the map or photo shows through`); continue; }
    const sum = value.match(/^calc\(([\d.]+) \/ ([\d.]+) \* 100%\)$/); if (sum) value = `${n((sum[1] / sum[2]) * 100)}%`;
    if (/^0(px)?$/.test(value) && /Padding|Border width/.test(spec)) { if (texts.length === 1) out.push('0 means none'); continue; }
    if (/colour|Fill/.test(spec)) {
      const c = value.match(/^rgb\((\d+)[ ,]+(\d+)[ ,]+(\d+)/);
      if (c) out.push(`Red ${c[1]}, green ${c[2]}, blue ${c[3]}. Written as a colour code: #${c.slice(1, 4).map((v) => (+v).toString(16).padStart(2, '0')).join('').toUpperCase()}`); else if (!used.length) out.push('Already a colour code'); continue;
    }
    if (spec === 'Line height' && /^[\d.]+$/.test(value)) { out.push(`${value} times the text size. ${value} × ${f}px = ${n(value * f)}px`); continue; }
    const seen = new Set();
    for (const [all, num, unit] of value.matchAll(/(?<![\w.-])(-?\d*\.?\d+)(rem|em|%|px)?(?![\w-])/g)) {
      if (seen.has(all)) continue; seen.add(all);
      if (unit === 'rem') out.push(`rem is the page's base text size, ${rem}px here. `, `${num} × ${rem} = ${n(num * rem)}px`);
      else if (unit === 'em') out.push(`em is this text's own size, ${f}px here. ${num} × ${f} = ${n(num * f)}px`);
      else if (unit === '%' && spec === 'Line height') out.push(`${all} of the text size. ${all} of ${f}px = ${n((num * f) / 100)}px`);
      else if (unit === '%') { const want = n((num * room) / 100); out.push(`${all} of the room it has. ${all} of ${n(room)}px = ${want}px${Math.abs(want - got) > 1 ? `, then the layout makes it ${got}px` : ''}`); }
      else if (unit === 'px' && num >= 999) out.push('Far bigger than the element, so the ends are fully round');
      else if (unit === 'px' && /^(Width|Height)$/.test(spec) && Math.abs(num - got) > 1 && !/^min-/.test(text)) out.push(`Starts at ${all}, then the layout makes it ${got}px`);
      else if (unit === 'px' && !used.length) out.push(/^min-/.test(text) ? `It is never smaller than ${all}` : 'Already in pixels');
    }
  }
  return [...new Set(out)].join('. ').replace(/\. ?\. /g, '. ');
};

const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'code-'))}`, '--window-size=1440,1000', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
setTimeout(() => { console.log('Stopped after 55 seconds'); chrome.kill(); process.exit(1); }, 55000).unref();
try {
  let page; for (let i = 0; i < 60 && !page; i++) { await wait(200); page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null); }
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const open = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); open.get(d.id)?.(d); };
  const send = async (method, params = {}) => { const d = await new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }); if (d.error) throw new Error(`${method}: ${d.error.message}`); return d.result; };
  const run = async (expression) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
  await send('DOM.enable'); await send('CSS.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
  const visit = (story) => send('Page.navigate', { url: which === 'live' ? 'https://rea-insight.com/' : `http://127.0.0.1:6007/iframe.html?viewMode=story&id=${story}&globals=theme:rea;device:phone` });
  const until = async (test) => { for (let i = 0; i < 60; i++) { await wait(250); if (await run(`!!(${test})`).catch(() => false)) return; if (which === 'live') await run('scrollBy(0, 300)'); } throw new Error(`Not found: ${test.slice(0, 80)}`); };
  const nodeOf = async (key) => (await send('DOM.requestNode', { objectId: (await send('Runtime.evaluate', { expression: `window.__code[${JSON.stringify(key)}]` })).result.objectId })).nodeId;
  const htmlOnly = process.argv[3] === 'html', html = {};
  const keep = async (name, look, key) => { (html[name] ??= {})[look] = await run(`(() => { const e = window.__code[${JSON.stringify(key)}]; return e.children.length ? e.outerHTML.slice(0, -(e.innerHTML.length + e.tagName.length + 3)) : e.outerHTML; })()`); };
  const read = async (key, specs) => {
    if (htmlOnly) return {};
    const nodeId = await nodeOf(key), m = await send('CSS.getMatchedStylesForNode', { nodeId }), out = {};
    const levels = [[...(m.matchedCSSRules ?? []).map((x) => x.rule), ...(m.inlineStyle ? [{ style: m.inlineStyle, selectorList: { text: 'style' } }] : [])], ...(m.inherited ?? []).map((i) => (i.matchedCSSRules ?? []).map((x) => x.rule))];
    const written = (names, deep) => { for (const rules of deep ? levels : levels.slice(0, 1)) for (const wantImportant of [true, false]) for (const rule of [...rules].reverse()) {
      if (rule.origin === 'user-agent') continue;
      const p = rule.style.cssProperties.filter((x) => x.text && !x.disabled && names.includes(x.name) && !!x.important === wantImportant && !/^(inherit|auto|initial|unset|currentcolor)$/i.test(x.value)).at(-1);
      if (p) return p.text.replace(/\s+/g, ' ').replace(/;?\s*$/, '');
    } return null; };
    const about = await run(`(() => { const e = window.__code[${JSON.stringify(key)}], s = getComputedStyle(e), p = e.parentElement, q = getComputedStyle(p); return { f: parseFloat(s.fontSize), rem: parseFloat(getComputedStyle(document.documentElement).fontSize), w: s.position === 'absolute' ? p.clientWidth : p.clientWidth - parseFloat(q.paddingLeft) - parseFloat(q.paddingRight), h: p.clientHeight, gotW: +e.getBoundingClientRect().width.toFixed(1), gotH: +e.getBoundingClientRect().height.toFixed(1), final: { 'Text size': s.fontSize, 'Text weight': s.fontWeight, 'Line height': s.lineHeight, 'Corner radius': s.borderTopLeftRadius, 'Border width': s.borderTopWidth, Opacity: s.opacity, Padding: s.padding, 'Text colour': s.color, Fill: s.backgroundColor, 'Border colour': s.borderTopColor } }; })()`);
    for (const [name, spec] of specs) {
      const texts = [...new Set((props[spec] ?? []).map((names) => written(names, inherits.includes(spec))).filter(Boolean))].filter((t, i, all) => !/^min-(width|height): 0/.test(t) && !(i && /^min-/.test(t) && !all.length));
      const names = [...new Set(texts.flatMap((t) => [...t.matchAll(/--[\w-]+/g)].map((x) => x[0])))];
      const vars = await run(`(() => { const s = getComputedStyle(window.__code[${JSON.stringify(key)}]); return Object.fromEntries(${JSON.stringify(names)}.map((v) => [v, s.getPropertyValue(v).trim()])); })()`);
      const tall = spec === 'Height', full = texts.join('; '); out[name] = { code: which === 'vue' ? texts.map((t) => (t.startsWith('font:') ? `font: … ${t.match(new RegExp(`var\\(--[\\w-]+-${{ Font: 'font-family', 'Text size': 'font-size', 'Text weight': 'font-weight', 'Line height': 'line-height' }[spec]}\\)`))[0]} …` : t)) : texts, why: texts.length ? explain(spec, texts, { vars, f: about.f, rem: about.rem, room: tall ? about.h : about.w, got: tall ? about.gotH : about.gotW }) : '' };
      // Proof that the right style was picked: the value Chrome ends up with must be in the code or in its explanation.
      const end = about.final[spec === 'Inner padding (around the text)' ? 'Padding' : spec], said = `${full} ${out[name].why}`;
      const wanted = !texts.length || !end ? [] : /^rgb/.test(end) ? [`#${end.match(/\d+/g).slice(0, 3).map((v) => (+v).toString(16).padStart(2, '0')).join('')}`] : spec === 'Opacity' ? [] : end.split(' ').filter((v) => v !== '0px');
      for (const w of wanted) { proved++; if (!new RegExp(`(?<![\\w.])${w.replace('.', '\\.')}(?![\\w])`, 'i').test(said)) wrong.push(`${key}, ${spec}: Chrome says ${w}, but: ${said}`); }
    }
    return out;
  };
  const statesOnly = process.argv[3] === 'states', json = (f) => JSON.parse(readFileSync(f, 'utf8'));
  const measured = json(`check/simple-${which}.json`), result = statesOnly ? json(`check/code-${which}.json`) : {};
  const hoverOn = async (key, on) => { await send('CSS.forcePseudoState', { nodeId: await nodeOf(key), forcedPseudoClasses: on ? ['hover'] : [] }); await wait(400); }; // the colour fades in
  if (which === 'live') await visit();
  for (const [name, c] of Object.entries(simple)) {
    if (statesOnly) break;
    result[name] = {};
    if (!c.views) {
      if (which === 'vue') await visit(c.story);
      const find = which === 'live' ? c.live : `document.querySelector('#storybook-root ${c.selector}')`; await until(find); await wait(500);
      await run(`window.__code = { it: ${find} }; 1`); await send('DOM.getDocument', { depth: 0 });
      for (const look of Object.keys(measured[name])) { if (look !== 'Normal') await hoverOn('it', true); await keep(name, look, 'it'); result[name][look] = await read('it', Object.keys(measured[name][look]).map((s) => [s, s])); }
      await hoverOn('it', false); continue;
    }
    for (const v of [...c.views].reverse()) {
      if (which === 'vue') await visit(v.story);
      await until(v.root); await wait(500); await run(`window.__code = { ...${cardParts(v)}, root: ${v.root} }; 1`); await send('DOM.getDocument', { depth: 0 });
      for (const look of Object.keys(measured[name])) {
        const [part, hover] = look.split(', under the pointer').length > 1 ? [look.split(', under')[0], true] : [look, false];
        if (!(await run(`!!window.__code[${JSON.stringify(part)}]`))) continue;
        if (hover) await hoverOn('root', true);
        await keep(name, look, part); if (look === 'Card') await keep(name, 'Around the text', 'inner');
        const specs = Object.keys(measured[name][look]), inner = specs.filter((s) => s.startsWith('Inner'));
        result[name][look] = { ...(await read(part, specs.filter((s) => !inner.includes(s)).map((s) => [s, s]))), ...(inner.length && (await read('inner', inner.map((s) => [s, s])))) };
        if (hover) await hoverOn('root', false);
      }
    }
  }
  const rows = json('check/spec-check.json'), saved = json(`check/states-${which}.json`);
  const cards = [{ name: 'LaunchCard', story: 'launchcard--default', ready: stateReady('Lucerne Grand'), parts: stateParts('Lucerne Grand'), specs: Object.fromEntries([...new Set(rows.map((r) => r.part))].map((p) => [p, rows.filter((r) => r.part === p).map((r) => r.spec)])) },
    ...launchStates.map((s) => ({ ...s, ready: stateReady(s.title), parts: stateParts(s.title), specs: Object.fromEntries(Object.entries(saved[s.name]).map(([p, v]) => [p, Object.keys(v)])) }))].slice(statesOnly ? 1 : 0);
  for (const c of cards) {
  if (which === 'vue') await visit(c.story);
  await until(c.ready); await wait(500);
  await run(`window.__code = ${c.parts}; 1`); await send('DOM.getDocument', { depth: 0 });
  result[c.name] = {};
  for (const part of Object.keys(c.specs)) {
    if (!(await run(`!!window.__code[${JSON.stringify(part)}]`))) { console.log(`${c.name}: ${part} not found`); continue; }
    await keep(c.name, part, part); if (part === 'card') await keep(c.name, 'inner', 'inner');
    const specs = c.specs[part].filter((s) => short[s]), inner = specs.includes('innerPadding');
    result[c.name][part] = { ...(await read(part, specs.filter((s) => s !== 'innerPadding').map((s) => [s, short[s]]))), ...(inner && (await read('inner', [['innerPadding', 'Padding']]))) };
  }
  }
  if (which === 'live' && !statesOnly) writeFileSync('check/html-live.json', JSON.stringify(html, null, 1) + '\n');
  if (htmlOnly) { console.log(`${which}: HTML of ${Object.values(html).flatMap(Object.keys).length} parts`); chrome.kill(); process.exit(0); }
  writeFileSync(`check/code-${which}.json`, JSON.stringify(result, null, 1) + '\n');
  const all = Object.values(result).flatMap((l) => Object.values(l)).flatMap((s) => Object.values(s));
  console.log(`${which}: ${all.length} values, ${all.filter((x) => x.code.length).length} written in the code, ${all.filter((x) => x.code.length && !x.why).length} without an explanation. ${proved - wrong.length} of ${proved} end at Chrome's own value`); for (const w of wrong) console.log('  ' + w);
} finally { chrome.kill(); }
process.exit(0);
