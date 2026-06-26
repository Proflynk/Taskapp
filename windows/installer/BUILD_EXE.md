# Build TaskForge-Setup.exe

This folder contains everything needed to produce a polished Windows installer
for TaskForge. Run the build once on **any** Windows 10/11 machine and you get
a single `TaskForge-Setup-1.0.0.exe` you can share with non-technical users.

## What end users get
- A wizard installer with TaskForge branding, EULA and pre-install info screen
- Optional desktop & Start Menu shortcuts
- A pre-flight check that detects missing Docker Desktop and offers to open the
  Docker download page
- Post-install step that builds images, starts containers and opens the app
- A proper Add/Remove Programs entry. Uninstall cleans up containers, images
  and the local database volume.

## One-time setup on the Windows build machine

1. Install **Inno Setup 6** (free):
   https://jrsoftware.org/isinfo.php
   Pick the default options. Make sure `ISCC.exe` is at
   `C:\Program Files (x86)\Inno Setup 6\ISCC.exe`.

2. (Optional) Place a `taskforge.ico` file at
   `windows\assets\taskforge.ico`. A 256x256 multi-resolution `.ico` is ideal.
   You can generate one from a PNG at https://www.icoconverter.com/.
   If you skip this step, Inno Setup falls back to its default icon.

3. Copy the **entire project** to a folder on Windows
   (the build script must see `backend\`, `frontend\`, `windows\`,
   `docker-compose.yml`, `README.md` and `WINDOWS_INSTALL.md` at the root).

## Build the installer

From `windows\installer\` on the Windows machine:

```bat
build.bat
```

Output: `windows\installer\dist\TaskForge-Setup-1.0.0.exe`

## Code-sign the installer (recommended for distribution)

Unsigned `.exe` files trigger Windows SmartScreen warnings ("Unknown
publisher"). To sign:

1. Buy a **Windows Code Signing Certificate** (Sectigo, DigiCert, SSL.com,
   etc. ~$70-300/year). For mass-distribution, an **EV Code Signing
   Certificate** removes SmartScreen warnings immediately; a standard
   certificate builds reputation over time.

2. Install `signtool.exe` (ships with the **Windows 10/11 SDK**:
   https://developer.microsoft.com/en-us/windows/downloads/windows-sdk/).

3. Export your certificate to a `.pfx` file with a password.

4. Set environment variables before running `build.bat`:
   ```bat
   set TASKFORGE_SIGN_CERT=C:\secrets\taskforge-codesign.pfx
   set TASKFORGE_SIGN_PASSWORD=your-pfx-password
   build.bat
   ```
   `build.bat` will automatically sign the produced installer with a SHA-256
   timestamp from `timestamp.digicert.com`.

5. Verify the signature:
   ```bat
   signtool verify /pa /v dist\TaskForge-Setup-1.0.0.exe
   ```

## Automate it with CI (GitHub Actions)

Create `.github\workflows\windows-installer.yml`:

```yaml
name: Build Windows Installer
on:
  push:
    tags: ['v*']

jobs:
  build:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v4

      - name: Install Inno Setup
        run: choco install innosetup -y

      - name: Compile installer
        run: |
          cd windows\installer
          .\build.bat

      - name: Upload artifact
        uses: actions/upload-artifact@v4
        with:
          name: TaskForge-Setup
          path: windows\installer\dist\*.exe
```

Push a tag like `v1.0.0` and a signed (or unsigned) installer is produced
automatically. To sign in CI, add `TASKFORGE_SIGN_CERT` (base64-encoded `.pfx`)
and `TASKFORGE_SIGN_PASSWORD` as GitHub secrets and decode them in a step
before `build.bat`.

## File layout

```
windows\installer\
├── TaskForge.iss      ← Inno Setup script (the recipe)
├── build.bat          ← one-shot compile + optional sign
├── LICENSE.txt        ← shown to user during install
├── README_BEFORE.txt  ← pre-install info screen
├── BUILD_EXE.md       ← this file
├── assets\
│   └── taskforge.ico  ← (you provide) installer & shortcut icon
└── dist\              ← output folder for the compiled .exe
```

## Versioning

When you ship a new build, bump `MyAppVersion` at the top of `TaskForge.iss`.
The output filename and Add/Remove Programs version pick it up automatically.
