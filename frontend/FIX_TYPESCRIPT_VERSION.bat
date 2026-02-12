@echo off
REM ============================================================
REM   Fix TypeScript Version for Angular 17
REM ============================================================

color 0C
title Fix TypeScript Version

echo.
echo ============================================================
echo   FIXING TYPESCRIPT VERSION COMPATIBILITY
echo ============================================================
echo.
echo Angular 17 requires TypeScript ^>=5.2.0 and ^<5.5.0
echo Current version: 5.5.4 (too new)
echo Installing: TypeScript 5.2.x
echo.
echo ============================================================
echo.

pause

echo.
echo [1/3] Installing TypeScript 5.2.x...
echo.

call npm install typescript@~5.2.0 --save-dev

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to install TypeScript
    pause
    exit /b 1
)

echo.
echo ✓ TypeScript 5.2.x installed
echo.

echo.
echo [2/3] Verifying TypeScript version...
echo.

call npx tsc --version

echo.

echo.
echo [3/3] Cleaning build cache...
echo.

if exist ".angular" rmdir /s /q .angular
if exist "dist" rmdir /s /q dist

echo.
echo ✓ Cache cleared
echo.

echo.
echo ============================================================
echo   TYPESCRIPT VERSION FIXED!
echo ============================================================
echo.
echo You can now run AUTONOMOUS_UPGRADE_PHASE2.bat again
echo.
echo ============================================================
echo.

pause
