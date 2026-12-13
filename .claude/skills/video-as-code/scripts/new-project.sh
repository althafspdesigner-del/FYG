#!/usr/bin/env bash
# Create a video project from the skill's starter and make sure it renders.
#   bash <skill-dir>/scripts/new-project.sh <target-dir>
set -euo pipefail

target="${1:?Usage: new-project.sh <target-dir>}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [ -e "$target" ] && [ -n "$(ls -A "$target" 2>/dev/null)" ]; then
  echo "Refusing to overwrite: $target exists and is not empty." >&2
  exit 1
fi

mkdir -p "$target"
# Copy the starter without anything a previous run left behind.
tar -C "$here/assets/template" --exclude=node_modules --exclude=out --exclude=.qc --exclude=.whisper -cf - . | tar -C "$target" -xf -

cd "$target"
npm install --no-audit --no-fund
npm run -s sfx
npm run -s typecheck
# Proves the whole chain (bundler, browser, fonts) before any real work starts.
npm run -s sheet -- Explainer --count 6 >/dev/null
echo
echo "Ready: $target"
echo "Starter check passed (.qc/Explainer/sheet.png). Videos: Explainer, ProductDemo, TalkingHead, Montage."
