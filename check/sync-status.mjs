// npm run sync-status   Do the Vue parts still follow the design system? Writes check/sync-status.json: never edit it by hand.
// The token comparison with Figma is saved in the token project (design_testing_2). This only reads it.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
const DS = 'C:/design_testing_2';
const read = (f) => readFileSync(f, 'utf8');
const json = (f) => JSON.parse(read(f));
const day = (f) => statSync(f).mtime.toLocaleDateString('en-CA');

const tokenFiles = ['primitives', 'semantic', 'styles'].map((n) => `${DS}/src/tokens/${n}.css`);
const mainCss = read('src/main.css');
const tokens = new Set(tokenFiles.flatMap((f) => [...read(f).matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1])));
const used = (s) => [...new Set([...s.matchAll(/(?:\(|:)(--[\w-]+)/g)].map((m) => m[1]))].filter((t) => !t.startsWith('--ui-') && !t.startsWith('--value'));
// Typed by hand: a hex or rgb colour, a Tailwind palette colour, or a number in brackets such as text-[12px].
const typed = (s) => [...s.matchAll(/#[0-9a-fA-F]{6}\b|\brgba?\(|\b(?:bg|text|border|ring)-[a-z]+-\d{2,3}\b|-\[[\d.]+(?:px|rem|em)\]/g)].map((m) => m[0]);

const figma = json(`${DS}/src/sync-status/sync-status.json`);
const components = json('check/components.json').components;
const theme = read('src/design-system.ts');
const block = (name) => theme.slice(theme.indexOf(`  ${name}: {`)).split(/\n  \},\n/)[0];
// Only the components on the live site. Each is checked together with what it is built from.
const vue = (n) => read(`src/${n}.vue`);
const parts = [
  { name: 'LaunchCard', uses: 'UCard, ChangeBadge, PhotoTag', code: ['LaunchCard', 'ChangeBadge', 'PhotoTag'].map(vue).join('\n') + block('card') + block('badge') },
  { name: 'GlsCard', uses: 'UCard, PhotoTag', code: ['GlsCard', 'PhotoTag'].map(vue).join('\n') + block('card') + block('badge') },
  { name: 'LoginButton', uses: 'UButton', code: vue('LoginButton') + block('button') },
];
const rows = parts.map((p) => {
  const unknown = used(p.code).filter((t) => !tokens.has(t)), hand = typed(p.code);
  // Vue beside the live site and Figma, from Spec check. A difference that only comes from the font needs no fix.
  const off = components.filter((c) => c.name === p.name).flatMap((c) => c.differences.map((d) => ({ ...d, look: c.state && c.state !== 'Default' ? `${c.state}, ${d.look}` : d.look }))).filter((d) => !d.fontOnly).map((d) => `${d.look}, ${d.spec.toLowerCase()}: live ${d.live}, Storybook ${d.vue}, Figma ${d.figma ?? 'not measured'}`);
  return {
    name: p.name, uses: p.uses,
    tokensExist: !unknown.length, onlyTokens: !hand.length, tokenCount: used(p.code).length,
    issues: [...unknown.map((t) => `uses ${t}, which the design system does not have`), ...hand.map((h) => `"${h}" is typed by hand`), ...off],
  };
});
// Vue uses a copy of the token files (npm run tokens). Linked means: the copy is used, and it is exactly the same as the design system.
const linked = tokenFiles.every((f) => { const name = f.split('/').at(-1); return mainCss.includes(`@import "./tokens/${name}"`) && read(`src/tokens/${name}`) === read(f); });
const unknownTheme = used(mainCss).filter((t) => !tokens.has(t));
// A token file saved after the Figma check can hold tokens Figma does not have, so the old result no longer counts.
const changedSince = tokenFiles.some((f) => statSync(f).mtimeMs > statSync(`${DS}/src/sync-status/sync-status.json`).mtimeMs);
const foundation = { linked, tokens: tokens.size, unknown: unknownTheme, figma: !figma.tokens.every((t) => t.ok) ? false : changedSince ? null : true, figmaTakenOn: figma.counts.takenOn };
writeFileSync('check/sync-status.json', JSON.stringify({ takenOn: new Date().toLocaleDateString('en-CA'), foundation, rows }, null, 2) + '\n');
console.log(`Foundation: ${linked ? 'linked' : 'NOT linked'}, ${tokens.size} tokens, ${unknownTheme.length} unknown, Figma ${foundation.figma === null ? 'not checked since the tokens changed' : foundation.figma}`);
for (const r of rows) console.log(`${r.name}: ${r.issues.length ? r.issues.join('; ') : 'agrees'}`);
