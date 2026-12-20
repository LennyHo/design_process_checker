// Pictures of Figma Dev Mode for the Spec check pages: one for each part, saved as check/pictures/dev-<component>-<part>.png
// node check/figma-pictures.mjs                  Lists the missing pictures of all three: live site, Storybook and Figma.
// node check/figma-pictures.mjs take [name]      Prints the missing Figma pictures to take, or all of one component, such as "LaunchCard Price Up".
// node check/figma-pictures.mjs save <picture> <file.png>   Checks a picture and puts it in check/pictures.
//
// Claude runs "take" and "save". The pictures come from Figma in the designer's own Chrome, where they are already signed in, so there is no extra login.
// A script can't use that Chrome on its own, so Claude does the step in between: select the layer, then photograph the Dev Mode panel.
import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { figmaLayers } from './figma-layers.mjs';
const [, , what, only, from] = process.argv;
const folder = 'check/pictures', file = readFileSync('check/ui.mdx', 'utf8').match(/FIGMA = '([^']+)'/)[1];

// The same pictures that PartPictures in ui.mdx shows.
const wanted = JSON.parse(readFileSync('check/components.json', 'utf8')).components.flatMap((c) => {
  const state = c.state && c.state !== 'Default' ? c.state : null, id = state ? `${c.name}-${state.replaceAll(' ', '-')}` : c.name, label = state ? `${c.name} ${state}` : c.name;
  return c.looks.flatMap((l) => {
    const shots = [l.name.replace(/[^A-Za-z]+/g, '-'), ...(l.name === 'Card' ? ['Card-inner'] : [])];
    const web = [['Live site', 'live'], ['Storybook', 'vue']].flatMap(([side, key]) => shots.map((s) => ({ side, label, part: l.name, name: `part-${key}-${id}-${s}` })));
    const inFigma = c.figma ? figmaLayers(c.name, l.name, c.state) : [];
    const figma = inFigma ? inFigma.map(([pic, node]) => ({ side: 'Figma', label, part: l.name, node, name: `dev-${c.name}-${pic}` })) : [{ side: 'Figma', label, part: l.name, name: null }];
    return [...web, ...figma];
  }).concat(c.figma ? [] : [{ side: 'Figma', label, notBuilt: true }]);
});
const has = (w) => w.name && existsSync(`${folder}/${w.name}.png`);
const missing = wanted.filter((w) => !w.notBuilt && !has(w));

if (!what) {
  for (const side of ['Live site', 'Storybook', 'Figma']) {
    const all = wanted.filter((w) => w.side === side && !w.notBuilt);
    console.log(`${side}: ${all.filter(has).length} of ${all.length} pictures`);
  }
  for (const w of wanted.filter((w) => w.notBuilt)) console.log(`${w.label}: not built in Figma yet, so no Figma pictures`);
  for (const w of missing) console.log(`MISSING  ${w.side}, ${w.label}, ${w.part}${w.name ? '' : ': add its layer to check/figma-layers.mjs'}`);
  process.exit(missing.length ? 1 : 0);
}

if (what === 'take') {
  const list = (only ? wanted.filter((w) => w.label === only) : missing).filter((w) => w.node);
  if (!list.length) { console.log(only ? `No Figma layers found for "${only}"` : 'Nothing to take: no Figma picture is missing'); process.exit(only ? 1 : 0); }
  // Runs in the Figma tab. It only selects a layer and tidies the panel on screen. It changes nothing in the file.
  const pick = async (id) => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms)), layer = await figma.getNodeByIdAsync(id);
    if (!layer) return `MISSING LAYER ${id}`;
    figma.currentPage.selection = [layer]; await wait(1300);
    const title = [...document.querySelectorAll('h3')].find((e) => e.textContent.trim() === 'Layer properties');
    if (!title) return 'Dev Mode is not open';
    let panel = title; while (getComputedStyle(panel).overflowY !== 'scroll') panel = panel.parentElement;
    // Makes the panel smaller until all of it fits. What is below "Modes" or "Colors" says nothing about the part.
    let box, bottom;
    for (const zoom of [0.8, 0.7, 0.6, 0.5]) {
      panel.style.zoom = zoom; await wait(300);
      panel.scrollTop += (title.getBoundingClientRect().y - panel.getBoundingClientRect().y - 12) / zoom; await wait(200);
      const all = [...panel.querySelectorAll('*')].filter((e) => !e.childElementCount), end = all.find((e) => e.textContent.trim() === 'Modes') ?? all.find((e) => e.textContent.trim() === 'Colors');
      box = panel.getBoundingClientRect(); bottom = end ? end.getBoundingClientRect().top - 6 : panel.lastElementChild.getBoundingClientRect().bottom;
      if (bottom <= box.bottom) break;
    }
    const help = document.querySelector('[data-testid=help-widget-button]'); if (help) help.style.visibility = 'hidden'; // it covers the code
    return JSON.stringify({ layer: layer.name, region: [box.left, box.top, box.right, Math.min(box.bottom, bottom)].map(Math.round), whole: bottom <= box.bottom });
  };
  console.log(`1. Open in the designer's Chrome: ${file}${list[0].node}&m=dev   If it opens the Figma app, click "Open here instead". If it asks for a login, stop and ask the designer to sign in.`);
  console.log(`2. Run once in that tab:\nwindow.pick = ${pick}; 'ready'`);
  console.log('3. For each line: run the code in the tab, zoom into the region it returns and save that to disk, then run the save command. If whole is false, make the window taller first.');
  for (const w of list) console.log(`${w.part}:  await pick('${w.node.replace(/(\d)-(\d)/g, '$1:$2')}')   ->   node check/figma-pictures.mjs save ${w.name} <file.png>`);
  process.exit(0);
}

if (what === 'save') {
  if (!wanted.some((w) => w.side === 'Figma' && w.name === only)) { console.log(`No page uses a Figma picture called "${only}"`); process.exit(1); }
  const png = readFileSync(from), width = png.readUInt32BE(16), height = png.readUInt32BE(20);
  if (png.toString('latin1', 1, 4) !== 'PNG' || width < 300 || height < 200) { console.log(`Not saved: ${from} is not a PNG, or too small to read`); process.exit(1); }
  copyFileSync(from, `${folder}/${only}.png`);
  console.log(`Saved ${only}.png, ${width} by ${height}. Look at it: it must show the right layer.`);
  process.exit(0);
}

console.log('Use: take, save, or nothing'); process.exit(1);
