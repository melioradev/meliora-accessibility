// Browser tests for Meliora Accessibility. Every page is served with a strict CSP; CSP violations and page errors fail the test.
const {test, expect} = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const {version} = JSON.parse(read('package.json'));
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const PLAIN = '/tests/fixtures/plain.html', SEPARATE = '/tests/fixtures/separate.html';
const CREDIT = {
  en: 'Made by Meliora', ar: 'من تطوير Meliora', zh: '由 Meliora 开发', fr: 'Conçu par Meliora', de: 'Entwickelt von Meliora',
  he: 'פותח על ידי Meliora', it: 'Realizzato da Meliora', ru: 'Разработано Meliora', es: 'Desarrollado por Meliora', uk: 'Розроблено Meliora',
};
const html = page => page.locator('html');
const panel = page => page.locator('#a11y-panel');
const trigger = page => page.locator('.a11y-trigger');
const toast = page => page.locator('.a11y-toast');
const row = (page, n) => page.locator(`#a11y-panel [data-n="${n}"]`);
const size = page => page.locator('#a11y-panel .a11y-size-value');
const fontSize = locator => locator.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
const settings = (page, value) => page.addInitScript(v => { if (!localStorage.getItem('meliora.a11y')) localStorage.setItem('meliora.a11y', JSON.stringify(v)); }, value);

// Every computer has other fonts. This one is as wide everywhere: any monospace font with some space between the letters.
const wideFont = page => page.addInitScript(() => {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync('* { font-family: monospace, monospace !important; letter-spacing: .06em !important; }');
  document.adoptedStyleSheets = [sheet];
});

async function visit(page, url = '/') {
  await page.goto(url);
  await page.waitForLoadState('load');
  await expect(trigger(page)).toBeAttached();
}
async function open(page) {
  await page.keyboard.press('Alt+0');
  await expect(panel(page)).toBeVisible();
}
async function axe(page) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished.catch(() => {}))));
  const result = await new AxeBuilder({page}).withTags(TAGS).analyze();
  expect(result.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

test.beforeEach(async ({page}) => {
  await page.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', e => window.__csp.push(`${e.violatedDirective} ${e.blockedURI} ${e.target && e.target.nodeName}`));
  });
  page.__errors = [];
  page.on('pageerror', error => page.__errors.push(String(error)));
});
// WebKit reports a style-src-attr violation for every <select> under a strict CSP, also for one written in plain HTML.
const webkitSelect = (browserName, report) => browserName === 'webkit' && report === 'style-src-attr inline SELECT';
// When a test fails in WebKit, Playwright's own picture of the page adds an inline <style>, so that test also reports
// "style-src-elem inline #document" here. Look at the first error; this one goes away with it.
test.afterEach(async ({page, browserName}) => {
  expect(page.__errors).toEqual([]);
  const csp = await page.evaluate(() => window.__csp || []).catch(() => []);
  expect(csp.filter(report => !webkitSelect(browserName, report))).toEqual([]);
});

/* ---------- accessibility of the page and the menu ---------- */

for (const colorScheme of ['light', 'dark']) {
  test(`axe: the demo page and the open menu have no WCAG 2.1 AA violations (${colorScheme})`, async ({page}) => {
    await page.emulateMedia({colorScheme});
    await visit(page);
    await axe(page);
    await open(page);
    await page.locator('.a11y-help summary').click();
    await page.keyboard.press('2');
    await axe(page);
  });
}

test('axe: every option on, 200% text, on the demo page and on a plain page', async ({page}) => {
  await settings(page, {focus: true, contrast: true, motion: true, links: true, scale: 2});
  for (const url of ['/', PLAIN]) {
    await visit(page, url);
    await axe(page);
    await open(page);
    await axe(page);
    await page.keyboard.press('Escape');
  }
});

/* ---------- opening and closing ---------- */

