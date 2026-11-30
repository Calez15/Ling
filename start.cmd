@echo off
chcp 65001 >nul
cd /d "%~dp0"
start "LING" powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
timeout /t 2 /nobreak >nul
start "" "http://localhost:4173/"
