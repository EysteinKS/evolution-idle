#!/usr/bin/env bash
# Puts the site's front page, the playable version and the lab on the gh-pages branch, as one ordinary commit.
# Usage: scripts/publish-lab.sh [--front-only]
set -euo pipefail
root=$(git rev-parse --show-toplevel); cd "$root"
work=$(mktemp -d); trap 'git worktree remove --force "$work" 2>/dev/null || true; rm -rf "$work"' EXIT
if git fetch -q origin gh-pages 2>/dev/null; then git worktree add -q -B gh-pages "$work" FETCH_HEAD
else git worktree add -q --detach "$work"; git -C "$work" switch -q --orphan gh-pages; fi
git show HEAD:scripts/site/index.html > "$work/index.html"; touch "$work/.nojekyll"
rm -rf "$work/lab"
if [ "${1:-}" = --front-only ]; then
  sed -i 's|<!--LAB-->.*<!--/LAB-->|<p>The lab opens when its first experiments are ready.</p>|' "$work/index.html"
else
  git archive HEAD lab | tar -x -C "$work" # only what is committed, never half-finished work
  rm -rf "$work"/lab/*/example "$work/lab/package.json" "$work/lab/e9-actions" # only needed for building, or set aside
  find "$work/lab" \( -name '*.md' -not -name SOURCES.md -o -name 'bot.mjs' -o -name 'states.mjs' \) -delete
fi
rm -rf "$work/play"; git archive HEAD play | tar -x -C "$work"
find "$work/play" \( -name '*.md' -o -name '*.mjs' \) -delete
# one name per version for every file, so a browser never mixes old and new ones
stamp() { find "$1" \( -name '*.js' -o -name '*.html' \) -exec sed -i -E "s#((from|import\(|import) ?'\.\.?/[A-Za-z0-9_./-]*\.js)'#\1?v=$2'#g; s#((src|href)=\"[A-Za-z0-9_./-]*\.(js|css))\"#\1?v=$2\"#g; s#'parts\.json'#'parts.json?v=$2'#g" {} +; }
v=$(git log -1 --format=%h HEAD -- play); stamp "$work/play" "$v"
sed -i -E "s#(ui/icon-[0-9]*\.png)\"#\1?v=$v\"#g" "$work/play/index.html" "$work/play/manifest.json"
# these experiments use each other's files, so they share one version
l=$(git log -1 --format=%h HEAD -- lab); for d in e13-guide e15-bodies e16-paper e18-three e19-icons; do if [ -d "$work/lab/$d" ]; then stamp "$work/lab/$d" "$l"; fi; done
git -C "$work" add -A
if git -C "$work" diff --cached --quiet; then echo "Nothing new to publish"; exit 0; fi
git -C "$work" commit -q -m "Publish the site from $(git rev-parse --short HEAD)" -m "${PUBLISH_TRAILER:-}"
git -C "$work" push -q origin gh-pages
echo "Published $(git -C "$work" rev-parse --short HEAD): $(find "$work" -type f -not -path '*/.git*' | wc -l) files"