test('keyboard: skip link, button, ×; Alt+0 opens on the title, Esc closes, focus returns', async ({page, browserName}) => {
  await visit(page);
  if (browserName === 'webkit') await page.locator('.skip').focus(); // WebKit skips links on Tab by default
  else await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(trigger(page)).toBeFocused();
  await expect(trigger(page)).toHaveAccessibleName('Open accessibility menu');
  await page.keyboard.press('Tab');
  await expect(page.locator('.a11y-hide')).toBeFocused();
  await trigger(page).focus();
  await page.keyboard.press('Enter');
  await expect(panel(page)).toBeVisible();
  await expect(page.locator('#a11y-title')).toBeFocused();
  await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
  await expect(trigger(page)).toBeFocused();
  await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');

  const footer = page.locator('footer [data-a11y-open]');
  await footer.focus();
  await open(page);
  await page.keyboard.press('Alt+0');
  await expect(panel(page)).toBeHidden();
  await expect(footer).toBeFocused();
});

test('the close button, a click outside, and the public functions', async ({page}) => {
  await visit(page);
  await page.locator('footer [data-a11y-open]').click();
  await expect(panel(page)).toBeVisible();
  await panel(page).getByRole('button', {name: 'Close'}).click();
  await expect(panel(page)).toBeHidden();
  await page.evaluate(() => window.MelioraA11y.open());
  await expect(panel(page)).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(panel(page)).toBeHidden();
  await page.evaluate(() => { window.MelioraA11y.open(); window.MelioraA11y.close(); });
  await expect(panel(page)).toBeHidden();
});

