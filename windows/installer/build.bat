@echo off
REM ============================================================================
REM  build.bat — Compile TaskForge-Setup.exe with Inno Setup
REM
REM  Run this on ANY Windows machine that has Inno Setup 6 installed.
REM  Output: dist\TaskForge-Setup-1.0.0.exe
REM ============================================================================

setlocal

REM Find Inno Setup compiler (ISCC.exe)
set "ISCC="
for %%P in (
    "%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe"
    "%ProgramFiles%\Inno Setup 6\ISCC.exe"
    "%LOCALAPPDATA%\Programs\Inno Setup 6\ISCC.exe"
) do (
    if exist %%~P set "ISCC=%%~P"
)

if "%ISCC%"=="" (
    echo [ERROR] Inno Setup 6 not found.
    echo Please install it from https://jrsoftware.org/isinfo.php and re-run.
    pause
    exit /b 1
)

echo Using Inno Setup at: %ISCC%
echo.

REM Make sure dist folder exists
if not exist dist mkdir dist

REM Compile
"%ISCC%" "%~dp0TaskForge.iss"
if errorlevel 1 (
    echo.
    echo [ERROR] Compile failed.
    pause
    exit /b 1
)

echo.
echo ============================================================================
echo  SUCCESS - installer created in:  %~dp0dist\
echo ============================================================================
echo.

REM Optional: code-sign the installer if signtool is on PATH and a cert is set
if defined TASKFORGE_SIGN_CERT (
    where signtool >nul 2>nul
    if not errorlevel 1 (
        echo Signing installer with cert: %TASKFORGE_SIGN_CERT%
        for %%F in ("%~dp0dist\TaskForge-Setup-*.exe") do (
            signtool sign /f "%TASKFORGE_SIGN_CERT%" /p "%TASKFORGE_SIGN_PASSWORD%" ^
                /tr http://timestamp.digicert.com /td sha256 /fd sha256 "%%~F"
        )
    )
)

pause
endlocal
