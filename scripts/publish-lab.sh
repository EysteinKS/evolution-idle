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
v=$(git log -1 --format=%h HEAD -- play)
find "$work/play" -name '*.js' -exec sed -i -E "s#((from|import\() ?'\./[a-z/]*\.js|from '\.\./[a-z/]*\.js)'#\1?v=$v'#g" {} +
sed -i -E "s#(ui/[a-z]*\.css|ui/main\.js|ui/icon-[0-9]*\.png)\"#\1?v=$v\"#g" "$work/play/index.html" "$work/play/manifest.json"
# the lab's field guide shows the screens in play/: the same names there, or everything would be loaded twice
if [ -d "$work/lab/e13-guide" ]; then
  g=$(git log -1 --format=%h HEAD -- lab/e13-guide)
  find "$work/lab/e13-guide" \( -name '*.js' -o -name '*.html' -o -name '*.css' \) -exec sed -i -E "s#(play/(rules|ui)/[a-z]*\.(js|css))'#\1?v=$v'#g; s#((from|import\() ?'\.\.?/[a-z]*\.js)'#\1?v=$g'#g; s#(ui/(kit|table|pages|tree)\.css|ui/main\.js)\"#\1?v=$g\"#g" {} +
  p16=$(git log -1 --format=%h HEAD -- lab/e16-paper); p19=$(git log -1 --format=%h HEAD -- lab/e19-icons)
  for d in e15-bodies e16-paper e18-three e19-icons; do
    h=$(git log -1 --format=%h HEAD -- "lab/$d")
    [ -d "$work/lab/$d" ] && find "$work/lab/$d" \( -name '*.js' -o -name '*.html' \) -exec sed -i -E "s#(play/rules/[a-z]*\.js)'#\1?v=$v'#g; s#(e13-guide/(ui/)?[a-z]*\.js)'#\1?v=$g'#g; s#(e13-guide/ui/[a-z]*\.css)\"#\1?v=$g\"#g; s#((from|import\() ?'\./[a-z0-9-]*\.js)'#\1?v=$h'#g; s#(e16-paper/[a-z0-9]*\.js)'#\1?v=$p16'#g; s#(e19-icons/[a-z0-9]*\.(js|css))(['\"])#\1?v=$p19\3#g; s#\"(page\.css|icons\.css|main\.js)\"#\"\1?v=$h\"#g; s#'parts\.json'#'parts.json?v=$h'#g" {} +
  done
fi
git -C "$work" add -A
if git -C "$work" diff --cached --quiet; then echo "Nothing new to publish"; exit 0; fi
git -C "$work" commit -q -m "Publish the site from $(git rev-parse --short HEAD)" -m "${PUBLISH_TRAILER:-}"
git -C "$work" push -q origin gh-pages
echo "Published $(git -C "$work" rev-parse --short HEAD): $(find "$work" -type f -not -path '*/.git*' | wc -l) files"
