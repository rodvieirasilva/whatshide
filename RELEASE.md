# Release Guide

This document describes how to cut a new **WhatsHide** release and publish it to GitHub Releases and the Chrome Web Store.

## 1. Prerequisites

- [`mise`](https://mise.jdx.dev/) installed (`mise install && mise run install`)
- Local media tools for icon/GIF updates: `rsvg-convert`, `magick` (ImageMagick), and `ffmpeg`
- GitHub CLI (`gh`) authenticated with push access to `rodvieirasilva/whatshide`

## 2. One-Time Chrome Web Store CI Setup (API v2 + Service Account)

The [release.yml](.github/workflows/release.yml) workflow automatically uploads and publishes packaged releases to the Chrome Web Store API v2 when these three repository secrets are set:

| Secret | Description |
| --- | --- |
| `CWS_EXTENSION_ID` | 32-character Chrome Web Store item ID |
| `CWS_PUBLISHER_ID` | Chrome Web Store Publisher ID (found in Developer Dashboard → **Account**) |
| `CWS_SERVICE_ACCOUNT_JSON` | Google Cloud Service Account JSON key |

### Creating the Service Account via `gcloud`

1. Enable the Chrome Web Store API and create a Service Account in your Google Cloud project:
   ```bash
   gcloud services enable chromewebstore.googleapis.com --project=rowcode
   gcloud iam service-accounts create whatshide-cws \
     --display-name="WhatsHide Chrome Web Store Publisher" \
     --project=rowcode
   gcloud iam service-accounts keys create /tmp/whatshide-cws-key.json \
     --iam-account="whatshide-cws@rowcode.iam.gserviceaccount.com" \
     --project=rowcode
   ```
2. In the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole/), open **Account** → copy your **Publisher ID** and grant API access to `whatshide-cws@rowcode.iam.gserviceaccount.com`.
3. Put the values in a local `.env` file (copied from `.env.example`, never committed) and sync them to GitHub Actions Secrets:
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
   This runs `mise run assets` (generates `public/images/icon-*.png` and `public/favicon.ico` from `src/assets/logo.svg`) and `mise run prints` (updates `docs/prints/*.png`, `docs/demo.gif`, and the organized Chrome Web Store listing pack in `resources/` — global assets, localized screenshots, and copy-paste `.txt` files for `en`, `pt-BR`, `pt-PT`, and `es`).

3. **Run the full verification gate**:
   ```bash
   mise run check
   ```
   This verifies:
   - `gitleaks` (full git history + working tree secret scan)
   - `biome` (format, lint, and a11y with zero warnings), `tsc --noEmit`, and `knip` (no unused code)
   - Vitest unit + integration tests with `>= 80%` coverage
   - Playwright E2E + `@axe-core/playwright` accessibility tests
   - Production build & Chrome Web Store package (`dist/whatshide-X.Y.Z.zip`) with zero `data-testid` attributes and a final Gitleaks scan inside the packaged `.zip` archive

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
   - Creates a GitHub Release with categorized commit release notes (via `scripts/generate-release-notes.sh`) and attaches the `.zip`.
   - Automatically uploads and publishes the `.zip` package to the Chrome Web Store API v2 via `scripts/deploy-cws.sh` (when `CWS_*` secrets are configured).
   - *(Note: The Chrome Web Store API only uploads the extension package. If store listing screenshots, promo tiles, or descriptions changed, upload the updated files from `resources/` in the Developer Dashboard → **Store listing**.)*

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
