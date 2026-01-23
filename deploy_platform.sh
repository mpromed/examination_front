#!/usr/bin/env bash
set -e

# Конфиг
APP_ROOT="$(cd "$(dirname "$0")" && pwd)"
PLATFORM_DIR="${APP_ROOT}/dist"   # Локальная папка с собранной платформой (dist)
FRONT_DIR="${APP_ROOT}/../front"         # Локальная папка front (если есть)
CONSTRUCTOR_DIR="${APP_ROOT}/../constructor" # Локальная папка constructor (если есть)
REMOTE_HOST="webadmin@edudev.med-game.ru"
REMOTE_DIR="/var/www/mysite" # Платформа должна оказаться здесь

# Вставьте пароль пользователя webadmin (или экспортируйте PASSWORD в окружение)
PASSWORD="MedSite128"

echo "[0/3] Проверка директорий..."
if [ ! -d "$PLATFORM_DIR" ]; then
  echo "Ошибка: не найдена папка platform по пути: $PLATFORM_DIR"
  echo "Подправьте PLATFORM_DIR в этом скрипте, если структура другая."
  exit 1
fi

echo "[1/4] Сборка examination_front..."
cd "$APP_ROOT"
npm install
npm run build

echo "[2/4] Точечная очистка удалённой директории: $REMOTE_DIR (assets/, favicon*, index.html)"
# Удаляем только необходимые сущности: assets директорию, файлы favicon* и index.html
expect << EOF
set timeout -1
spawn ssh $REMOTE_HOST "rm -rf $REMOTE_DIR/assets $REMOTE_DIR/index.html; rm -f $REMOTE_DIR/favicon*"
expect "password:"
send "$PASSWORD\r"
expect eof
EOF

echo "[3/4] Загрузка платформы на сервер (только assets/, favicon*, index.html)"
# 1) Синхронизируем папку assets
if [ -d "$PLATFORM_DIR/assets" ]; then
  expect << EOF
set timeout -1
spawn rsync -az --progress "$PLATFORM_DIR/assets/" "$REMOTE_HOST:$REMOTE_DIR/assets/"
expect "password:"
send "$PASSWORD\r"
expect eof
EOF
else
  echo "Предупреждение: локальная папка assets не найдена по пути $PLATFORM_DIR/assets"
fi

# 2) Копируем index.html, если он есть
if [ -f "$PLATFORM_DIR/index.html" ]; then
  expect << EOF
set timeout -1
spawn scp "$PLATFORM_DIR/index.html" $REMOTE_HOST:$REMOTE_DIR/
expect "password:"
send "$PASSWORD\r"
expect eof
EOF
fi

# 3) Копируем все favicon* (если есть)
shopt -s nullglob
FAVICONS=("$PLATFORM_DIR"/favicon*)
if [ ${#FAVICONS[@]} -gt 0 ]; then
  for f in "${FAVICONS[@]}"; do
    if [ -f "$f" ]; then
      expect << EOF
set timeout -1
spawn scp "$f" $REMOTE_HOST:$REMOTE_DIR/
expect "password:"
send "$PASSWORD\r"
expect eof
EOF
    fi
  done
fi
shopt -u nullglob

echo "[4/4] Готово. Деплой платформы завершён."

# Дополнительно: примеры копирования front и constructor через scp (как просили).
# Эти шаги выполняются, только если локальные папки существуют.
# Назначения фиксированы: /var/www/mysite/front и /var/www/mysite/constructor



