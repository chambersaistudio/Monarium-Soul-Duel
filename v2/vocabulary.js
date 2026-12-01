// Canonical player-facing vocabulary. Keep legacy asset paths and save IDs intact.
export const MONARI_NAME = 'Monari';
export function canonicalText(value) {
  return String(value).replace(/\bminaris?\b/gi, MONARI_NAME).replace(/\bmonaris\b/gi, MONARI_NAME).replace(/\bumbrele(?:tte|te|t)\b/gi, 'Umbrelet');
}
const attributes = ['aria-label', 'title', 'alt', 'placeholder'];
export function normalizeDisplayTree(root) {
  if (root.nodeType === 3) {
    const next = canonicalText(root.nodeValue);
    if (next !== root.nodeValue) root.nodeValue = next;
    return;
  }
  if (root.nodeType !== 1 || root.matches('script,style,textarea,[contenteditable="true"]')) return;
  for (const name of attributes) {
    const value = root.getAttribute(name);
    if (value !== null && value !== canonicalText(value)) root.setAttribute(name, canonicalText(value));
  }
  for (const child of root.childNodes) normalizeDisplayTree(child);
}
export function protectDisplayVocabulary(root) {
  normalizeDisplayTree(root);
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'childList') for (const node of record.addedNodes) normalizeDisplayTree(node);
      else normalizeDisplayTree(record.target);
    }
  });
  observer.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: attributes });
  return observer;
}
