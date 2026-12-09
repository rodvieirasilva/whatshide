#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

CURRENT_TAG="${1:-$(git describe --tags --exact-match 2>/dev/null || echo "v$(node -p "require('./package.json').version")")}"
OUT_FILE="${2:-$ROOT_DIR/dist/release-notes.md}"
REPO_URL="$(node -p "const r = require('./package.json').repository; (typeof r === 'string' ? r : r.url).replace(/\\.git$/, '').replace(/\\/+$/, '')")"

PREV_TAG="$(git tag --sort=-v:refname | awk -v cur="$CURRENT_TAG" '$0 != cur { print; exit }')"

if [[ -n "$PREV_TAG" ]]; then
  RANGE="${PREV_TAG}..${CURRENT_TAG}"
else
  RANGE="${CURRENT_TAG}"
fi

# Fallback to HEAD if tag does not exist locally yet
if ! git rev-parse --verify "$CURRENT_TAG" >/dev/null 2>&1; then
  if [[ -n "$PREV_TAG" ]]; then
    RANGE="${PREV_TAG}..HEAD"
  else
    RANGE="HEAD"
  fi
fi

mkdir -p "$(dirname "$OUT_FILE")"

node -e '
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");

const [range, currentTag, prevTag, repoUrl, outFile] = process.argv.slice(1);
const raw = execFileSync(
  "git",
  ["log", "--no-merges", "--pretty=format:%H%x1f%h%x1f%s", range],
  { encoding: "utf8" },
).trim();

const groups = {
  feat: { title: "Features", items: [] },
  fix: { title: "Bug Fixes", items: [] },
  style: { title: "UI & Styling", items: [] },
  docs: { title: "Documentation", items: [] },
  chore: { title: "Maintenance & CI", items: [] },
  other: { title: "Other Changes", items: [] },
};

if (raw) {
  for (const line of raw.split("\n")) {
    const [full, short, subject] = line.split("\x1f");
    if (!subject) continue;
    const entry = `- ${subject} ([\`${short}\`](${repoUrl}/commit/${full}))`;
    if (/^feat(\(|!|:)/.test(subject)) groups.feat.items.push(entry);
    else if (/^fix(\(|!|:)/.test(subject)) groups.fix.items.push(entry);
    else if (/^style(\(|!|:)/.test(subject)) groups.style.items.push(entry);
    else if (/^docs(\(|!|:)/.test(subject)) groups.docs.items.push(entry);
    else if (/^(chore|ci|build|refactor|test)(\(|!|:)/.test(subject)) groups.chore.items.push(entry);
    else groups.other.items.push(entry);
  }
}

const lines = [`## What\x27s Changed in ${currentTag}`, ""];
let total = 0;
for (const group of Object.values(groups)) {
  if (group.items.length === 0) continue;
  total += group.items.length;
  lines.push(`### ${group.title}`, ...group.items, "");
}

if (total === 0) {
  lines.push("- Maintenance release.", "");
}

if (prevTag) {
  lines.push(`**Full Changelog**: ${repoUrl}/compare/${prevTag}...${currentTag}`);
}
lines.push(
  "",
  "**Chrome Web Store**: https://chromewebstore.google.com/detail/whatshide/hooppjkiofnpgbmokmcpppihhjdmjlbk/reviews",
  "",
);

fs.writeFileSync(outFile, lines.join("\n"), "utf8");
' "$RANGE" "$CURRENT_TAG" "$PREV_TAG" "$REPO_URL" "$OUT_FILE"

echo "Generated release notes at ${OUT_FILE}"
