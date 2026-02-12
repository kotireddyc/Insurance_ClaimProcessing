@echo off
REM ============================================================
REM   STOP ALL SERVERS
REM ============================================================

color 0C
title Stopping Servers...

echo.
echo ============================================================
echo        Stopping Insurance Claims Servers
echo ============================================================
echo.

echo Killing all Node.js processes...
echo.

REM Kill all node processes
taskkill /F /IM node.exe /T >nul 2>&1

if %ERRORLEVEL% EQU 0 (
    echo ✓ All servers stopped successfully
) else (
    echo ! No running servers found
)

echo.
echo ============================================================
echo        Servers Stopped
echo ============================================================
echo.
echo All Node.js servers have been terminated.
echo You can now:
echo   - Close this window
echo   - Restart servers with START_HERE.bat
echo.
echo ============================================================
echo.

timeout /t 3
