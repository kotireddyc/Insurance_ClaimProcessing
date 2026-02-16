@echo off
REM ============================================================
REM   Setup Dependencies for Simple Agent
REM ============================================================

color 0B
title Setup Dependencies

echo.
echo ============================================================
echo   DEPENDENCY SETUP
echo ============================================================
echo.

REM Check Node.js
echo [1/4] Checking Node.js...
echo.

where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js not found!
    echo.
    echo Please install Node.js:
    echo   1. Go to https://nodejs.org/
    echo   2. Download LTS version
    echo   3. Run installer with default options
    echo   4. Restart PowerShell/CMD
    echo   5. Run this script again
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✓ Node.js %NODE_VERSION% found
echo.

REM Check npm
echo [2/4] Checking npm...
echo.

where npm >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ npm not found!
    echo.
    echo npm should come with Node.js.
    echo Please reinstall Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
echo ✓ npm %NPM_VERSION% found
echo.

REM Try global install first
echo [3/4] Installing dependencies globally...
echo.
echo This is the recommended approach for simple usage.
echo.

call npm install -g @anthropic-ai/sdk typescript ts-node

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✓ Global installation successful!
    echo.
    goto verify
)

REM If global fails, try local
echo.
echo ⚠️  Global install failed. Trying local install...
echo.

echo [3b/4] Installing dependencies locally...
echo.

call npm install @anthropic-ai/sdk typescript ts-node @types/node

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Installation failed!
    echo.
    echo Troubleshooting:
    echo   1. Run PowerShell as Administrator
    echo   2. Clear npm cache: npm cache clean --force
    echo   3. Check internet connection
    echo   4. Try: npm config set registry https://registry.npmjs.org/
    echo.
    pause
    exit /b 1
)

echo.
echo ✓ Local installation successful!
echo.

:verify
REM Verify installation
echo [4/4] Verifying installation...
echo.

call npm list -g @anthropic-ai/sdk >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✓ @anthropic-ai/sdk installed globally
) else (
    call npm list @anthropic-ai/sdk >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo ✓ @anthropic-ai/sdk installed locally
    ) else (
        echo ⚠️  Could not verify @anthropic-ai/sdk installation
    )
)

where tsc >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✓ TypeScript compiler available
) else (
    echo ⚠️  TypeScript compiler not found globally
)

where ts-node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✓ ts-node available
) else (
    echo ⚠️  ts-node not found globally
)

echo.

echo.
echo ============================================================
echo   SETUP COMPLETE!
echo ============================================================
echo.
echo Next steps:
echo.
echo 1. Set your API key:
echo    $env:ANTHROPIC_API_KEY="your-api-key"
echo.
echo 2. Run the agent:
echo    .\RUN_SIMPLE_AGENT.bat
echo.
echo Or run directly:
echo    npx ts-node simple-agent.ts
echo.
echo ============================================================
echo.

pause
