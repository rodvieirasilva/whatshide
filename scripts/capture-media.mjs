import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const CURRENT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(CURRENT_DIR, '..');
const EXT_DIR = resolve(ROOT_DIR, 'dist-test');
const PRINTS_DIR = resolve(ROOT_DIR, 'docs/prints');
const FRAMES_DIR = resolve(ROOT_DIR, 'test-results/gif-frames');

mkdirSync(PRINTS_DIR, { recursive: true });
rmSync(FRAMES_DIR, { recursive: true, force: true });
mkdirSync(FRAMES_DIR, { recursive: true });

const context = await chromium.launchPersistentContext('', {
  channel: 'chromium',
  headless: true,
  viewport: { width: 380, height: 480 },
  args: [`--disable-extensions-except=${EXT_DIR}`, `--load-extension=${EXT_DIR}`],
});

try {
  const extPage = await context.newPage();
  await extPage.goto('chrome://extensions');
  const extensionId = await extPage.evaluate(() => {
    const manager = document.querySelector('extensions-manager');
    const itemList = manager?.shadowRoot?.querySelector('extensions-item-list');
    const item = itemList?.shadowRoot?.querySelector('extensions-item');
    return item?.getAttribute('id') ?? '';
  });

  if (!extensionId) {
    throw new Error('Failed to resolve loaded extension ID');
  }

  const popupUrl = `chrome-extension://${extensionId}/popup.html`;
  await extPage.setViewportSize({ width: 380, height: 480 });
  await extPage.goto(popupUrl);
  await extPage.waitForTimeout(250);

  const stagePage = await context.newPage();
  await stagePage.setViewportSize({ width: 1280, height: 800 });

  const renderShowcase = async (hiddenMode) => {
    const popupPng = (await extPage.screenshot()).toString('base64');
    await stagePage.setContent(`
      <!doctype html>
      <html lang="en">
      <head>
        <meta charset="utf-8" />
        <style>
          body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0b141a; color: #e9edef; display: flex; height: 800px; width: 1280px; }
          .wa-sidebar { width: 420px; border-right: 1px solid #222e35; background: #111b21; display: flex; flex-direction: column; }
          .wa-header { padding: 18px 20px; background: #202c33; font-weight: 700; font-size: 18px; display: flex; justify-content: space-between; align-items: center; }
          .wa-chat { padding: 16px 20px; border-bottom: 1px solid #222e35; display: flex; align-items: center; gap: 14px; }
          .wa-chat.hidden { display: none; }
          .wa-avatar { width: 44px; height: 44px; border-radius: 50%; background: #00a884; display: grid; place-items: center; font-weight: 700; color: #111b21; flex-shrink: 0; }
          .wa-name { font-weight: 600; font-size: 15px; }
          .wa-msg { font-size: 13px; color: #8696a0; margin-top: 3px; }
          .wa-main { flex: 1; display: flex; align-items: center; justify-content: center; background: #0b141a; position: relative; }
          .popup-shot { width: 380px; height: 480px; border-radius: 14px; box-shadow: 0 24px 64px rgba(0,0,0,0.55); display: block; }
          .badge { position: absolute; top: 24px; left: 28px; background: #202c33; padding: 8px 14px; border-radius: 999px; font-size: 13px; color: #00a884; font-weight: 600; }
        </style>
      </head>
      <body>
        <aside class="wa-sidebar">
          <div class="wa-header"><span>WhatsApp Web</span><span style="font-size:12px;color:#8696a0">WhatsHide v3.0</span></div>
          <div class="wa-chat ${hiddenMode === 'family' || hiddenMode === 'all' ? 'hidden' : ''}"><div class="wa-avatar">FA</div><div><div class="wa-name">Family Group</div><div class="wa-msg">Dinner at 8pm tonight!</div></div></div>
          <div class="wa-chat"><div class="wa-avatar" style="background:#53bdeb">EN</div><div><div class="wa-name">Engineering Team</div><div class="wa-msg">Release v3.0.0 is ready</div></div></div>
          <div class="wa-chat ${hiddenMode === 'all' ? 'hidden' : ''}"><div class="wa-avatar" style="background:#f59e0b">PR</div><div><div class="wa-name">Private Notes</div><div class="wa-msg">Confidential project ideas</div></div></div>
          <div class="wa-chat"><div class="wa-avatar" style="background:#a78bfa">DS</div><div><div class="wa-name">Design Sync</div><div class="wa-msg">Updated SVG icons look crisp</div></div></div>
        </aside>
        <section class="wa-main">
          <div class="badge">${hiddenMode ? 'Private chats hidden by WhatsHide' : 'All chats visible'}</div>
          <img class="popup-shot" src="data:image/png;base64,${popupPng}" alt="WhatsHide popup" />
        </section>
      </body>
      </html>
    `);
    await stagePage.waitForTimeout(150);
  };

  // Frame 1 & Print 1: Default state (Family hidden)
  await renderShowcase('family');
  await stagePage.screenshot({ path: resolve(PRINTS_DIR, 'print1.png') });
  await stagePage.screenshot({ path: resolve(FRAMES_DIR, 'frame-01.png') });

  // Frame 2 & Print 2: Add "Private" keyword -> hides Private Notes too
  await extPage.getByTestId('word-input').fill('Private');
  await extPage.getByTestId('add-word-btn').click();
  await extPage.waitForTimeout(200);
  await renderShowcase('all');
  await stagePage.screenshot({ path: resolve(PRINTS_DIR, 'print2.png') });
  await stagePage.screenshot({ path: resolve(FRAMES_DIR, 'frame-02.png') });

  // Frame 3 & Print 3: Security menu tab
  await extPage.getByTestId('tab-security').click();
  await extPage.waitForTimeout(200);
  await renderShowcase('all');
  await stagePage.screenshot({ path: resolve(PRINTS_DIR, 'print3.png') });
  await stagePage.screenshot({ path: resolve(FRAMES_DIR, 'frame-03.png') });

  // Frame 4: Back to Keywords, toggle both off -> all chats visible
  await extPage.getByTestId('tab-keywords').click();
  await extPage.getByTestId('word-toggle-0').click();
  await extPage.getByTestId('word-toggle-1').click();
  await extPage.waitForTimeout(200);
  await renderShowcase(null);
  await stagePage.screenshot({ path: resolve(FRAMES_DIR, 'frame-04.png') });

  // Promo tile 440x280
  await stagePage.setViewportSize({ width: 440, height: 280 });
  await stagePage.screenshot({ path: resolve(PRINTS_DIR, 'promo.png') });

  // Build optimized animated GIF with ffmpeg
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-framerate',
      '0.7',
      '-i',
      resolve(FRAMES_DIR, 'frame-%02d.png'),
      '-vf',
      'scale=800:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse',
      resolve(ROOT_DIR, 'docs/demo.gif'),
    ],
    { stdio: 'inherit' },
  );
} finally {
  await context.close();
  rmSync(FRAMES_DIR, { recursive: true, force: true });
}
