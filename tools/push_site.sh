#!/usr/bin/env bash
# Push the portfolio (this folder only) to github.com/savannah-io/julien-portfolio, which Vercel deploys from.
# That repo is PUBLIC. The jobs repo stays private: this copies the tracked portfolio files into a scratch clone,
# plus the site media (public/work, public/stock, src/assets/*.svg), which the private repo's media rule keeps out of git.
# .env is never copied from here; the public repo's existing copy only holds the contact form key the browser bundle ships anyway.
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
git clone -q https://github.com/savannah-io/julien-portfolio.git "$TMP"
LIST="$(mktemp)"
git -C "$HERE" ls-files . > "$LIST"
(cd "$HERE" && ls public/work/* public/stock/* src/assets/*.svg 2>/dev/null) >> "$LIST"
rsync -a --files-from="$LIST" "$HERE/" "$TMP/"
# files that left this folder leave the public repo too
(cd "$TMP" && git ls-files | grep -vxF -f "$LIST" | grep -vx '.env' | while read -r f; do git rm -q "$f"; done)
rm "$LIST"
(cd "$TMP" && npm ci --no-audit --no-fund --loglevel=error && npm run build >/dev/null) || { echo "build failed, nothing pushed: $TMP"; exit 1; }
cd "$TMP" && git add -A -f public/work public/stock src/assets && git add -A && (git -c user.name=julien -c user.email=j.cmcclanahan1@gmail.com commit -q -m "${1:-Update site}" && git pull -q --rebase && git push -q origin main && echo "pushed: ${1:-Update site}") || echo "nothing to push"
rm -rf "$TMP"
