#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
revision=$(bash revision.sh)
[[ "$(cat .cloudflare/output/v1/workers/default/assets/site-revision.txt)" == "$revision" ]]
pnpm exec cf deploy --prebuilt --message "frontend $revision"
