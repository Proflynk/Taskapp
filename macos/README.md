# TaskForge — macOS launcher (.dmg)

This folder produces `TaskForge-<version>.dmg` — a drag-to-Applications
installer for macOS. The `.app` is a small Bash launcher that uses Docker
Desktop to run the full TaskForge stack on the user's Mac.

## What the end user gets
- Double-click `TaskForge-1.0.0.dmg` → drag `TaskForge.app` to Applications
- First launch:
  - Checks for Docker Desktop, opens the download page if missing
  - Copies the bundled project to `~/Library/Application Support/TaskForge/`
  - `docker compose up -d --build`
  - Waits for the UI to be reachable
  - Opens http://localhost:3000 in the default browser
- Subsequent launches just start the containers and open the browser

## Built automatically
The `release.yml` GitHub Actions workflow builds this on a `macos-latest`
runner on every push to `main` and every `v*` tag. No Mac required to ship.

## Building locally (Mac only)
```bash
VERSION=1.0.0 bash macos/build_dmg.sh
# Output: macos/dist/TaskForge-1.0.0.dmg
```

## Code-signing & notarization (recommended for distribution)
The unsigned `.dmg` will trigger Gatekeeper warnings. For distribution:

```bash
# Sign the .app with your Developer ID
codesign --deep --force --options runtime \
    --sign "Developer ID Application: Your Name (TEAMID)" \
    macos/stage/TaskForge.app

# Sign the dmg too
codesign --force --sign "Developer ID Application: Your Name (TEAMID)" \
    macos/dist/TaskForge-1.0.0.dmg

# Notarize
xcrun notarytool submit macos/dist/TaskForge-1.0.0.dmg \
    --apple-id you@example.com --team-id TEAMID --password APP_SPECIFIC_PW \
    --wait
xcrun stapler staple macos/dist/TaskForge-1.0.0.dmg
```

A Developer ID costs $99/year from https://developer.apple.com.
