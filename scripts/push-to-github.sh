#!/usr/bin/env bash
# Publish this repository to GitHub.
#
# Use this when the connected GitHub integration cannot create the remote
# repository for you. Create the empty repository first (no README, no licence,
# no .gitignore) at https://github.com/new, then run this script.
#
# Usage:
#   bash scripts/push-to-github.sh <owner> <repository> [remote-name]
#
# Example:
#   bash scripts/push-to-github.sh Shadow-Layer caritas-food-systems

set -euo pipefail

owner="${1:-}"
repo="${2:-}"
remote="${3:-origin}"

if [ -z "$owner" ] || [ -z "$repo" ]; then
  printf 'Usage: bash scripts/push-to-github.sh <owner> <repository> [remote-name]\n' >&2
  printf 'Example: bash scripts/push-to-github.sh Shadow-Layer caritas-food-systems\n' >&2
  exit 2
fi

cd "$(dirname "$0")/.."

if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  printf 'Not a Git repository. Run this from the caritas-food-systems project.\n' >&2
  exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
  printf 'Working tree has uncommitted changes. Commit or stash them first.\n' >&2
  exit 1
fi

url="https://github.com/${owner}/${repo}.git"

if git remote get-url "$remote" >/dev/null 2>&1; then
  printf 'Remote "%s" already exists:\n  %s\n' "$remote" "$(git remote get-url "$remote")" >&2
  printf 'Refusing to overwrite it. Use a different remote name or update it manually.\n' >&2
  exit 1
fi

printf 'Adding remote "%s" -> %s\n' "$remote" "$url"
git remote add "$remote" "$url"

printf 'Pushing main to %s...\n' "$url"
git push -u "$remote" main

printf '\nDone. Repository: https://github.com/%s/%s\n' "$owner" "$repo"
printf 'Confirm visibility, description and branch protection in the repository settings.\n'
