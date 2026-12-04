#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${1:-$ROOT_DIR/.env}"

if ! command -v gh >/dev/null 2>&1; then
  echo "Error: GitHub CLI (gh) is not installed." >&2
  exit 1
fi

if ! gh auth status >/dev/null 2>&1; then
  echo "Error: gh is not authenticated. Run 'gh auth login' first." >&2
  exit 1
fi

if [[ -f "$ENV_FILE" ]]; then
  echo "Loading Chrome Web Store secrets from ${ENV_FILE}..."
  set -a
  # shellcheck disable=SC1090
  source "$ENV_FILE"
  set +a
else
  echo "No env file found at ${ENV_FILE}; prompting interactively (leave blank to skip)."
fi

SECRET_NAMES=(
  "CWS_EXTENSION_ID"
  "CWS_CLIENT_ID"
  "CWS_CLIENT_SECRET"
  "CWS_REFRESH_TOKEN"
)

updated=0
for name in "${SECRET_NAMES[@]}"; do
  value="${!name:-}"
  if [[ -z "$value" ]]; then
    read -r -s -p "Enter ${name} (leave blank to skip): " value
    echo ""
  fi

  if [[ -n "$value" ]]; then
    printf '%s' "$value" | gh secret set "$name"
    echo "Updated GitHub secret: ${name}"
    updated=$((updated + 1))
  else
    echo "Skipped: ${name}"
  fi
done

echo ""
echo "Done (${updated} secret(s) updated). Current repository secrets:"
gh secret list
