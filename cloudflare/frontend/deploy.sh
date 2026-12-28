#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
[[ "$WORKERS_CI_BRANCH" == main && "$WORKERS_CI_COMMIT_SHA" =~ ^[0-9a-f]{40}$ ]]
[[ "$(cat .cloudflare/output/v1/workers/default/assets/site-revision.txt)" == "$WORKERS_CI_COMMIT_SHA" ]]
pnpm exec cf deploy --prebuilt --message "frontend $WORKERS_CI_COMMIT_SHA"
