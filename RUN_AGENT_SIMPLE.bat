@echo off
REM ============================================================
REM   Run Simple Agent (No Installation Required!)
REM   Uses npx to download packages on-the-fly
REM ============================================================

color 0B
title Simple Agent (Quick Start)

echo.
echo ============================================================
echo   SIMPLE AGENT - NO INSTALLATION MODE
echo ============================================================
echo.
echo This version doesn't require npm install!
echo npx will download packages automatically.
echo.
echo ============================================================
echo.

REM Check Node.js
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js not found!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo ✓ Node.js found
echo.

REM Check API key
if "%ANTHROPIC_API_KEY%"=="" (
    echo ❌ API key not set!
    echo.

    set /p API_KEY="Enter your API key: "

    if not "%API_KEY%"=="" (
        set ANTHROPIC_API_KEY=%API_KEY%
        echo ✓ API key set
    ) else (
        echo No API key provided. Exiting...
        pause
        exit /b 1
    )
)

echo ✓ API key found
echo.

echo Starting agent...
echo (First run may take a moment to download packages)
echo.

REM Run with npx (no installation needed!)
call npx -y ts-node simple-agent.ts

echo.
pause
