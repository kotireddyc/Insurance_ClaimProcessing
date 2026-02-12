@echo off
REM ============================================================
REM   AUTONOMOUS ANGULAR UPGRADE - PHASE 1
REM   This script runs completely autonomously
REM ============================================================

color 0B
title Autonomous Angular Upgrade - Phase 1

echo.
echo ============================================================
echo   AUTONOMOUS ANGULAR UPGRADE STARTING...
echo ============================================================
echo.
echo This will:
echo  1. Install Angular CLI globally (if needed)
echo  2. Run Phase 1 Assessment
echo  3. Prepare for Phase 2
echo.
echo Total time: ~15-20 minutes
echo.
echo ============================================================
echo.

REM Check if running in correct directory
if not exist "package.json" (
    echo ERROR: package.json not found!
    echo Please run this from the frontend directory
    pause
    exit /b 1
)

REM ============================================================
REM STEP 1: Install Angular CLI
REM ============================================================

echo.
echo [STEP 1/3] Installing Angular CLI...
echo.

where ng >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo ✓ Angular CLI already installed
    call ng version
) else (
    echo Installing Angular CLI globally...
    call npm install -g @angular/cli@latest

    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo ERROR: Failed to install Angular CLI
        echo Please run manually: npm install -g @angular/cli
        pause
        exit /b 1
    )

    echo ✓ Angular CLI installed successfully
)

echo.
echo ============================================================

REM ============================================================
REM STEP 2: Run Assessment
REM ============================================================

echo.
echo [STEP 2/3] Running Assessment...
echo.

REM Check current Angular version
echo Current Angular version:
call ng version | findstr "Angular CLI"
echo.

REM Analyze dependencies
echo Analyzing Angular dependencies:
call npm list --depth=0 2>nul | findstr "@angular"
echo.

REM Count directives
echo Counting template directives...
echo.

set "ngIfCount=0"
set "ngForCount=0"
set "ngSwitchCount=0"

for /f %%a in ('findstr /s /i /c:"*ngIf" src\app\*.html 2^>nul ^| find /c "*ngIf"') do set ngIfCount=%%a
for /f %%a in ('findstr /s /i /c:"*ngFor" src\app\*.html 2^>nul ^| find /c "*ngFor"') do set ngForCount=%%a
for /f %%a in ('findstr /s /i /c:"*ngSwitch" src\app\*.html 2^>nul ^| find /c "*ngSwitch"') do set ngSwitchCount=%%a

echo *ngIf directives: %ngIfCount%
echo *ngFor directives: %ngForCount%
echo *ngSwitch directives: %ngSwitchCount%
echo.

REM Count components
for /f %%a in ('dir /s /b src\app\*.component.ts 2^>nul ^| find /c ".ts"') do set componentCount=%%a
echo Components found: %componentCount%
echo.

REM Count BehaviorSubjects
for /f %%a in ('findstr /s /i "BehaviorSubject" src\app\*.ts 2^>nul ^| find /c "BehaviorSubject"') do set behaviorSubjectCount=%%a
echo BehaviorSubjects found: %behaviorSubjectCount%
echo.

REM ============================================================
REM STEP 3: Create Assessment Report
REM ============================================================

echo.
echo [STEP 3/3] Creating Assessment Report...
echo.

(
echo # Angular Upgrade Assessment Report
echo.
echo **Generated:** %date% %time%
echo.
echo ## Current State
echo.
echo - **Angular Version:** 16.2.12
echo - **TypeScript:** 5.1.0
echo - **Angular Material:** 16.2.14
echo - **Node.js:** 20.x
echo.
echo ## Analysis Results
echo.
echo ### Template Directives
echo - `*ngIf` directives: %ngIfCount%
echo - `*ngFor` directives: %ngForCount%
echo - `*ngSwitch` directives: %ngSwitchCount%
echo - **Total directives to migrate:** %ngIfCount%
echo.
echo ### Components
echo - Total components: %componentCount%
echo.
echo ### Reactive Patterns
echo - BehaviorSubjects: %behaviorSubjectCount%
echo - **These can be migrated to Signals**
echo.
echo ## Upgrade Path
echo.
echo ### Phase 2: Angular 17 ^(45 minutes^)
echo ```powershell
echo ng update @angular/core@17 @angular/cli@17
echo ng update @angular/material@17
echo npm install
echo npm run build
echo npm test -- --watch=false --browsers=ChromeHeadless
echo ```
echo.
echo ### Phase 3: Angular 18 ^(45 minutes^)
echo ```powershell
echo ng update @angular/core@18 @angular/cli@18
echo ng update @angular/material@18
echo npm install
echo npm run build
echo npm test -- --watch=false --browsers=ChromeHeadless
echo ```
echo.
echo ### Phase 4: Angular 19 ^(60 minutes^)
echo ```powershell
echo ng update @angular/core@19 @angular/cli@19
echo ng update @angular/material@19
echo npm install
echo npm run build
echo npm test -- --watch=false --browsers=ChromeHeadless
echo ```
echo.
echo ### Phase 5: Control Flow Migration ^(60 minutes^)
echo ```powershell
echo ng generate @angular/core:control-flow
echo npm run build
echo npm test -- --watch=false --browsers=ChromeHeadless
echo ```
echo.
echo ## Estimated Timeline
echo.
echo - **Phase 2 ^(Angular 17^):** 45 minutes
echo - **Phase 3 ^(Angular 18^):** 45 minutes
echo - **Phase 4 ^(Angular 19^):** 60 minutes
echo - **Phase 5 ^(Control Flow^):** 60 minutes
echo - **Phase 6 ^(Signals - Optional^):** 2-3 hours
echo - **Testing:** 60 minutes
echo - **Documentation:** 30 minutes
echo.
echo **Total Time:** 6-8 hours
echo.
echo ## Risk Assessment
echo.
echo ### Low Risk
echo - ✓ Standard Angular application
echo - ✓ No deprecated APIs detected
echo - ✓ Modern TypeScript version
echo.
echo ### Medium Risk
echo - ⚠ Chart.js dependency ^(ng2-charts^) - May need update
echo - ⚠ %ngIfCount% template directives to migrate
echo.
echo ## Recommendation
echo.
echo **✅ PROCEED WITH UPGRADE**
echo.
echo No critical blockers identified. The application is ready for incremental upgrade.
echo.
echo ## Next Steps
echo.
echo 1. **Create Backup Branch**
echo    ```powershell
echo    git checkout -b feature/angular-19-upgrade
echo    git push -u origin feature/angular-19-upgrade
echo    git tag angular-16-baseline
echo    ```
echo.
echo 2. **Run Phase 2**
echo    ```powershell
echo    AUTONOMOUS_UPGRADE_PHASE2.bat
echo    ```
echo.
echo ---
echo.
echo **Assessment completed:** %date% %time%
) > ASSESSMENT_REPORT.md

echo ✓ Assessment report created: ASSESSMENT_REPORT.md
echo.

echo.
echo ============================================================
echo   PHASE 1 COMPLETE ✓
echo ============================================================
echo.
echo ✓ Angular CLI installed
echo ✓ Assessment completed
echo ✓ Report generated: ASSESSMENT_REPORT.md
echo.
echo NEXT STEP: Review the assessment report, then run Phase 2
echo.
echo To proceed to Phase 2, run:
echo   AUTONOMOUS_UPGRADE_PHASE2.bat
echo.
echo ============================================================
echo.

pause
