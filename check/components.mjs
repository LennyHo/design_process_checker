// The list behind the Spec check pages. Only components that exist on the live site belong here.
// Launch card: check/spec-check.json, and its other states in check/states-live.json and states-vue.json. All others: check/simple-live.json and simple-vue.json. Writes check/components.json.
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { launchStates } from './parts.mjs';
import { simple } from './simple-list.mjs';
const day = (f) => statSync(f).mtime.toLocaleDateString('en-CA');
const from = 'C:/design_testing_2/src/components/LaunchCard/check/';
const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1 : a === b);
const partNames = { card: 'Card', photo: 'Photo', tags: 'Tags row', tagNew: 'New tag', tagPlain: 'Tenure tag', tagLast: 'Completion tag', name: 'Project name', address: 'Address', label: 'Sale RealValue label', helpIcon: 'Help icon', value: 'Sale price', changeDown: 'Red change badge', changeNone: 'Grey change badge', bar: 'Sales bar', barSold: 'Sold share', barLeft: 'Available share', sold: 'Sold text', soldUnits: 'Units sold text', available: 'Units available text', box: 'Transactions panel', boxValue: 'Transactions number' };
const specNames = { x: 'From left', y: 'From top', w: 'Width', h: 'Height', font: 'Font', size: 'Text size', weight: 'Text weight', line: 'Line height', color: 'Text colour', bg: 'Fill', border: 'Border colour', radius: 'Corner radius', padding: 'Padding', borderWidth: 'Border width', innerPadding: 'Inner padding (around the text)', opacity: 'Opacity', shadow: 'Inner edge' };
const launch = JSON.parse(readFileSync('check/spec-check.json', 'utf8'));
const components = [{ name: 'LaunchCard', state: 'Default', looks: Object.keys(partNames).map((part) => ({ name: partNames[part], rows: launch.filter((r) => r.part === part).map((r) => ({ spec: specNames[r.spec], live: r.live, vue: r.vue, figma: r.figma, vueLive: r.vueOk, figmaLive: r.figmaOk, vueFigma: same(r.vue, r.figma) })) })) }];
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const green = 'Green change badge'; // in Price Up the same badge is green
// The other states. Figma: the examples on the launch card's sheet, measured with check/figma-states.js. Null when a state has no example there.
const figma = json('check/figma.json');
const statesLive = json('check/states-live.json'), statesVue = json('check/states-vue.json');
for (const s of launchStates) components.push({ name: 'LaunchCard', state: s.state, title: s.title, looks: Object.keys(partNames).filter((part) => statesLive[s.name][part] || statesVue[s.name][part]).map((part) => {
  const live = statesLive[s.name][part] ?? {}, vue = statesVue[s.name][part] ?? {}, fig = figma[s.name] && (figma[s.name].parts[part] ?? {});
  return { name: part === 'changeDown' && s.state === 'Price Up' ? green : partNames[part], rows: [...new Set([...Object.keys(live), ...Object.keys(vue)])].map((k) => ({ spec: specNames[k], live: live[k], vue: vue[k], ...(fig && { figma: fig[k] }), vueLive: same(live[k], vue[k]), figmaLive: fig ? same(live[k], fig[k]) : null, vueFigma: fig ? same(vue[k], fig[k]) : null })) };
}) });
const simpleLive = json('check/simple-live.json'), simpleVue = json('check/simple-vue.json');
// Figma: check/figma-read.js, saved as check/figma.json. No values there yet means not built: it waits for the designer's approval in Storybook.
for (const name of Object.keys(simple)) components.push({ name, looks: Object.entries(simpleLive[name]).map(([look, specs]) => ({ name: look, rows: [...new Set([...Object.keys(specs), ...Object.keys(simpleVue[name][look])])].map((spec) => [spec, specs[spec]]).map(([spec, live]) => ({ spec, live, vue: simpleVue[name][look][spec], ...(figma[name]?.looks && { figma: figma[name].looks[look][spec] }), vueLive: same(live, simpleVue[name][look][spec]), figmaLive: figma[name]?.looks ? same(live, figma[name].looks[look][spec]) : null, vueFigma: figma[name]?.looks ? same(simpleVue[name][look][spec], figma[name].looks[look][spec]) : null })) })) });
// Font only: the design is the same, but Figma's Inter has other letter widths. A value only gets this label once its cause has been
// measured and written here. Measured on 2026-12-18: each letter at 1000px, on the live site and in Figma.
const reasons = {
  'Red change badge: Width': 'Figma has a different version of the Inter font. Its % sign is 17% narrower.',
  'Units available text: Width': 'Figma has a different version of the Inter font. Its number 1 is 14% wider, and this text has two.',
  'Units available text: From left': 'Follows from the width. The text is lined up on the right, so a wider text starts further left.',
  // Measured on 2026-12-19: each text 40 times in a row, in Figma and in Storybook.
  'Price Up/Completion tag: Width': 'Figma rounds a text up to a whole pixel, here from 55.2 to 56px. Its version of the Inter font is also 0.2px wider here.',
  'Price Up/Green change badge: Width': 'Figma has a different version of the Inter font. Its % sign is narrower.',
  'Price Up/Units available text: Width': 'Figma has a different version of the Inter font. This text is 0.8px wider in it, and Figma rounds it up to a whole pixel.',
  'Price Up/Units available text: From left': 'Follows from the width. The text is lined up on the right, so a wider text starts further left.',
  'No Sales Data/Completion tag: Width': 'Figma has a different version of the Inter font. Its number 1 is 14% wider, and Figma rounds the text up to a whole pixel.',
};
// Looked into, but not the font: for the designer to decide.
const known = { 'Price Up/Sold text: Width': 'The space between the two texts is 4px in Figma (space/xs) and about 3px on the live site, where it is an ordinary space. The spacing scale has no 3px.' };
const idOf = (c) => (!c.state || c.state === 'Default' ? c.name : `${c.name} ${c.state}`);
for (const c of components) { const f = figma[idOf(c)] ?? figma[c.name]; if (f) c.figma = { node: f.node.replace(':', '-'), name: f.name }; }
for (const c of components) c.differences = c.looks.flatMap((l) => l.rows.filter((r) => !r.vueLive || r.figmaLive === false).map((r) => {
  const key = `${c.state && c.state !== 'Default' ? `${c.state}/` : ''}${l.name}: ${r.spec}`, reason = r.vueLive && Math.abs(r.live - r.figma) < 3 && reasons[key];
  if (reason) r.fontOnly = true;
  return { ...r, look: l.name, why: reason || (r.vueLive && known[key]) || 'New. Not looked into yet.' };
})).sort((a, b) => !!a.fontOnly - !!b.fontOnly);
// The token behind the style in the red box, followed through the design system's files to the line where its value is written.
const marked = { LaunchCard: '--space-sm', LoginButton: '--color-login-button-fill', GlsCard: '--radius-sm' };
const follow = (token) => {
  for (const [name, block] of [['semantic', token.startsWith('--color') ? "[data-theme='rea'] {" : "[data-device='phone'] {"], ['primitives', ':root {']]) {
    const file = `C:/design_testing_2/src/tokens/${name}.css`, lines = readFileSync(file, 'utf8').split(/\r?\n/);
    const at = lines.findIndex((l, i) => i > lines.indexOf(block) && l.startsWith(`  ${token}:`)); if (at < 0) continue;
    const value = lines[at].match(/: (.*?);/)[1], next = value.match(/^var\((--[\w-]+)\)$/);
    return [{ token, file, line: at + 1, value, lines: lines.slice(at - 2, at + 3).map((text, i) => ({ n: at - 1 + i, text })) }, ...(next ? follow(next[1]) : [])];
  }
  throw new Error(token + ' is not in the design system');
};
// The style as it is written in the code, and how it becomes the value. From check/code.mjs.
const code = { live: json('check/code-live.json'), vue: json('check/code-vue.json') };
const shortOf = Object.fromEntries(Object.entries(specNames).map(([k, v]) => [v, k])), partOf = { ...Object.fromEntries(Object.entries(partNames).map(([k, v]) => [v, k])), [green]: 'changeDown' };
for (const c of components) for (const l of c.looks) for (const r of l.rows) for (const side of ['live', 'vue']) {
  const from = c.name === 'LaunchCard' ? code[side][c.state === 'Default' ? c.name : `${c.name} ${c.state}`]?.[partOf[l.name]]?.[shortOf[r.spec]] : code[side][c.name][l.name]?.[r.spec];
  if (from?.code.length) r[side + 'Code'] = from;
}
// Each part's HTML on the live site, from check/code.mjs.
const html = json('check/html-live.json');
for (const c of components) for (const l of c.looks) {
  const launchCard = c.name === 'LaunchCard', live = html[c.state && c.state !== 'Default' ? `${c.name} ${c.state}` : c.name], part = launchCard ? partOf[l.name] : l.name;
  l.html = [live[part], ...(l.name === 'Card' ? [live[launchCard ? 'inner' : 'Around the text']] : [])];
  if (l.html.some((h) => !h)) throw new Error(`${c.name}, ${l.name}: no code found`);
}
for (const c of components) if (!c.state || c.state === 'Default') c.token = follow(marked[c.name]);
writeFileSync('check/components.json', JSON.stringify({ liveOn: day(from + 'live.json'), vueOn: day('check/vue.json'), figmaOn: day(from + 'figma.json'), statesOn: day('check/states-live.json'), htmlOn: day('check/html-live.json'), figmaStatesOn: figma[launchStates[0].name]?.takenOn, components }, null, 1) + '\n');
for (const c of components) { const rows = c.looks.flatMap((l) => l.rows), n = (k) => rows[0][k] === null ? (c.state ? 'not measured yet' : 'not built yet') : `${rows.filter((r) => r[k]).length}/${rows.length}`; console.log(`${c.name}${c.state ? `, ${c.state}` : ''}: Vue and live ${n('vueLive')}, Figma and live ${n('figmaLive')}, Vue and Figma ${n('vueFigma')}`); }
