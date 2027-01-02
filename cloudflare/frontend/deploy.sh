#!/usr/bin/env bash
set -euo pipefail
# The old static Worker is retained for rollback only.
if [[ "${PLINTH_LEGACY_DEPLOY:-}" != 1 ]]; then
  echo "Standalone deployment is disabled."
  exit 0
fi
cd "$(dirname "$0")"
revision=$(bash revision.sh)
[[ "$(cat .cloudflare/output/v1/workers/default/assets/site-revision.txt)" == "$revision" ]]
pnpm exec cf deploy --prebuilt --message "frontend $revision"
