# Release Guide

This document describes how to cut a new **WhatsHide** release and publish it to GitHub Releases and the Chrome Web Store.

## 1. Prerequisites

- [`mise`](https://mise.jdx.dev/) installed (`mise install && mise run install`)
- Local media tools for icon/GIF updates: `rsvg-convert`, `magick` (ImageMagick), and `ffmpeg`
- GitHub CLI (`gh`) authenticated with push access to `rodvieirasilva/whatshide`

## 2. One-Time Chrome Web Store CI Setup (`gcloud` + `gh`)

The [release.yml](.github/workflows/release.yml) workflow automatically uploads and publishes packaged releases to the Chrome Web Store when these four repository secrets are set:

| Secret | Description |
| --- | --- |
| `CWS_EXTENSION_ID` | 32-character Chrome Web Store item ID |
| `CWS_CLIENT_ID` | Google Cloud OAuth 2.0 Client ID |
| `CWS_CLIENT_SECRET` | Google Cloud OAuth 2.0 Client Secret |
| `CWS_REFRESH_TOKEN` | OAuth 2.0 Refresh Token with `https://www.googleapis.com/auth/chromewebstore` scope |

### Generating OAuth Credentials

1. Enable the Chrome Web Store API in your Google Cloud project:
   ```bash
   gcloud services enable chromewebstore.googleapis.com
   ```
2. Create an OAuth 2.0 Client ID (Desktop or Web application) in the Google Cloud Console under **APIs & Services -> Credentials**.
3. Obtain a refresh token for the `https://www.googleapis.com/auth/chromewebstore` scope, place the four values in a local `.env` file (copied from `.env.example`, never committed), and sync them to GitHub Actions Secrets:
   ```bash
   mise run secrets:sync
   # Or pass a custom env file path:
   ./scripts/sync-gh-secrets.sh /path/to/whatshide.env
   ```
   If no `.env` file is present, `mise run secrets:sync` prompts securely for each secret and uploads it via `gh secret set`.

## 3. Cutting a Release

1. **Update version numbers** (keep both files in sync):
   - `package.json` -> `"version": "X.Y.Z"`
   - `public/manifest.json` -> `"version": "X.Y.Z"`

2. **Regenerate media assets** (if the logo or popup UI changed):
   ```bash
   mise run media
   ```
   This runs `mise run assets` (generates `public/images/icon-*.png` and `public/favicon.ico` from `src/assets/logo.svg`) and `mise run prints` (updates `docs/prints/*.png` and `docs/demo.gif`).

3. **Run the full verification gate**:
   ```bash
   mise run check
   ```
   This verifies:
   - `gitleaks` (full git history + working tree secret scan)
   - `biome` (format, lint, and a11y with zero warnings), `tsc --noEmit`, and `knip` (no unused code)
   - Vitest unit + integration tests with `>= 80%` coverage
   - Playwright E2E + `@axe-core/playwright` accessibility tests
   - Production build & Chrome Web Store package (`dist/whatshide-X.Y.Z.zip`) with zero `data-testid` attributes

4. **Commit, tag, and push**:
   ```bash
   git add -A
   git commit -m "chore(release): vX.Y.Z"
   git tag -a vX.Y.Z -m "Release vX.Y.Z"
   git push origin master
   git push origin vX.Y.Z
   ```

5. **Automated GitHub Release & Store Publish**:
   Pushing the `vX.Y.Z` tag triggers [release.yml](.github/workflows/release.yml), which:
   - Re-runs security, lint, typecheck, unused-code, and coverage checks.
   - Builds and zips `dist/whatshide-X.Y.Z.zip`.
   - Creates a GitHub Release with auto-generated release notes and attaches the `.zip`.
   - Automatically uploads and publishes to the Chrome Web Store via `scripts/deploy-cws.sh` (when `CWS_*` secrets are configured).

## 4. Manual Local Package / Deploy (Fallback)

To package locally for manual Chrome Web Store upload:

```bash
mise run package
# Output: dist/whatshide-X.Y.Z.zip
```

To deploy directly from your machine using environment variables (see `.env.example`, never commit `.env`):

```bash
set -a && source .env && set +a
mise run deploy
```
