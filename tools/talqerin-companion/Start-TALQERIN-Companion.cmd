@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js topilmadi. Node.js 22.23.4+, 24.22.1+ yoki 26.12.1+ o'rnating.
  pause
  exit /b 1
)

echo TALQERIN Local Companion ishga tushmoqda...
node server.mjs
if errorlevel 1 (
  echo Companion xato bilan to'xtadi.
  pause
)
