# Инструкция по деплою платформы examination_front

## Требования
- Windows 10/11 с PowerShell 5.0+
- SSH/SCP установлены (OpenSSH Client или Git Bash)
- Сборка проекта (`npm run build` успешна)

## Установка OpenSSH (если нужна)

### Вариант 1: Встроенный OpenSSH в Windows (Windows 10 1809+)
```powershell
# Запустите PowerShell как администратор:
Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0
```

### Вариант 2: Git Bash (если у вас установлен Git)
```powershell
# SSH будет доступен через Git Bash
```

## Быстрый старт

### 1️⃣ Откройте PowerShell в папке проекта
```powershell
cd C:\Users\123\Documents\mPro\examination_front
```

### 2️⃣ Разрешите выполнение скриптов (если нужно)
```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force
```

### 3️⃣ Запустите скрипт деплоя
```powershell
.\deploy_platform.ps1
```

## Логирование и отладка

Скрипт создаёт лог-файл: `deploy_YYYYMMDD_HHMMSS.log`

Примеры вывода:
```
[2026-06-10 21:45:33] [INFO] Starting deployment process...
[2026-06-10 21:45:33] [INFO] APP_ROOT: C:\Users\123\Documents\mPro\examination_front
[2026-06-10 21:45:33] [INFO] [0/4] Checking directories...
[2026-06-10 21:45:33] [SUCCESS] [0/4] Platform directory found
[2026-06-10 21:45:34] [INFO] [1/4] Building examination_front...
[2026-06-10 21:45:34] [INFO] Running: npm install
  npm install: added 123 packages
[2026-06-10 21:45:45] [SUCCESS] npm build completed
[2026-06-10 21:45:50] [SUCCESS] DEPLOYMENT COMPLETED SUCCESSFULLY!
```

## Проверка лога

Если произойдёт ошибка, откройте лог-файл:
```powershell
# Показать последние 50 строк лога
Get-Content "deploy_*.log" -Tail 50
```

## Если скрипт не работает

### ❌ Ошибка: "Execution of scripts is disabled"
```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope CurrentUser
```

### ❌ Ошибка: "ssh: command not found"
- Установите OpenSSH Client (см. выше)
- Или используйте Git Bash вместо PowerShell

### ❌ Ошибка: "npm: command not found"
- Проверьте путь Node.js в переменной PATH
- Перезагрузите PowerShell
- Или используйте `npm.cmd` явно

### ❌ Ошибка: "dist folder not found"
- Сначала выполните: `npm run build`
- Убедитесь, что нет ошибок в консоли сборки

### ❌ Ошибка SSH: "Permission denied (publickey)"
- Убедитесь, что SSH ключ добавлен на сервер:
  ```bash
  ssh-copy-id -i ~/.ssh/id_rsa webadmin@edudev.med-game.ru
  ```
- Или установите пароль SSH перед деплоем

## Ручной деплой (если скрипт не помогает)

```powershell
# 1. Собрать проект
npm install
npm run build

# 2. Очистить удалённую директорию
ssh webadmin@edudev.med-game.ru "rm -rf /var/www/mysite/assets /var/www/mysite/index.html"

# 3. Загрузить файлы
scp -r dist/assets webadmin@edudev.med-game.ru:/var/www/mysite/
scp dist/index.html webadmin@edudev.med-game.ru:/var/www/mysite/
```

## Проверка после деплоя

```bash
# На серверу проверьте файлы:
ssh webadmin@edudev.med-game.ru
  ls -la /var/www/mysite/
  ls -la /var/www/mysite/assets/
  head /var/www/mysite/index.html
```

## Настройка деплоя (если адреса другие)

Отредактируйте в `deploy_platform.ps1`:
```powershell
$REMOTE_HOST = "вашпользователь@вашсервер.com"  # Измените хост
$REMOTE_DIR = "/путь/на/сервере"                # Измените папку
$PASSWORD = "ВашПароль"                         # Измените пароль (или используйте SSH ключи)
```

## Быстрая проверка перед деплоем

```powershell
# 1. Проверить SSH подключение
ssh webadmin@edudev.med-game.ru "echo 'SSH works!'"

# 2. Проверить сборку
npm run build

# 3. Проверить файлы в dist
ls dist/
```

---
**Контакт поддержки:** support@med-game.ru  
**Логирование:** Все ошибки сохраняются в `deploy_*.log`
