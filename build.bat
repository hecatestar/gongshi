@echo off
setlocal
cd /d %~dp0

if not exist node_modules (
  echo Installing dependencies...
  npm install
  if errorlevel 1 (
    echo npm install failed.
    pause
    exit /b 1
  )
)

echo Building EXE...
npm run build:exe
if errorlevel 1 (
  echo Build failed.
  pause
  exit /b 1
)

if not exist dist (
  mkdir dist
)

if exist .env (
  copy /y .env dist\.env >nul
)

echo Done. EXE is at dist\math-formula-extractor.exe
pause
endlocal