test('arrow keys go from the title to the options and around', async ({page}) => {
  await visit(page);
  await open(page);
  await page.keyboard.press('ArrowDown');
  await expect(row(page, 1)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(row(page, 2)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(row(page, 0)).toBeFocused();
});

/* ---------- options ---------- */

const OPTIONS = {1: ['a11y-focus', 'Highlight focus'], 3: ['a11y-contrast', 'High contrast'], 4: ['a11y-motion-off', 'Stop animations'], 5: ['a11y-links', 'Highlight links & fields']};

test('each option switches on and off: with its key and a click in the menu, with Shift on the page', async ({page}) => {
  await visit(page);
  for (const [n, [name, label]] of Object.entries(OPTIONS)) {
    await open(page);
    await page.keyboard.press(n);
    await expect(html(page)).toHaveClass(new RegExp(name));
    await expect(row(page, n)).toHaveAttribute('aria-pressed', 'true');
    await expect(row(page, n)).toBeFocused();
    await expect(panel(page).locator('[aria-live]')).toHaveText(`${label}: On`);
    await row(page, n).click();
    await expect(html(page)).not.toHaveClass(new RegExp(name));
    await expect(row(page, n)).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Escape');
    await page.keyboard.press(`Shift+Digit${n}`);
    await expect(html(page)).toHaveClass(new RegExp(name));
    await expect(toast(page)).toHaveText(`${label}: On`);
    await page.keyboard.press(`Shift+Digit${n}`);
    await expect(html(page)).not.toHaveClass(new RegExp(name));
    await expect(toast(page)).toHaveText(`${label}: Off`);
  }
});

test('settings are kept for the next page; Reset all clears them', async ({page}) => {
  await visit(page);
  for (const key of ['Digit1', 'Digit3', 'Equal']) await page.keyboard.press(`Shift+${key}`);
  await visit(page, PLAIN);
  await expect(html(page)).toHaveClass(/a11y-focus/);
  await expect(html(page)).toHaveClass(/a11y-contrast/);
  expect(await fontSize(html(page))).toBe(20);
  await page.keyboard.press('Shift+Digit0');
  await expect(html(page)).toHaveClass('');
  expect(await fontSize(html(page))).toBe(16);
  await expect(toast(page)).toHaveText('All settings reset');
});

test('Highlight focus: a ring in two colors, also on a site without custom properties', async ({page, browserName}) => {
  for (const [url, selector, systemLook] of [['/', '#snippet-copy'], [PLAIN, 'a'], [PLAIN, '#button', true], [PLAIN, '#field', true], [PLAIN, '#list', true], [PLAIN, '#check', true]]) {
    await visit(page, url);
    await page.evaluate(() => { document.documentElement.classList.contains('a11y-focus') || window.MelioraA11y.open(); });
    if (await panel(page).isVisible()) { await page.keyboard.press('1'); await page.keyboard.press('Escape'); }
    const control = page.locator(selector).first();
    if (/copy|button/.test(selector)) await control.click();
    await control.focus();
    const look = await control.evaluate(el => { const c = getComputedStyle(el); return {outline: [c.outlineStyle, c.outlineWidth, c.outlineColor], shadow: c.boxShadow, filter: c.filter}; });
    expect(look.outline, selector).toEqual(['solid', '5px', 'rgb(21, 23, 63)']);
    // WebKit draws no box-shadow on a control with the system's own look: the second color has to come from the filter.
    if (browserName === 'webkit' && systemLook) for (const side of ['2px 0px', '-2px 0px', '0px 2px', '0px -2px']) expect(look.filter, selector).toContain(`drop-shadow(rgb(255, 255, 255) ${side} 0px)`);
    else {
      expect(look.shadow, selector).toContain('rgb(255, 255, 255) 0px 0px 0px 4px');
      expect(look.filter, selector).toBe('none');
    }
  }
});

test('Highlight focus never smears the text of a control without a background', async ({page}) => {
  await visit(page, PLAIN);
  await page.keyboard.press('Shift+Digit1');
  await expect(html(page)).toHaveClass('a11y-focus');
  const filters = await page.evaluate(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('body { background: #0b0d22; } .clear { background: none; border: 1px solid #fff; color: #fff; } .fade { transition: box-shadow .3s; } .glass { background: rgb(255 255 255 / .1); }');
    document.adoptedStyleSheets = [sheet];
    const out = {};
    for (const [tag, name] of [['button', 'clear'], ['button', 'clear fade'], ['button', 'clear glass'], ['input', 'clear'], ['textarea', 'clear'], ['select', 'clear']]) {
      const el = document.createElement(tag);
      el.className = name;
      if (tag === 'button') el.textContent = 'Read more'; else if (tag === 'select') el.add(new Option('Read more')); else el.value = 'Read more';
      document.body.append(el);
      el.focus();
      out[`${tag}.${name}`] = `${el.matches(':focus')} ${getComputedStyle(el).filter}`;
    }
    return out;
  });
  for (const [name, filter] of Object.entries(filters)) expect(filter, name).toBe('true none');
});

test('Highlight focus marks the word under the mouse', async ({page}) => {
  await visit(page);
  test.skip(!await page.evaluate(() => 'highlights' in CSS && typeof Highlight === 'function'), 'this browser has no CSS Custom Highlight API');
  await page.keyboard.press('Shift+Digit1');
  const box = await page.locator('.lead').boundingBox();
  await page.mouse.move(box.x + 10, box.y + 14);
  await expect.poll(() => page.evaluate(() => [...(CSS.highlights.get('a11y-word') || [])].map(String).join())).toBe('One');
  await page.keyboard.press('Shift+Digit1');
  await expect.poll(() => page.evaluate(() => CSS.highlights.has('a11y-word'))).toBe(false);
});

test('Text size works on a site that does nothing for it, and keeps the site’s own root size', async ({page}) => {
  await visit(page, PLAIN);
  expect(await fontSize(page.locator('#text'))).toBe(16);
  for (const px of [20, 24, 28, 32, 32]) {
    await page.keyboard.press('Shift+Equal');
    expect(await fontSize(page.locator('#text'))).toBe(px);
  }
  await page.keyboard.press('Shift+Digit0');
  expect(await html(page).evaluate(el => el.style.fontSize)).toBe('');
  // A site with 1rem = 10px, set in a stylesheet or by a script on <html>.
  await page.evaluate(() => { document.documentElement.style.fontSize = '10px'; });
  await page.keyboard.press('Shift+Equal');
  await page.keyboard.press('Shift+Equal');
  expect(await fontSize(html(page))).toBe(15);
  await page.keyboard.press('Shift+Digit0');
  expect(await html(page).evaluate(el => el.style.fontSize)).toBe('10px');
});

test('Text size on a site that uses --a11y-text-scale itself: applied once', async ({page}) => {
  await settings(page, {scale: 1.5});
  await visit(page, SEPARATE);
  expect(await fontSize(page.locator('#text'))).toBe(24);
  expect(await html(page).evaluate(el => el.style.fontSize)).toBe('');
  await open(page);
  await expect(size(page)).toHaveText('150%');
  await page.keyboard.press('Shift++');
  await expect(size(page)).toHaveText('175%');
  await page.keyboard.press('-');
  await expect(size(page)).toHaveText('150%');
  expect(await fontSize(page.locator('#text'))).toBe(24);
});

test('Stop animations: content that fades in is shown, not left invisible', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await visit(page, PLAIN);
  await expect(html(page)).toHaveClass(/a11y-motion-off/); // follows the device on a first visit
  await expect(page.locator('#fade')).toHaveCSS('opacity', '1');
  await visit(page);
  expect(await page.locator('.spinner').evaluate(el => el.getAnimations().filter(a => a.playState === 'running').length)).toBe(0);
});

