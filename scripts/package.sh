#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

VERSION="$(node -p "require('./package.json').version")"
ZIP_NAME="whatshide-${VERSION}.zip"
ZIP_PATH="$ROOT_DIR/dist/${ZIP_NAME}"

./scripts/generate-assets.sh
npm run build

if grep -rn "data-testid" dist/ >/dev/null 2>&1; then
  echo "Error: data-testid found in production dist/ bundle!" >&2
  exit 1
fi

rm -f "$ZIP_PATH"

if command -v zip >/dev/null 2>&1; then
  (cd dist && zip -r -q "$ZIP_NAME" . -x "*.zip")
else
  node -e "
    const { execFileSync } = require('node:child_process');
    execFileSync('python3', ['-c', \`
import os, zipfile
with zipfile.ZipFile('dist/${ZIP_NAME}', 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, _, files in os.walk('dist'):
        for f in files:
            if f.endswith('.zip'): continue
            full = os.path.join(root, f)
            zf.write(full, os.path.relpath(full, 'dist'))
\`], { stdio: 'inherit' });
  "
fi

if command -v gitleaks >/dev/null 2>&1; then
  echo "Scanning packaged zip with Gitleaks..."
  gitleaks dir --no-banner --max-archive-depth 2 "$ZIP_PATH"
elif [[ "${CI:-}" == "true" ]]; then
  echo "Error: gitleaks is required in CI to scan ${ZIP_PATH}" >&2
  exit 1
fi

echo "Created Chrome Web Store package: dist/${ZIP_NAME}"
