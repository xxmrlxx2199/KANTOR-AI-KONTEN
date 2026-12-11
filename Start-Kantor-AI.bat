@echo off
setlocal
title Kantor AI - Server (Port 4100)
echo ============================================
echo   KANTOR AI - 3D Virtual Agent Office
echo ============================================
echo.

echo [1/3] Mengecek proses lama di port 4100...
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 4100 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"

echo [2/3] Masuk ke folder server...
cd /d "C:\Kantor AI\server"
if errorlevel 1 (
    echo ERROR: Folder C:\Kantor AI\server tidak ditemukan!
    pause
    exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
    if exist "C:\Program Files\nodejs\node.exe" (
        set "PATH=C:\Program Files\nodejs;%PATH%"
    ) else (
        echo ERROR: Node.js tidak ditemukan di PATH!
        pause
        exit /b 1
    )
)

if exist "%LOCALAPPDATA%\agy\bin\agy.exe" (
    set "PATH=%LOCALAPPDATA%\agy\bin;%PATH%"
)

echo [3/3] Menjalankan server di http://localhost:4100/kerja ...
echo (Tekan Ctrl+C untuk mematikan server)
echo.
node src\index.js

echo.
echo Server berhenti (exit code: %ERRORLEVEL%).
pause
