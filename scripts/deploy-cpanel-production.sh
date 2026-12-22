#!/bin/bash
# Only this explicit production checkout can publish the curated public build.
set -euo pipefail
repo="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
target='/home/hizakila/public_html'
[[ "$repo" == '/home/hizakila/hizakilabs-production-repo' ]] || { echo 'Not the production checkout; no files deployed.' >&2; exit 1; }
[[ -d "$target" && ! -L "$target" && "$(cd -- "$target" && pwd -P)" == "$target" ]] || { echo 'Production document root missing or resolves through a symlink.' >&2; exit 1; }
command -v node >/dev/null || { echo 'Node unavailable in cPanel deployment environment; no files deployed.' >&2; exit 1; }
command -v rsync >/dev/null || { echo 'rsync unavailable in cPanel deployment environment; no files deployed.' >&2; exit 1; }
cd -- "$repo"
node scripts/build-production-site.js
# No --delete: preserve hosting configuration, certificate challenges and other files.
rsync -rz --delay-updates -- build/afeeshost-production/ "$target/"
echo 'Production public files copied. Verify the live site and contact delivery.'
