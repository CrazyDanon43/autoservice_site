#!/usr/bin/env bash
# Замер суммарного gzip-размера JS-бандла по этапам через git worktree.
# Запуск из корня проекта: bash scripts/measure-stages.sh
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
git worktree prune
rm -rf .metrics-tmp
mkdir -p .metrics-tmp

for item in "stage1 0df584b" "stage2 18a7c86" "stage3 8d2a2c2" "stage4 9796ff4" "stage5 7a37ef3"; do
  name=${item% *}
  commit=${item#* }
  wt=".metrics-tmp/$name"
  rm -rf "$wt"
  if ! git worktree add -q "$wt" "$commit" 2>/dev/null; then
    echo "$name|WORKTREE_FAIL"
    continue
  fi
  ln -s "$PWD/frontend/node_modules" "$wt/frontend/node_modules" 2>/dev/null
  if (cd "$wt/frontend" && ./node_modules/.bin/vite build >/dev/null 2>&1); then
    raw=0
    gz=0
    for f in "$wt"/frontend/dist/assets/*.js; do
      [ -f "$f" ] || continue
      raw=$((raw + $(wc -c < "$f")))
      gz=$((gz + $(gzip -c "$f" | wc -c)))
    done
    mainf=$(ls "$wt"/frontend/dist/assets/index-*.js 2>/dev/null | head -1)
    mainraw=0
    maingz=0
    if [ -n "$mainf" ]; then
      mainraw=$(wc -c < "$mainf")
      maingz=$(gzip -c "$mainf" | wc -c)
    fi
    echo "$name|raw=$raw|gzip=$gz|main_raw=$mainraw|main_gzip=$maingz"
  else
    echo "$name|BUILD_FAIL"
  fi
  git worktree remove --force "$wt" >/dev/null 2>&1
done
rm -rf .metrics-tmp
git worktree prune
echo "Готово. Для текущей версии: node scripts/bundle-size.mjs"
