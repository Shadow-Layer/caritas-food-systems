#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
for f in README.md docs/CDFSP-IMPL-001-Implementation-Baseline.md docs/adr/0001-pilot-stack.md docs/adr/0002-sha-reuse.md; do
  test -s "$f" || { printf 'Missing or empty: %s\n' "$f" >&2; exit 1; }
done
for d in app components lib/domain lib/policy lib/db lib/integrations db/migrations db/seeds tests/unit tests/integration tests/e2e infra; do
  test -d "$d" || { printf 'Missing planned directory: %s\n' "$d" >&2; exit 1; }
done
printf 'Repository foundation checks passed.\n'
