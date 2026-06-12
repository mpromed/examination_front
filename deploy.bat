@echo off
setlocal
echo.
echo ======================================
echo   Deployment Script - examination_front
echo ======================================
echo.

set SCRIPT_DIR=%~dp0
set LOG=%SCRIPT_DIR%deploy_last.log

echo [1/4] Building...
cd /d "%SCRIPT_DIR%"
call npm install --prefer-offline >"%LOG%" 2>&1
if %errorlevel% neq 0 ( echo [ERROR] npm install failed & type "%LOG%" & pause & exit /b 1 )

call npm run build >>"%LOG%" 2>&1
if %errorlevel% neq 0 ( echo [ERROR] Build failed & type "%LOG%" & pause & exit /b 1 )
echo       Build OK

echo [2/4] Archiving dist/...
if exist "%SCRIPT_DIR%dist_deploy.tar.gz" del "%SCRIPT_DIR%dist_deploy.tar.gz"
tar -czf "%SCRIPT_DIR%dist_deploy.tar.gz" -C "%SCRIPT_DIR%dist" .
if %errorlevel% neq 0 ( echo [ERROR] tar failed & pause & exit /b 1 )
echo       Archive ready

echo [3/4] Uploading to edudev.med-game.ru...
scp -o StrictHostKeyChecking=no -o ConnectTimeout=60 "%SCRIPT_DIR%dist_deploy.tar.gz" webadmin@edudev.med-game.ru:/tmp/dist_deploy.tar.gz
if %errorlevel% neq 0 ( echo [ERROR] Upload failed & pause & exit /b 1 )
echo       Upload done

echo [4/4] Extracting on server...
ssh -o StrictHostKeyChecking=no webadmin@edudev.med-game.ru "cd /var/www/mysite && rm -rf assets index.html favicon* && tar -xzf /tmp/dist_deploy.tar.gz && rm -f /tmp/dist_deploy.tar.gz && echo OK"
if %errorlevel% neq 0 ( echo [ERROR] Remote extraction failed & pause & exit /b 1 )

del "%SCRIPT_DIR%dist_deploy.tar.gz" 2>/dev/null
echo.
echo [SUCCESS] Deployed: https://edudev.med-game.ru/
echo.
pause
