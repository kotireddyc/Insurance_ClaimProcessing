@echo off
REM ============================================================
REM   Run Simple Agent
REM ============================================================

color 0B
title Simple Agent Demo

echo.
echo ============================================================
echo   SIMPLE AGENT - GETTING STARTED
echo ============================================================
echo.

REM Check if API key is set
if "%ANTHROPIC_API_KEY%"=="" (
    echo ❌ API key not set!
    echo.
    echo To set your API key:
    echo.
    echo PowerShell:
    echo   $env:ANTHROPIC_API_KEY="sk-ant-api03-your-key-here"
    echo.
    echo CMD:
    echo   set ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
    echo.
    echo Get your API key from: https://console.anthropic.com/settings/keys
    echo.

    set /p API_KEY="Enter your API key now (or press Enter to exit): "

    if not "%API_KEY%"=="" (
        set ANTHROPIC_API_KEY=%API_KEY%
        echo.
        echo ✓ API key set for this session
    ) else (
        echo.
        echo Exiting...
        pause
        exit /b 1
    )
)

echo ✓ API key found
echo.

REM Check dependencies
echo Checking dependencies...
call npm list @anthropic-ai/sdk >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Installing dependencies...
    call npm install --no-save @anthropic-ai/sdk typescript ts-node @types/node

    if %ERRORLEVEL% NEQ 0 (
        echo ❌ Failed to install dependencies
        pause
        exit /b 1
    )

    echo ✓ Dependencies installed
) else (
    echo ✓ Dependencies already installed
)

echo.
echo ============================================================
echo   CHOOSE MODE
echo ============================================================
echo.
echo 1. Demo Mode (Automated examples)
echo 2. Interactive Mode (Chat with agent)
echo 3. Exit
echo.

set /p MODE="Enter your choice (1-3): "

if "%MODE%"=="1" (
    echo.
    echo Starting Demo Mode...
    echo.
    call npx ts-node simple-agent.ts
) else if "%MODE%"=="2" (
    echo.
    echo Starting Interactive Mode...
    echo Type your messages and press Enter
    echo Type "exit" to quit
    echo.
    call npx ts-node simple-agent.ts --interactive
) else (
    echo.
    echo Goodbye!
)

echo.
pause
