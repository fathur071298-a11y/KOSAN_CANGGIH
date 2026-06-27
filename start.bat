@echo off
title Kos Canggih - Development Mode
color 0A
setlocal enabledelayedexpansion

echo ========================================
echo    KOS CANGGIH - Development Mode
echo    SaaS Manajemen Kos Modern
echo ========================================
echo.

:: ---------- Check Prerequisites ----------

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js tidak ditemukan. Install dari https://nodejs.org
    pause
    exit /b 1
)
for /f "tokens=1,2 delims=v." %%a in ('node -v') do set NODE_VER=%%b
echo [OK] Node.js v%NODE_VER%

where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] npm tidak ditemukan.
    pause
    exit /b 1
)
echo [OK] npm

echo.

:: ---------- Backend Setup ----------

if not exist "backend\node_modules" (
    echo [INFO] Install dependencies backend...
    pushd backend
    call npm install
    if %errorlevel% neq 0 (
        popd
        echo [ERROR] Gagal install backend.
        pause
        exit /b 1
    )
    popd
    echo [OK] Dependencies backend terinstall
) else (
    echo [OK] Dependencies backend sudah terinstall
)

if not exist "backend\node_modules\.prisma\client" (
    echo [INFO] Generate Prisma client...
    pushd backend
    call npx prisma generate
    if %errorlevel% neq 0 (
        popd
        echo [ERROR] Prisma generate gagal.
        pause
        exit /b 1
    )
    popd
    echo [OK] Prisma client siap
) else (
    echo [OK] Prisma client sudah siap
)

echo [INFO] Menyiapkan database (SQLite)...
pushd backend
call npx prisma db push --skip-generate
popd
echo [OK] Database siap

if not exist "backend\.seed-done" (
    echo [INFO] Seed database...
    pushd backend
    call npx ts-node prisma/seed.ts
    if !errorlevel! equ 0 (
        echo done > .seed-done
        popd
        echo [OK] Seed selesai
    ) else (
        popd
        echo [WARN] Seed gagal — mungkin data sudah ada.
    )
) else (
    echo [OK] Database sudah di-seed
)

echo.

:: ---------- Frontend Setup ----------

if not exist "frontend\node_modules" (
    echo [INFO] Install dependencies frontend...
    pushd frontend
    call npm install
    if %errorlevel% neq 0 (
        popd
        echo [ERROR] Gagal install frontend.
        pause
        exit /b 1
    )
    popd
    echo [OK] Dependencies frontend terinstall
) else (
    echo [OK] Dependencies frontend sudah terinstall
)

echo.
echo ========================================
echo    Memulai aplikasi...
echo ========================================
echo   Backend  : http://localhost:3000
echo   Frontend : http://localhost:5173
echo   Admin    : admin@koscanggih.com
echo   Password : Admin123!
echo ========================================
echo.

:: Start backend in new window
start "Kos Canggih - Backend" cmd /k "title Kos Canggih - Backend && cd /d %CD%\backend && npm run start:dev"
echo [INFO] Backend starting...

:: Polling — tunggu backend siap (max 30 detik)
set READY=
for /l %%i in (1,1,30) do (
    >nul timeout /t 1 /nobreak
    >nul curl.exe -s -o nul http://localhost:3000/api/v1/auth/login 2>nul
    if !errorlevel! equ 0 set READY=1
    if defined READY (
        echo [OK] Backend siap di http://localhost:3000
        goto :start_frontend
    )
)
echo [WARN] Backend belum merespon dalam 30 detik — cek terminal "Kos Canggih - Backend"

:start_frontend
:: Start frontend in new window
start "Kos Canggih - Frontend" cmd /k "title Kos Canggih - Frontend && cd /d %CD%\frontend && npm run dev"
echo [INFO] Frontend starting...

:: Buka browser
>nul timeout /t 3 /nobreak
start http://localhost:5173

echo.
echo ========================================
echo   Aplikasi berjalan! Tutup jendela ini
echo   untuk menghentikan semua proses.
echo ========================================
echo.
pause

:: Cleanup child windows
echo [INFO] Menghentikan aplikasi...
taskkill /f /fi "WINDOWTITLE eq Kos Canggih - Backend*" >nul 2>nul
taskkill /f /fi "WINDOWTITLE eq Kos Canggih - Frontend*" >nul 2>nul
echo [OK] Aplikasi dihentikan.
exit /b 0