test('Captions: the site’s own are left alone; on shows one track per video, off hides them', async ({page}) => {
  const modes = () => page.evaluate(() => [...document.querySelectorAll('video')].map(v => [...v.textTracks].map(t => t.mode === 'showing')));
  await visit(page, PLAIN);
  expect(await modes()).toEqual([[true], [false, false]]);
  await page.keyboard.press('Shift+Digit3');
  expect(await modes()).toEqual([[true], [false, false]]);
  await page.keyboard.press('Shift+Digit6');
  await expect(toast(page)).toHaveText('Captions: On');
  expect(await modes()).toEqual([[true], [false, true]]); // the page is in English
  await page.keyboard.press('Shift+Digit6');
  expect(await modes()).toEqual([[false], [false, false]]);
  await visit(page);
  await open(page);
  await expect(row(page, 6)).toHaveAttribute('aria-disabled', 'true');
  await expect(row(page, 6)).toContainText('No video on this page');
});

test('Page outline: regions and headings, also without a main landmark; choosing one moves focus', async ({page}) => {
  await visit(page, PLAIN);
  await page.keyboard.press('Shift+Digit2');
  await expect(row(page, 2)).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#a11y-outline a')).toHaveText(['Plain page', 'Part two', 'Picture heading']);
  await page.locator('#a11y-outline a', {hasText: 'Part two'}).click();
  await expect(panel(page)).toBeHidden();
  await expect(page.locator('#part-two')).toBeFocused();
  await visit(page);
  await page.keyboard.press('Shift+Digit2');
  await expect(page.locator('#a11y-outline a').first()).toHaveText('Site header');
  await expect(page.locator('#a11y-outline a', {hasText: 'Ten languages'})).toBeVisible();
});

/* ---------- shortcuts ---------- */

test('keys typed in a field never reach the menu, also inside a web component', async ({page}) => {
  await visit(page, PLAIN);
  await page.locator('#field').press('Shift+Digit3');
  await expect(page.locator('#field')).toHaveValue('#');
  await page.evaluate(() => {
    const host = document.body.appendChild(document.createElement('my-field'));
    host.attachShadow({mode: 'open'}).innerHTML = '<input aria-label="Inside">';
  });
  await page.getByLabel('Inside').press('Shift+Digit3');
  await expect(page.getByLabel('Inside')).toHaveValue('#');
  await page.getByLabel('Inside').press('Alt+Numpad0'); // Alt codes on Windows start with it
  await expect(panel(page)).toBeHidden();
  await expect(html(page)).not.toHaveClass(/a11y-contrast/);
  await page.locator('#button').press('3'); // no Shift: not a page-wide shortcut (WCAG 2.1.4)
  await expect(html(page)).not.toHaveClass(/a11y-contrast/);
});

