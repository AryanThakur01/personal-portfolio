#!/usr/bin/env bash
# Rebuilds web/src/assets/resume.pdf from Aryan_Thakur_CV.yaml with RenderCV v1.
# Needs `uv` (brew install uv). RenderCV ships its own TinyTeX, so no LaTeX install is required.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT

uvx --quiet --python 3.12 --from 'rendercv[full]==1.18' rendercv render \
  "$here/Aryan_Thakur_CV.yaml" \
  --output-folder-name "$out" \
  --dont-generate-markdown --dont-generate-html --dont-generate-png

cp "$out/Aryan_Thakur_CV.pdf" "$here/../src/assets/resume.pdf"
echo "Updated web/src/assets/resume.pdf"
