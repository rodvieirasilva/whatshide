# WhatsHide Modernization Plan

## 1. Current State & Security Audit

- **Extension**: Manifest V3 (`manifest.json`) with legacy **AngularJS 1.x**, **jQuery 3.1.0**, and **Bootstrap 3 + Glyphicons**.
- **Gitleaks History Scan**: Full git history scanned with `gitleaks git` across all 25 commits — **0 secrets/leaks found** (no git history rewrite required).
- **Secrets Handling**: Credentials for Chrome Web Store deployment are kept strictly outside the repository (configured via environment variables locally and GitHub Actions Secrets in CI).

---

## 2. Architecture & Strict Engineering Rules

### Core Stack
- **Vite + TypeScript (strict mode)** — **no React, no Angular, zero runtime dependencies**.
- **Self-contained, minimized production build**: All CSS, JS, and SVG assets are bundled and minified locally. The **only** external network request allowed is `https://api.jsonsilo.com/public/16e3e062-84a0-4a49-8c1d-ba42b07da8c0` (remote WhatsApp Web selector config with local fallback).
- **Two-stage Vite build** (`vite.config.ts` for popup ESM + `vite.content.config.ts` for content script IIFE) so MV3 `content.js` has zero top-level ES module imports.

### Code Hygiene, DRY & Quality Gates
- **No long inline strings in code**: All SVGs live in `src/assets/*.svg` (imported via Vite), UI copy lives in `public/_locales/*/messages.json`, and CSS lives in modular stylesheets.
- **DRY & Dead-Code Prevention**:
  - Shared logic centralized in `src/shared/`.
  - **Biome** (`biome.json`) enforces formatting, linting, import organization, unused-variable/import errors, and **a11y rules** (`recommended` + strict `a11y` group) with zero warnings allowed (`--error-on-warnings`).
  - **Knip** (`knip.json`) detects unused files, exports, and dependencies in CI.
  - **TypeScript** (`tsc --noEmit`) with `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`.

### Target Directory Layout

```text
whatshide/
├── .github/workflows/
│   ├── ci.yml                     # Gitleaks, Biome, tsc, knip, unit/int/E2E tests, coverage >=80%
│   ├── update-media.yml           # Auto-regenerate icons from SVG, CWS prints & README demo GIF
│   └── release.yml                # Build, zip, GitHub Release & auto-publish to Chrome Web Store
├── docs/
│   ├── implementation-plan.md     # This modernization plan
│   ├── demo.gif                   # Auto-generated animated README demo
│   └── prints/                    # Auto-generated 1280x800 prints & 440x280 promo tile
├── public/
│   ├── manifest.json              # Cleaned MV3 manifest
│   ├── _locales/                  # Preserved & extended en, es, pt_BR, pt_pt translations
│   └── images/                    # Auto-generated PNG icons (16/32/48/128) & favicon
├── scripts/
│   ├── generate-assets.sh         # SVG -> PNG icons (16,32,48,128) & favicon via rsvg-convert/magick
│   ├── generate-prints.sh         # Playwright + ffmpeg -> CWS screenshots & README demo.gif
│   ├── package.sh                 # Minified release build + Chrome Web Store .zip
│   └── deploy-cws.sh              # Upload & publish .zip via Chrome Web Store API
├── src/
│   ├── assets/
│   │   ├── logo.svg               # Master vector logo (source of truth for icons & favicon)
│   │   └── icons/                 # Individual SVG icons (plus, trash, lock, menu, settings, info)
│   ├── shared/
│   │   ├── types.ts               # Storage schema, app state, build metadata types
│   │   ├── storage.ts             # Typed chrome.storage.sync wrapper (100% backward compatible)
│   │   ├── i18n.ts                # Typed i18n helper + DOM localization
│   │   ├── matcher.ts             # Pure Unicode normalization & multi-word matching
│   │   └── testid.ts              # Test-only data-testid helper (stripped in production builds)
│   ├── popup/
│   │   ├── popup.html             # Semantic, accessible HTML
│   │   ├── styles/                # Modular CSS (tokens, layout, components, dark/light themes)
│   │   ├── views/                 # Keywords view, Security/Settings menu view, About/Version view
│   │   └── main.ts                # Vanilla TS state & DOM controller
│   └── content/
│       ├── selector.ts            # Remote jsonsilo selector fetch + timeout + fallback + cache
│       └── main.ts                # MutationObserver + chrome.storage.onChanged chat filter
├── tests/
│   ├── unit/                      # Vitest unit tests (matcher, storage, i18n, selector)
│   ├── integration/               # Vitest + happy-dom popup & content script integration tests
│   └── e2e/                       # Playwright real Chrome extension + axe-core a11y tests
├── .editorconfig
├── .gitattributes
├── .gitignore
├── .gitleaks.toml
├── AGENTS.md                      # AI agent & repo guide
├── biome.json
├── knip.json
├── mise.toml                      # Tool versions & unified task runner
├── package.json
├── playwright.config.ts
├── tsconfig.json
├── vite.config.ts
├── vite.content.config.ts
└── vitest.config.ts
```

