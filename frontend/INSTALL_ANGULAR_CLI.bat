@echo off
REM ============================================================
REM   Install Angular CLI
REM ============================================================

color 0A
title Installing Angular CLI

echo.
echo ============================================================
echo   Installing Angular CLI Globally
echo ============================================================
echo.

echo Checking if Angular CLI is already installed...
where ng >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo.
    echo Angular CLI is already installed!
    echo.
    call ng version
    echo.
    echo ============================================================
    echo.
    pause
    exit /b 0
)

echo Angular CLI not found. Installing now...
echo.
echo This will take 1-2 minutes...
echo.

REM Install Angular CLI globally
call npm install -g @angular/cli@latest

if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ============================================================
    echo   ERROR: Installation Failed!
    echo ============================================================
    echo.
    echo Please try manually:
    echo   npm install -g @angular/cli
    echo.
    pause
    exit /b 1
)

echo.
echo ============================================================
echo   Installation Complete!
echo ============================================================
echo.

echo Verifying installation...
call ng version

echo.
echo ============================================================
echo   Angular CLI is ready to use!
echo ============================================================
echo.
echo You can now run commands like:
echo   ng version
echo   ng update
echo   ng generate
echo.
echo ============================================================
echo.

pause
