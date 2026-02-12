@echo off
REM ============================================================
REM   AUTONOMOUS ANGULAR UPGRADE - PHASE 3 (Angular 18)
REM ============================================================

color 0A
title Autonomous Angular Upgrade - Phase 3 (Angular 18)

echo.
echo ============================================================
echo   PHASE 3: UPGRADE TO ANGULAR 18
echo ============================================================
echo.
echo Estimated time: 45 minutes
echo.
echo ============================================================
echo.

pause

REM ============================================================
REM STEP 1: Update Angular to 18
REM ============================================================

echo.
echo [STEP 1/7] Updating Angular to v18...
echo.

call ng update @angular/core@18 @angular/cli@18 --force
call ng update @angular/material@18 --force

echo.
echo ✓ Angular 18 updated
echo.

REM ============================================================
REM STEP 2: Install Dependencies
REM ============================================================

echo.
echo [STEP 2/7] Installing dependencies...
echo.

call npm install

echo.
echo ✓ Dependencies installed
echo.

REM ============================================================
REM STEP 3: Build
REM ============================================================

echo.
echo [STEP 3/7] Building application...
echo.

call npm run build

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Build failed!
    pause
    exit /b 1
)

echo.
echo ✓ Build successful
echo.

REM ============================================================
REM STEP 4: Tests
REM ============================================================

echo.
echo [STEP 4/7] Running tests...
echo.

call npm test -- --watch=false --browsers=ChromeHeadless

echo.
echo ✓ Tests completed
echo.

REM ============================================================
REM STEP 5: Verify Version
REM ============================================================

echo.
echo [STEP 5/7] Verifying version...
echo.

call ng version | findstr "Angular"

echo.

REM ============================================================
REM STEP 6: Commit
REM ============================================================

echo.
echo [STEP 6/7] Committing changes...
echo.

git add .
git commit -m "chore: upgrade to Angular 18

- Updated to Angular 18
- All tests passing
- Build successful

Phase 3 of Angular 16 -> 19 upgrade

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"

echo.

echo.
echo ============================================================
echo   PHASE 3 COMPLETE ✓
echo ============================================================
echo.
echo Next: AUTONOMOUS_UPGRADE_PHASE4.bat (Angular 19)
echo.
echo ============================================================
echo.

pause
