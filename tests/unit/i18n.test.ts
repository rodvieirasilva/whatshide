import { describe, expect, it } from 'vitest';
import { localizeDocument, t } from '../../src/shared/i18n';
import { installChromeMock } from '../helpers/chrome-mock';

describe('i18n', () => {
  it('resolves messages from chrome.i18n and falls back gracefully', () => {
    installChromeMock({}, { greeting: 'Hello!' });
    expect(t('greeting', 'Fallback')).toBe('Hello!');
    expect(t('missing', 'Fallback')).toBe('Fallback');
    expect(t('missing')).toBe('missing');
  });

  it('localizes text, placeholders, and aria-labels in DOM', () => {
    installChromeMock(
      {},
      {
        labelKey: 'Localized Label',
        placeKey: 'Type here',
        ariaKey: 'Close dialog',
      },
    );

    document.body.innerHTML = `
      <span data-i18n="labelKey">Default</span>
      <input data-i18n-placeholder="placeKey" placeholder="Old" />
      <button data-i18n-aria-label="ariaKey" aria-label="Old"></button>
    `;

    localizeDocument(document);

    expect(document.querySelector('span')?.textContent).toBe('Localized Label');
    expect(document.querySelector('input')?.placeholder).toBe('Type here');
    expect(document.querySelector('button')?.getAttribute('aria-label')).toBe('Close dialog');
  });
});
