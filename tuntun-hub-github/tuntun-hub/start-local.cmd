@echo off
setlocal
cd /d "%~dp0"
where npm >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24 and npm first.
  pause
  exit /b 1
)
if not exist "node_modules\.bin\next.cmd" (
  call npm ci
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
echo Open http://127.0.0.1:3013 when ready.
call npm run dev -- -H 127.0.0.1
pause
