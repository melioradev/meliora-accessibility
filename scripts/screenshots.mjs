// Takes the pictures in docs/screenshots/ again, from the demo page: npm run screenshots
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';

const root = fileURLToPath(new URL('..', import.meta.url));
const PORT = 8796;
const server = spawn(process.execPath, ['tests/server.mjs'], {cwd: root, env: {...process.env, PORT: String(PORT)}, stdio: 'ignore'});
await new Promise(r => setTimeout(r, 500));
const browser = await chromium.launch();
// The three menus: Highlight focus on, text at 125%. The phone: everything as a visitor first sees it.
const menu = {focus: true, scale: 1.25};
const shots = [
  {name: 'panel-light', width: 1280, height: 1000, scheme: 'light', settings: menu, menu: true},
  {name: 'panel-dark', width: 1280, height: 1000, scheme: 'dark', settings: menu, menu: true},
  {name: 'panel-hebrew', width: 1280, height: 1000, scheme: 'light', settings: {...menu, lang: 'he'}, menu: true},
  {name: 'phone', width: 390, height: 680, scheme: 'light', open: true, scrollTo: 'h1'},
  {name: 'word-highlight', width: 716, height: 1200, scheme: 'light', settings: {focus: true}, word: 'sentence'},
];
try {
  for (const shot of shots) {
    const context = await browser.newContext({viewport: {width: shot.width, height: shot.height}, colorScheme: shot.scheme, deviceScaleFactor: 2});
    const page = await context.newPage();
    if (shot.settings) await page.addInitScript(s => localStorage.setItem('meliora.a11y', JSON.stringify(s)), shot.settings);
    await page.goto(`http://127.0.0.1:${PORT}/`);
    await page.waitForLoadState('load');
    const path = `${root}docs/screenshots/${shot.name}.png`;
    if (shot.scrollTo) await page.locator(shot.scrollTo).evaluate(el => scrollTo({top: el.getBoundingClientRect().top - 6, behavior: 'instant'}));
    if (shot.menu || shot.open) {
      await page.evaluate(() => { window.MelioraA11y.open(); document.activeElement.blur(); }); // no focus ring on the title
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      if (shot.menu) await page.locator('#a11y-panel').screenshot({path});
      else await page.screenshot({path});
    } else {
      // The sample sentence, with the mouse over one word.
      const text = page.locator('.sample p');
      await text.scrollIntoViewIfNeeded();
      const spot = await text.evaluate((p, word) => {
        const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
        for (let node; (node = walker.nextNode());) {
          const at = node.data.indexOf(word);
          if (at < 0) continue;
          const range = document.createRange();
          range.setStart(node, at); range.setEnd(node, at + word.length);
          const r = range.getBoundingClientRect();
          return {x: r.x + r.width / 2, y: r.y + r.height / 2};
        }
        return null;
      }, shot.word);
      if (!spot) throw new Error(`"${shot.word}" is not in the sample sentence`);
      await page.mouse.move(spot.x, spot.y);
      await page.waitForFunction(() => CSS.highlights.has('a11y-word'));
      const box = await text.boundingBox();
      await page.screenshot({path, clip: {x: Math.round(box.x) - 12, y: Math.round(box.y + box.height / 2) - 54, width: 556, height: 108}});
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.kill();
}
