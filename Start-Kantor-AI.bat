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
cd /d "%~dp0server"
if errorlevel 1 (
    echo ERROR: Folder "%~dp0server" tidak ditemukan!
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

if not exist "node_modules" (
    echo [2.5/3] Menginstall dependensi server...
    call npm install
    if errorlevel 1 (
        echo ERROR: Gagal menginstall dependensi server!
        pause
        exit /b 1
    )
)

if exist "%LOCALAPPDATA%\agy\bin\agy.exe" (
    set "PATH=%LOCALAPPDATA%\agy\bin;%PATH%"
)

echo [3/3] Menjalankan server di background (hidden) pada http://localhost:4100/kerja ...
powershell -NoProfile -WindowStyle Hidden -Command "Start-Process -FilePath 'node' -ArgumentList 'src\index.js' -WorkingDirectory '%CD%' -WindowStyle Hidden -RedirectStandardOutput '%CD%\server.log' -RedirectStandardError '%CD%\server.err.log'"
exit /b 0
