#!/usr/bin/env bash
# Build the site and publish it to GitHub Pages (the gh-pages branch).
# Usage: npm run deploy
set -euo pipefail

OWNER="rajputsoru1234-code"
REPO="$OWNER.github.io"

if [ "$(gh api user --jq .login)" != "$OWNER" ]; then
  echo "Signed in to GitHub as a different account. Run:  gh auth switch --user $OWNER" >&2
  exit 1
fi

cd "$(dirname "$0")/.."
npm run build

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
cp -R dist/. "$TMP"/
touch "$TMP/.nojekyll"
cd "$TMP"
git init -q -b gh-pages
git config user.name "$(git -C "$OLDPWD" config user.name)"
git config user.email "$(git -C "$OLDPWD" config user.email)"
git add -A
git commit -q -m "Deploy site"
git push -q -f "https://github.com/$OWNER/$REPO.git" gh-pages
echo "Published. Live in about a minute: https://$REPO/"