---

## 3. UI/UX Redesign, Menus & Accessibility

Designing the popup with UX/UI and accessibility best practices (vanilla HTML/CSS/TS):

- **Modern Navigation & Menus**:
  - Compact header with the vector WhatsHide logo, active-filter count badge, and a clean top tab/menu bar (`Keywords` | `Security` | `About`) with proper `role="tablist"`, `role="tab"`, and `aria-selected` keyboard navigation (Arrow keys / Tab).
- **Keywords View**:
  - Instant add-keyword input with clear inline validation feedback (empty, <2 chars, or duplicate keyword) instead of silent failures.
  - Accessible toggle switches (`role="switch"`, `aria-checked`) for each keyword, with smooth visual states.
  - Delete button visible on both `:hover` and `:focus-within` (fixing the old invisible-to-keyboard-users delete icon).
  - Clean empty state when no keywords are configured, plus quick actions (`Clear Inactive`, `Clear All` with inline confirmation to prevent accidental wipes).
- **Security / Password Menu**:
  - Dedicated password management view: set password, change password, or explicitly remove password.
  - Login gate with accessible error announcement (`role="alert"`, `aria-live="assertive"`), show/hide password toggle, and proper auto-focus.
- **Version & Provenance Footer (and About Menu)**:
  - Build-time injected metadata via Vite `define`: `__APP_VERSION__`, `__GIT_COMMIT_SHORT__`, `__GIT_COMMIT_FULL__`, `__BUILD_TIMESTAMP__`, `__REPO_URL__`.
  - Footer displays `v3.0.0 · abc1234 · 2026-12-04 17:40 UTC` with a clickable link directly to `https://github.com/rodvieirasilva/whatshide/commit/<full-sha>`.
- **Visual Polish & Accessibility**:
  - WhatsApp-inspired refined color palette with automatic **light & dark mode** (`prefers-color-scheme`), WCAG AA contrast ratios, visible `:focus-visible` rings, semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), and automated `@axe-core/playwright` verification in E2E tests.

---

## 4. Test-Only `data-testid` Stripping

- Elements get `data-testid="..."` for stable integration and E2E selectors via `setTestId(el, id)` (in TS) and `data-testid="..."` (in HTML).
- In **production/release builds** (`mode === 'production'`):
  - A lightweight custom Vite plugin strips every `data-testid="..."` attribute from `popup.html`.
  - `setTestId` checks `import.meta.env.MODE !== 'production'` so Vite/esbuild dead-code-eliminates all `data-testid` strings from the minified JS bundle.
- CI verifies that the final `dist/` release bundle contains **zero** occurrences of `data-testid`.

---

## 5. Testing Strategy (>= 80% Coverage Gate)

1. **Unit Tests (`tests/unit/`, Vitest)**:
   - `matcher.ts`: accents/diacritics, punctuation, case-insensitivity, multi-word AND matching, empty inputs.
   - `storage.ts`: reading/writing `words` & `password`, defaults, `onChanged` listener.
   - `selector.ts`: remote jsonsilo success, HTTP error fallback, network timeout fallback, caching.
   - `i18n.ts`: key lookup & DOM localization.
2. **Integration Tests (`tests/integration/`, Vitest + `happy-dom`)**:
   - Full popup lifecycle: adding/toggling/deleting keywords, clearing inactive/all, password lock/unlock/change/remove, tab/menu navigation, version link rendering.
   - Content script lifecycle: initial chat filtering, live `MutationObserver` hiding newly added chats, live `chrome.storage.onChanged` unhiding toggled chats.
3. **Coverage Enforcement (`vitest.config.ts`)**:
   - `@vitest/coverage-v8` with hard thresholds: **lines >= 80%, functions >= 80%, branches >= 80%, statements >= 80%**.
4. **E2E & Accessibility Tests (`tests/e2e/`, Playwright)**:
   - Launch Chromium with `--load-extension=dist-test` (built with `data-testid` enabled).
   - Exercise real extension popup + a mock WhatsApp Web fixture page.
   - Run `@axe-core/playwright` accessibility scans across all popup views (zero critical/serious violations).

---

## 6. Automated Media Pipeline (Icons, Prints & Demo GIF)

- **SVG -> Icons & Favicon (`scripts/generate-assets.sh`)**:
  - Converts `src/assets/logo.svg` into `public/images/icon-16.png`, `icon-32.png`, `icon-48.png`, `icon-128.png`, and `favicon.ico` using `rsvg-convert` + `magick`.
- **Automated Prints & Demo GIF (`scripts/generate-prints.sh`)**:
  - Uses Playwright against a realistic WhatsApp Web mock page + the real extension popup to capture:
    - Chrome Web Store screenshots (`docs/prints/print1.png`–`print3.png` at `1280x800`) and promo tile (`440x280`).
    - A short screen recording converted via `ffmpeg` (palettegen/paletteuse) into an optimized **`docs/demo.gif`** embedded in `README.md`.
