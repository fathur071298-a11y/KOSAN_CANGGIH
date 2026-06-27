@echo off
title Kos Canggih - Stop
color 0C

echo ========================================
echo    Menghentikan Kos Canggih...
echo ========================================
echo.

:: Kill by window title (start.bat memberikan title spesifik)
taskkill /f /fi "WINDOWTITLE eq Kos Canggih - Backend" >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] Backend dihentikan
) else (
    echo [INFO] Backend sudah tidak berjalan
)

taskkill /f /fi "WINDOWTITLE eq Kos Canggih - Frontend" >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] Frontend dihentikan
) else (
    echo [INFO] Frontend sudah tidak berjalan
)

echo.
echo [OK] Aplikasi dihentikan.
timeout /t 2 /nobreak >nul
