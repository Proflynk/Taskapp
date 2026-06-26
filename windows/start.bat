@echo off
REM TaskForge - start (assumes install.bat already ran once)
echo Starting TaskForge...
docker compose -f "%~dp0..\docker-compose.yml" up -d
if errorlevel 1 (
    echo Failed to start. Did you run windows\install.bat first?
    pause
    exit /b 1
)
echo.
echo TaskForge is up at http://localhost:3000
echo Login: admin@taskforge.app / admin123
start "" "http://localhost:3000"
pause
