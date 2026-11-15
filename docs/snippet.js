/* Demo page: builds the one-line install tag from the form, and copies it. */
(() => {
  const form = document.getElementById('snippet-form');
  if (!form) return;
  const out = document.getElementById('snippet-output');
  const status = document.getElementById('snippet-status');
  const SRC = 'https://cdn.jsdelivr.net/gh/melioradev/meliora-accessibility@v1.1.0/dist/meliora-a11y.min.js';
  const attr = value => String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  function build() {
    const f = form.elements;
    const attrs = [];
    if (f.statement.value.trim()) attrs.push(`data-statement="${attr(f.statement.value.trim())}"`);
    if (f.statementHe.value.trim()) attrs.push(`data-statement-he="${attr(f.statementHe.value.trim())}"`);
    return `<!-- In <head>, without defer: -->\n<script src="${SRC}"${attrs.length ? `\n        ${attrs.join('\n        ')}` : ''}></script>`;
  }

  const update = () => { out.textContent = build(); status.textContent = ''; };
  form.addEventListener('input', update);
  form.addEventListener('submit', event => event.preventDefault());
  document.getElementById('snippet-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(out.textContent);
      status.textContent = 'Copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(out);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Selected: press Ctrl+C (⌘C on a Mac) to copy.';
    }
  });
  update();
})();
