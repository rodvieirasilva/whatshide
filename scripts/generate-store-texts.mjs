import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const CURRENT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(CURRENT_DIR, '..');
const RESOURCES_DIR = resolve(ROOT_DIR, 'resources');
const PKG = JSON.parse(readFileSync(resolve(ROOT_DIR, 'package.json'), 'utf8'));

function readLocaleMessage(localeDir, key) {
  const file = resolve(ROOT_DIR, 'public/_locales', localeDir, 'messages.json');
  const data = JSON.parse(readFileSync(file, 'utf8'));
  return data[key]?.message ?? '';
}

const GLOBAL_CONTENT = `================================================================================
WHATSHIDE — CHROME WEB STORE LISTING (GLOBAL FIELDS)
Version: ${PKG.version}
Extension ID: hooppjkiofnpgbmokmcpppihhjdmjlbk
================================================================================

1. CATEGORY (For all languages)
--------------------------------------------------------------------------------
Primary Category:
  Make Chrome Yours > Privacy & Security
(Alternative if preferred: Productivity > Communication)

2. GRAPHIC ASSETS — GLOBAL (Drag & drop from resources/01-global-assets/)
--------------------------------------------------------------------------------
Store icon (128x128 PNG):
  resources/01-global-assets/icon-128.png

Global screenshots (1280x800, 24-bit PNG, no alpha — up to 5):
  resources/01-global-assets/screenshot-1-overview.png
  resources/01-global-assets/screenshot-2-keywords.png
  resources/01-global-assets/screenshot-3-security.png

Small promo tile (440x280, 24-bit PNG, no alpha):
  resources/01-global-assets/small-promo-440x280.png

Marquee promo tile (1400x560, 24-bit PNG, no alpha):
  resources/01-global-assets/marquee-1400x560.png

Global promo video (optional):
  (leave blank)

3. ADDITIONAL FIELDS (For all languages)
--------------------------------------------------------------------------------
Official URL:
  (Optional — only if you verified a domain in Google Search Console)

Homepage URL:
  https://github.com/rodvieirasilva/whatshide

Support URL:
  https://github.com/rodvieirasilva/whatshide/issues

Mature content:
  [ ] Unchecked (No)

Google Analytics 4 (GA4):
  [ ] Optional / Unchecked (WhatsHide does zero tracking)

4. PRIVACY TAB / PERMISSIONS JUSTIFICATION (Reference)
--------------------------------------------------------------------------------
Single Purpose Description:
  Hide private conversations on WhatsApp Web based on user-defined keywords and
  optional password protection.

Permission: storage
  Used exclusively to save the user's keyword filter list and optional password
  locally in chrome.storage.sync so preferences persist across browser sessions.

Host permission: https://api.jsonsilo.com/*
  Used solely to fetch the current WhatsApp Web chat-row CSS selector JSON so
  filtering continues working if WhatsApp Web changes its DOM class names
  (with an offline fallback built into the extension). No user data is sent.

Data Usage Certification:
  WhatsHide does NOT collect, transmit, or sell any personal or chat data.
  All chat filtering happens 100% locally inside the user's browser.

5. LOCALIZED LISTINGS (Copy & upload per language in the Store Listing dropdown)
--------------------------------------------------------------------------------
- English (en):              resources/02-localized/en/
- Portuguese (Brazil, pt-BR): resources/02-localized/pt-BR/
- Portuguese (Portugal, pt-PT): resources/02-localized/pt-PT/
- Spanish (es):              resources/02-localized/es/
`;

