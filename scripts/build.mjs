// Builds the one-file install from src/: dist/meliora-a11y.js (prelude + boot + strings + menu) and dist/meliora-a11y.css.
// The boot part runs at once, so saved settings apply before the first paint; the menu waits until the page is parsed.
// Usage: node scripts/build.mjs           write dist/
//        node scripts/build.mjs --check   fail if dist/ is out of date with src/, or a CDN link names another version
import {readFile, writeFile, mkdir} from 'node:fs/promises';

const root = new URL('..', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');
const {version} = JSON.parse(await read('package.json'));
const [prelude, boot, i18n, menu, css] = await Promise.all([
  read('scripts/one-file-prelude.js'), read('src/meliora-a11y-boot.js'), read('src/meliora-a11y-i18n.js'),
  read('src/meliora-a11y.js'), read('src/meliora-a11y.css'),
]);

const header = `/*! Meliora Accessibility ${version} — https://github.com/melioradev/meliora-accessibility
    Made by Meliora (https://melioranovotech.com). License: MIT with visible attribution, see LICENSE.
    One-file build of src/ — don't edit; run \`node scripts/build.mjs\`. */\n`;
const js = `${header}${prelude}\n${boot}\n${i18n}\n(() => {\n  const start = () => {\n${menu}\n  };\n  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true}); else start();\n})();\n`;
const files = {'dist/meliora-a11y.js': js, 'dist/meliora-a11y.css': css};

if (process.argv.includes('--check')) {
  const stale = [];
  for (const [path, content] of Object.entries(files)) if (await read(path).catch(() => null) !== content) stale.push(path);
  if (stale.length) { console.error(`Out of date: ${stale.join(', ')}. Run node scripts/build.mjs`); process.exit(1); }
  for (const path of ['README.md', 'index.html', 'docs/snippet.js']) {
    const other = (await read(path)).match(/meliora-accessibility@\d+\.\d+\.\d+/g)?.find(link => link !== `meliora-accessibility@${version}`);
    if (other) { console.error(`${path} says ${other}; package.json says ${version}`); process.exit(1); }
  }
  console.log('dist/ is up to date');
} else {
  await mkdir(new URL('dist/', root), {recursive: true});
  for (const [path, content] of Object.entries(files)) await writeFile(new URL(path, root), content);
  console.log(`Built dist/ for ${version}`);
}
