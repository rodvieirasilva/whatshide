#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="${ROOT_DIR}/dist"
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

if [[ "${1:-}" == "--isolated" ]]; then
  PROFILE_DIR="${XDG_CACHE_HOME:-$HOME/.cache}/whatshide-brave-profile"
  mkdir -p "$PROFILE_DIR"
  echo "Launching isolated Brave with WhatsHide preloaded from ${DIST_DIR} ..."
  nohup "$BRAVE_BIN" \
    --user-data-dir="$PROFILE_DIR" \
    --load-extension="$DIST_DIR" \
    --no-first-run \
    "brave://extensions" \
    "https://web.whatsapp.com" \
    >/dev/null 2>&1 &
  exit 0
fi

# Copy dist path to clipboard for quick Load Unpacked in main Brave session
if command -v wl-copy >/dev/null 2>&1; then
  printf '%s' "$DIST_DIR" | wl-copy
  echo "Copied extension path to clipboard: ${DIST_DIR}"
elif command -v xclip >/dev/null 2>&1; then
  printf '%s' "$DIST_DIR" | xclip -selection clipboard
  echo "Copied extension path to clipboard: ${DIST_DIR}"
fi

# Open brave://extensions in your main running Brave session
nohup "$BRAVE_BIN" "brave://extensions" >/dev/null 2>&1 &

echo ""
echo "Opened brave://extensions in your main Brave window."
echo "1. Enable 'Developer mode' (top-right)"
echo "2. Click 'Load unpacked' and paste: ${DIST_DIR}"
echo "3. After future rebuilds ('mise run build'), click the Reload icon on WhatsHide."