const LOCALE_LISTINGS = [
  {
    code: 'en',
    chromeLocale: 'en',
    label: 'English – en (default)',
    description: `Keep your private WhatsApp Web conversations out of sight during meetings, screen sharing, or in shared workspaces.

WhatsHide automatically hides WhatsApp Web chats that match your custom keywords in real time — and lets you toggle them back with a single click.

KEY FEATURES
• Instant Keyword Filtering: Hide or reveal chats on WhatsApp Web in real time without refreshing the page. Supports accent-insensitive, case-insensitive, and multi-word matching.
• One-Click Toggle: Quickly enable or disable individual keywords, clear inactive items, or reset your list anytime.
• Optional Password Protection: Lock your WhatsHide keyword list with a password so others using your browser cannot see or change which chats are hidden.
• Modern & Accessible Interface: Clean light and dark mode support, full keyboard navigation, and multi-language support (English, Portuguese Brazil, Portuguese Portugal, and Spanish).
• 100% Private & Open Source: Zero analytics, zero ads, and zero tracking. Your keywords and password stay inside your browser's chrome.storage.sync. All filtering runs locally on your device.

HOW TO USE
1. Open WhatsApp Web (https://web.whatsapp.com).
2. Click the WhatsHide icon in your Chrome toolbar.
3. Add any keyword (such as a contact name, group name, or phrase) and toggle it on.
4. Matching chats are hidden immediately. Toggle the keyword off whenever you want them visible again.
5. (Optional) Open the Security tab to set a password for the WhatsHide popup.

OPEN SOURCE & SUPPORT
Source code and issue tracker: https://github.com/rodvieirasilva/whatshide

FEATURED IN
• TechTudo: https://www.techtudo.com.br/dicas-e-tutoriais/2017/05/whatshide-some-temporariamente-com-conversas-do-whatsapp-web.ghtml

DISCLAIMER
WhatsHide is an independent, unofficial open-source extension and is NOT affiliated with, endorsed by, sponsored by, or associated in any way with WhatsApp LLC or Meta Platforms, Inc. "WhatsApp" is a registered trademark of WhatsApp LLC.`,
  },
  {
    code: 'pt-BR',
    chromeLocale: 'pt_BR',
    label: 'Portuguese (Brazil) – pt-BR',
    description: `Mantenha suas conversas privadas do WhatsApp Web fora de vista durante reuniões, compartilhamento de tela ou em ambientes compartilhados.

O WhatsHide oculta automaticamente, em tempo real, as conversas do WhatsApp Web que contêm as palavras-chave definidas por você — e permite exibi-las novamente com apenas um clique.

PRINCIPAIS RECURSOS
• Filtro Instantâneo por Palavras-chave: Oculte ou exiba conversas no WhatsApp Web em tempo real, sem precisar recarregar a página. Reconhece palavras com ou sem acentos, maiúsculas/minúsculas e termos compostos.
• Controle com Um Clique: Ative ou desative cada palavra-chave individualmente, limpe itens inativos ou redefina sua lista a qualquer momento.
• Proteção Opcional por Senha: Bloqueie o painel do WhatsHide com uma senha para que outras pessoas no mesmo navegador não vejam nem alterem suas palavras ocultas.
• Interface Moderna e Acessível: Suporte automático a tema claro e escuro, navegação completa por teclado e suporte a múltiplos idiomas (Português do Brasil, Português de Portugal, Inglês e Espanhol).
• 100% Privado e Código Aberto: Sem anúncios, sem rastreamento e sem coleta de dados. Suas palavras-chave e senha ficam armazenadas apenas no chrome.storage.sync do seu navegador. Toda a filtragem acontece localmente.

COMO USAR
1. Abra o WhatsApp Web (https://web.whatsapp.com).
2. Clique no ícone do WhatsHide na barra de ferramentas do navegador.
3. Adicione qualquer palavra-chave (como nome de contato, grupo ou termo) e ative o interruptor.
4. As conversas correspondentes são ocultadas imediatamente. Desative o interruptor quando quiser exibi-las novamente.
5. (Opcional) Acesse a aba Segurança para definir uma senha no WhatsHide.

CÓDIGO ABERTO E SUPORTE
Código-fonte e suporte: https://github.com/rodvieirasilva/whatshide

NA MÍDIA
• Destaque no TechTudo: https://www.techtudo.com.br/dicas-e-tutoriais/2017/05/whatshide-some-temporariamente-com-conversas-do-whatsapp-web.ghtml

AVISO LEGAL (DISCLAIMER)
O WhatsHide é uma extensão independente, não oficial e de código aberto. Esta extensão NÃO é afiliada, endossada, patrocinada nem relacionada de nenhuma forma à WhatsApp LLC ou à Meta Platforms, Inc. "WhatsApp" é uma marca registrada da WhatsApp LLC.`,
  },
  {
    code: 'pt-PT',
    chromeLocale: 'pt_pt',
    label: 'Portuguese (Portugal) – pt-PT',
    description: `Mantenha as suas conversas privadas do WhatsApp Web fora de vista durante reuniões, partilha de ecrã ou em espaços partilhados.

O WhatsHide oculta automaticamente, em tempo real, as conversas do WhatsApp Web que correspondem às palavras-chave definidas por si — e permite mostrá-las novamente com apenas um clique.

FUNCIONALIDADES PRINCIPAIS
• Filtragem Instantânea por Palavras-chave: Oculte ou revele conversas no WhatsApp Web em tempo real, sem necessidade de recarregar a página. Suporta correspondência sem distinção de acentos, maiúsculas/minúsculas e expressões com várias palavras.
• Controlo com Um Clique: Ative ou desative cada palavra-chave individualmente, limpe itens inativos ou reponha a sua lista a qualquer momento.
• Proteção Opcional por Palavra-passe: Proteja a sua lista do WhatsHide com uma palavra-passe para impedir que outras pessoas no mesmo navegador vejam ou alterem as conversas ocultas.
• Interface Moderna e Acessível: Suporte automático para tema claro e escuro, navegação completa por teclado e suporte multilingue (Português de Portugal, Português do Brasil, Inglês e Espanhol).
• 100% Privado e Código Aberto: Sem anúncios, sem rastreamento e sem recolha de dados. As suas palavras-chave e palavra-passe permanecem apenas no chrome.storage.sync do seu navegador. Toda a filtragem ocorre localmente.

COMO UTILIZAR
1. Abra o WhatsApp Web (https://web.whatsapp.com).
2. Clique no ícone do WhatsHide na barra de ferramentas do navegador.
3. Adicione qualquer palavra-chave (como o nome de um contacto, grupo ou expressão) e ative o interruptor.
4. As conversas correspondentes são ocultadas de imediato. Desative o interruptor sempre que pretender voltar a vê-las.
5. (Opcional) Abra o separador Segurança para definir uma palavra-passe no WhatsHide.

CÓDIGO ABERTO E SUPORTE
Código-fonte e suporte: https://github.com/rodvieirasilva/whatshide

NA IMPRENSA
• Destaque no TechTudo: https://www.techtudo.com.br/dicas-e-tutoriais/2017/05/whatshide-some-temporariamente-com-conversas-do-whatsapp-web.ghtml

AVISO LEGAL (DISCLAIMER)
O WhatsHide é uma extensão independente, não oficial e de código aberto. Esta extensão NÃO é afiliada, apoiada, patrocinada nem associada de qualquer forma à WhatsApp LLC ou à Meta Platforms, Inc. "WhatsApp" é uma marca registada da WhatsApp LLC.`,
  },
  {
    code: 'es',
    chromeLocale: 'es',
    label: 'Spanish – es',
    description: `Mantén tus chats privados de WhatsApp Web fuera de la vista durante reuniones, al compartir pantalla o en espacios de trabajo compartidos.

WhatsHide oculta automáticamente y en tiempo real los chats de WhatsApp Web que coincidan con tus palabras clave personalizadas, y te permite mostrarlos de nuevo con un solo clic.

CARACTERÍSTICAS PRINCIPALES
• Filtrado Instantáneo por Palabras Clave: Oculta o muestra chats en WhatsApp Web en tiempo real sin recargar la página. Compatible con búsqueda sin distinción de acentos, mayúsculas/minúsculas y frases de varias palabras.
• Control con Un Solo Clic: Activa o desactiva cada palabra clave de forma individual, limpia los elementos inactivos o restablece tu lista en cualquier momento.
• Protección Opcional con Contraseña: Bloquea tu lista de WhatsHide con una contraseña para evitar que otras personas en tu navegador vean o modifiquen los chats ocultos.
• Interfaz Moderna y Accesible: Modo claro y oscuro automático, navegación completa con teclado y soporte en varios idiomas (Español, Inglés, Portugués de Brasil y Portugués de Portugal).
• 100% Privado y de Código Abierto: Sin anuncios, sin rastreo y sin recopilación de datos. Tus palabras clave y contraseña se guardan únicamente en chrome.storage.sync de tu navegador. Todo el filtrado se ejecuta localmente.

CÓMO USARLO
1. Abre WhatsApp Web (https://web.whatsapp.com).
2. Haz clic en el icono de WhatsHide en la barra de herramientas de Chrome.
3. Agrega cualquier palabra clave (como el nombre de un contacto, grupo o frase) y activa el interruptor.
4. Los chats coincidentes se ocultarán de inmediato. Desactiva el interruptor cuando quieras volver a verlos.
5. (Opcional) Abre la pestaña Seguridad para establecer una contraseña en WhatsHide.

CÓDIGO ABIERTO Y SOPORTE
Código fuente y soporte: https://github.com/rodvieirasilva/whatshide

EN LA PRENSA
• Destacado en TechTudo: https://www.techtudo.com.br/dicas-e-tutoriais/2017/05/whatshide-some-temporariamente-com-conversas-do-whatsapp-web.ghtml

AVISO LEGAL (DISCLAIMER)
WhatsHide es una extensión independiente, no oficial y de código abierto. Esta extensión NO está afiliada, respaldada, patrocinada ni relacionada de ninguna manera con WhatsApp LLC ni con Meta Platforms, Inc. "WhatsApp" es una marca registrada de WhatsApp LLC.`,
  },
];

