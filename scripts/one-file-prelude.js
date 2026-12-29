/* One-file install: settings from this script tag's data- attributes, and the stylesheet that sits next to this file.
     <script src="…/dist/meliora-a11y.min.js" data-statement="/accessibility/" data-statement-he="/accessibility/he/"></script>
   window.MelioraA11yConfig, when the page sets it, wins over the attributes. data-css="none": load the CSS yourself. */
(() => {
  const script = document.currentScript;
  if (!script || window.MelioraA11yState) return; // no script tag of its own, or already loaded on this page
  const data = script.dataset;
  const config = window.MelioraA11yConfig = window.MelioraA11yConfig || {};
  if (!('statementUrl' in config)) {
    const urls = {};
    for (const [key, value] of Object.entries(data)) {
      const match = /^statement([A-Z][a-z]{1,2})?$/.exec(key); // data-statement, data-statement-he, …
      if (match && value) urls[match[1] ? match[1].toLowerCase() : 'default'] = value;
    }
    if (Object.keys(urls).length) config.statementUrl = urls;
  }
  if (!('insertAfter' in config) && data.insertAfter) config.insertAfter = data.insertAfter;
  // Only from the package's own file: bundled into a site's JavaScript, load dist/meliora-a11y.css yourself.
  if (data.css !== 'none' && /meliora-a11y(\.min)?\.js($|[?#])/.test(script.src)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = script.src.replace(/\.js(?=$|[?#])/, '.css'); // meliora-a11y.min.js → meliora-a11y.min.css
    link.setAttribute('blocking', 'render');
    script.after(link);
  }
})();
