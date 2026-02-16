@echo off
REM ============================================================
REM   Setup Angular Upgrade Agent
REM ============================================================

color 0B
title Setup Angular Upgrade Agent

echo.
echo ============================================================
echo   ANGULAR UPGRADE AGENT SETUP
echo ============================================================
echo.
echo This will set up the AI-powered upgrade agent that uses
echo Claude SDK to autonomously upgrade Angular 16 -> 19.
echo.
echo ============================================================
echo.

pause

REM ============================================================
REM Step 1: Check Node.js
REM ============================================================

echo.
echo [1/4] Checking Node.js version...
echo.

node --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js not found!
    echo Please install Node.js 20.11+ from https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✓ Node.js %NODE_VERSION% found

echo.

REM ============================================================
REM Step 2: Copy package.json
REM ============================================================

echo.
echo [2/4] Setting up package.json...
echo.

if exist "agent-package.json" (
    copy /Y agent-package.json package.json.agent
    echo ✓ Created package.json.agent
) else (
    echo ERROR: agent-package.json not found!
    pause
    exit /b 1
)

echo.

REM ============================================================
REM Step 3: Install dependencies
REM ============================================================

echo.
echo [3/4] Installing dependencies...
echo.
echo This will install:
echo  - @anthropic-ai/sdk (Claude SDK)
echo  - typescript
echo  - ts-node
echo.

call npm install --prefix . -g ts-node
call npm install --no-save @anthropic-ai/sdk @types/node typescript

if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo ✓ Dependencies installed

echo.

REM ============================================================
REM Step 4: Check API Key
REM ============================================================

echo.
echo [4/4] Checking API key...
echo.

if "%ANTHROPIC_API_KEY%"=="" (
    echo ⚠️  WARNING: ANTHROPIC_API_KEY not set!
    echo.
    echo To set your API key:
    echo.
    echo PowerShell:
    echo   $env:ANTHROPIC_API_KEY="your-api-key-here"
    echo.
    echo CMD:
    echo   set ANTHROPIC_API_KEY=your-api-key-here
    echo.
    echo Get your API key from: https://console.anthropic.com/
    echo.

    set /p API_KEY="Enter your API key now (or press Enter to skip): "

    if not "%API_KEY%"=="" (
        set ANTHROPIC_API_KEY=%API_KEY%
        echo ✓ API key set for this session
    ) else (
        echo Skipped. Remember to set it before running the agent!
    )
) else (
    echo ✓ API key found (starts with: %ANTHROPIC_API_KEY:~0,10%...)
)

echo.

REM ============================================================
REM Complete
REM ============================================================

echo.
echo ============================================================
echo   SETUP COMPLETE! ✓
echo ============================================================
echo.
echo Agent files:
echo  ✓ angular-upgrade-agent.ts
echo  ✓ AGENT_README.md
echo  ✓ package.json.agent
echo.
echo Next steps:
echo.
echo 1. Set API key (if not already set):
echo    $env:ANTHROPIC_API_KEY="your-api-key"
echo.
echo 2. Get upgrade summary:
echo    npx ts-node angular-upgrade-agent.ts summary
echo.
echo 3. Run Phase 1 (Assessment):
echo    npx ts-node angular-upgrade-agent.ts phase 1
echo.
echo 4. Or run all phases:
echo    npx ts-node angular-upgrade-agent.ts all
echo.
echo 5. Or dry run first:
echo    npx ts-node angular-upgrade-agent.ts all --dry-run
echo.
echo For full documentation, see AGENT_README.md
echo.
echo ============================================================
echo.

pause