test('a key that is held down switches an option once', async ({page}) => {
  await visit(page);
  const count = () => page.evaluate(() => { const n = window.__changes; window.__changes = 0; return n; });
  await page.evaluate(() => {
    window.__changes = 0;
    let before = document.documentElement.classList.contains('a11y-contrast');
    new MutationObserver(() => {
      const now = document.documentElement.classList.contains('a11y-contrast');
      if (now !== before) { window.__changes++; before = now; }
    }).observe(document.documentElement, {attributes: true, attributeFilter: ['class']});
  });
  const hold = async key => { for (let i = 0; i < 6; i++) await page.keyboard.down(key); await page.keyboard.up(key); };
  await page.keyboard.down('Shift');
  await hold('Digit3');
  await page.keyboard.up('Shift');
  expect(await count()).toBe(1);
  await open(page);
  await hold('Digit3');
  expect(await count()).toBe(1);
  await row(page, 3).focus();
  await hold('Enter');
  expect(await count()).toBeLessThanOrEqual(1);
});

test('shortcuts can be turned off; the menu’s own keys keep working', async ({page}) => {
  await visit(page);
  await open(page);
  await page.locator('.a11y-help summary').click();
  await page.locator('#a11y-shortcuts-off').check();
  await page.keyboard.press('Shift++');
  await expect(size(page)).toHaveText('125%');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Alt+0');
  await page.keyboard.press('Shift+Digit3');
  await expect(panel(page)).toBeHidden();
  await expect(html(page)).not.toHaveClass(/a11y-contrast/);
  await page.locator('.tile').first().click(); // the demo's buttons open the menu instead
  await expect(panel(page)).toBeVisible();
});

/* ---------- languages and the credit ---------- */

test('every language: strings complete, menu in its direction, and one credit link to melioranovotech.com', async ({page}) => {
  const sandbox = {window: {}};
  vm.runInNewContext(read('src/meliora-a11y-i18n.js'), sandbox);
  const strings = sandbox.window.MelioraA11yI18n;
  const keys = Object.keys(strings.en).sort();
  expect([...strings.order].sort()).toEqual(Object.keys(CREDIT).sort());
  for (const code of strings.order) {
    expect(Object.keys(strings[code]).sort(), code).toEqual(keys);
    expect(strings[code].help.length, code).toBe(strings.en.help.length);
  }
  await visit(page);
  await open(page);
  for (const code of strings.order) {
    await page.selectOption('#a11y-lang', code);
    await expect(page.locator('#a11y-lang')).toBeFocused();
    await expect(page.locator('#a11y-title')).toHaveText(strings[code].title);
    await expect(panel(page)).toHaveAttribute('lang', strings[code].htmlLang);
    await expect(panel(page)).toHaveAttribute('dir', ['ar', 'he'].includes(code) ? 'rtl' : 'ltr');
    const credit = page.locator('.a11y-credit');
    await expect(credit).toHaveText(CREDIT[code]);
    await expect(credit.locator('a')).toHaveCount(1);
    await expect(credit.locator('a')).toHaveText('Meliora');
    await expect(credit.locator('a')).toHaveAttribute('href', 'https://melioranovotech.com');
    await expect(credit.locator('a')).toHaveAttribute('lang', 'en');
  }
});

for (const code of ['he', 'ar']) {
  test(`right to left (${code}): no WCAG 2.1 AA violations, the menu mirrored, the button where it was`, async ({page}) => {
    await settings(page, {lang: code});
    await visit(page);
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    await expect(page.locator('.a11y-fab')).toHaveCSS('right', '16px');
    await open(page);
    await axe(page);
    const [label, end] = await Promise.all([row(page, 1).locator('.a11y-label').boundingBox(), row(page, 1).locator('.a11y-switch').boundingBox()]);
    expect(end.x).toBeLessThan(label.x);
  });
}

/* ---------- narrow screens, large text, forced colors ---------- */

