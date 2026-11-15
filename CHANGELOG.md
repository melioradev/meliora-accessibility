# Changelog

## 1.1.0 — 2026-11-15

- **One-line install:** `dist/meliora-a11y.js` is the whole menu in one file. It applies saved settings before the first paint, builds the menu when the page is parsed, and loads `meliora-a11y.css` from next to itself. Settings can come from `data-` attributes on the script tag (`data-statement`, `data-statement-he`, …, `data-insert-after`, `data-css="none"`). The separate files in `src/` still work as before.
- **On npm:** `npm install meliora-accessibility`. The package has `dist/` and `src/`, no dependencies; `import 'meliora-accessibility'` and `import 'meliora-accessibility/css'` work in bundlers. The script only loads its stylesheet by itself when it is its own file, so bundling it never requests a wrong CSS URL.
- `npm run build` regenerates `dist/` from `src/`; `npm run check` fails when it is out of date.
- With Meliora Consent on the page, the menu shows a **Cookie settings** button (in all ten languages) that opens the cookie dialog.
- The button and its confirmation message move up by `--meliora-consent-inset`, so they stay above the Meliora Consent banner when it is shown as a full-width sheet. Without the banner the variable is unset and nothing changes.
- The demo page uses the one-file build and has a snippet builder for the install line.

## 1.0.0 — 2026-11-15

First public release.

- Floating accessibility button: bottom-right by default, draggable, movable with arrow keys, hideable for the session.
- Options: highlight focus (with word highlighting), page outline, text size 100–200%, high contrast, stop animations, highlight links & fields, captions, accessibility statement link, reset.
- Keyboard: Alt+0 to open, number keys inside the menu, Shift + key anywhere on the page, with an option to turn shortcuts off.
- Ten languages: English, Arabic, Chinese (Simplified), French, German, Hebrew, Italian, Russian, Spanish, Ukrainian.
- Follows the host site's CSS custom properties for light and dark themes.
