#!/usr/bin/env bash
# Выкладка собранного фронта по FTP.
#
#   cp deploy.env.example deploy.env   # заполнить доступы (в git не попадает)
#   ./deploy-ftp.sh                    # сборка + заливка + проверка
#   ./deploy-ftp.sh --no-build         # залить уже собранный dist
#
# Почему не FileZilla: она молча пропускает часть файлов и рвётся на 421.
# Здесь после заливки идёт проверка — index.html и все ассеты должны
# отдаваться сервером, иначе скрипт падает с ненулевым кодом.

set -euo pipefail

APP_ROOT="$(cd "$(dirname "$0")" && pwd)"
ENV_FILE="$APP_ROOT/deploy.env"
DIST="$APP_ROOT/dist"

[ -f "$ENV_FILE" ] || { echo "Нет $ENV_FILE — скопируйте deploy.env.example и заполните."; exit 1; }
set -a; source "$ENV_FILE"; set +a

: "${FTP_HOST:?не задан FTP_HOST}"
: "${FTP_USER:?не задан FTP_USER}"
: "${FTP_PASSWORD:?не задан FTP_PASSWORD}"
FTP_DIR="${FTP_DIR:-/}"
FTP_PORT="${FTP_PORT:-21}"
FTP_TLS="${FTP_TLS:-0}"
CHECK_URL="${CHECK_URL:-}"

if [ "${1:-}" != "--no-build" ]; then
  echo "[1/3] Сборка"
  cd "$APP_ROOT"
  npm run build
fi
[ -d "$DIST" ] || { echo "Нет $DIST — сначала соберите проект"; exit 1; }

echo "[2/3] Заливка на $FTP_HOST$FTP_DIR"
if command -v lftp >/dev/null 2>&1; then
  # mirror -R переносит только изменившееся и удаляет лишние ассеты старой сборки
  lftp -u "$FTP_USER","$FTP_PASSWORD" -p "$FTP_PORT" \
    -e "set ssl:verify-certificate no; set ftp:ssl-force $([ "$FTP_TLS" = "1" ] && echo true || echo false); \
        mirror -R --delete --verbose --parallel=4 '$DIST' '$FTP_DIR'; bye" \
    "$FTP_HOST"
else
  # запасной путь без lftp: curl умеет заливать по одному файлу
  echo "  lftp не установлен, заливаю curl'ом (медленнее)"
  proto=$([ "$FTP_TLS" = "1" ] && echo ftps || echo ftp)
  cd "$DIST"
  find . -type f | while read -r f; do
    rel="${f#./}"
    curl -s --ftp-create-dirs -T "$f" \
      "$proto://$FTP_HOST:$FTP_PORT$FTP_DIR/$rel" -u "$FTP_USER:$FTP_PASSWORD" \
      || { echo "  не залился: $rel"; exit 1; }
    echo "  ✓ $rel"
  done
fi

echo "[3/3] Проверка"
if [ -z "$CHECK_URL" ]; then
  echo "  CHECK_URL не задан в deploy.env — пропускаю проверку по HTTP"
  exit 0
fi
code=$(curl -s -o /tmp/deploy_index.html -w "%{http_code}" "$CHECK_URL")
[ "$code" = "200" ] || { echo "  index.html отдаётся с кодом $code"; exit 1; }
missing=0
for asset in $(grep -o 'assets/[^"]*\.\(js\|css\)' /tmp/deploy_index.html | sort -u); do
  c=$(curl -s -o /dev/null -w "%{http_code}" "${CHECK_URL%/}/$asset")
  [ "$c" = "200" ] || { echo "  не отдаётся: $asset ($c)"; missing=$((missing+1)); }
done
[ "$missing" = "0" ] || { echo "Выкладка неполная: $missing файлов недоступны"; exit 1; }
echo "Готово: $CHECK_URL отвечает 200, все ассеты на месте"
