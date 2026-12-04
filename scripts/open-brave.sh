#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

BRAVE_BIN=""
for candidate in brave brave-browser brave-browser-stable; do
  if command -v "$candidate" >/dev/null 2>&1; then
    BRAVE_BIN="$(command -v "$candidate")"
    break
  fi
done

if [[ -z "$BRAVE_BIN" ]]; then
  echo "Error: Brave browser not found in PATH." >&2
  exit 1
fi

npm run build

PROFILE_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/whatshide-brave-profile"
mkdir -p "$PROFILE_DIR"

echo "Launching Brave with WhatsHide loaded from ${ROOT_DIR}/dist ..."
nohup "$BRAVE_BIN" \
  --user-data-dir="$PROFILE_DIR" \
  --load-extension="${ROOT_DIR}/dist" \
  --no-first-run \
  "brave://extensions" \
  "https://web.whatsapp.com" \
  >/dev/null 2>&1 &

echo "Brave launched (profile: ${PROFILE_DIR})."
echo "Tip: To also load in your main Brave profile, open brave://extensions -> Developer mode -> Load unpacked -> ${ROOT_DIR}/dist"
