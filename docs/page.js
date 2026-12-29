/* Demo page: the "Try it on this page" buttons press the menu's own shortcuts, and show which options are on. */
(() => {
  const html = document.documentElement;
  const tiles = document.querySelectorAll('[data-class]');
  const show = () => tiles.forEach(tile => tile.setAttribute('aria-pressed', String(html.classList.contains(tile.dataset.class))));
  new MutationObserver(show).observe(html, {attributes: true, attributeFilter: ['class']});
  show();

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-press]');
    if (!button) return;
    // The visitor turned the page-wide shortcuts off in the menu: show the menu instead.
    if (window.MelioraA11yState.state.shortcutsOff) { window.MelioraA11y.open(); return; }
    button.dispatchEvent(new KeyboardEvent('keydown', {code: button.dataset.press, shiftKey: true, bubbles: true, cancelable: true}));
  });
})();
