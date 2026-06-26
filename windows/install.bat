@echo off
REM TaskForge — Windows installer
REM Uses Docker Desktop to run the full stack (UI + API + MongoDB) on your laptop.

setlocal enabledelayedexpansion

echo.
echo ================================================
echo   TaskForge - Windows Installer
echo ================================================
echo.

REM Check Docker
where docker >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Docker is not installed or not on PATH.
    echo.
    echo Please install Docker Desktop for Windows first:
    echo     https://www.docker.com/products/docker-desktop/
    echo.
    echo After install, make sure Docker Desktop is running, then re-run this script.
    pause
    exit /b 1
)

REM Check Docker engine is running
docker info >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Docker is installed but the engine is not running.
    echo Start Docker Desktop and wait for the whale icon to settle, then re-run this script.
    pause
    exit /b 1
)

echo [1/3] Docker detected. Building images (first run can take 3-5 minutes)...
docker compose -f "%~dp0..\docker-compose.yml" build
if errorlevel 1 (
    echo [ERROR] Build failed.
    pause
    exit /b 1
)

echo.
echo [2/3] Starting TaskForge containers in the background...
docker compose -f "%~dp0..\docker-compose.yml" up -d
if errorlevel 1 (
    echo [ERROR] Failed to start containers.
    pause
    exit /b 1
)

echo.
echo [3/3] Waiting for services to be ready...
timeout /t 10 /nobreak >nul

echo.
echo ================================================
echo   TaskForge is running!
echo ================================================
echo.
echo   UI:    http://localhost:3000
echo   API:   http://localhost:8001/api
echo.
echo   Login: admin@taskforge.app  /  admin123
echo.
echo   - To stop:    windows\stop.bat
echo   - To start:   windows\start.bat
echo   - To view logs: docker compose logs -f
echo.

REM Open the app in default browser
start "" "http://localhost:3000"

pause
endlocal
