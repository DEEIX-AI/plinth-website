#!/usr/bin/env bash
# Run on a fresh extraction of the upstream source linked in ../SOURCE.txt.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd -P)"
src="${1:?Provide a fresh extraction of the Plinth source archive}"
dest="$(cd "$here/.." && pwd -P)"
cd "$src"
if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Use an extracted archive to avoid modifying a development checkout." >&2
  exit 1
fi
git apply --check "$here/constructor.patch"
git apply "$here/constructor.patch"
cp "$here/site_demo.rs" crates/plinth-web/src/
unzip -q "$here/examples.zip" -d crates/plinth-web/src/examples
bash release/web/build.sh --out-dir "$PWD/target/website"
cp target/website/plinth_web{.js,.d.ts,_bg.wasm,_bg.wasm.d.ts} "$dest/"
