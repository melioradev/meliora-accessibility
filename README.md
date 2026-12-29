<p align="center">
  <img src="docs/favicon.png" width="72" height="72" alt="">
</p>

<h1 align="center">Meliora Accessibility</h1>

<p align="center">
  A free accessibility menu for any website, in one line of code.<br>
  Ten languages · light and dark themes · keyboard first · no dependencies · no cookies · no tracking.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/meliora-accessibility"><img src="https://img.shields.io/npm/v/meliora-accessibility?color=2557b4&label=npm" alt="npm version"></a>
  <a href="https://bundlephobia.com/package/meliora-accessibility"><img src="https://img.shields.io/bundlephobia/minzip/meliora-accessibility?color=2557b4&label=min%2Bgzip" alt="Size, minified and gzipped"></a>
  <img src="https://img.shields.io/badge/dependencies-0-2557b4" alt="No dependencies">
  <a href="https://github.com/melioradev/meliora-accessibility/actions/workflows/test.yml"><img src="https://github.com/melioradev/meliora-accessibility/actions/workflows/test.yml/badge.svg" alt="Browser tests"></a>
</p>

<p align="center">
  <a href="https://melioradev.github.io/meliora-accessibility/"><strong>Try it</strong></a> ·
  <a href="#install">Install</a> ·
  <a href="#keyboard-shortcuts">Shortcuts</a> ·
  <a href="#license">License</a>
</p>

<p align="center">
  <img src="docs/screenshots/panel-light.png" width="320" alt="The accessibility menu in a light theme">
  &nbsp;
  <img src="docs/screenshots/panel-dark.png" width="320" alt="The accessibility menu in a dark theme">
</p>

One line in the `<head>` of your pages adds a small round button. Behind it, your visitors can enlarge the text, raise the contrast, stop animations and more:

```html
<script src="https://cdn.jsdelivr.net/npm/meliora-accessibility@1.2.0/dist/meliora-a11y.min.js"></script>
```

