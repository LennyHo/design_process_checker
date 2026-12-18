// npm run tokens   Copies the design system's token files into src/tokens, so this project also builds without the design system's folder.
// Never edit src/tokens by hand: change the design system, then run this. It also runs by itself before Storybook starts and before a check.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
const from = '../design_testing_2/src/tokens', to = 'src/tokens';
if (!existsSync(from)) { console.log('tokens: the design system is not on this computer, so the saved copy is used'); process.exit(0); }
mkdirSync(to, { recursive: true });
const changed = ['primitives.css', 'semantic.css', 'styles.css'].filter((f) => !existsSync(`${to}/${f}`) || !readFileSync(`${to}/${f}`).equals(readFileSync(`${from}/${f}`)));
for (const f of changed) copyFileSync(`${from}/${f}`, `${to}/${f}`);
console.log(`tokens: ${changed.length ? 'updated ' + changed.join(', ') : 'already the same as the design system'}`);
