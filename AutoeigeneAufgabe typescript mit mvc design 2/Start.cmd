@echo off
cd /d "%~dp0"
set "url=http://127.0.0.1:4273/"
curl.exe -fsS "%url%api/fahrzeuge" -o NUL 2>nul
if errorlevel 1 (
  start "Fahrzeugserver 4273 - offen lassen" cmd /k node server.ts
  curl.exe --retry 5 --retry-connrefused --retry-delay 1 -fsS "%url%api/fahrzeuge" -o NUL 2>nul
  if errorlevel 1 (
    echo Server konnte nicht gestartet werden. Bitte das Serverfenster pruefen.
    pause
    exit /b 1
  )
)
start "" "%url%"