for (const wide of [false, true]) for (const [width, scale] of [[320, 1], [320, 2], [375, 1.5], [375, 2], [1280, 2]]) {
  test(`reflow: nothing cut off at ${width}px and ${scale * 100}% text${wide ? ', in a wide font' : ''}`, async ({page}) => {
    await page.setViewportSize({width, height: 800});
    if (wide) await wideFont(page);
    await settings(page, {scale});
    await visit(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const cut = await page.evaluate(() => [...document.querySelectorAll('.top, main, .bottom, :is(.top, main, .bottom) :not(input)')]
      .filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1).map(el => `${el.tagName}.${el.className} "${el.textContent.trim().slice(0, 30)}"`));
    expect(cut).toEqual([]);
    expect(await page.locator('.hero-text').evaluate(el => el.clientWidth / document.documentElement.clientWidth), 'room for the first words').toBeGreaterThan(.35);
    for (const url of ['/', PLAIN]) {
      await visit(page, url);
      await open(page);
      await page.keyboard.press('2');
      for (const code of Object.keys(CREDIT)) {
        await page.selectOption('#a11y-lang', code);
        const wrong = await panel(page).evaluate(dialog => {
          const box = dialog.getBoundingClientRect(), out = [];
          if (dialog.scrollWidth > dialog.clientWidth) out.push(`scrolls sideways by ${dialog.scrollWidth - dialog.clientWidth}px`);
          for (const el of dialog.querySelectorAll('button, a, select, label, .a11y-label, .a11y-switch')) {
            const r = el.getBoundingClientRect();
            if (r.width && (r.left < box.left - 1 || r.right > box.right + 1)) out.push(`${el.className || el.tagName} ${Math.round(r.left)}–${Math.round(r.right)}`);
          }
          for (const el of dialog.querySelectorAll('.a11y-label')) if (el.scrollWidth > el.clientWidth + 1) out.push(`"${el.textContent}" runs out of its column`);
          if (innerWidth <= 480 && Math.round(box.width) !== document.documentElement.clientWidth) out.push(`sheet is ${box.width}px wide`);
          return out;
        });
        expect(wrong, `${url} ${code}`).toEqual([]);
      }
    }
  });
}

test('forced colors: the switches show whether they are on', async ({page, browserName}) => {
  test.skip(browserName === 'webkit', 'WebKit has no forced colors');
  await page.emulateMedia({forcedColors: 'active'});
  for (const contrast of [false, true]) {
    await visit(page, PLAIN);
    await page.evaluate(c => { window.MelioraA11yState.state.contrast = c; window.MelioraA11yState.apply(window.MelioraA11yState.state); }, contrast);
    await open(page);
    await page.keyboard.press('1');
    const look = n => row(page, n).locator('.a11y-switch').evaluate(el => [getComputedStyle(el).backgroundColor, getComputedStyle(el, '::after').backgroundColor]);
    const [on, off] = [await look(1), await look(5)];
    expect(on[0]).not.toBe(off[0]);
    expect(on[0]).not.toBe(on[1]);
    expect(off[0]).not.toBe(off[1]);
    await page.keyboard.press('Escape');
    await page.keyboard.press('Shift+Digit1');
  }
});

/* ---------- the button ---------- */

test('the button can be dragged and moved with arrow keys, and comes back where it was', async ({page}) => {
  await visit(page);
  const fab = page.locator('.a11y-fab');
  const before = await fab.boundingBox();
  await trigger(page).focus();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Shift+ArrowUp');
  const moved = await fab.boundingBox();
  expect([Math.round(before.x - moved.x), Math.round(before.y - moved.y)]).toEqual([16, 64]);
  const box = await trigger(page).boundingBox();
  await page.mouse.move(box.x + 22, box.y + 22);
  await page.mouse.down();
  await page.mouse.move(200, 300, {steps: 8});
  await page.mouse.up();
  await expect(panel(page)).toBeHidden(); // a drag is not a click
  const dragged = await fab.boundingBox();
  // The stylesheet arrives late: the place is worked out again when it is there.
  await page.route('**/dist/meliora-a11y.css', async route => { await new Promise(r => setTimeout(r, 400)); await route.continue(); });
  await visit(page);
  const after = await fab.boundingBox();
  expect(Math.abs(after.x - dragged.x)).toBeLessThan(2);
  expect(Math.abs(after.y - dragged.y)).toBeLessThan(2);
  await trigger(page).click();
  await expect(panel(page)).toHaveClass(/a11y-left/);
});

