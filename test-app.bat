@echo off
REM ========================================
REM Insurance ClaimProcessing - Test Suite
REM ========================================

color 0B
title Insurance ClaimProcessing - Testing

echo.
echo ========================================
echo  Insurance ClaimProcessing
echo  Test Suite Runner
echo ========================================
echo.

echo What would you like to test?
echo.
echo 1. Backend Tests (Unit + E2E)
echo 2. Frontend Tests (Karma)
echo 3. Backend Build
echo 4. Frontend Build
echo 5. Run All Tests
echo 6. Exit
echo.

set /p choice="Enter your choice (1-6): "

if "%choice%"=="1" goto backend-tests
if "%choice%"=="2" goto frontend-tests
if "%choice%"=="3" goto backend-build
if "%choice%"=="4" goto frontend-build
if "%choice%"=="5" goto all-tests
if "%choice%"=="6" goto end
goto invalid

:backend-tests
echo.
echo ========================================
echo  Running Backend Tests
echo ========================================
echo.
cd backend
call npm test
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Backend tests FAILED!
    pause
    exit /b 1
)
echo.
echo Backend tests PASSED!
pause
goto end

:frontend-tests
echo.
echo ========================================
echo  Running Frontend Tests
echo ========================================
echo.
cd frontend
call npm test -- --watch=false --browsers=ChromeHeadless
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Frontend tests FAILED!
    pause
    exit /b 1
)
echo.
echo Frontend tests PASSED!
pause
goto end

:backend-build
echo.
echo ========================================
echo  Building Backend
echo ========================================
echo.
cd backend
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Backend build FAILED!
    pause
    exit /b 1
)
echo.
echo Backend build PASSED!
pause
goto end

:frontend-build
echo.
echo ========================================
echo  Building Frontend (Production)
echo ========================================
echo.
cd frontend
call npm run build -- --configuration production
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Frontend build FAILED!
    pause
    exit /b 1
)
echo.
echo Frontend build PASSED!
echo Build output: frontend\dist\claim-management-frontend\
pause
goto end

:all-tests
echo.
echo ========================================
echo  Running ALL Tests
echo ========================================
echo.

echo [1/4] Backend Unit Tests...
cd backend
call npm test
if %ERRORLEVEL% NEQ 0 (
    echo Backend tests FAILED!
    pause
    exit /b 1
)
cd ..

echo.
echo [2/4] Backend Build...
cd backend
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo Backend build FAILED!
    pause
    exit /b 1
)
cd ..

echo.
echo [3/4] Frontend Tests...
cd frontend
call npm test -- --watch=false --browsers=ChromeHeadless
if %ERRORLEVEL% NEQ 0 (
    echo Frontend tests FAILED!
    pause
    exit /b 1
)
cd ..

echo.
echo [4/4] Frontend Build...
cd frontend
call npm run build -- --configuration production
if %ERRORLEVEL% NEQ 0 (
    echo Frontend build FAILED!
    pause
    exit /b 1
)
cd ..

echo.
echo ========================================
echo  ALL TESTS PASSED!
echo ========================================
pause
goto end

:invalid
echo.
echo Invalid choice! Please select 1-6.
pause
goto end

:end
