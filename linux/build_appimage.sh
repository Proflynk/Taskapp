#!/bin/bash
# Build TaskForge-<version>-x86_64.AppImage on a Linux runner.
# Output: linux/dist/TaskForge-<version>-x86_64.AppImage
set -euo pipefail

VERSION="${VERSION:-1.0.0}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APPDIR="$ROOT/linux/AppDir"
DIST="$ROOT/linux/dist"
mkdir -p "$DIST"

chmod +x "$APPDIR/AppRun"

# Stage payload
PAYLOAD="$APPDIR/payload"
rm -rf "$PAYLOAD"
mkdir -p "$PAYLOAD"
rsync -a --exclude node_modules --exclude .venv --exclude __pycache__ \
    --exclude build --exclude dist --exclude .git \
    "$ROOT/backend"  "$PAYLOAD/"
rsync -a --exclude node_modules --exclude .venv --exclude __pycache__ \
    --exclude build --exclude dist --exclude .git \
    "$ROOT/frontend" "$PAYLOAD/"
cp "$ROOT/docker-compose.yml" "$PAYLOAD/"

# Pull appimagetool if not present
TOOL="$ROOT/linux/appimagetool-x86_64.AppImage"
if [ ! -f "$TOOL" ]; then
    curl -fsSL -o "$TOOL" \
        "https://github.com/AppImage/AppImageKit/releases/download/continuous/appimagetool-x86_64.AppImage"
    chmod +x "$TOOL"
fi

OUT="$DIST/TaskForge-${VERSION}-x86_64.AppImage"
ARCH=x86_64 "$TOOL" --no-appstream "$APPDIR" "$OUT"
echo "Built $OUT"
