#!/usr/bin/env bash
# A branch-only Workers Builds request can leave WORKERS_CI_COMMIT_SHA empty.
set -euo pipefail
[[ "${WORKERS_CI_BRANCH:-}" == main ]] || { echo "Expected main" >&2; exit 1; }
revision=$(git rev-parse --verify HEAD)
[[ "$revision" =~ ^[0-9a-f]{40}$ && "${WORKERS_CI_COMMIT_SHA:-$revision}" == "$revision" ]] ||
  { echo "Checkout does not match the requested revision" >&2; exit 1; }
printf '%s\n' "$revision"
