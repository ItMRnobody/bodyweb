@echo off
title BODYCAM // Offline Launcher
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found in PATH. Install Node.js LTS first.
  pause
  exit /b 1
)
node serve.mjs
if errorlevel 1 (
  echo.
  echo Server exited with an error.
  pause
)
