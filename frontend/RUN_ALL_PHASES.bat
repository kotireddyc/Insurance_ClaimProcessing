@echo off
REM ============================================================
REM   AUTONOMOUS ANGULAR UPGRADE - ALL PHASES
REM   Run complete upgrade from Angular 16 to 19
REM ============================================================

color 0F
title Complete Autonomous Angular Upgrade

echo.
echo ============================================================
echo   COMPLETE ANGULAR UPGRADE: 16 -> 19
echo ============================================================
echo.
echo This will run ALL upgrade phases automatically:
echo.
echo  Phase 1: Assessment (15 min)
echo  Phase 2: Angular 17 (45 min)
echo  Phase 3: Angular 18 (45 min)
echo  Phase 4: Angular 19 (60 min)
echo  Phase 5: Control Flow (60 min)
echo.
echo Total time: ~4-5 hours
echo.
echo IMPORTANT:
echo  - Make sure you have committed all current changes
echo  - This will modify your codebase
echo  - You can pause between phases for manual testing
echo.
echo ============================================================
echo.

pause

REM ============================================================
REM Pre-flight Checks
REM ============================================================

echo.
echo [PRE-FLIGHT] Running checks...
echo.

if not exist "package.json" (
    echo ERROR: Not in frontend directory!
    pause
    exit /b 1
)

REM Check for uncommitted changes
git status --porcelain > nul 2>&1
if %ERRORLEVEL% EQU 0 (
    for /f %%i in ('git status --porcelain ^| find /c /v ""') do set CHANGES=%%i
    if not "!CHANGES!"=="0" (
        echo WARNING: You have uncommitted changes!
        echo Recommendation: Commit or stash them first
        pause
    )
)

echo.
echo ✓ Pre-flight checks complete
echo.

REM ============================================================
REM Create Backup Branch
REM ============================================================

echo.
echo [BACKUP] Creating backup branch...
echo.

git checkout -b feature/angular-19-upgrade 2>nul

if %ERRORLEVEL% EQU 0 (
    git push -u origin feature/angular-19-upgrade 2>nul
    echo ✓ Backup branch created
) else (
    echo Note: Already on upgrade branch
)

git tag angular-16-baseline 2>nul
git push origin angular-16-baseline 2>nul

echo.

REM ============================================================
REM Phase 1: Assessment
REM ============================================================

echo.
echo ════════════════════════════════════════════════════════════
echo   PHASE 1: ASSESSMENT
echo ════════════════════════════════════════════════════════════
echo.

call AUTONOMOUS_UPGRADE_START.bat

if %ERRORLEVEL% NEQ 0 (
    echo ERROR in Phase 1!
    pause
    exit /b 1
)

echo.
echo Continue to Phase 2?
pause

REM ============================================================
REM Phase 2: Angular 17
REM ============================================================

echo.
echo ════════════════════════════════════════════════════════════
echo   PHASE 2: ANGULAR 17
echo ════════════════════════════════════════════════════════════
echo.

call AUTONOMOUS_UPGRADE_PHASE2.bat

if %ERRORLEVEL% NEQ 0 (
    echo ERROR in Phase 2!
    pause
    exit /b 1
)

echo.
echo Continue to Phase 3?
pause

REM ============================================================
REM Phase 3: Angular 18
REM ============================================================

echo.
echo ════════════════════════════════════════════════════════════
echo   PHASE 3: ANGULAR 18
echo ════════════════════════════════════════════════════════════
echo.

call AUTONOMOUS_UPGRADE_PHASE3.bat

if %ERRORLEVEL% NEQ 0 (
    echo ERROR in Phase 3!
    pause
    exit /b 1
)

echo.
echo Continue to Phase 4?
pause

REM ============================================================
REM Phase 4: Angular 19
REM ============================================================

echo.
echo ════════════════════════════════════════════════════════════
echo   PHASE 4: ANGULAR 19 ⭐
echo ════════════════════════════════════════════════════════════
echo.

call AUTONOMOUS_UPGRADE_PHASE4.bat

if %ERRORLEVEL% NEQ 0 (
    echo ERROR in Phase 4!
    pause
    exit /b 1
)

echo.
echo Continue to Phase 5?
pause

REM ============================================================
REM Phase 5: Control Flow
REM ============================================================

echo.
echo ════════════════════════════════════════════════════════════
echo   PHASE 5: CONTROL FLOW MIGRATION
echo ════════════════════════════════════════════════════════════
echo.

call AUTONOMOUS_UPGRADE_PHASE5.bat

if %ERRORLEVEL% NEQ 0 (
    echo ERROR in Phase 5!
    pause
    exit /b 1
)

REM ============================================================
REM Complete
REM ============================================================

echo.
echo.
echo ════════════════════════════════════════════════════════════
echo   🎉🎉🎉 ALL PHASES COMPLETE! 🎉🎉🎉
echo ════════════════════════════════════════════════════════════
echo.
echo ✓ Phase 1: Assessment
echo ✓ Phase 2: Angular 17
echo ✓ Phase 3: Angular 18
echo ✓ Phase 4: Angular 19
echo ✓ Phase 5: Control Flow
echo.
echo YOUR APPLICATION IS NOW ON ANGULAR 19!
echo.
echo Next steps:
echo  1. Thorough manual testing
echo  2. Review all commits
echo  3. Push to remote: git push
echo  4. Create pull request
echo.
echo Optional:
echo  - Phase 6: Signals migration (see ANGULAR_UPGRADE_PHASES.md)
echo.
echo ════════════════════════════════════════════════════════════
echo.

pause
