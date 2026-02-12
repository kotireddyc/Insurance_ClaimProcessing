@echo off
REM ============================================================
REM   Clean Install - Fix TypeScript Version Issues
REM ============================================================

color 0E
title Clean Install and Fix TypeScript

echo.
echo ============================================================
echo   CLEANING AND REINSTALLING DEPENDENCIES
echo ============================================================
echo.
echo This will:
echo  1. Remove node_modules completely
echo  2. Clear npm cache
echo  3. Install correct TypeScript version
echo  4. Reinstall all dependencies
echo.
echo This may take 5-10 minutes
echo.
echo ============================================================
echo.

pause

echo.
echo [1/6] Removing node_modules...
echo.

if exist "node_modules" (
    rmdir /s /q node_modules
    echo ✓ node_modules removed
) else (
    echo Note: node_modules already removed
)

echo.

echo.
echo [2/6] Removing package-lock.json...
echo.

if exist "package-lock.json" (
    del /f package-lock.json
    echo ✓ package-lock.json removed
) else (
    echo Note: package-lock.json not found
)

echo.

echo.
echo [3/6] Clearing npm cache...
echo.

call npm cache clean --force

echo.
echo ✓ npm cache cleared
echo.

echo.
echo [4/6] Installing TypeScript 5.2.x first...
echo.

call npm install typescript@~5.2.0 --save-dev --no-package-lock

echo.
echo ✓ TypeScript 5.2.x installed
echo.

echo.
echo [5/6] Verifying TypeScript version...
echo.

call npx tsc --version

echo.

echo.
echo [6/6] Installing all dependencies...
echo.

call npm install

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ERROR: npm install failed!
    pause
    exit /b 1
)

echo.
echo ✓ Dependencies installed
echo.

echo.
echo ============================================================
echo   CLEAN INSTALL COMPLETE!
echo ============================================================
echo.
echo Verifying TypeScript version:
call npx tsc --version
echo.
echo.
echo You can now run AUTONOMOUS_UPGRADE_PHASE2.bat
echo.
echo ============================================================
echo.

pause
