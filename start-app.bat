@echo off
REM ========================================
REM Insurance ClaimProcessing - Local Start
REM ========================================

color 0A
title Insurance ClaimProcessing - Startup

echo.
echo ========================================
echo  Insurance ClaimProcessing
echo  Local Development Environment
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Download the LTS version (20.x recommended)
    echo.
    pause
    exit /b 1
)

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: npm is not installed!
    echo.
    echo npm should come with Node.js. Please reinstall Node.js.
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js found:
node --version
echo [OK] npm found:
npm --version
echo.

REM Check if backend node_modules exists
if not exist "backend\node_modules" (
    echo [1/4] Installing Backend Dependencies...
    cd backend
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo ERROR: Backend npm install failed!
        echo Please check the error messages above.
        echo.
        pause
        exit /b 1
    )
    cd ..
    echo [OK] Backend dependencies installed
) else (
    echo [1/4] Backend dependencies already installed
)

echo.

REM Check if frontend node_modules exists
if not exist "frontend\node_modules" (
    echo [2/4] Installing Frontend Dependencies...
    cd frontend
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo.
        echo ERROR: Frontend npm install failed!
        echo Please check the error messages above.
        echo.
        pause
        exit /b 1
    )
    cd ..
    echo [OK] Frontend dependencies installed
) else (
    echo [2/4] Frontend dependencies already installed
)

echo.
echo [3/4] Starting Backend Server...
cd backend
start "Insurance Claims - Backend (NestJS)" cmd /k "npm run start:dev"
cd ..

echo Waiting for backend to initialize (10 seconds)...
timeout /t 10 /nobreak >nul

echo.
echo [4/4] Starting Frontend Server...
cd frontend
start "Insurance Claims - Frontend (Angular)" cmd /k "npm start"
cd ..

echo.
echo ========================================
echo  Servers Starting...
echo ========================================
echo.
echo Backend:  http://localhost:3000
echo API Docs: http://localhost:3000/api
echo Frontend: http://localhost:4200
echo.
echo Waiting for frontend to compile (20 seconds)...
timeout /t 20 /nobreak >nul

echo.
echo Opening application in browser...
start http://localhost:4200

echo.
echo ========================================
echo  Application Started Successfully!
echo ========================================
echo.
echo Login credentials:
echo   Username: admin
echo   Password: password
echo.
echo Two terminal windows have opened:
echo   1. Backend (NestJS) - Port 3000
echo   2. Frontend (Angular) - Port 4200
echo.
echo Keep both windows open while using the app
echo Close them when you're done
echo.
echo ========================================
pause
