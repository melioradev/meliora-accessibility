/*! Meliora Accessibility — https://github.com/melioradev/meliora-accessibility — MIT with visible attribution, see LICENSE. */
/* Settings — applied before first paint.
   Loaded synchronously in <head> so the page never flashes without the visitor's settings. */
(() => {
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

  function apply(next) {
    html.classList.toggle('a11y-focus', next.focus);
    html.classList.toggle('a11y-contrast', next.contrast);
    html.classList.toggle('a11y-motion-off', next.motion);
    html.classList.toggle('a11y-links', next.links);
    html.style.setProperty('--a11y-text-scale', String(next.scale));
  }
  apply(state);
  window.MelioraA11yState = {KEY, SCALES, state, apply};
})();