Or `npm install meliora-accessibility` and serve it yourself: see [Install](#install).

---

## What it does

| Key | Option | What it does |
|---|---|---|
| `1` | **Highlight focus** | A strong two-color ring around whatever has focus (mouse or keyboard), and a highlighter on the word under the mouse while reading. |
| `2` | **Page outline** | Lists the page's regions and headings; choosing one moves focus there. |
| `−` `+` | **Text size** | 100% → 125% → 150% → 175% → 200%. See [Text size](#text-size). |
| `3` | **High contrast** | Black on white, in a light or a dark theme. See [Theming](#theming) for colors it can’t reach by itself. |
| `4` | **Stop animations** | CSS animations jump to their end and transitions stop; videos that start by themselves are paused. |
| `5` | **Highlight links & fields** | Underlines every link and strengthens form-field borders. |
| `6` | **Captions** | Shows captions on every `<video>` that has them, in the visitor’s language where there is a choice. Disabled when the page has no video. |
| `7` | **Accessibility statement** | Opens your statement page (shown only if you configure one). |
| `0` | **Reset all** | Back to the defaults. |

<p align="center">
  <img src="docs/screenshots/word-highlight.png" width="560" alt="A paragraph with the word under the mouse highlighted in pale yellow">
</p>

**Also:**

- **Floating button:** sits in the bottom-right corner. Visitors can drag it anywhere, or move it with the arrow keys. A small × hides it for the rest of the session.
- **Remembers settings:** stored in the visitor's own browser (`localStorage`). They are applied before the first paint, so pages don't flash.
- **Device preferences:** on a first visit it follows `prefers-reduced-motion` and `prefers-contrast`.
- **Accessible menu:** native `<dialog>` with a focus trap, Esc to close, and focus returned to where it was. Screen-reader announcements for every change, `aria-pressed` switches, and visible labels. It fits a 320px screen at 200% text, and its switches use the system’s colors in forced-colors mode (Windows high contrast).
- **Single-page apps:** the menu stays when the app replaces the page’s content, or the whole `<body>`.

## Keyboard shortcuts

| Inside the menu | Anywhere on the page | Action |
|---|---|---|
| – | `Alt` + `0` (`⌥` + `0` on Mac) | Open / close the menu |
| `1`–`7`, `0` | `Shift` + the same key | Use that option |
| `−` / `+` | `Shift` + `−` / `Shift` + `+` | Smaller / larger text |
| `↑` / `↓` | – | Move between options |
| `Esc` | – | Close the menu |

- **While typing:** the Shift shortcuts are ignored in text fields, so typing `!` never toggles anything.
- **Turning them off:** one checkbox under "Keyboard shortcuts" disables all page-wide shortcuts, as required by WCAG 2.1.4.
- **Feedback:** a change made with the menu closed shows a short message next to the button, which screen readers also announce.
- **Keyboard layouts:** keys are matched by physical position, so they work on any layout (Hebrew, Arabic, Cyrillic, AZERTY…).

## Languages

English (default) · العربية · 中文（简体） · Français · Deutsch · עברית · Italiano · Русский · Español · Українська

<p align="center">
  <img src="docs/screenshots/panel-hebrew.png" width="250" alt="The accessibility menu in Hebrew, laid out from right to left">
  &nbsp;
  <img src="docs/screenshots/phone.png" width="250" alt="A phone with the accessibility menu open as a sheet from the bottom">
</p>

Visitors pick the language inside the menu; Hebrew and Arabic switch the menu to right-to-left. All strings are in [`src/meliora-a11y-i18n.js`](src/meliora-a11y-i18n.js). Corrections from native speakers are very welcome.

## Install

```sh
npm install meliora-accessibility
```

The package is one script and one stylesheet in `dist/`, with no dependencies. Use it whichever way suits your site:

**1. As a script tag (any site).** Copy `node_modules/meliora-accessibility/dist/meliora-a11y.js` and `meliora-a11y.css` into the same folder of your site, and add one line to `<head>`, **without** `defer`, so saved settings apply before the first paint. The script loads the stylesheet next to it by itself:

```html
<script src="/js/meliora-a11y.js" data-statement="/accessibility/" data-statement-he="/accessibility/he/"></script>
```

**2. With a bundler** (Vite, webpack, esbuild…). Import it at the top of your entry file:

```js
import 'meliora-accessibility';
import 'meliora-accessibility/css';
// Statement link: set window.MelioraA11yConfig in a module imported before these.
```

A bundle that loads as a module or with `defer` runs after the page is parsed, so saved settings such as high contrast apply a moment later than with the script tag.

**3. From a CDN, without installing.** npm packages are on jsDelivr automatically:

```html
<script src="https://cdn.jsdelivr.net/npm/meliora-accessibility@1.2.0/dist/meliora-a11y.min.js"
        data-statement="/accessibility/" data-statement-he="/accessibility/he/"></script>
```

The [demo page](https://melioradev.github.io/meliora-accessibility/#install) builds this line for you.

| Attribute | What it sets |
|---|---|
| `data-statement` | Link to your accessibility statement (shown as button 7). |
| `data-statement-he`, `data-statement-ar`, … | The statement in another menu language. Languages without one use `data-statement`. |
| `data-insert-after` | CSS selector to place the button after in the DOM (default: right after your skip link). |
| `data-css="none"` | Don't load the stylesheet; include `dist/meliora-a11y.css` yourself. |

With a strict Content-Security-Policy, the script tag and bundler routes need no extra rules; the CDN route needs `https://cdn.jsdelivr.net` in `script-src` and `style-src`.

**Separate files** (as in 1.0.0) still work, from `src/`:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/meliora-accessibility@1.2.0/src/meliora-a11y.css">
<script src="https://cdn.jsdelivr.net/npm/meliora-accessibility@1.2.0/src/meliora-a11y-boot.js"></script>
<script src="https://cdn.jsdelivr.net/npm/meliora-accessibility@1.2.0/src/meliora-a11y-i18n.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/meliora-accessibility@1.2.0/src/meliora-a11y.js" defer></script>
```

### Options

Instead of attributes, you can set `window.MelioraA11yConfig` before the script runs. It wins over the attributes:

```html
<script>
  window.MelioraA11yConfig = {
    // Link to your accessibility statement. A string, or one URL per menu language with a default.
    statementUrl: { default: '/accessibility/', he: '/accessibility/he/' },
    // Where to insert the floating button in the DOM (default: right after your skip link).
    insertAfter: '.skip-link'
  };
</script>
```

- Any element with `data-a11y-open` (for example a button in your footer) opens the menu. Add one: a visitor who hides the round button on a phone can then still get to the menu.
- `window.MelioraA11y.open()` and `.close()` are available from your own scripts.
- With [Meliora Consent](https://github.com/melioradev/meliora-consent) on the same page, the menu also shows a **Cookie settings** button that opens the cookie dialog.

### Developing

Edit `src/`, then run `npm run build` to regenerate `dist/` (no dependencies needed). `npm run check` fails if `dist/` or a version number in the documentation is out of date.

`npm run serve` shows the demo page, `npm test` runs the browser tests (Playwright and axe, in Chromium, Firefox and WebKit; the first time, run `npm install` and `npx playwright install`), and `npm run screenshots` takes the pictures in `docs/screenshots/` again.

### Theming

The menu uses your site's CSS custom properties when they exist, and light defaults otherwise:

`--ink` (text) · `--ink-soft` · `--muted` · `--surface` (panel background) · `--tint` (hover) · `--line` (borders) · `--field-border` · `--brand` (links) · `--button` / `--button-hover` · `--focus`

Define them for your dark theme and the menu follows. High contrast sets the page to black on white and these properties with it. It can’t know about other colors: for parts of your site with their own background (a dark card, a gradient, an image), add your own `html.a11y-contrast …` rules.

### Text size

"Text size" multiplies the font size your site has on `<html>`, so everything sized in `rem`, `em` or `%` grows. Text sized in `px` doesn’t. Breakpoints written as container queries in `em` reflow as the text grows, just like browser zoom.

If you would rather apply the scale yourself, use `--a11y-text-scale` (1 to 2) in your CSS, and the menu leaves the font size to you:

```css
html { font-size: calc(100% * var(--a11y-text-scale, 1)); }
```

## Accessibility

The menu itself is built to WCAG 2.1 AA. Its browser tests check it with axe (light, dark, right-to-left), with the keyboard only, at 320px and at 200% text. Please report anything that doesn't work with your browser or assistive technology in [Issues](https://github.com/melioradev/meliora-accessibility/issues).

An accessibility menu helps, but it doesn’t make a website accessible on its own, and it doesn’t make it comply with a law. Build the site itself to WCAG 2.1 AA (or your local standard), and use the menu on top.

## License

**MIT with visible attribution:** see [LICENSE](LICENSE).

- You may use, copy, modify and redistribute it, including in commercial products, for free.
- Every site or product that uses it, or a modified version, must visibly show **"Made by [Meliora](https://melioranovotech.com)"** (or a translation).
- The unmodified menu already shows this credit at the bottom of the panel, so keeping it there is all you need to do.

---

<p align="center">Made by <a href="https://melioranovotech.com">Meliora</a></p>
