# Changelog

## 1.2.0 — 2026-12-29

**The credit is shorter.** The menu, the license and the README now ask for “Made by [Meliora](https://melioranovotech.com)” (or a translation): one name, one link. The second link is gone. The unmodified menu shows it for you, so there is nothing to change.

**Fixed, and you may notice it on your site**

- **Text size** did nothing on sites that didn’t use `--a11y-text-scale` in their own CSS. It now multiplies the font size your site has on `<html>`. Sites that use the variable are left as they were.
- **Highlight focus** removed the focus ring on sites that don’t define `--ink`. It now always shows, in two colors, so it is visible on light and dark backgrounds, also around buttons and fields that the browser draws itself.
- **Stop animations** left content that fades in invisible, also for visitors whose device asks for less motion. Animations now jump to their end instead of being removed.
- **Captions** that a site shows by itself were switched off as soon as the menu loaded. They are now left alone until the visitor uses the option. With several caption tracks, one is shown instead of all of them.

**Fixed in the menu**

- On phones the menu now fills the width, and at 200% text nothing is cut off, down to 320px and also in a wide font.
- Windows high contrast (forced colors): the switches show whether they are on.
- Holding a shortcut down no longer switches an option on and off many times a second, which made the page flash.
- The menu keeps its layout on sites without a `box-sizing` reset, and the language list is readable on dark sites without `color-scheme`.
- Page outline also works on pages without `<main>`, and lists headings that are a picture.
- The arrow keys work straight after opening. With the page-wide shortcuts turned off, `+` in the menu also works on keyboards where it needs Shift.
- A moved button stays on the screen when the text grows, and returns to its place when the stylesheet loads late.
- The message after hiding the button stays long enough to read, and only mentions a link in the footer when the page has something that opens the menu.
- The button and its message are left out when the page is printed.

**Fixed in how it lives with your page**

- Single-page apps: the menu stays when the app replaces the content or the whole `<body>`, and the settings stay when it overwrites the classes on `<html>`. Videos added later get their captions.
- Loading the script twice gives one button and one menu.
- Typing in a field inside a web component, and Alt codes that start with 0 on Windows, no longer reach the menu.

**Also**

- New demo page with buttons that try each option at once, and new pictures.
- Browser tests (Playwright and axe) in Chromium, Firefox and WebKit, run on every change.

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
