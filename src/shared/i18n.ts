export function t(key: string, fallback = ''): string {
  if (
    typeof chrome !== 'undefined' &&
    chrome.i18n &&
    typeof chrome.i18n.getMessage === 'function'
  ) {
    const message = chrome.i18n.getMessage(key);
    if (message) {
      return message;
    }
  }
  return fallback || key;
}

export function localizeDocument(root: ParentNode = document): void {
  for (const el of root.querySelectorAll<HTMLElement>('[data-i18n]')) {
    const key = el.dataset.i18n;
    if (key) {
      el.textContent = t(key, el.textContent ?? '');
    }
  }

  for (const el of root.querySelectorAll<HTMLInputElement>('[data-i18n-placeholder]')) {
    const key = el.dataset.i18nPlaceholder;
    if (key) {
      el.placeholder = t(key, el.placeholder);
    }
  }

  for (const el of root.querySelectorAll<HTMLElement>('[data-i18n-aria-label]')) {
    const key = el.dataset.i18nAriaLabel;
    if (key) {
      el.setAttribute('aria-label', t(key, el.getAttribute('aria-label') ?? ''));
    }
  }
}
