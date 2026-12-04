#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOGO_SVG="$ROOT_DIR/src/assets/logo.svg"
OUT_DIR="$ROOT_DIR/public/images"

if [[ ! -f "$LOGO_SVG" ]]; then
  echo "Error: $LOGO_SVG not found" >&2
  exit 1
fi

mkdir -p "$OUT_DIR"

render_png() {
  local size="$1"
  local output="$2"
  if command -v rsvg-convert >/dev/null 2>&1; then
    rsvg-convert -w "$size" -h "$size" "$LOGO_SVG" -o "$output"
  elif command -v magick >/dev/null 2>&1; then
    magick -background none "$LOGO_SVG" -resize "${size}x${size}" "$output"
  else
    echo "Error: neither rsvg-convert nor magick is installed" >&2
    exit 1
  fi
}

for size in 16 32 48 128; do
  render_png "$size" "$OUT_DIR/icon-${size}.png"
done

if command -v magick >/dev/null 2>&1; then
  magick "$OUT_DIR/icon-16.png" "$OUT_DIR/icon-32.png" "$OUT_DIR/icon-48.png" "$ROOT_DIR/public/favicon.ico"
else
  cp "$OUT_DIR/icon-32.png" "$ROOT_DIR/public/favicon.png"
fi

echo "Generated extension icons and favicon from src/assets/logo.svg"
