#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
revision=$(bash cloudflare/frontend/revision.sh)
[[ "$(node -v)" == v22.18.0 ]]
pnpm install --frozen-lockfile
pnpm --dir cloudflare/frontend install --frozen-lockfile
if [[ "$(uname)" == Linux ]]; then
  CHROME_PATH=$(cd cloudflare/frontend && node --input-type=module -e 'import chromium from "@sparticuz/chromium"; console.log(await chromium.executablePath())')
  export CHROME_PATH
  "$CHROME_PATH" --version
fi
pnpm run verify
printf '%s\n' "$revision" > out/site-revision.txt
