#!/usr/bin/env bash
# Push the portfolio (this folder only) to github.com/savannah-io/julien-portfolio, which Cloudflare Pages deploys from.
# The jobs repo stays private; this copies the tracked portfolio files into a scratch clone and commits them there.
set -e
HERE="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
git clone -q https://github.com/savannah-io/julien-portfolio.git "$TMP"
git -C "$HERE/../.." ls-files julien/portfolio | sed 's|julien/portfolio/||' > "$TMP/.files"
rsync -a --delete --files-from="$TMP/.files" --exclude .git "$HERE/" "$TMP/"
rm "$TMP/.files"
cd "$TMP" && git add -A && (git -c user.name=julien -c user.email=j.cmcclanahan1@gmail.com commit -q -m "${1:-Update site}" && git push -q origin main && echo "pushed: ${1:-Update site}") || echo "nothing to push"
rm -rf "$TMP"
