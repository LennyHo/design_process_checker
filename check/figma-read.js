// Runs inside Figma (use_figma or figma_execute, page Components of "design system testing"). Do not run with Node. It only reads.
// Finds each component by the "Source: …/<Name>.vue" line in its description and returns what Spec check compares.
// Keep the launch card's two states that are already in check/figma.json: they come from check/figma-states.js.
// Save the rest of what it returns in check/figma.json, then run: npm run check. The Figma links and results on the pages follow by themselves.
const names = ['LaunchCard', 'LoginButton']; // the components in check/components.json
const page = figma.root.children.find((p) => p.name === 'Components');
await figma.setCurrentPageAsync(page);
const weight = { Regular: 400, Medium: 500, 'Semi Bold': 600, Bold: 700 };
const byte = (v) => Math.round(v * 255);
// Chrome reports a see-through colour a little rounded. The same rounding here, so equal colours compare as equal.
const rgb = ({ r, g, b, a = 1 }) => { const al = byte(a), c = (v) => (al === 255 ? byte(v) : Math.round((Math.round((byte(v) * al) / 255) * 255) / al)); return `rgb(${[r, g, b].map(c).join(', ')})${al < 255 ? ` ${Math.round(al / 2.55)}%` : ''}`; };
const fill = (n) => { const p = n.fills.find((x) => x.visible !== false); return p ? rgb({ ...p.color, a: p.opacity ?? 1 }) : 'None'; };
const one = (v) => Math.round(v * 10) / 10;
const read = (c) => { const t = c.findOne((n) => n.type === 'TEXT'); return {
  Width: one(c.width), Height: one(c.height), Padding: [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].join(' '), 'Text from left': one(t.x),
  Fill: fill(c), 'Corner radius': `${c.cornerRadius}px`, 'Border width': `${c.strokes.length ? c.strokeWeight : 0}px`,
  Shadow: c.effects.filter((e) => e.type === 'DROP_SHADOW' && e.visible).map((e) => `${e.offset.x}px ${e.offset.y}px ${e.radius}px ${e.spread ?? 0}px ${rgb(e.color)}`).join(', ') || 'None',
  Font: t.fontName.family, 'Text size': `${t.fontSize}px`, 'Text weight': String(weight[t.fontName.style]), 'Line height': `${t.lineHeight.value}px`, 'Text colour': fill(t) }; };
const all = page.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] }).filter((n) => n.parent.type !== 'COMPONENT_SET');
const out = {};
for (const name of names) {
  const n = all.find((x) => new RegExp(`Source: \\S*\\b${name}\\.(vue|tsx)`).test(x.description)); if (!n) continue;
  out[name] = { node: n.id, name: n.name };
  const state = (s) => n.type === 'COMPONENT_SET' && n.children.find((c) => c.name === `State=${s}`);
  // One-element components only. The launch card has its own check in design_testing_2.
  if (state('Enabled') && state('Hover')) { const h = read(state('Hover')); out[name].looks = { Normal: read(state('Enabled')), 'Under the pointer': Object.fromEntries(['Fill', 'Shadow', 'Text colour'].map((k) => [k, h[k]])) }; out[name].picture = state('Enabled').id; }
}
return out;
