// node check/figma-versions.mjs   Keeps Final, Drafts and Archive apart in a Figma file, with a before and after for each old version.
// It prints code. Claude runs that code in the file with the Figma MCP (use_figma). See the commands below for what each one needs.
import { pathToFileURL } from 'node:url';
const commands = {
  setup: { needs: [], does: 'Adds the pages Final, Drafts and Archive. Skips the ones that exist' },
  list: { needs: [], does: 'Lists every design and its version. Changes nothing' },
  draft: { needs: ['name'], does: 'New draft. Give id=<frame> to copy a frame, or leave it out to start from the final version. option=B keeps two ideas side by side' },
  final: { needs: ['name', 'approved'], does: 'Moves a draft to Final. approved= says who approved it. The old final goes to Archive with a before and after, and then why= is needed too' },
};

/** Runs inside Figma. A script that fails changes nothing in the file. */
async function inFigma({ command, id, name, option, approved, why, today }) {
  const KEY = 'design_versions', about = {
    Final: 'The approved version of each design. Developers build from this page only.',
    Drafts: 'Ideas and work in progress. Nothing here is approved.',
    Archive: 'Old versions, each with a before and after. Do not build from this page.',
  };
  const styles = await figma.getLocalTextStylesAsync(), vars = await figma.variables.getLocalVariablesAsync();
  const find = (list, what) => { const x = list.find((i) => i.name === what); if (!x) throw new Error(`"${what}" is missing in this file. Add it, or change the name in figma-versions.mjs`); return x; };
  const colour = (v) => [figma.variables.setBoundVariableForPaint({ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }, 'color', find(vars, v))];
  const bind = (f, v, ...props) => props.forEach((p) => f.setBoundVariable(p, find(vars, v)));
  const text = async (parent, layer, characters, style = 'Phone/Caption', tone = 'text/secondary') => {
    const s = find(styles, style), t = figma.createText(); await figma.loadFontAsync(s.fontName);
    parent.appendChild(t); t.name = layer; await t.setTextStyleIdAsync(s.id); t.characters = characters; t.fills = colour(tone); return t;
  };
  const box = (parent, layer, direction, gap) => { const f = figma.createAutoLayout(direction); parent.appendChild(f); f.name = layer; f.fills = []; bind(f, gap, 'itemSpacing'); return f; };
  const page = async (what) => { const p = figma.root.children.find((x) => x.name === what); if (!p) throw new Error(`There is no "${what}" page yet. Run setup first`); await p.loadAsync(); return p; };
  const sheets = (p) => p.findAll((n) => n.type === 'FRAME' && n.getSharedPluginData(KEY, 'name') !== '');
  const read = (n, k) => n.getSharedPluginData(KEY, k);
  const listOf = (p) => p.children.find((n) => n.name === `${p.name} list`);
  const sheet = async (p, title, note, data) => {
    const f = box(listOf(p), title, 'VERTICAL', 'space/lg');
    f.fills = colour('surface/card'); bind(f, 'space/xl', 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom');
    bind(f, 'radius/lg', 'topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius');
    for (const [k, v] of Object.entries(data)) f.setSharedPluginData(KEY, k, String(v));
    await text(f, 'Title', title, 'Phone/Title', 'text/primary'); await text(f, 'Note', note); return f;
  };
  const designOf = (f) => f.children.find((n) => n.name === 'Design').children[0];
  const picture = async (parent, node, alt) => {
    const r = figma.createRectangle(); parent.appendChild(r); r.name = alt; r.resize(node.width, node.height);
    r.fills = [{ type: 'IMAGE', scaleMode: 'FIT', imageHash: figma.createImage(await node.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 2 } })).hash }]; return r;
  };

  if (command === 'setup') {
    const added = [];
    for (const what of Object.keys(about)) {
      if (figma.root.children.some((x) => x.name === what)) continue;
      const p = figma.createPage(); p.name = what; const list = figma.createAutoLayout('VERTICAL'); p.appendChild(list);
      list.name = `${what} list`; list.fills = colour('surface/page'); bind(list, 'space/xl', 'itemSpacing', 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom');
      await text(list, 'Page title', what, 'Phone/Display', 'text/primary'); await text(list, 'About', about[what], 'Phone/Body'); added.push(what);
    }
    return { added };
  }
  const [finals, drafts, archive] = [await page('Final'), await page('Drafts'), await page('Archive')];
  if (command === 'list') return Object.fromEntries([finals, drafts, archive].map((p) => [p.name, sheets(p).map((f) => ({ name: f.name, id: f.id }))]));

  const now = sheets(finals).find((f) => read(f, 'name') === name), label = option ? `${name}, option ${option}` : name;
  const draft = sheets(drafts).find((f) => read(f, 'name') === name && read(f, 'option') === (option ?? ''));
  if (command === 'draft') {
    if (draft) throw new Error(`There is already a draft "${draft.name}". Use option= for a second idea`);
    const from = id ? await figma.getNodeByIdAsync(id.replace('-', ':')) : now && designOf(now);
    if (!from) throw new Error(id ? `No layer with id ${id}` : `"${name}" has no final version to start from. Give id=`);
    if (from.type === 'COMPONENT_SET' || from.findOne?.((n) => n.type === 'COMPONENT')) throw new Error('This holds a main component. Copying it would make a second one. Choose a frame that uses the component');
    const version = now ? Number(read(now, 'version')) + 1 : 1;
    const f = await sheet(drafts, `${label}, version ${version}, draft`, `Not approved. Started on ${today}.`, { name, option: option ?? '', version });
    box(f, 'Design', 'VERTICAL', 'space/lg').appendChild(from.type === 'COMPONENT' ? from.createInstance() : from.clone());
    return { draft: f.name, id: f.id };
  }
  if (!draft) throw new Error(`There is no draft called "${label}"`);
  if (now && !why) throw new Error(`"${name}" already has a final version. Say why it changes with why=`);
  const version = read(draft, 'version'), design = designOf(draft), ids = {};
  if (now) {
    const old = read(now, 'version');
    const a = await sheet(archive, `${name}, version ${old}, old`, `Replaced by version ${version} on ${today}. Why: ${why}`, { name, version: old });
    const row = box(a, 'Before and after', 'HORIZONTAL', 'space/xl');
    const before = box(row, 'Before', 'VERTICAL', 'space/sm'), after = box(row, 'After', 'VERTICAL', 'space/sm');
    await text(before, 'Label', `Before, version ${old}`, 'Phone/Caption Strong', 'text/primary'); await picture(before, designOf(now), `Picture of version ${old}`);
    await text(after, 'Label', `After, version ${version}`, 'Phone/Caption Strong', 'text/primary'); await picture(after, design, `Picture of version ${version}`);
    await text(a, 'Copy label', `Layers of version ${old}. They may change if the shared components or variables change. The pictures don't.`);
    box(a, 'Design', 'VERTICAL', 'space/lg').appendChild(designOf(now)); now.remove(); a.locked = true; ids.archived = a.id;
  }
  const f = await sheet(finals, `${name}, version ${version}, final`, `Approved: ${approved}. Final since ${today}.`, { name, version });
  box(f, 'Design', 'VERTICAL', 'space/lg').appendChild(design); draft.remove();
  return { final: f.name, id: f.id, ...ids };
}

/** The code for one command, ready for use_figma. */
export const codeFor = (command, given = {}) => {
  const c = commands[command], missing = c?.needs.filter((n) => !given[n]);
  if (!c || missing.length) throw new Error(c ? `${command} needs ${missing.map((m) => `${m}=`).join(' and ')}` : `Choose one of: ${Object.keys(commands).join(', ')}`);
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  return `${inFigma}\nreturn await inFigma(${JSON.stringify({ command, today, ...given })});`;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [command, ...rest] = process.argv.slice(2);
  if (!command) for (const [n, c] of Object.entries(commands)) console.log(`${[n, ...c.needs.map((x) => `${x}=`)].join(' ')}\n  ${c.does}`);
  else try { console.log(codeFor(command, Object.fromEntries(rest.map((r) => [r.slice(0, r.indexOf('=')), r.slice(r.indexOf('=') + 1)])))); } catch (e) { console.error(e.message); process.exitCode = 1; }
}
