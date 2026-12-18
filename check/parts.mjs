// How to find every part of a component in the page. Used by check/code.mjs and check/part-pictures.mjs.
import { readFileSync } from 'node:fs';
export const launchParts = readFileSync('check/measure.js', 'utf8').replace("text('S$2,480 PSF')", "all.find((e) => /^S\\$[\\d,]+ PSF$/.test(own(e)))").replace('  const out = {};', "  return { ...parts, inner: up(name, (t) => parseFloat(t.paddingLeft) > 0) };\n  const out = {};");
export const cardParts = (v) => `(() => { const root = ${v.root}; const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\\s+/g, ' ').trim();
  const text = (t) => { const e = [...root.querySelectorAll('*')].find((e) => own(e) === t); return e?.dataset.slot === 'label' ? e.parentElement : e; }; const up = (e, test) => { while (e && !test(getComputedStyle(e))) e = e.parentElement; return e; };
  const parts = ${v.parts}; return { ...parts, inner: up(root.querySelector('p:last-of-type'), (t) => parseFloat(t.paddingLeft) > 0) }; })()`;

// The launch card's other states: the live card that shows each one, and its story. Default is the Lucerne Grand card in measure.js.
export const launchStates = [
  { name: 'LaunchCard Price Up', state: 'Price Up', title: 'Amberwood At Holland', story: 'launchcard--price-up' },
  { name: 'LaunchCard No Sales Data', state: 'No Sales Data', title: 'The Serra Residences', story: 'launchcard--no-sales-data' },
];
const card = "(e) => { let r = e; while (r && !(r.querySelector('img') && getComputedStyle(r).overflow === 'hidden' && r.textContent.includes('Avg. Transacted'))) r = r.parentElement; return r; }";
export const stateReady = (title) => `[...document.querySelectorAll('p')].some((e) => e.textContent.trim() === ${JSON.stringify(title)} && (${card})(e))`;
// The same finder as Default, but it finds a text by its pattern, so a new price or count on the live site does not break it.
const byPattern = (title) => Object.entries({
  "find((e) => own(e) === 'Lucerne Grand')": `find((e) => own(e) === ${JSON.stringify(title)} && (${card})(e))`,
  "startsWith('Lucerne Grand, ')": `startsWith(${JSON.stringify(title + ', ')})`,
  'own(e) === t)': '(t.test ? t.test(own(e)) : own(e) === t))',
  "text('Leasehold 99 Years')": 'text(/^(Freehold|Leasehold)/)', "text('Est. 2029')": 'text(/^(Est\\. )?\\d{4}$/)', "text('S$2,480 PSF')": 'text(/^S\\$[\\d,]+ PSF$/)',
  "text('-0%')": 'text(/^[+-][\\d.]+%$/)', "text('77% Sold')": 'text(/% Sold$/)', "text('(439 units sold)')": 'text(/units sold\\)$/)', "text('131 units available')": 'text(/units available$/)', "text('13')": 'text(/^\\d{1,3}$/)',
}).reduce((code, [a, b]) => { if (!code.includes(a)) throw new Error('measure.js no longer has ' + a); return code.replaceAll(a, () => b); }, readFileSync('check/measure.js', 'utf8')).trim();
export const stateMeasure = byPattern;
export const stateParts = (title) => byPattern(title).replace('  const out = {};', "  return { ...parts, inner: up(name, (t) => parseFloat(t.paddingLeft) > 0) };\n  const out = {};");
