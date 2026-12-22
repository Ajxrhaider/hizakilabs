#!/bin/bash
# Build from checked-in assets without installing dependencies, then publish staging only.
set -euo pipefail
repo="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
target='/home/hizakila/test-site'
[[ -d "$target" && ! -L "$target" && "$(cd -- "$target" && pwd -P)" == "$target" ]] || { echo 'Test document root is missing or resolves through a symlink.' >&2; exit 1; }
command -v node >/dev/null || { echo 'Node is unavailable to the cPanel deployment environment; no files were deployed.' >&2; exit 1; }
command -v rsync >/dev/null || { echo 'rsync is unavailable to the cPanel deployment environment; no files were deployed.' >&2; exit 1; }
cd -- "$repo"
node scripts/build-test-site.js
# Never delete unrelated or previously deployed files, including challenge paths.
rsync -rz --delay-updates -- build/afeeshost-test/ "$target/"
echo 'Test-site files copied. Check the site and cPanel deployment status.'
