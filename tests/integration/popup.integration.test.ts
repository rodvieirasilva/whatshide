import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { initPopup } from '../../src/popup/controller';
import { installChromeMock } from '../helpers/chrome-mock';

const POPUP_HTML = readFileSync(resolve(__dirname, '../../src/popup/popup.html'), 'utf8');

function mountPopupDom(): void {
  const bodyMatch = POPUP_HTML.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyHtml = (bodyMatch?.[1] ?? '').replace(/<script[\s\S]*?<\/script>/gi, '');
  document.body.innerHTML = bodyHtml;
}

describe('popup integration', () => {
  beforeEach(() => {
    mountPopupDom();
  });

  it('adds, toggles, deletes, and clears keywords while persisting to storage', async () => {
    const mock = installChromeMock({
      words: [{ value: 'family', active: true }],
    });

    await initPopup(document);

    expect(document.querySelector('[data-testid="active-count-badge"]')?.textContent).toBe('1');
    expect(document.querySelector('[data-testid="version-link"]')?.textContent).toContain('v3.0.0');

    const input = document.querySelector<HTMLInputElement>('[data-testid="word-input"]');
    const form = document.querySelector<HTMLFormElement>('[data-testid="add-word-form"]');
    expect(input).not.toBeNull();
    expect(form).not.toBeNull();

    // Short word validation
    if (input && form) {
      input.value = 'a';
      form.dispatchEvent(new Event('submit', { cancelable: true }));
      expect(document.querySelector<HTMLElement>('[data-testid="word-error"]')?.hidden).toBe(false);

      // Duplicate validation
      input.value = 'FAMILY';
      form.dispatchEvent(new Event('submit', { cancelable: true }));
      expect(document.querySelector<HTMLElement>('[data-testid="word-error"]')?.hidden).toBe(false);

      // Valid word
      input.value = 'secret';
      form.dispatchEvent(new Event('submit', { cancelable: true }));
    }

    expect(document.querySelector('[data-testid="active-count-badge"]')?.textContent).toBe('2');
    expect(mock.store.words).toEqual([
      { value: 'family', active: true },
      { value: 'secret', active: true },
    ]);

    // Toggle first word off & clear inactive
    document.querySelector<HTMLButtonElement>('[data-testid="word-toggle-0"]')?.click();
    expect(document.querySelector('[data-testid="active-count-badge"]')?.textContent).toBe('1');

    document.querySelector<HTMLButtonElement>('[data-testid="clear-inactive-btn"]')?.click();
    expect(mock.store.words).toEqual([{ value: 'secret', active: true }]);

    // Delete single item
    document.querySelector<HTMLButtonElement>('[data-testid="word-delete-0"]')?.click();
    expect(mock.store.words).toEqual([]);
    expect(document.querySelector<HTMLElement>('[data-testid="empty-state"]')?.hidden).toBe(false);

    // Clear all
    document.querySelector<HTMLButtonElement>('[data-testid="clear-all-btn"]')?.click();
    expect(mock.store.words).toEqual([]);
  });

  it('supports tab navigation, keyboard arrows, and password lock/unlock/remove', async () => {
    const mock = installChromeMock({
      words: [{ value: 'work', active: true }],
      password: 'pass',
    });

    await initPopup(document);

    // Starts locked
    const loginView = document.querySelector<HTMLElement>('[data-testid="login-view"]');
    expect(loginView?.hidden).toBe(false);

    const loginInput = document.querySelector<HTMLInputElement>(
      '[data-testid="login-password-input"]',
    );
    const loginForm = document.querySelector<HTMLFormElement>('[data-testid="login-form"]');
    const loginToggle = document.querySelector<HTMLButtonElement>(
      '[data-testid="login-toggle-visibility"]',
    );

    loginToggle?.click();
    expect(loginInput?.type).toBe('text');
    loginToggle?.click();
    expect(loginInput?.type).toBe('password');

    // Wrong password shows error
    if (loginInput && loginForm) {
      loginInput.value = 'wrong';
      loginForm.dispatchEvent(new Event('submit', { cancelable: true }));
      expect(document.querySelector<HTMLElement>('[data-testid="login-error"]')?.hidden).toBe(
        false,
      );

      // Correct password unlocks
      loginInput.value = 'pass';
      loginForm.dispatchEvent(new Event('submit', { cancelable: true }));
    }
    expect(loginView?.hidden).toBe(true);

    // Switch to Security tab with ArrowRight keyboard navigation
    const keywordsTab = document.querySelector<HTMLButtonElement>('[data-testid="tab-keywords"]');
    keywordsTab?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    );
    expect(document.querySelector<HTMLElement>('[data-testid="panel-security"]')?.hidden).toBe(
      false,
    );

    // Save new password
    const secInput = document.querySelector<HTMLInputElement>(
      '[data-testid="security-password-input"]',
    );
    const secForm = document.querySelector<HTMLFormElement>('[data-testid="security-form"]');
    if (secInput && secForm) {
      secInput.value = 'newpass';
      secForm.dispatchEvent(new Event('submit', { cancelable: true }));
    }
    await Promise.resolve();
    expect(mock.store.password).toBe('newpass');

    // Remove password
    document.querySelector<HTMLButtonElement>('[data-testid="remove-password-btn"]')?.click();
    await Promise.resolve();
    expect(mock.store.password).toBe('');

    // Click About tab
    document.querySelector<HTMLButtonElement>('[data-testid="tab-about"]')?.click();
    expect(document.querySelector<HTMLElement>('[data-testid="panel-about"]')?.hidden).toBe(false);
  });
});