mkdirSync(RESOURCES_DIR, { recursive: true });
writeFileSync(resolve(RESOURCES_DIR, '00-store-listing-global.txt'), GLOBAL_CONTENT, 'utf8');

for (const locale of LOCALE_LISTINGS) {
  const dir = resolve(RESOURCES_DIR, '02-localized', locale.code);
  mkdirSync(dir, { recursive: true });

  const title = readLocaleMessage(locale.chromeLocale, 'appName');
  const summary = readLocaleMessage(locale.chromeLocale, 'descriptionApp');

  const content = `================================================================================
WHATSHIDE — CHROME WEB STORE LISTING (${locale.label})
Version: ${PKG.version}
================================================================================

TITLE FROM PACKAGE (auto-loaded from public/_locales/${locale.chromeLocale}/messages.json -> appName)
--------------------------------------------------------------------------------
${title} (${title.length} chars)

SUMMARY FROM PACKAGE (auto-loaded from public/_locales/${locale.chromeLocale}/messages.json -> descriptionApp)
--------------------------------------------------------------------------------
${summary} (${summary.length}/132 chars)

DESCRIPTION (Copy & paste into the Chrome Web Store "Description" field)
--------------------------------------------------------------------------------
${locale.description}

LOCALIZED SCREENSHOTS (Drag & drop from this folder — 1280x800, 24-bit PNG, no alpha)
--------------------------------------------------------------------------------
1. screenshot-1-overview.png
2. screenshot-2-keywords.png
3. screenshot-3-security.png
`;

  writeFileSync(resolve(dir, `store-listing-${locale.code}.txt`), content, 'utf8');
}
