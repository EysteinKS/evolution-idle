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
  find "$work/lab" \( -name '*.md' -o -name 'bot.mjs' \) -delete
fi
rm -rf "$work/play"; git archive HEAD play | tar -x -C "$work"
find "$work/play" \( -name '*.md' -o -name '*.mjs' \) -delete
# one name per version for every file, so a browser never mixes old and new ones
v=$(git log -1 --format=%h HEAD -- play)
find "$work/play" -name '*.js' -exec sed -i -E "s#((from|import\() ?'\./[a-z/]*\.js|from '\.\./[a-z/]*\.js)'#\1?v=$v'#g" {} +
sed -i -E "s#(ui/(style|tree)\.css|ui/main\.js)\"#\1?v=$v\"#g" "$work/play/index.html"
git -C "$work" add -A
if git -C "$work" diff --cached --quiet; then echo "Nothing new to publish"; exit 0; fi
git -C "$work" commit -q -m "Publish the site from $(git rev-parse --short HEAD)" -m "${PUBLISH_TRAILER:-}"
git -C "$work" push -q origin gh-pages
echo "Published $(git -C "$work" rev-parse --short HEAD): $(find "$work" -type f -not -path '*/.git*' | wc -l) files"
