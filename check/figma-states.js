// Runs inside Figma (use_figma, page Components of "design system testing"). Do not run with Node. It only reads.
// Measures the launch card: Default, and the two examples on its sheet. Put both examples in check/figma.json, then run: npm run check.
const page = figma.root.children.find((p) => p.name === 'Components'); await figma.setCurrentPageAsync(page);
const row = await figma.getNodeByIdAsync('405:1432'); const weight = { Regular: '400', Medium: '500', 'Semi Bold': '600', Bold: '700' };
const rgb = (c) => `rgb(${['r', 'g', 'b'].map((k) => Math.round(c[k] * 255)).join(', ')})`, one = (v) => Math.round(v * 10) / 10;
const solid = (ps) => ps && ps !== figma.mixed ? ps.find((p) => p.visible !== false && p.type === 'SOLID') : null;
const measure = (root) => {
  const by = (n, from = root) => from.findOne((x) => x.name === n && x.visible), o = root.absoluteBoundingBox;
  const sale = by('Sale'), tr = by('Transactions'), bar = by('Bar');
  const parts = { card: root, photo: by('Photo'), tags: by('Tags'), tagNew: by('New tag'), tagPlain: by('Tenure tag'), tagLast: by('Completion tag'), name: by('Name'), address: by('Address'), label: by('Label row', sale), helpIcon: by('Help icon', sale), value: by('Price and change', sale), changeDown: by('Sale change'), changeNone: by('Rent change'), ...(bar && { bar, barSold: by('Sold share'), barLeft: by('Available share'), sold: by('Sold'), soldUnits: by('Units sold'), available: by('Units available') }), box: by('Panel'), boxValue: by('Value', tr) };
  const textOf = { label: 'Label', value: 'Value', sold: 'Sold share text', tagNew: 'Label', tagPlain: 'Label', tagLast: 'Label', changeDown: 'Label', changeNone: 'Label' };
  const out = {}, ids = {};
  for (const [k, n] of Object.entries(parts)) {
    const b = n.absoluteBoundingBox, v = { x: one(b.x - o.x), y: one(b.y - o.y), w: one(b.width), h: one(b.height) }; ids[k] = n.id;
    const t = n.type === 'TEXT' ? n : textOf[k] && by(textOf[k], n);
    if (t) Object.assign(v, { font: t.fontName.family, size: `${t.fontSize}px`, weight: weight[t.fontName.style], line: `${t.lineHeight.value}px`, color: rgb(solid(t.fills).color) });
    const f = n.type !== 'TEXT' && solid(n.fills); if (f) v.bg = rgb(f.color); else if (k === 'photo') v.bgNote = n.fills.map((x) => x.type);
    const s = solid(n.strokes), small = k.startsWith('tag') && k !== 'tags';
    if (s && small) v.shadow = `${rgb(s.color)} 0px 0px 0px ${n.strokeWeight}px inset`; else if (s) Object.assign(v, { border: rgb(s.color), borderWidth: `${n.strokeWeight}px` });
    if (['card', 'tagNew', 'tagPlain', 'changeDown', 'changeNone', 'bar', 'box'].includes(k)) { v.radius = `${n.topLeftRadius}px`; const p = [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft]; v.padding = (p[1] !== p[3] ? p : p[0] !== p[1] ? [p[0], p[1]] : [p[0]]).map((x) => `${x}px`).join(' '); }
    if (k === 'card') { const i = by('Body'); v.innerPadding = [...new Set([i.paddingTop, i.paddingRight, i.paddingBottom, i.paddingLeft])].map((x) => `${x}px`).join(' '); ids.body = i.id; }
    if (n.opacity !== 1) v.opacity = String(n.opacity); out[k] = v;
  }
  if (out.sold) out.sold.w = one(out.soldUnits.x + out.soldUnits.w - out.sold.x); // the whole line: from the first text to the end of the second
  return { out, ids };
};
const card = (i) => row.children[i].children.find((n) => n.type === 'INSTANCE');
return { Default: measure(await figma.getNodeByIdAsync('358:1389')), 'LaunchCard Price Up': { node: row.children[0].id, ...measure(card(0)) }, 'LaunchCard No Sales Data': { node: row.children[1].id, ...measure(card(1)) } };
