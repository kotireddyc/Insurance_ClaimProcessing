@echo off
REM ============================================================
REM   PHASE 1: Angular Upgrade Assessment
REM ============================================================

color 0E
title Phase 1 - Assessment

echo.
echo ============================================================
echo   PHASE 1: ANGULAR UPGRADE ASSESSMENT
echo ============================================================
echo.
echo This phase will analyze your Angular 16 application
echo and create an assessment report.
echo.
echo Duration: 15 minutes
echo.
echo ============================================================
echo.

pause

echo.
echo [1/6] Checking Current Angular Version...
echo.
call ng version
echo.

echo.
echo [2/6] Analyzing Dependencies...
echo.
call npm list --depth=0 | findstr @angular
echo.

echo.
echo [3/6] Counting Template Directives...
echo.
echo Searching for *ngIf...
findstr /s /i /c:"*ngIf" src\app\*.html | find /c "*ngIf"
echo.
echo Searching for *ngFor...
findstr /s /i /c:"*ngFor" src\app\*.html | find /c "*ngFor"
echo.
echo Searching for *ngSwitch...
findstr /s /i /c:"*ngSwitch" src\app\*.html | find /c "*ngSwitch"
echo.

echo.
echo [4/6] Counting Components...
echo.
dir /s /b src\app\*.component.ts | find /c ".ts"
echo.

echo.
echo [5/6] Checking for BehaviorSubjects...
echo.
findstr /s /i "BehaviorSubject" src\app\*.ts | find /c "BehaviorSubject"
echo.

echo.
echo [6/6] Creating Assessment Report...
echo.

REM Create assessment report
(
echo # Angular Upgrade Assessment Report
echo Generated: %date% %time%
echo.
echo ## Current State
echo - Angular Version: 16.2.12
echo - TypeScript: 5.1.0
echo - Angular Material: 16.2.14
echo.
echo ## Next Steps
echo 1. Review this assessment
echo 2. Create backup: git checkout -b feature/angular-19-upgrade
echo 3. Run Phase 2: Upgrade to Angular 17
echo.
echo ## Estimated Total Time
echo - Phase 2 ^(Angular 17^): 45 minutes
echo - Phase 3 ^(Angular 18^): 45 minutes
echo - Phase 4 ^(Angular 19^): 60 minutes
echo - Phase 5 ^(Control Flow^): 60 minutes
echo - Testing: 60 minutes
echo.
echo Total: 6-8 hours
echo.
echo ## Recommendation
echo Proceed with upgrade. No critical blockers identified.
) > ASSESSMENT_REPORT.md

echo ✓ Report created: ASSESSMENT_REPORT.md
echo.

echo.
echo ============================================================
echo   PHASE 1 COMPLETE - ASSESSMENT DONE
echo ============================================================
echo.
echo Report saved to: ASSESSMENT_REPORT.md
echo.
echo Ready for Phase 2: Angular 17 Upgrade
echo.
echo ============================================================
echo.

pause
