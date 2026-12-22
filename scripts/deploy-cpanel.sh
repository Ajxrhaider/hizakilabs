#!/bin/bash
# Only these two cPanel checkouts can select a target; unknown paths fail closed.
set -euo pipefail
repo="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)"
case "$repo" in
  /home/hizakila/hizakilabs-reporepositories/hizakilabs)
    exec /bin/bash "$repo/scripts/deploy-cpanel-test.sh"
    ;;
  /home/hizakila/hizakilabs-production-repo)
    exec /bin/bash "$repo/scripts/deploy-cpanel-production.sh"
    ;;
  *)
    echo 'Unrecognized cPanel checkout; no files were deployed.' >&2
    exit 1
    ;;
esac
