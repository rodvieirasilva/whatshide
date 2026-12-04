# WhatsHide

[![CI](https://github.com/rodvieirasilva/whatshide/actions/workflows/ci.yml/badge.svg)](https://github.com/rodvieirasilva/whatshide/actions/workflows/ci.yml)

**WhatsHide** is a lightweight, open-source Manifest V3 Chrome extension that hides private chats on WhatsApp Web using keyword filters and optional password protection — built with **Vite + TypeScript** and **zero runtime dependencies**.

![WhatsHide Demo](docs/demo.gif)

## Features

- **Instant Keyword Filtering**: Hide or show matching WhatsApp Web chats in real time using `MutationObserver` and `chrome.storage.onChanged` (accent- and case-insensitive).
- **Modern Accessible UI**: Clean light/dark theme, keyboard-navigable menus (`Keywords`, `Security`, `About`), WCAG-verified with `axe-core`, and full i18n (`en`, `es`, `pt_BR`, `pt_pt`).
- **Optional Password Lock**: Protect your keyword list with a password that can be set, updated, or removed at any time.
- **Privacy First**: All settings stay inside your browser's `chrome.storage.sync`. Zero trackers, zero external CSS/JS hosts.
- **AI & Automation Friendly**: Semantic ARIA accessibility tree in the popup and non-invasive `data-whatshide-hidden` / `data-whatshide-hidden-count` attributes on WhatsApp Web. See [AGENTS.md](AGENTS.md).

## Development (`mise`)

All tooling and tasks are managed through [mise.toml](mise.toml):

```bash
mise install
mise run install
mise run lint       # Biome (format + lint + a11y), TypeScript, Knip
mise run test       # Unit + integration tests (>=80% coverage gate)
mise run test:e2e   # Playwright Chrome Extension E2E + axe-core a11y
mise run secrets    # Gitleaks git history & working tree scan
mise run assets     # Auto-generate PNG icons & favicon from src/assets/logo.svg
mise run prints     # Auto-generate Chrome Web Store screenshots & docs/demo.gif
mise run package    # Minified production build -> dist/whatshide-<version>.zip
```

## Automated Chrome Web Store Deployment

Pushing a version tag (e.g. `v3.0.0`) triggers [release.yml](.github/workflows/release.yml), which:

1. Runs all security, lint, coverage, and E2E gates.
2. Builds the minimized production bundle (stripping all `data-testid` attributes) and packages `dist/whatshide-<version>.zip`.
3. Publishes a GitHub Release with the `.zip` artifact.
4. Automatically uploads and publishes to the Chrome Web Store via `scripts/deploy-cws.sh` when `CWS_EXTENSION_ID`, `CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, and `CWS_REFRESH_TOKEN` are configured in GitHub Secrets.

## Disclaimer

WhatsHide is an independent open-source project and is not affiliated with WhatsApp Inc.

## License

Apache-2.0 — see [LICENSE](LICENSE).