test('a moved button stays on the screen when the text grows', async ({page}) => {
  await settings(page, {pos: {x: 1, y: 1}});
  await visit(page);
  for (let i = 0; i < 4; i++) await page.keyboard.press('Shift+Equal');
  const box = await page.locator('.a11y-fab').boundingBox();
  expect(box.x + box.width).toBeLessThanOrEqual(1280);
  expect(box.y + box.height).toBeLessThanOrEqual(900);
});

test('× hides the button for the session and says how to get it back', async ({page}) => {
  for (const [url, message] of [
    ['/', 'Accessibility button hidden. Press Alt+0, or use the accessibility link in the footer, to open the menu.'],
    [PLAIN, 'Accessibility button hidden. Press Alt+0 to open the menu.'],
  ]) {
    await visit(page, url);
    await page.locator('.a11y-hide').click();
    await expect(page.locator('.a11y-fab')).toBeHidden();
    await expect(toast(page)).toHaveText(message);
    await visit(page, url);
    await expect(page.locator('.a11y-fab')).toBeHidden();
    await open(page);
    await expect(page.locator('.a11y-fab')).toBeVisible();
    await page.keyboard.press('Escape');
  }
});

/* ---------- on other people's pages ---------- */

test('storage switched off: everything works for the visit', async ({page}) => {
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage']) Object.defineProperty(window, name, {get() { throw new DOMException('Blocked', 'SecurityError'); }, configurable: true});
  });
  await visit(page, PLAIN);
  await page.keyboard.press('Shift+Digit3');
  await expect(html(page)).toHaveClass(/a11y-contrast/);
  await page.locator('.a11y-hide').click();
  await open(page);
  await expect(row(page, 3)).toHaveAttribute('aria-pressed', 'true');
});

test('loaded twice: one button, one menu, one answer per key', async ({page}) => {
  await visit(page, PLAIN);
  await page.addScriptTag({url: '/dist/meliora-a11y.js'});
  for (const file of ['boot', 'i18n']) await page.addScriptTag({url: `/src/meliora-a11y-${file}.js`});
  await page.addScriptTag({url: '/src/meliora-a11y.js'});
  await expect(page.locator('.a11y-fab')).toHaveCount(1);
  await expect(page.locator('dialog')).toHaveCount(1);
  await expect(page.locator('link[href*="meliora-a11y"]')).toHaveCount(1);
  await page.keyboard.press('Shift+Equal');
  await expect(toast(page)).toHaveText('Text size: 125%');
});

test('single-page apps: the menu survives a new body, new content and new classes on <html>', async ({page}) => {
  await visit(page, PLAIN);
  await page.keyboard.press('Shift+Digit1');
  await page.evaluate(() => {
    const body = document.createElement('body');
    body.innerHTML = '<div id="app"><a class="skip" href="#main">Skip</a><main id="main"><h1>Second page</h1></main></div>';
    document.body.replaceWith(body);
  });
  await expect(page.locator('.skip + .a11y-fab')).toHaveCount(1);
  await open(page);
  await expect(panel(page)).toBeVisible();
  await page.keyboard.press('Escape');
  // The app draws its content again, and the button was inside it.
  await page.evaluate(() => { document.getElementById('app').innerHTML = '<main id="main"><h1>Third page</h1></main>'; });
  await expect(page.locator('.a11y-fab')).toHaveCount(1);
  await page.evaluate(() => { document.documentElement.className = 'dark'; });
  await expect(html(page)).toHaveClass(/a11y-focus/);
  await expect(html(page)).toHaveClass(/dark/);
  // A button the site takes away by itself stays away.
  await page.evaluate(() => { document.querySelector('.a11y-fab').remove(); document.body.append('text'); });
  await page.waitForTimeout(100);
  await expect(page.locator('.a11y-fab')).toHaveCount(0);
});

