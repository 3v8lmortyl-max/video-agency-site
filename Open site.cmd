@echo off
title Video agency site - http://localhost:5173
cd /d "%~dp0"

where python >nul 2>nul
if errorlevel 1 (
  echo Python was not found. Install it from https://www.python.org/downloads/ and try again.
  pause
  exit /b 1
)

echo.
echo   The site is running at  http://localhost:5173
echo   Your browser will open in a moment.
echo   Close this window to stop the site.
echo.

start "" /b powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 1; Start-Process 'http://localhost:5173'"
python tools\serve.py 5173

echo.
echo The site stopped.
pause
