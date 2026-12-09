import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import { chromium, expect, test } from '@playwright/test';

const CURRENT_DIR = dirname(fileURLToPath(import.meta.url));
const TEST_EXT_DIR = resolve(CURRENT_DIR, '../../dist-test');
const PROD_EXT_DIR = resolve(CURRENT_DIR, '../../dist');
const PKG_VERSION = (
  JSON.parse(readFileSync(resolve(CURRENT_DIR, '../../package.json'), 'utf8')) as {
    version: string;
  }
).version;

function collectTextFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      results.push(...collectTextFiles(full));
    } else if (/\.(html|js|css)$/.test(entry)) {
      results.push(full);
    }
  }
  return results;
}

test.describe('WhatsHide Chrome Extension E2E & Accessibility', () => {
  test('popup manages keywords, password protection, version footer, and passes axe a11y', async () => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      headless: true,
      args: [`--disable-extensions-except=${TEST_EXT_DIR}`, `--load-extension=${TEST_EXT_DIR}`],
    });

    try {
      // Discover loaded extension ID via chrome://extensions or service worker / popup target
      const page = await context.newPage();
      await page.goto('chrome://extensions');
      const extensionId = await page.evaluate(() => {
        const manager = document.querySelector('extensions-manager');
        const itemList = manager?.shadowRoot?.querySelector('extensions-item-list');
        const item = itemList?.shadowRoot?.querySelector('extensions-item');
        return item?.getAttribute('id') ?? '';
      });

      expect(extensionId).toMatch(/^[a-p]{32}$/);

      await page.goto(`chrome-extension://${extensionId}/popup.html`);

      // Check version footer has release link with commit & timestamp
      const versionLink = page.getByTestId('version-link');
      await expect(versionLink).toContainText(`v${PKG_VERSION}`);
      await expect(versionLink).toHaveAttribute(
        'href',
        `https://github.com/rodvieirasilva/whatshide/releases/tag/v${PKG_VERSION}`,
      );

      // Accessibility scan on Keywords tab
      const keywordsAxe = await new AxeBuilder({ page }).analyze();
      expect(keywordsAxe.violations).toEqual([]);

      // Add a new keyword
      await page.getByTestId('word-input').fill('Private Group');
      await page.getByTestId('add-word-btn').click();
      await expect(page.getByTestId('active-count-badge')).toHaveText('2');

      // Switch to Security tab, run axe, set a password
      await page.getByTestId('tab-security').click();
      const securityAxe = await new AxeBuilder({ page }).analyze();
      expect(securityAxe.violations).toEqual([]);

      await page.getByTestId('security-password-input').fill('topsecret');
      await page.getByTestId('save-password-btn').click();
      await expect(page.getByTestId('security-status')).toBeVisible();

      // Switch to About tab & run axe
      await page.getByTestId('tab-about').click();
      const aboutAxe = await new AxeBuilder({ page }).analyze();
      expect(aboutAxe.violations).toEqual([]);

      // Reload popup to verify password lock screen + axe scan + unlock
      await page.reload();
      await expect(page.getByTestId('login-view')).toBeVisible();
      const loginAxe = await new AxeBuilder({ page }).analyze();
      expect(loginAxe.violations).toEqual([]);

      await page.getByTestId('login-password-input').fill('wrong');
      await page.getByTestId('login-submit').click();
      await expect(page.getByTestId('login-error')).toBeVisible();

      await page.getByTestId('login-password-input').fill('topsecret');
      await page.getByTestId('login-submit').click();
      await expect(page.getByTestId('panel-keywords')).toBeVisible();
    } finally {
      await context.close();
    }
  });

  test('production release build strips all data-testid attributes', () => {
    const files = collectTextFiles(PROD_EXT_DIR);
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      expect(content, `Found data-testid in production file: ${file}`).not.toContain('data-testid');
    }
  });
});
