@echo off
REM TaskForge - stop containers
echo Stopping TaskForge...
docker compose -f "%~dp0..\docker-compose.yml" down
echo Done.
pause
