@echo off
chcp 65001 >nul
title Mahalle Ligi
cd /d "%~dp0"
where node >nul 2>nul && goto ac
echo Node.js bulunamadı. https://nodejs.org adresinden kur, sonra bu dosyaya yeniden çift tıkla.
pause
exit /b 1
:ac
node araclar\sunucu.mjs
pause