- **GitHub Action (`update-media.yml`)**:
  - Runs on logo/UI changes (or manual `workflow_dispatch`) to regenerate icons, screenshots, and `docs/demo.gif`, and opens a PR or commits updated media automatically.

---

## 7. AI-Readiness & Agent Interoperability

To make both the repository and the running extension/page easy for AI agents (coding agents & browser-use agents) to understand and interact with:

1. **For Browser / UI AI Agents**:
   - Semantic HTML + complete ARIA accessibility tree (`role="switch"`, `role="tablist"`, `aria-checked`, `aria-label`, `aria-live="polite"` status announcements) so accessibility-tree agents can read filter state and toggle/add keywords deterministically without relying on fragile CSS selectors.
   - Expose non-invasive `data-whatshide-hidden="true"` and `aria-hidden="true"` attributes on hidden WhatsApp chats (plus a summary `data-whatshide-active-count` attribute on `document.documentElement`) so an AI agent inspecting WhatsApp Web knows which chats are intentionally hidden by WhatsHide versus absent.
   - Clean, documented JSON schema for the remote selector config (`jsonsilo`).
2. **For Coding / Maintenance AI Agents**:
   - Add `AGENTS.md` (and `llms.txt`) documenting project architecture, `mise` tasks, storage schema, Chrome Web Store release process, and strict rules (no frameworks, no external hosted assets, test-only `data-testid`, >=80% coverage).

---

## 8. `mise.toml`, Shell Scripts & Automated Chrome Web Store Deploy

### `mise.toml` Tasks
- `mise run dev` — Watch build for local extension development.
- `mise run build` — Production minified build (strips `data-testid`, injects version/commit/timestamp).
- `mise run lint` — Biome lint + format check + `tsc --noEmit` + `knip`.
- `mise run format` — Biome auto-format & safe fixes.
- `mise run secrets` — `gitleaks detect` + `gitleaks git`.
- `mise run test` — Vitest unit + integration tests with >=80% coverage check.
- `mise run test:e2e` — Playwright E2E + axe-core accessibility suite.
- `mise run assets` — Runs `scripts/generate-assets.sh` (SVG -> icons/favicon).
- `mise run prints` — Runs `scripts/generate-prints.sh` (screenshots + `docs/demo.gif`).
- `mise run package` — Runs `scripts/package.sh` (clean release build -> `dist/whatshide-<version>.zip` ready for Chrome Web Store).
- `mise run deploy` — Runs `scripts/deploy-cws.sh` (uploads & publishes zip to Chrome Web Store).

### GitHub Actions & `gcloud` / Chrome Web Store Auto-Deploy
- **`.github/workflows/ci.yml`** (every push & PR):
  - `gitleaks` full-history + diff credential scan.
  - `mise run lint`, `mise run test` (>=80% coverage), `mise run test:e2e`.
  - `mise run package` + verification that `data-testid` is absent from the release zip.
- **`.github/workflows/release.yml`** (on `v*` tag push or manual dispatch):
  - Runs full CI checks, builds & packages `whatshide-<version>.zip`.
  - Publishes a GitHub Release with the `.zip` artifact.
  - Runs `scripts/deploy-cws.sh` to upload and publish directly to the **Chrome Web Store** via the Chrome Web Store API using GitHub Secrets (`CWS_EXTENSION_ID`, `CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, `CWS_REFRESH_TOKEN`).
  - Documented `gcloud` OAuth2 setup steps for generating credentials and configuring GitHub Secrets via `gh secret set`.

---

## 9. Execution Order

1. **Phase 1**: Dotfiles, `mise.toml`, `package.json`, `tsconfig.json`, `biome.json`, `knip.json`, `.gitleaks.toml`, Vite dual configs + `data-testid` strip plugin.
2. **Phase 2**: SVG logo + icon assets (`src/assets/`), `scripts/generate-assets.sh`, and `public/` (`manifest.json`, `_locales/`, generated icons).
3. **Phase 3**: Shared modules (`src/shared/`: `types`, `storage`, `i18n`, `matcher`, `testid`).
4. **Phase 4**: Modernized content script (`src/content/`: `selector`, `main` with `MutationObserver` + `chrome.storage.onChanged` + AI-friendly DOM attributes).
5. **Phase 5**: Redesigned, accessible popup UI (`src/popup/`: semantic HTML, modular CSS with dark/light mode, tabs/menus, version+commit+timestamp footer).
6. **Phase 6**: Full test suite (unit, integration with >=80% coverage, Playwright E2E + `axe-core` a11y).
7. **Phase 7**: Automated screenshots & `docs/demo.gif` (`scripts/generate-prints.sh`), `scripts/package.sh`, `scripts/deploy-cws.sh`, `README.md`, and `AGENTS.md`.
8. **Phase 8**: GitHub Actions workflows (`ci.yml`, `update-media.yml`, `release.yml`), legacy file cleanup, and full end-to-end verification of every `mise` task.
