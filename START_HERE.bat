@echo off
SETLOCAL EnableDelayedExpansion

REM ============================================================
REM   INSURANCE CLAIMS - ONE-CLICK STARTUP
REM   Just double-click this file!
REM ============================================================

mode con: cols=80 lines=35
color 0A
title Insurance ClaimProcessing - Starting...

echo.
echo ============================================================
echo        INSURANCE CLAIMS PROCESSING APPLICATION
echo                    Starting Up...
echo ============================================================
echo.

REM Check Node.js
echo [Step 1/5] Checking Node.js installation...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ================================================================
    echo    ERROR: Node.js is NOT installed!
    echo ================================================================
    echo.
    echo Please install Node.js first:
    echo.
    echo 1. Open this link: https://nodejs.org/
    echo 2. Download the LTS version ^(20.x^)
    echo 3. Install it
    echo 4. Restart your computer
    echo 5. Run this script again
    echo.
    echo ================================================================
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
echo    ✓ Node.js found: %NODE_VER%

REM Check npm
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo    ✗ npm not found!
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm --version') do set NPM_VER=%%i
echo    ✓ npm found: %NPM_VER%
echo.

REM Check/Install Backend Dependencies
echo [Step 2/5] Setting up Backend...
if not exist "backend\node_modules" (
    echo    Installing backend dependencies...
    echo    ^(This may take 2-3 minutes - please wait^)
    cd backend
    call npm install --silent >nul 2>&1
    if %ERRORLEVEL% NEQ 0 (
        color 0C
        echo    ✗ Backend install failed!
        echo    Running detailed install...
        call npm install
        pause
        exit /b 1
    )
    cd ..
    echo    ✓ Backend dependencies installed
) else (
    echo    ✓ Backend dependencies already installed
)
echo.

REM Check/Install Frontend Dependencies
echo [Step 3/5] Setting up Frontend...
if not exist "frontend\node_modules" (
    echo    Installing frontend dependencies...
    echo    ^(This may take 3-4 minutes - please wait^)
    cd frontend
    call npm install --silent >nul 2>&1
    if %ERRORLEVEL% NEQ 0 (
        color 0C
        echo    ✗ Frontend install failed!
        echo    Running detailed install...
        call npm install
        pause
        exit /b 1
    )
    cd ..
    echo    ✓ Frontend dependencies installed
) else (
    echo    ✓ Frontend dependencies already installed
)
echo.

REM Start Backend
echo [Step 4/5] Starting Backend Server...
echo    Port: 3000
echo    API Docs: http://localhost:3000/api
cd backend
start "Backend - Insurance Claims API" cmd /k "title Backend Server ^(Keep This Open^) && color 0B && npm run start:dev"
cd ..
echo    ✓ Backend server starting...
echo    ^(Backend window opened - keep it open^)
echo.

REM Wait for backend
echo    Waiting for backend to initialize...
timeout /t 8 /nobreak >nul
echo    ✓ Backend should be ready
echo.

REM Start Frontend
echo [Step 5/5] Starting Frontend Server...
echo    Port: 4200
echo    URL: http://localhost:4200
cd frontend
start "Frontend - Insurance Claims UI" cmd /k "title Frontend Server ^(Keep This Open^) && color 0E && npm start"
cd ..
echo    ✓ Frontend server starting...
echo    ^(Frontend window opened - keep it open^)
echo.

REM Wait for frontend
echo    Waiting for frontend to compile...
echo    ^(This takes about 15-20 seconds^)
timeout /t 20 /nobreak >nul

echo.
echo ============================================================
echo                  STARTUP COMPLETE!
echo ============================================================
echo.
echo Two windows have opened:
echo   1. Backend Server ^(Blue^) - Keep open
echo   2. Frontend Server ^(Yellow^) - Keep open
echo.
echo Opening browser in 3 seconds...
timeout /t 3 /nobreak >nul

REM Open browser
start http://localhost:4200

cls
color 0A
title Insurance ClaimProcessing - RUNNING

echo.
echo ============================================================
echo        APPLICATION IS NOW RUNNING!
echo ============================================================
echo.
echo  Backend API:    http://localhost:3000
echo  API Docs:       http://localhost:3000/api
echo  Frontend App:   http://localhost:4200
echo.
echo ============================================================
echo  LOGIN CREDENTIALS
echo ============================================================
echo.
echo  Username: admin
echo  Password: password
echo.
echo ============================================================
echo  IMPORTANT: Keep both server windows open!
echo ============================================================
echo.
echo  The application is running in two separate windows:
echo    - Backend Server ^(Blue title bar^)
echo    - Frontend Server ^(Yellow title bar^)
echo.
echo  When you're done using the app:
echo    1. Close the Frontend window
echo    2. Close the Backend window
echo    3. Close this window
echo.
echo ============================================================
echo.
echo  Browser should have opened automatically to:
echo  http://localhost:4200
echo.
echo  If not, open your browser and go to that URL manually.
echo.
echo ============================================================
echo.

REM Keep this window open to show instructions
echo Press any key to close this instructions window
echo ^(The servers will keep running in their own windows^)
pause >nul
