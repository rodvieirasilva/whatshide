import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const CURRENT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(CURRENT_DIR, '..');
const EXT_DIR = resolve(ROOT_DIR, 'dist-test');
const PRINTS_DIR = resolve(ROOT_DIR, 'docs/prints');
const RESOURCES_DIR = resolve(ROOT_DIR, 'resources');
const GLOBAL_DIR = resolve(RESOURCES_DIR, '01-global-assets');
const LOCALIZED_DIR = resolve(RESOURCES_DIR, '02-localized');
const FRAMES_DIR = resolve(ROOT_DIR, 'test-results/gif-frames');
const LOGO_SVG = readFileSync(resolve(ROOT_DIR, 'src/assets/logo.svg'), 'utf8');
const PKG_VERSION = JSON.parse(readFileSync(resolve(ROOT_DIR, 'package.json'), 'utf8')).version;

const LOCALES = [
  {
    code: 'en',
    browserLang: 'en-US',
    chatsTitle: 'Chats',
    previewTag: 'Example Preview',
    secondKeyword: 'Private',
    statusHidden: 'Private chats hidden by WhatsHide',
    statusVisible: 'All chats visible',
    disclaimer: 'Simulated example preview — not real WhatsApp Web · Unofficial extension',
    online: 'online',
    chats: [
      { initials: 'FA', color: '#00a884', name: 'Family Group', msg: 'Dinner at 8pm tonight!' },
      {
        initials: 'EN',
        color: '#53bdeb',
        name: 'Engineering Team',
        msg: `Release v${PKG_VERSION} is ready`,
      },
      {
        initials: 'PR',
        color: '#f59e0b',
        name: 'Private Notes',
        msg: 'Confidential project ideas',
      },
      {
        initials: 'DS',
        color: '#a78bfa',
        name: 'Design Sync',
        msg: 'Updated SVG icons look crisp',
      },
    ],
    bubbles: [
      { type: 'in', text: `Hey! Are we ready to ship WhatsHide v${PKG_VERSION}?` },
      { type: 'out', text: 'All tests and accessibility checks passed!' },
      { type: 'in', text: 'Awesome, sharing my screen in the meeting now.' },
    ],
  },
  {
    code: 'pt-BR',
    browserLang: 'pt-BR',
    chatsTitle: 'Conversas',
    previewTag: 'Exemplo Simulado',
    secondKeyword: 'Privado',
    statusHidden: 'Conversas privadas ocultadas pelo WhatsHide',
    statusVisible: 'Todas as conversas visíveis',
    disclaimer: 'Exemplo simulado — não é o WhatsApp Web real · Extensão não oficial',
    online: 'online',
    chats: [
      { initials: 'FA', color: '#00a884', name: 'Grupo da Família', msg: 'Jantar às 20h hoje!' },
      {
        initials: 'EN',
        color: '#53bdeb',
        name: 'Time de Engenharia',
        msg: `Versão v${PKG_VERSION} pronta`,
      },
      {
        initials: 'PR',
        color: '#f59e0b',
        name: 'Notas Privado',
        msg: 'Ideias confidenciais do projeto',
      },
      { initials: 'DS', color: '#a78bfa', name: 'Design Sync', msg: 'Ícones novos ficaram ótimos' },
    ],
    bubbles: [
      { type: 'in', text: `Oi! Tudo pronto para lançar o WhatsHide v${PKG_VERSION}?` },
      { type: 'out', text: 'Todos os testes e verificações passaram!' },
      { type: 'in', text: 'Perfeito, vou compartilhar minha tela na reunião agora.' },
    ],
  },
  {
    code: 'pt-PT',
    browserLang: 'pt-PT',
    chatsTitle: 'Conversas',
    previewTag: 'Exemplo Simulado',
    secondKeyword: 'Privado',
    statusHidden: 'Conversas privadas ocultadas pelo WhatsHide',
    statusVisible: 'Todas as conversas visíveis',
    disclaimer: 'Exemplo simulado — não é o WhatsApp Web real · Extensão não oficial',
    online: 'online',
    chats: [
      { initials: 'FA', color: '#00a884', name: 'Grupo da Família', msg: 'Jantar às 20h hoje!' },
      {
        initials: 'EN',
        color: '#53bdeb',
        name: 'Equipa de Engenharia',
        msg: `Versão v${PKG_VERSION} pronta`,
      },
      {
        initials: 'PR',
        color: '#f59e0b',
        name: 'Notas Privado',
        msg: 'Ideias confidenciais do projeto',
      },
      {
        initials: 'DS',
        color: '#a78bfa',
        name: 'Design Sync',
        msg: 'Novos ícones ficaram nítidos',
      },
    ],
    bubbles: [
      { type: 'in', text: `Olá! Tudo pronto para publicar o WhatsHide v${PKG_VERSION}?` },
      { type: 'out', text: 'Todos os testes e verificações passaram!' },
      { type: 'in', text: 'Ótimo, vou partilhar o meu ecrã na reunião agora.' },
    ],
  },
  {
    code: 'es',
    browserLang: 'es-ES',
    chatsTitle: 'Chats',
    previewTag: 'Vista de Ejemplo',
    secondKeyword: 'Privado',
    statusHidden: 'Chats privados ocultos por WhatsHide',
    statusVisible: 'Todos los chats visibles',
    disclaimer: 'Ejemplo simulado — no es WhatsApp Web real · Extensión no oficial',
    online: 'en línea',
    chats: [
      { initials: 'FA', color: '#00a884', name: 'Grupo Familia', msg: '¡Cena a las 20h hoy!' },
      {
        initials: 'EN',
        color: '#53bdeb',
        name: 'Equipo de Ingeniería',
        msg: `Versión v${PKG_VERSION} lista`,
      },
      {
        initials: 'PR',
        color: '#f59e0b',
        name: 'Notas Privado',
        msg: 'Ideas confidenciales del proyecto',
      },
      {
        initials: 'DS',
        color: '#a78bfa',
        name: 'Diseño Sync',
        msg: 'Los nuevos iconos se ven genial',
      },
    ],
    bubbles: [
      { type: 'in', text: `¡Hola! ¿Listos para publicar WhatsHide v${PKG_VERSION}?` },
      { type: 'out', text: '¡Todas las pruebas y controles pasaron!' },
      { type: 'in', text: 'Genial, ahora comparto mi pantalla en la reunión.' },
    ],
  },
];

