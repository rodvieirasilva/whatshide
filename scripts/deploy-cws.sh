#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

: "${CWS_EXTENSION_ID:?Missing CWS_EXTENSION_ID}"
: "${CWS_PUBLISHER_ID:?Missing CWS_PUBLISHER_ID}"
: "${CWS_SERVICE_ACCOUNT_JSON:?Missing CWS_SERVICE_ACCOUNT_JSON}"

VERSION="$(node -p "require('./package.json').version")"
ZIP_PATH="$ROOT_DIR/dist/whatshide-${VERSION}.zip"

if [[ ! -f "$ZIP_PATH" ]]; then
  echo "Package not found at $ZIP_PATH; building it first..."
  ./scripts/package.sh
fi

echo "Creating signed JWT from service account credentials..."
ASSERTION="$(node -e '
const crypto = require("node:crypto");
const raw = process.env.CWS_SERVICE_ACCOUNT_JSON.trim();
const jsonStr = raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
const sa = JSON.parse(jsonStr);
if (!sa.client_email || !sa.private_key) {
  console.error("Invalid CWS_SERVICE_ACCOUNT_JSON: missing client_email or private_key");
  process.exit(1);
}
const now = Math.floor(Date.now() / 1000);
const b64url = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
const header = b64url({ alg: "RS256", typ: "JWT" });
const payload = b64url({
  iss: sa.client_email,
  scope: "https://www.googleapis.com/auth/chromewebstore",
  aud: sa.token_uri || "https://oauth2.googleapis.com/token",
  iat: now,
  exp: now + 3600,
});
const unsigned = `${header}.${payload}`;
const signature = crypto.createSign("RSA-SHA256").update(unsigned).sign(sa.private_key, "base64url");
process.stdout.write(`${unsigned}.${signature}`);
')"

echo "Requesting Chrome Web Store OAuth2 access token..."
TOKEN_RESPONSE="$(curl -sS -X POST "https://oauth2.googleapis.com/token" \
  --data-urlencode "grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer" \
  --data-urlencode "assertion=${ASSERTION}")"

ACCESS_TOKEN="$(node -e '
const d = JSON.parse(process.argv[1]);
if (!d.access_token) {
  console.error(d);
  process.exit(1);
}
process.stdout.write(d.access_token);
' "$TOKEN_RESPONSE")"

echo "Uploading ${ZIP_PATH} to Chrome Web Store v2 (publisher=${CWS_PUBLISHER_ID}, item=${CWS_EXTENSION_ID})..."
UPLOAD_RESPONSE="$(curl -sS -X POST \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H "Content-Type: application/zip" \
  --data-binary "@${ZIP_PATH}" \
  "https://chromewebstore.googleapis.com/upload/v2/publishers/${CWS_PUBLISHER_ID}/items/${CWS_EXTENSION_ID}:upload")"

echo "Upload response: ${UPLOAD_RESPONSE}"
node -e '
const d = JSON.parse(process.argv[1]);
if (d.error || (d.uploadState && d.uploadState !== "SUCCEEDED" && d.uploadState !== "IN_PROGRESS")) {
  process.exit(1);
}
' "$UPLOAD_RESPONSE"

echo "Publishing item ${CWS_EXTENSION_ID}..."
PUBLISH_RESPONSE="$(curl -sS -X POST \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"publishType":"DEFAULT_PUBLISH"}' \
  "https://chromewebstore.googleapis.com/v2/publishers/${CWS_PUBLISHER_ID}/items/${CWS_EXTENSION_ID}:publish")"

echo "Publish response: ${PUBLISH_RESPONSE}"
node -e '
const d = JSON.parse(process.argv[1]);
if (d.error) {
  process.exit(1);
}
' "$PUBLISH_RESPONSE"
