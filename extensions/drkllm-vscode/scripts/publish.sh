#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "[1/4] Typechecking..."
npm run check

echo "[2/4] Bundling extension..."
npm run build

echo "[3/4] Packaging .vsix..."
npx --yes @vscode/vsce package --no-dependencies

VSIX="$(ls -t ./*.vsix | head -n 1)"
echo "Built: $VSIX"

if [[ "${1:-}" == "--publish" ]]; then
  echo "[4/4] Publishing to VS Code Marketplace & Open VSX..."
  if [[ -n "${VSCE_PAT:-}" ]]; then
    npx --yes @vscode/vsce publish --no-dependencies -p "$VSCE_PAT"
  else
    echo "Skipped VS Code Marketplace (set VSCE_PAT to publish)."
  fi
  if [[ -n "${OVSX_PAT:-}" ]]; then
    npx --yes ovsx publish "$VSIX" -p "$OVSX_PAT"
  else
    echo "Skipped Open VSX (set OVSX_PAT to publish)."
  fi
else
  echo "[4/4] Done! Run with --publish (with VSCE_PAT and/or OVSX_PAT set) to publish live."
fi
