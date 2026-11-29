@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo O Node.js nao esta instalado. Baixe em https://nodejs.org ^(versao LTS^) e tente de novo. & pause & exit /b)
node painel.js
pause
