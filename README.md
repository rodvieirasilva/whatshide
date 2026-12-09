<p align="center">
  <img src="src/assets/logo.svg" alt="WhatsHide logo" width="96" height="96" />
</p>

<h1 align="center">WhatsHide</h1>

<p align="center">
  <a href="https://github.com/rodvieirasilva/whatshide/actions/workflows/ci.yml"><img src="https://github.com/rodvieirasilva/whatshide/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="https://github.com/rodvieirasilva/whatshide/actions/workflows/release.yml"><img src="https://github.com/rodvieirasilva/whatshide/actions/workflows/release.yml/badge.svg" alt="Release" /></a>
  <a href="https://chromewebstore.google.com/detail/whatshide/hooppjkiofnpgbmokmcpppihhjdmjlbk/reviews"><img src="https://img.shields.io/badge/Chrome%20Web%20Store-Install%20%26%20Reviews-4285F4?logo=googlechrome&logoColor=white" alt="Chrome Web Store" /></a>
</p>

**WhatsHide** is a lightweight, open-source Manifest V3 Chrome extension that hides private chats on WhatsApp Web using keyword filters and optional password protection — built with **Vite + TypeScript** and **zero runtime dependencies**.

**[Install WhatsHide from the Chrome Web Store →](https://chromewebstore.google.com/detail/whatshide/hooppjkiofnpgbmokmcpppihhjdmjlbk/reviews)**

![WhatsHide Demo](docs/demo.gif)

## Features

- **Instant Keyword Filtering**: Hides or shows matching WhatsApp Web chats in real time using `MutationObserver` and `chrome.storage.onChanged` (accent- and case-insensitive, multi-word matching).
- **Modern Accessible UI**: Clean light & dark theme honoring the original red incognito brand, keyboard-navigable menus (`Keywords`, `Security`, `About`), WCAG-verified with `@axe-core/playwright`, and full i18n (`en`, `es`, `pt_BR`, `pt_pt`).
- **Optional Password Lock**: Protect your keyword list with a password that can be set, updated, or removed at any time.
- **Privacy & Self-Contained Build**: All settings stay inside your browser's `chrome.storage.sync`. All JS, CSS, and SVG assets are bundled locally and minified; the only external network call is the remote WhatsApp Web chat selector (`api.jsonsilo.com`) with an offline fallback.
- **Build Provenance**: Popup footer displays the version, git commit SHA, UTC build timestamp, and a direct link to the exact GitHub commit.
- **AI & Automation Friendly**: Semantic ARIA accessibility tree in the popup and non-invasive `data-whatshide-hidden` / `data-whatshide-hidden-count` DOM attributes on WhatsApp Web.

## Quickstart & Local Development

Tooling and tasks are managed through [`mise.toml`](mise.toml):

```bash
mise install
mise run install
mise run build      # Build minimized production extension into dist/
```

To load the extension locally in Chrome:
1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select the `dist/` directory.

## Available `mise` Commands

| Command | Description |
| --- | --- |
| `mise run dev` | Watch build for local development |
| `mise run build` | Production minified build (strips `data-testid`) |
| `mise run lint` | Biome (lint/format/a11y, zero warnings), `tsc --noEmit`, and `knip` |
| `mise run format` | Auto-format and apply safe Biome fixes |
| `mise run test` | Vitest unit + integration tests (`>= 80%` coverage enforced) |
| `mise run test:e2e` | Playwright real Chrome extension E2E + `@axe-core/playwright` a11y checks |
| `mise run secrets` | Gitleaks full git history + working tree secret scan |
| `mise run assets` | Regenerate PNG icons (`16/32/48/128`) & `favicon.ico` from `src/assets/logo.svg` |
| `mise run prints` | Regenerate Chrome Web Store screenshots (`docs/prints/*`) & `docs/demo.gif` |
| `mise run media` | Run both `assets` and `prints` together |
| `mise run package` | Build production bundle & create Chrome Web Store zip (`dist/whatshide-<version>.zip`) |
| `mise run deploy` | Upload & publish packaged zip to the Chrome Web Store |
| `mise run check` | Run all security, lint, test, E2E, and packaging gates |

## Press

- **TechTudo** (Portuguese): [WhatsHide some temporariamente com conversas do WhatsApp Web](https://www.techtudo.com.br/dicas-e-tutoriais/2017/05/whatshide-some-temporariamente-com-conversas-do-whatsapp-web.ghtml)

## Documentation

- [RELEASE.md](RELEASE.md) — Step-by-step release process and Chrome Web Store OAuth / GitHub Actions setup.
- [AGENTS.md](AGENTS.md) — Architecture constraints, storage schema, DOM/ARIA contract, and guide for AI agents.
- [docs/implementation-plan.md](docs/implementation-plan.md) — v3.0 modernization plan.

## Disclaimer

WhatsHide is an independent open-source project and is not affiliated with WhatsApp Inc.

## License

Apache-2.0 — see [LICENSE](LICENSE).
