// Run in a page that shows the Lucerne Grand card (live site or Storybook).
// Finds each part by its text, not its class, so the same code works on both.
(() => {
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim();
  const name = [...document.querySelectorAll('p')].find((e) => own(e) === 'Lucerne Grand');
  let root = name;
  while (!(root.querySelector('img') && getComputedStyle(root).overflow === 'hidden' && root.textContent.includes('Avg. Transacted'))) root = root.parentElement;
  const all = [...root.querySelectorAll('*')];
  const text = (t) => { const e = all.find((e) => own(e) === t); return e?.dataset.slot === 'label' ? e.parentElement : e; };
  const up = (e, test) => { while (e && !test(getComputedStyle(e), e)) e = e.parentElement; return e; };
  const o = root.getBoundingClientRect();
  const eight = all.filter((e) => !e.children.length && Math.abs(e.getBoundingClientRect().height - 8) < 0.5 && e.getBoundingClientRect().width > 20);
  const parts = {
    card: root,
    photo: root.querySelector('img'),
    tags: up(text('New'), (s) => s.flexWrap === 'wrap'),
    tagNew: text('New'),
    tagPlain: text('Leasehold 99 Years'),
    tagLast: text('Est. 2029'),
    name,
    address: all.find((e) => own(e).startsWith('Lucerne Grand, ')),
    label: text('Sale RealValue'),
    helpIcon: [...text('Sale RealValue').querySelectorAll('*')].find((e) => Math.abs(e.getBoundingClientRect().width - 12) < 0.5),
    value: text('S$2,480 PSF'),
    changeDown: text('-0%'),
    changeNone: text('0%'),
    bar: up(eight[0], (s) => s.overflow === 'hidden'),
    barSold: eight[0],
    barLeft: eight[1],
    sold: text('77% Sold'),
    soldUnits: text('(439 units sold)'),
    available: text('131 units available'),
    box: up(text('13'), (s) => parseFloat(s.borderTopWidth) > 0),
    boxValue: text('13'),
  };
  const out = {};
  for (const [key, e] of Object.entries(parts)) {
    if (!e) { out[key] = 'missing'; continue; }
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    const v = { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height };
    // Text inside a line reports only its letters. Use its full line, as Figma does.
    if (s.display === 'inline' && own(e)) { const line = parseFloat(s.lineHeight); v.y += (v.h - line) / 2; v.h = line; }
    for (const k in v) v[k] = +v[k].toFixed(1);
    if (own(e) || e.querySelector(':scope > [data-slot=label]')) Object.assign(v, { font: s.fontFamily.split(',')[0].replace(/"/g, ''), size: s.fontSize, weight: s.fontWeight, line: s.lineHeight, color: s.color });
    if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') v.bg = s.backgroundColor;
    if (parseFloat(s.borderTopWidth)) Object.assign(v, { border: s.borderTopColor, borderWidth: s.borderWidth });
    // The space around the text sits on a box inside the card, not on the card itself.
    if (key === 'card') v.innerPadding = getComputedStyle(up(name, (t) => parseFloat(t.paddingLeft) > 0)).padding;
    if (['card', 'tagNew', 'tagPlain', 'changeDown', 'changeNone', 'bar', 'box'].includes(key)) Object.assign(v, { radius: s.borderTopLeftRadius, padding: s.padding });
    if (s.opacity !== '1') v.opacity = s.opacity;
    const shadow = s.boxShadow.split(/,(?![^(]*\))/).map((x) => x.trim()).filter((x) => x && x !== 'none' && !/ 0px 0px 0px 0px( inset)?$/.test(x)).join(', ');
    if (shadow) v.shadow = shadow;
    out[key] = v;
  }
  return out;
})()
