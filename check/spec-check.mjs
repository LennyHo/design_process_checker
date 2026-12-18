// Lines up the saved measurements of the launch card: live site, Vue and Figma. Writes check/spec-check.json.
// Live and Figma were measured by the React project's own check (React itself is paused). This only reads them.
import { readFileSync, writeFileSync } from 'node:fs';
const from = 'C:/design_testing_2/src/components/LaunchCard/check/';
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
// Border width and inner padding were measured later, so their live and Figma values are in border-padding.json.
const later = json('check/border-padding.json');
const add = (side, extra) => Object.fromEntries(Object.entries(side).map(([part, specs]) => [part, { ...specs, ...extra[part] }]));
const sides = [add(json(from + 'live.json'), later.live), json('check/vue.json'), add(json(from + 'figma.json'), later.figma)];
// A position or size may be 1px off. Everything else must be exactly the same.
const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1 : a === b);
const rows = Object.keys(sides[0]).flatMap((part) =>
  [...new Set(sides.flatMap((s) => Object.keys(s[part] ?? {})))].map((spec) => {
    const [live, vue, figma] = sides.map((s) => s[part]?.[spec]);
    return { part, spec, live, vue, figma, vueOk: same(live, vue), figmaOk: same(live, figma) };
  }),
);
writeFileSync('check/spec-check.json', JSON.stringify(rows, null, 1) + '\n');
for (const k of ['vue', 'figma']) console.log(`${k}: ${rows.filter((r) => r[k + 'Ok']).length} of ${rows.length} match the live card`);
