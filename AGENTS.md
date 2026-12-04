# AGENTS.md — WhatsHide AI Agent Guide

This file helps coding agents and browser-use AI agents understand, test, and interact with **WhatsHide**.

## Architecture & Strict Constraints

- **Stack**: Vite + TypeScript (strict mode), **no React, no Angular, zero runtime dependencies**.
- **Self-contained build**: All CSS, JS, and SVG icons are bundled and minified locally. The only external network call is `https://api.jsonsilo.com/public/16e3e062-84a0-4a49-8c1d-ba42b07da8c0` (remote WhatsApp Web chat selector with fallback `.lhggkp7q`).
- **No long inline strings**: SVG icons live in `src/assets/`, translations in `public/_locales/*/messages.json`.
- **Test-only `data-testid`**: Attributes are present in `test`/`development` builds (`dist-test/`) and stripped automatically from production release builds (`dist/`).

## Storage Schema (`chrome.storage.sync`)

```json
{
  "words": [{ "value": "family", "active": true }],
  "password": ""
}
```

## DOM & Accessibility Contract for Browser AI Agents

- **Popup UI**: Uses semantic landmarks (`header`, `nav`, `main`, `footer`), `role="tablist"`/`role="tab"`/`role="tabpanel"`, `role="switch"` with `aria-checked`, and `role="alert"`/`role="status"` live regions.
- **WhatsApp Web Content Script**:
  - Hidden chats receive `data-whatshide-hidden="true"` and `aria-hidden="true"`.
  - `document.documentElement` exposes `data-whatshide-hidden-count` and `data-whatshide-active-keywords`.

## Standard Commands (`mise.toml`)

- `mise run lint` — Biome lint/format/a11y + `tsc --noEmit` + `knip` (zero warnings).
- `mise run test` — Vitest unit + integration tests (>=80% coverage enforced).
- `mise run test:e2e` — Playwright E2E + `@axe-core/playwright` accessibility checks.
- `mise run secrets` — Gitleaks full git history + working tree scan.
- `mise run assets` — Regenerate PNG icons & favicon from `src/assets/logo.svg`.
- `mise run prints` — Regenerate Chrome Web Store screenshots & `docs/demo.gif`.
- `mise run media` — Run both `assets` and `prints` locally (CI never auto-commits media).
- `mise run package` — Build minimized release and create `dist/whatshide-<version>.zip`.
- `mise run deploy` — Upload & publish packaged zip to the Chrome Web Store.

For cutting releases and configuring Chrome Web Store secrets, see [RELEASE.md](RELEASE.md).
