@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 20 or 22 LTS from https://nodejs.org/ first.
 pause
 exit /b 1
)
if not exist node_modules\.bin\vite.cmd (
 call npm ci
 if errorlevel 1 (
  echo Dependency installation failed. Check the internet connection.
  pause
  exit /b 1
 )
)
call npm run dev -- --open
pause
