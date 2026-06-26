@echo off
REM TaskForge - uninstall (stops containers, removes images and DB volume)
echo This will REMOVE TaskForge containers, images, and the local database.
set /p CONFIRM=Are you sure? (y/N): 
if /I not "%CONFIRM%"=="y" (
    echo Aborted.
    exit /b 0
)
docker compose -f "%~dp0..\docker-compose.yml" down -v --rmi local
echo Uninstall complete.
pause
