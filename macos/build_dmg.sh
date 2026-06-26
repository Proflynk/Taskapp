#!/bin/bash
# Build TaskForge.dmg on a macOS runner.
# Inputs: project root (one level up from this script)
# Output: dist/TaskForge-<version>.dmg
set -euo pipefail

VERSION="${VERSION:-1.0.0}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STAGE="$ROOT/macos/stage"
APP="$STAGE/TaskForge.app"
DIST="$ROOT/macos/dist"

rm -rf "$STAGE" "$DIST"
mkdir -p "$STAGE" "$DIST"

# 1. Copy the .app skeleton
cp -R "$ROOT/macos/TaskForge.app" "$APP"
chmod +x "$APP/Contents/MacOS/TaskForge"

# 2. Build .icns from the 1024 PNG
ICONSET="$STAGE/taskforge.iconset"
mkdir -p "$ICONSET"
SRC="$ROOT/assets/taskforge_1024.png"
sips -z 16 16     "$SRC" --out "$ICONSET/icon_16x16.png"      >/dev/null
sips -z 32 32     "$SRC" --out "$ICONSET/icon_16x16@2x.png"   >/dev/null
sips -z 32 32     "$SRC" --out "$ICONSET/icon_32x32.png"      >/dev/null
sips -z 64 64     "$SRC" --out "$ICONSET/icon_32x32@2x.png"   >/dev/null
sips -z 128 128   "$SRC" --out "$ICONSET/icon_128x128.png"    >/dev/null
sips -z 256 256   "$SRC" --out "$ICONSET/icon_128x128@2x.png" >/dev/null
sips -z 256 256   "$SRC" --out "$ICONSET/icon_256x256.png"    >/dev/null
sips -z 512 512   "$SRC" --out "$ICONSET/icon_256x256@2x.png" >/dev/null
sips -z 512 512   "$SRC" --out "$ICONSET/icon_512x512.png"    >/dev/null
cp "$SRC" "$ICONSET/icon_512x512@2x.png"
iconutil -c icns "$ICONSET" -o "$APP/Contents/Resources/taskforge.icns"

# 3. Stage the payload (backend, frontend, docker-compose.yml) inside Resources
PAYLOAD="$APP/Contents/Resources/payload"
mkdir -p "$PAYLOAD"
rsync -a --exclude node_modules --exclude .venv --exclude __pycache__ \
    --exclude build --exclude dist --exclude .git \
    "$ROOT/backend"  "$PAYLOAD/"
rsync -a --exclude node_modules --exclude .venv --exclude __pycache__ \
    --exclude build --exclude dist --exclude .git \
    "$ROOT/frontend" "$PAYLOAD/"
cp "$ROOT/docker-compose.yml" "$PAYLOAD/"
cp "$ROOT/README.md" "$PAYLOAD/" || true

# 4. Create the DMG
DMG="$DIST/TaskForge-${VERSION}.dmg"
hdiutil create -volname "TaskForge" -srcfolder "$STAGE" -ov -format UDZO "$DMG"

echo "Built $DMG"
