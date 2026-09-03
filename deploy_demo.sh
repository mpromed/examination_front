#!/usr/bin/env bash
# Выкатка демо-стенда на averjahn.github.io/edu-platform-demo
#
# Осторожность здесь не паранойя: однажды rsync с --delete отработал не в том
# каталоге и снёс рабочее дерево. Поэтому каталог выкатки всегда создаётся
# заново, а перед удалением чего-либо проверяется, что это действительно
# нужный репозиторий.
set -euo pipefail

REPO_SSH="git@github.com:Averjahn/edu-platform-demo.git"
REPO_MARK="Averjahn/edu-platform-demo"
SRC="$(cd "$(dirname "$0")" && pwd)"
WORK="/tmp/edu-platform-demo-deploy"

[ -d "$SRC/dist-demo" ] || { echo "нет $SRC/dist-demo — сначала npm run build:demo"; exit 1; }
[ -f "$SRC/dist-demo/index.html" ] || { echo "в dist-demo нет index.html"; exit 1; }

rm -rf "$WORK"
git clone --depth 1 -q "$REPO_SSH" "$WORK"

# Проверка личности каталога: rsync --delete поедет только по правильному адресу.
cd "$WORK"
git remote get-url origin | grep -q "$REPO_MARK" || { echo "каталог $WORK — не тот репозиторий"; exit 1; }

rsync -a --delete --exclude '.git' "$SRC/dist-demo/" "$WORK/"

if git diff --quiet && git diff --cached --quiet && [ -z "$(git status --porcelain)" ]; then
  echo "изменений нет, выкатывать нечего"
  exit 0
fi

git add -A
git commit -q -m "${1:-Обновление демо-стенда}"
git push -q origin HEAD

echo "выкачено: $(git log --oneline -1)"
echo "бандл:    $(ls assets/index-*.js | head -1)"
