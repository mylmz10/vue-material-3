// Keep a same-origin preview frame on the documentation's color scheme and palette.
export function syncFrameTheme(frameDocument) {
  const docsRoot = document.documentElement;
  const previewRoot = frameDocument.documentElement;
  const sync = () => {
    previewRoot.classList.toggle('dark', docsRoot.classList.contains('dark'));
    previewRoot.toggleAttribute('data-docs-palette', docsRoot.hasAttribute('data-docs-palette'));
    for (const token of ['--docs-palette-hue', '--docs-palette-chroma']) {
      previewRoot.style.setProperty(token, docsRoot.style.getPropertyValue(token));
    }
  };
  sync();
  const observer = new MutationObserver(sync);
  observer.observe(docsRoot, { attributes: true, attributeFilter: ['class', 'data-docs-palette', 'style'] });
  return () => observer.disconnect();
}
