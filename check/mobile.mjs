// node check/mobile.mjs   Compares the launch card at mobile and iPhone Duo widths: live site and Storybook (phone.json), and Figma (figma-mobile.json).
// Writes check/mobile.json. Only counts: it opens nothing, so run check/phone.mjs first to measure again.
import { readFileSync, writeFileSync } from 'node:fs';
const json = (f) => JSON.parse(readFileSync(f, 'utf8')), phone = json('check/phone.json'), figma = json('check/figma-mobile.json'), desktop = json('check/components.json').components;
const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1 : a === b);
const spec = { x: 'From left', w: 'Width' }, look = (part, state) => ({ tagLast: 'Completion tag', available: 'Units available text', sold: 'Sold text', changeDown: state === 'Price Up' ? 'Green change badge' : 'Red change badge' })[part];
// 'S$2,470 PSF +0%': the price, and the text in the badge after it. Its first character, + or -, decides the colour.
const price = (t) => t.value?.split('PSF')[0].trim(), badge = (t) => t.value?.split('PSF')[1]?.trim();
const rows = [...phone.phone, ...phone.duo].map((p) => {
  const f = figma[`${p.state} ${p.width}`], known = desktop.find((c) => c.name === 'LaunchCard' && (c.state ?? 'Default') === p.state).differences;
  const keys = Object.keys(p.live).filter((k) => p.live[k] !== 'missing').flatMap((k) => Object.keys(p.live[k]).map((s) => [k, s]));
  // The live site had newer sales numbers than our copy, so those texts have another width. The badge starts where the price ends.
  const plain = (t) => t?.replace(/\s/g, ''), other = (k) => !!p.liveText[k] && !!p.vueText[k] && plain(p.liveText[k]) !== plain(p.vueText[k]), newer = (k, s) => other(k) || (k === 'changeDown' && ((s === 'x' && price(p.liveText) !== price(p.vueText)) || (s === 'w' && badge(p.liveText) !== badge(p.vueText)) || (s === 'bg' && badge(p.liveText)?.[0] !== badge(p.vueText)?.[0])));
  const compare = (a, b, live) => {
    const off = keys.filter(([k, s]) => !same(a[k]?.[s], b[k]?.[s])), numbers = off.filter((o) => live && newer(...o));
    // Storybook and the live site use the same browser font, so only a comparison with Figma can differ because of it.
    const font = off.filter((o) => a !== p.vue && !numbers.includes(o)).filter(([k, s]) => known.some((d) => d.fontOnly && d.look === look(k, p.state) && d.spec === spec[s]));
    const decide = off.filter((o) => !font.includes(o) && !numbers.includes(o));
    return { match: keys.length - off.length, total: keys.length, font: font.length, newer: numbers.length, decide: decide.map(([k, s]) => `${look(k, p.state) ?? k}, ${(spec[s] ?? s).toLowerCase()}`) };
  };
  return { state: p.state, screen: p.screen, width: p.width, card: p.card, vueLive: compare(p.vue, p.live, true), figmaLive: compare(f, p.live, true), vueFigma: compare(f, p.vue, false) };
});
writeFileSync('check/mobile.json', JSON.stringify({ day: phone.day, rows }, null, 1) + '\n');
for (const r of rows) console.log(r.state, r.width, JSON.stringify([r.vueLive, r.figmaLive, r.vueFigma]));