mkdirSync(PRINTS_DIR, { recursive: true });
rmSync(RESOURCES_DIR, { recursive: true, force: true });
mkdirSync(GLOBAL_DIR, { recursive: true });
mkdirSync(LOCALIZED_DIR, { recursive: true });
rmSync(FRAMES_DIR, { recursive: true, force: true });
mkdirSync(FRAMES_DIR, { recursive: true });

function buildShowcaseHtml(locale, popupPng, hiddenMode) {
  const [c0, c1, c2, c3] = locale.chats;
  const hideFirst = hiddenMode === 'family' || hiddenMode === 'all';
  const hideThird = hiddenMode === 'all';
  return `
    <!doctype html>
    <html lang="${locale.code}">
    <head>
      <meta charset="utf-8" />
      <style>
        * { box-sizing: border-box; }
        body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0b141a; color: #e9edef; display: flex; flex-direction: column; height: 800px; width: 1280px; overflow: hidden; }
        .browser-chrome { background: #1f2226; border-bottom: 1px solid #30343a; flex-shrink: 0; }
        .browser-tabs { display: flex; align-items: flex-end; gap: 10px; padding: 8px 14px 0; background: #16181b; }
        .window-dots { display: flex; gap: 7px; padding-bottom: 10px; margin-right: 6px; }
        .dot { width: 11px; height: 11px; border-radius: 50%; }
        .dot.r { background: #ff5f57; } .dot.y { background: #febc2e; } .dot.g { background: #28c840; }
        .tab { background: #1f2226; color: #e9edef; font-size: 12px; font-weight: 500; padding: 8px 16px; border-radius: 8px 8px 0 0; display: flex; align-items: center; gap: 8px; }
        .tab-dot { width: 8px; height: 8px; border-radius: 50%; background: #25d366; }
        .browser-toolbar { display: flex; align-items: center; gap: 12px; padding: 7px 14px; }
        .nav-btns { display: flex; gap: 10px; color: #8b949e; font-size: 14px; }
        .omnibox { flex: 1; background: #111316; border: 1px solid #2e3338; border-radius: 999px; padding: 5px 14px; font-size: 12.5px; color: #c9d1d9; display: flex; align-items: center; gap: 8px; }
        .lock { color: #8b949e; font-size: 11px; }
        .ext-tray { display: flex; align-items: center; gap: 8px; padding-left: 6px; }
        .ext-btn { width: 30px; height: 30px; border-radius: 6px; background: #31363d; border: 1px solid #484f58; display: grid; place-items: center; padding: 4px; }
        .ext-btn svg { width: 20px; height: 20px; display: block; }
        .wa-viewport { flex: 1; display: flex; position: relative; min-height: 0; }
        .wa-sidebar { width: 410px; border-right: 1px solid #222e35; background: #111b21; display: flex; flex-direction: column; }
        .wa-header { padding: 14px 18px; background: #202c33; font-weight: 700; font-size: 16px; display: flex; justify-content: space-between; align-items: center; }
        .wa-chat { padding: 14px 18px; border-bottom: 1px solid #222e35; display: flex; align-items: center; gap: 14px; }
        .wa-chat.hidden { display: none; }
        .wa-avatar { width: 44px; height: 44px; border-radius: 50%; background: #00a884; display: grid; place-items: center; font-weight: 700; color: #111b21; flex-shrink: 0; }
        .wa-name { font-weight: 600; font-size: 15px; }
        .wa-msg { font-size: 13px; color: #8696a0; margin-top: 3px; }
        .wa-main { flex: 1; display: flex; flex-direction: column; background: #0b141a; position: relative; }
        .wa-chat-header { padding: 14px 20px; background: #202c33; border-bottom: 1px solid #222e35; display: flex; align-items: center; gap: 12px; }
        .wa-messages { flex: 1; padding: 24px 32px; display: flex; flex-direction: column; gap: 12px; }
        .bubble { max-width: 390px; padding: 10px 14px; border-radius: 10px; font-size: 14px; line-height: 1.4; }
        .bubble.in { background: #202c33; align-self: flex-start; }
        .bubble.out { background: #005c4b; align-self: flex-start; margin-left: 40px; }
        .status-row { position: absolute; bottom: 20px; left: 24px; right: 24px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .status-pill { background: #202c33; border: 1px solid #2a3942; padding: 7px 14px; border-radius: 999px; font-size: 12.5px; color: #00a884; font-weight: 600; }
        .demo-disclaimer { background: rgba(32, 44, 51, 0.9); border: 1px solid #303f48; padding: 6px 12px; border-radius: 8px; font-size: 11.5px; color: #aebac1; }
        .popup-anchor { position: absolute; top: 8px; right: 16px; z-index: 10; }
        .popup-shot { width: 380px; height: 480px; border-radius: 12px; box-shadow: 0 20px 56px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.12); display: block; }
      </style>
    </head>
    <body>
      <header class="browser-chrome">
        <div class="browser-tabs">
          <div class="window-dots"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span></div>
          <div class="tab"><span class="tab-dot"></span>WhatsApp Web</div>
        </div>
        <div class="browser-toolbar">
          <div class="nav-btns"><span>&larr;</span><span>&rarr;</span><span>&#8635;</span></div>
          <div class="omnibox"><span class="lock">&#128274;</span><span>https://web.whatsapp.com</span></div>
          <div class="ext-tray">
            <div class="ext-btn" title="WhatsHide">${LOGO_SVG}</div>
          </div>
        </div>
      </header>
      <div class="wa-viewport">
        <aside class="wa-sidebar">
          <div class="wa-header"><span>${locale.chatsTitle}</span><span style="font-size:11px;color:#8696a0;text-transform:uppercase;letter-spacing:0.05em">${locale.previewTag}</span></div>
          <div class="wa-chat ${hideFirst ? 'hidden' : ''}"><div class="wa-avatar" style="background:${c0.color}">${c0.initials}</div><div><div class="wa-name">${c0.name}</div><div class="wa-msg">${c0.msg}</div></div></div>
          <div class="wa-chat"><div class="wa-avatar" style="background:${c1.color}">${c1.initials}</div><div><div class="wa-name">${c1.name}</div><div class="wa-msg">${c1.msg}</div></div></div>
          <div class="wa-chat ${hideThird ? 'hidden' : ''}"><div class="wa-avatar" style="background:${c2.color}">${c2.initials}</div><div><div class="wa-name">${c2.name}</div><div class="wa-msg">${c2.msg}</div></div></div>
          <div class="wa-chat"><div class="wa-avatar" style="background:${c3.color}">${c3.initials}</div><div><div class="wa-name">${c3.name}</div><div class="wa-msg">${c3.msg}</div></div></div>
        </aside>
        <section class="wa-main">
          <div class="wa-chat-header">
            <div class="wa-avatar" style="background:${c1.color};width:36px;height:36px;font-size:13px">${c1.initials}</div>
            <div><div class="wa-name" style="font-size:14px">${c1.name}</div><div class="wa-msg" style="margin:0;font-size:12px">${locale.online}</div></div>
          </div>
          <div class="wa-messages">
            ${locale.bubbles.map((b) => `<div class="bubble ${b.type}">${b.text}</div>`).join('')}
          </div>
          <div class="status-row">
            <div class="status-pill">${hiddenMode ? locale.statusHidden : locale.statusVisible}</div>
            <div class="demo-disclaimer">${locale.disclaimer}</div>
          </div>
        </section>
        <div class="popup-anchor">
          <img class="popup-shot" src="data:image/png;base64,${popupPng}" alt="WhatsHide popup" />
        </div>
      </div>
    </body>
    </html>
  `;
}

