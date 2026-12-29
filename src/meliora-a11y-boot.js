/*! Meliora Accessibility — https://github.com/melioradev/meliora-accessibility — MIT with visible attribution, see LICENSE. */
/* Settings — applied before first paint.
   Loaded synchronously in <head> so the page never flashes without the visitor's settings. */
(() => {
  if (window.MelioraA11yState) return; // already loaded on this page
  const KEY = 'meliora.a11y';
  const SCALES = [1, 1.25, 1.5, 1.75, 2];
  const html = document.documentElement;
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* storage blocked: use defaults */ }

  const media = q => { try { return matchMedia(q).matches; } catch { return false; } };
  const fresh = !saved || typeof saved !== 'object';
  const s = fresh ? {} : saved;
  const state = {
    focus: s.focus === true,
    contrast: fresh ? media('(prefers-contrast: more)') : s.contrast === true,
    motion: fresh ? media('(prefers-reduced-motion: reduce)') : s.motion === true,
    links: s.links === true,
    captions: s.captions === true,
    scale: SCALES.includes(s.scale) ? s.scale : 1,
    lang: typeof s.lang === 'string' ? s.lang : null,
    // Turns off Alt+0 and the Shift shortcuts (WCAG 2.1.4). `openerDisabled` is the older name.
    shortcutsOff: s.shortcutsOff === true || s.openerDisabled === true,
    // Where the visitor dragged the accessibility button: fractions of the free space (0–1), or null for the default corner.
    pos: s.pos && Number.isFinite(s.pos.x) && Number.isFinite(s.pos.y) ? {x: Math.min(1, Math.max(0, s.pos.x)), y: Math.min(1, Math.max(0, s.pos.y))} : null,
  };

  // Text size. A site can size its text with var(--a11y-text-scale) itself. On any other site, <html> gets a font size
  // here: the one the site gives it, times the scale. `inline` holds that size, and the inline size it replaced.
  let inline = null;
  function applyScale(scale) {
    const {style} = html;
    if (inline && style.fontSize === inline.ours) style.fontSize = inline.theirs;
    inline = null;
    const sizesAt = value => {
      style.setProperty('--a11y-text-scale', String(value));
      return [html, document.body || html].map(el => getComputedStyle(el).fontSize);
    };
    if (scale !== 1) {
      const {transition, fontSize: theirs} = style;
      style.transition = 'none'; // measure the size itself, not a step on the way to it
      const normal = sizesAt(1);
      if (String(sizesAt(scale)) === String(normal)) { style.fontSize = `${parseFloat(normal[0]) * scale}px`; inline = {ours: style.fontSize, theirs}; }
      style.transition = transition;
    }
    style.setProperty('--a11y-text-scale', String(scale));
  }

  function apply(next) {
    html.classList.toggle('a11y-focus', next.focus);
    html.classList.toggle('a11y-contrast', next.contrast);
    html.classList.toggle('a11y-motion-off', next.motion);
    html.classList.toggle('a11y-links', next.links);
    applyScale(next.scale);
  }
  apply(state);
  window.MelioraA11yState = {KEY, SCALES, state, apply};
})();
