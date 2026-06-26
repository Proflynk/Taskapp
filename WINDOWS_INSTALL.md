# TaskForge — Install on Windows

This guide gets TaskForge running on your Windows laptop with **one double-click**.

---

## Option A — Docker Desktop (recommended, easiest)

### 1. Install prerequisites (one time)
Download and install **Docker Desktop for Windows**:
- https://www.docker.com/products/docker-desktop/

> On Windows 10/11 Home, Docker Desktop will enable WSL 2 automatically. Just say *yes* to every prompt and reboot when asked.

After install, **open Docker Desktop** and wait for the whale icon in the system tray to stop animating.

### 2. Get the TaskForge source
- Download the project zip from your source (GitHub / Emergent) and **extract it** anywhere, e.g. `C:\Apps\taskforge\`.

### 3. Run the installer
Inside the extracted folder, open the `windows\` folder and **double-click `install.bat`**.

The script will:
- Verify Docker is installed and running
- Build the backend, frontend and MongoDB images
- Start everything in the background
- Open `http://localhost:3000` in your browser

First run takes ~3–5 minutes. Subsequent starts take a few seconds.

### 4. Login
- URL: http://localhost:3000
- Email: `admin@taskforge.app`
- Password: `admin123`

### Day-to-day usage
| Action | Script |
|---|---|
| Start TaskForge | `windows\start.bat` |
| Stop TaskForge | `windows\stop.bat` |
| Uninstall (remove DB) | `windows\uninstall.bat` |
| View logs | `docker compose logs -f` |

The database is persisted in a Docker volume (`taskforge_mongo`) so your tasks survive restarts.

---

## Option B — Native install (no Docker)

If you can't install Docker on a locked-down corporate laptop, you can run the stack natively.

### Prerequisites
1. **Python 3.11+** — https://www.python.org/downloads/windows/ *(check "Add Python to PATH" during install)*
2. **Node.js 20 LTS** — https://nodejs.org/en/download/
3. **Yarn** — open PowerShell and run: `npm install -g yarn`
4. **MongoDB Community Server** — https://www.mongodb.com/try/download/community *(install as a Windows Service so it starts automatically)*

### Setup (PowerShell)
```powershell
# from the project root
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# In a 2nd terminal:
cd frontend
yarn install
"REACT_APP_BACKEND_URL=http://localhost:8001" | Out-File -Encoding ascii .env
```

### Run
```powershell
# Terminal 1 — backend
cd backend
.\.venv\Scripts\Activate.ps1
uvicorn server:app --host 0.0.0.0 --port 8001 --reload

# Terminal 2 — frontend
cd frontend
yarn start
```

Open http://localhost:3000.

---

## Troubleshooting

**"Docker is not running"** — open Docker Desktop and wait for the whale icon to be solid (not animating), then retry.

**Port already in use** — something else is on 3000, 8001 or 27017. Edit `docker-compose.yml` and change the left side of each `ports:` mapping (e.g. `3001:3000`).

**Login fails immediately** — the admin user is seeded on backend startup. Wait ~15 seconds after `install.bat` finishes, then retry. Or check logs: `docker compose logs backend`.

**Reset the database** — `windows\uninstall.bat` then `windows\install.bat` will give you a clean slate.

---

## Building a single-file installer (advanced)
For a true one-click `.exe` installer (e.g. for distribution to non-technical users), wrap `install.bat` with **Inno Setup** (https://jrsoftware.org/isinfo.php). A starter `.iss` script:

```iss
[Setup]
AppName=TaskForge
AppVersion=1.0
DefaultDirName={pf}\TaskForge
OutputBaseFilename=TaskForge-Setup

[Files]
Source: "..\*"; DestDir: "{app}"; Flags: recursesubdirs

[Run]
Filename: "{app}\windows\install.bat"; Flags: postinstall

[Icons]
Name: "{commondesktop}\TaskForge"; Filename: "{app}\windows\start.bat"
```

Compile with Inno Setup → ship `TaskForge-Setup.exe`. The end user double-clicks once and gets a desktop shortcut.
