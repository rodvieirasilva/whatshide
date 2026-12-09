#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

mkdir -p docs/prints resources
npm run build:test
node scripts/capture-media.mjs
node scripts/generate-store-texts.mjs
echo "Updated docs/prints/*, resources/*, and docs/demo.gif"
