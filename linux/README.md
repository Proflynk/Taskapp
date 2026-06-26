# TaskForge — Linux launcher (.AppImage)

This folder produces `TaskForge-<version>-x86_64.AppImage` — a single
self-contained executable that runs on most modern Linux distros.

## What the end user gets
1. Download `TaskForge-1.0.0-x86_64.AppImage`
2. `chmod +x TaskForge-1.0.0-x86_64.AppImage`
3. `./TaskForge-1.0.0-x86_64.AppImage`
4. The launcher checks for Docker, stages the project under
   `~/.local/share/TaskForge/`, runs `docker compose up -d`, waits, and opens
   the browser to http://localhost:3000.

## Built automatically
The `release.yml` GitHub Actions workflow builds this on `ubuntu-latest` on
every push to `main` and every `v*` tag.

## Building locally
```bash
sudo apt-get install -y rsync curl fuse libfuse2
VERSION=1.0.0 bash linux/build_appimage.sh
# Output: linux/dist/TaskForge-1.0.0-x86_64.AppImage
```

## How it works
- `AppDir/AppRun` — Bash launcher (entrypoint)
- `AppDir/taskforge.desktop` — desktop entry (Office / ProjectManagement)
- `AppDir/taskforge.png` — 256x256 icon
- `AppDir/payload/` — bundled at build time: backend, frontend,
  docker-compose.yml
- `appimagetool` packs the AppDir into a single AppImage at build time
