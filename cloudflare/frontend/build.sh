#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
bash cloudflare/frontend/export.sh
pnpm --dir cloudflare/frontend run build
assets=cloudflare/frontend/.cloudflare/output/v1/workers/default/assets
for file in index.html 404.html api/search-index.json site-revision.txt; do
  cmp "out/$file" "$assets/$file"
done
