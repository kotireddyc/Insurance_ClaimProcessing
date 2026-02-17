@echo off
REM ============================================================
REM   Run Multi-Agent Orchestrator
REM ============================================================

color 0B
title Multi-Agent Orchestrator

echo.
echo ============================================================
echo   MULTI-AGENT ORCHESTRATOR FOR ANGULAR UPGRADES
echo ============================================================
echo.
echo This demonstrates all advanced agentic patterns:
echo   - Multi-Agent orchestration
echo   - Message Bus communication
echo   - Lifecycle Hooks monitoring
echo   - Parallel execution
echo   - Error recovery
echo.
echo ============================================================
echo.

REM Check API key
if "%ANTHROPIC_API_KEY%"=="" (
    echo ❌ API key not set!
    echo.
    echo Set your API key in PowerShell:
    echo   $env:ANTHROPIC_API_KEY="sk-ant-api03-your-key"
    echo.
    echo Get your key: https://console.anthropic.com/settings/keys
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

echo Starting Multi-Agent Orchestrator...
echo (This will demonstrate coordinator + 4 specialist agents)
echo.

REM Run the orchestrator
call npx -y ts-node multi-agent-orchestrator.ts

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Orchestrator failed
    echo.
    echo Troubleshooting:
    echo   1. Make sure API key is valid (starts with sk-ant-)
    echo   2. Check internet connection
    echo   3. Try: npm install @anthropic-ai/sdk typescript ts-node
    echo.
) else (
    echo.
    echo ✅ Orchestration complete!
    echo.
    echo Check the output above to see:
    echo   - Message Bus activity
    echo   - Agent coordination
    echo   - Parallel execution
    echo   - Lifecycle hooks
    echo.
)

echo.
pause