test('single-page apps: a video that comes later gets its captions once', async ({page}) => {
  await settings(page, {captions: true});
  await visit(page, SEPARATE);
  await page.evaluate(() => { document.querySelector('main').insertAdjacentHTML('beforeend', '<video aria-label="Later"><track kind="captions" srclang="en" src="captions.vtt"></video>'); });
  const mode = () => page.evaluate(() => document.querySelector('video').textTracks[0].mode);
  await expect.poll(mode).toBe('showing');
  await page.evaluate(() => { document.querySelector('video').textTracks[0].mode = 'disabled'; document.body.append('text'); }); // turned off in the player
  await page.waitForTimeout(100);
  expect(await mode()).toBe('disabled');
});

test('separate files from src/: statement per language, and “Cookie settings” with Meliora Consent', async ({page}) => {
  await visit(page, SEPARATE);
  await trigger(page).click();
  await expect(row(page, 7)).toHaveAttribute('href', '/accessibility/');
  await page.selectOption('#a11y-lang', 'he');
  await expect(row(page, 7)).toHaveAttribute('href', '/accessibility/he/');
  await page.locator('#a11y-panel [data-cookies]').click();
  await expect(panel(page)).toBeHidden();
  expect(await page.evaluate(() => window.__cookieDialog)).toBe(true);
  await visit(page, PLAIN);
  await open(page);
  await expect(page.locator('#a11y-panel [data-cookies]')).toHaveCount(0);
  await expect(row(page, 7)).toHaveCount(0);
});

test('one tag: settings from data- attributes; bundled under another name, no guess at a stylesheet', async ({page}) => {
  const serve = (name, tag) => page.route(`**/${name}.html`, route => route.fulfill({contentType: 'text/html', body: `<!doctype html><html lang="en"><head><title>${name}</title>${tag}</head><body><p id="here">Text</p><main><h1>Page</h1></main></body></html>`}));
  await serve('tag', '<script src="/dist/meliora-a11y.js" data-statement="/a/" data-statement-he="/he/" data-insert-after="#here"></script>');
  await serve('bundle', '<script src="/app.js" data-css="none"></script>');
  await page.route('**/app.js', route => route.fulfill({contentType: 'text/javascript', body: read('dist/meliora-a11y.js')}));
  await visit(page, '/tag.html');
  expect(await page.evaluate(() => window.MelioraA11yConfig)).toEqual({statementUrl: {default: '/a/', he: '/he/'}, insertAfter: '#here'});
  await expect(page.locator('#here + .a11y-fab')).toHaveCount(1);
  await expect(page.locator('link[rel="stylesheet"]')).toHaveAttribute('href', /\/dist\/meliora-a11y\.css$/);
  await visit(page, '/bundle.html');
  await expect(page.locator('link[rel="stylesheet"]')).toHaveCount(0);
});

/* ---------- the demo page ---------- */

test('demo: the buttons use the shortcuts and show what is on', async ({page}) => {
  await visit(page);
  const contrast = page.getByRole('button', {name: 'High contrast'});
  await expect(contrast).toHaveAttribute('aria-pressed', 'false');
  await contrast.click();
  await expect(html(page)).toHaveClass(/a11y-contrast/);
  await expect(contrast).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', {name: 'Larger text'}).click();
  await expect(toast(page)).toHaveText('Text size: 125%');
  expect(await fontSize(html(page))).toBe(20);
  await page.locator('.live').getByRole('button', {name: 'Reset all'}).click();
  await expect(contrast).toHaveAttribute('aria-pressed', 'false');
});

test('demo: the code to copy follows the form and names this version', async ({page}) => {
  await visit(page);
  const code = page.locator('#snippet-output');
  const asWritten = /<code id="snippet-output">([\s\S]*?)<\/code>/.exec(read('index.html'))[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  await expect(code).toHaveText(asWritten); // the page without JavaScript shows the same
  await expect(code).toContainText(`meliora-accessibility@${version}/dist/meliora-a11y.min.js`);
  await page.getByLabel('The same page in Hebrew').fill('/he/"x"/');
  await expect(code).toContainText('data-statement-he="/he/&quot;x&quot;/"');
  await page.getByLabel('Link to your accessibility statement').fill('');
  await expect(code).not.toContainText('data-statement=');
});