let activeEnglishPopupPng = '';

for (const locale of LOCALES) {
  const localeOutDir = resolve(LOCALIZED_DIR, locale.code);
  mkdirSync(localeOutDir, { recursive: true });

  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    locale: locale.browserLang,
    viewport: { width: 380, height: 480 },
    args: [
      `--lang=${locale.browserLang}`,
      `--disable-extensions-except=${EXT_DIR}`,
      `--load-extension=${EXT_DIR}`,
    ],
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
      throw new Error(`Failed to resolve loaded extension ID for locale ${locale.code}`);
    }

    const popupUrl = `chrome-extension://${extensionId}/popup.html`;
    await extPage.setViewportSize({ width: 380, height: 480 });
    await extPage.goto(popupUrl);
    await extPage.waitForTimeout(250);

    const stagePage = await context.newPage();
    await stagePage.setViewportSize({ width: 1280, height: 800 });

    const renderShowcase = async (hiddenMode) => {
      const popupPng = (await extPage.screenshot()).toString('base64');
      await stagePage.setContent(buildShowcaseHtml(locale, popupPng, hiddenMode));
      await stagePage.waitForTimeout(150);
    };

    // Screenshot 1: Default state (Family hidden)
    await renderShowcase('family');
    const shot1 = resolve(localeOutDir, 'screenshot-1-overview.png');
    await stagePage.screenshot({ path: shot1 });
    if (locale.code === 'en') {
      copyFileSync(shot1, resolve(PRINTS_DIR, 'print1.png'));
      copyFileSync(shot1, resolve(GLOBAL_DIR, 'screenshot-1-overview.png'));
      copyFileSync(shot1, resolve(FRAMES_DIR, 'frame-01.png'));
    }

    // Screenshot 2: Add second keyword -> hides Private Notes too
    await extPage.getByTestId('word-input').fill(locale.secondKeyword);
    await extPage.getByTestId('add-word-btn').click();
    await extPage.waitForTimeout(200);
    if (locale.code === 'en') {
      activeEnglishPopupPng = (await extPage.screenshot()).toString('base64');
    }
    await renderShowcase('all');
    const shot2 = resolve(localeOutDir, 'screenshot-2-keywords.png');
    await stagePage.screenshot({ path: shot2 });
    if (locale.code === 'en') {
      copyFileSync(shot2, resolve(PRINTS_DIR, 'print2.png'));
      copyFileSync(shot2, resolve(GLOBAL_DIR, 'screenshot-2-keywords.png'));
      copyFileSync(shot2, resolve(FRAMES_DIR, 'frame-02.png'));
    }

    // Screenshot 3: Security tab
    await extPage.getByTestId('tab-security').click();
    await extPage.waitForTimeout(200);
    await renderShowcase('all');
    const shot3 = resolve(localeOutDir, 'screenshot-3-security.png');
    await stagePage.screenshot({ path: shot3 });
    if (locale.code === 'en') {
      copyFileSync(shot3, resolve(PRINTS_DIR, 'print3.png'));
      copyFileSync(shot3, resolve(GLOBAL_DIR, 'screenshot-3-security.png'));
      copyFileSync(shot3, resolve(FRAMES_DIR, 'frame-03.png'));
    }

    // Extra GIF frame & Global Promo Assets (once, in English)
    if (locale.code === 'en') {
      await extPage.getByTestId('tab-keywords').click();
      await extPage.getByTestId('word-toggle-0').click();
      await extPage.getByTestId('word-toggle-1').click();
      await extPage.waitForTimeout(200);
      await renderShowcase(null);
      await stagePage.screenshot({ path: resolve(FRAMES_DIR, 'frame-04.png') });

      // Small Chrome Web Store promo tile (440x280, 24-bit PNG no alpha)
      await stagePage.setViewportSize({ width: 440, height: 280 });
      await stagePage.setContent(`
        <!doctype html>
        <html lang="en">
        <head><meta charset="utf-8" /><style>
          body { margin: 0; width: 440px; height: 280px; background: linear-gradient(135deg, #171211 0%, #2a1814 100%); color: #fff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; text-align: center; }
          .logo { width: 88px; height: 88px; }
          .logo svg { width: 100%; height: 100%; }
          .wordmark { font-size: 34px; font-weight: 900; letter-spacing: 0.04em; margin: 0; }
          .whats { color: #4ade80; }
          .hide { color: #f26438; }
          .tagline { margin: 0; font-size: 14px; color: #d6c8c3; max-width: 340px; }
        </style></head>
        <body>
          <div class="logo">${LOGO_SVG}</div>
          <h1 class="wordmark"><span class="whats">WHATS</span><span class="hide">HIDE</span></h1>
          <p class="tagline">Hide private WhatsApp Web chats with keywords &amp; password lock</p>
        </body>
        </html>
      `);
      const promoPath = resolve(GLOBAL_DIR, 'small-promo-440x280.png');
      await stagePage.screenshot({ path: promoPath });
      copyFileSync(promoPath, resolve(PRINTS_DIR, 'promo.png'));

      // Marquee Chrome Web Store promo tile (1400x560, 24-bit PNG no alpha)
      await stagePage.setViewportSize({ width: 1400, height: 560 });
      await stagePage.setContent(`
        <!doctype html>
        <html lang="en">
        <head><meta charset="utf-8" /><style>
          body { margin: 0; width: 1400px; height: 560px; background: linear-gradient(135deg, #14100f 0%, #2b1712 60%, #1b281c 100%); color: #fff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; display: flex; align-items: center; justify-content: space-between; padding: 0 90px; box-sizing: border-box; }
          .left { display: flex; flex-direction: column; gap: 18px; max-width: 680px; }
          .brand { display: flex; align-items: center; gap: 20px; }
          .logo { width: 92px; height: 92px; flex-shrink: 0; }
          .logo svg { width: 100%; height: 100%; }
          .wordmark { font-size: 58px; font-weight: 900; letter-spacing: 0.03em; margin: 0; }
          .whats { color: #4ade80; }
          .hide { color: #f26438; }
          .subtitle { font-size: 24px; color: #e2d5d0; margin: 0; line-height: 1.4; }
          .pills { display: flex; gap: 12px; margin-top: 6px; }
          .pill { padding: 8px 16px; border-radius: 999px; background: rgba(255,255,255,0.09); border: 1px solid rgba(255,255,255,0.16); font-size: 14px; font-weight: 600; color: #f5efed; }
          .popup-shot { width: 350px; border-radius: 14px; box-shadow: 0 28px 70px rgba(0,0,0,0.6); }
        </style></head>
        <body>
          <div class="left">
            <div class="brand">
              <div class="logo">${LOGO_SVG}</div>
              <h1 class="wordmark"><span class="whats">WHATS</span><span class="hide">HIDE</span></h1>
            </div>
            <p class="subtitle">Keep private WhatsApp Web conversations hidden with instant keyword filters and password protection.</p>
            <div class="pills">
              <span class="pill">Zero Tracking</span>
              <span class="pill">Instant Toggle</span>
              <span class="pill">Password Lock</span>
              <span class="pill">Open Source</span>
            </div>
          </div>
          <img class="popup-shot" src="data:image/png;base64,${activeEnglishPopupPng}" alt="WhatsHide popup" />
        </body>
        </html>
      `);
      await stagePage.screenshot({ path: resolve(GLOBAL_DIR, 'marquee-1400x560.png') });

      // Horizontal brand wordmark banner (449x65)
      await stagePage.setViewportSize({ width: 449, height: 65 });
      await stagePage.setContent(`
        <!doctype html>
        <html lang="en">
        <head><meta charset="utf-8" /><style>
          body { margin: 0; width: 449px; height: 65px; background: transparent; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; display: flex; align-items: center; justify-content: center; gap: 12px; }
          .logo { width: 52px; height: 52px; }
          .logo svg { width: 100%; height: 100%; }
          .wordmark { font-size: 38px; font-weight: 900; letter-spacing: 0.04em; margin: 0; line-height: 1; }
          .whats { color: #1d880a; }
          .hide { color: #df3b09; }
        </style></head>
        <body>
          <div class="logo">${LOGO_SVG}</div>
          <h1 class="wordmark"><span class="whats">WHATS</span><span class="hide">HIDE</span></h1>
        </body>
        </html>
      `);
      await stagePage.screenshot({
        path: resolve(GLOBAL_DIR, 'brand.png'),
        omitBackground: true,
      });

      copyFileSync(
        resolve(ROOT_DIR, 'public/images/icon-128.png'),
        resolve(GLOBAL_DIR, 'icon-128.png'),
      );
    }
  } finally {
    await context.close();
  }
}

// Build optimized animated GIF with ffmpeg from English frames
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
rmSync(FRAMES_DIR, { recursive: true, force: true });
