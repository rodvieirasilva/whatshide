#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

: "${CWS_EXTENSION_ID:?Missing CWS_EXTENSION_ID}"
: "${CWS_CLIENT_ID:?Missing CWS_CLIENT_ID}"
: "${CWS_CLIENT_SECRET:?Missing CWS_CLIENT_SECRET}"
: "${CWS_REFRESH_TOKEN:?Missing CWS_REFRESH_TOKEN}"

VERSION="$(node -p "require('./package.json').version")"
ZIP_PATH="$ROOT_DIR/dist/whatshide-${VERSION}.zip"

if [[ ! -f "$ZIP_PATH" ]]; then
  echo "Package not found at $ZIP_PATH; building it first..."
  ./scripts/package.sh
fi

echo "Requesting Chrome Web Store OAuth2 access token..."
TOKEN_RESPONSE="$(curl -sS -X POST "https://oauth2.googleapis.com/token" \
  -d "client_id=${CWS_CLIENT_ID}" \
  -d "client_secret=${CWS_CLIENT_SECRET}" \
  -d "refresh_token=${CWS_REFRESH_TOKEN}" \
  -d "grant_type=refresh_token")"

ACCESS_TOKEN="$(node -e "const d = JSON.parse(process.argv[1]); if (!d.access_token) { console.error(d); process.exit(1); } console.log(d.access_token);" "$TOKEN_RESPONSE")"

echo "Uploading ${ZIP_PATH} to Chrome Web Store (${CWS_EXTENSION_ID})..."
UPLOAD_RESPONSE="$(curl -sS -X PUT \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H "x-goog-api-version: 2" \
  -T "$ZIP_PATH" \
  "https://www.googleapis.com/upload/chromewebstore/v1.1/items/${CWS_EXTENSION_ID}")"

echo "Upload response: ${UPLOAD_RESPONSE}"
node -e "const d = JSON.parse(process.argv[1]); if (d.uploadState !== 'SUCCESS') { process.exit(1); }" "$UPLOAD_RESPONSE"

echo "Publishing item ${CWS_EXTENSION_ID}..."
PUBLISH_RESPONSE="$(curl -sS -X POST \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H "x-goog-api-version: 2" \
  -H "Content-Length: 0" \
  "https://www.googleapis.com/chromewebstore/v1.1/items/${CWS_EXTENSION_ID}/publish")"

echo "Publish response: ${PUBLISH_RESPONSE}"
