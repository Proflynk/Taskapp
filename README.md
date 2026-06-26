# TaskForge

A neo-brutalist task scheduler for personal productivity and team management.

## Features
- Personal + team task assignment
- Multi-workspace collaboration with email-based member invites
- Status board (Todo / In Progress / Done / Blocked) with priority and due dates
- Dashboard with **Today's Plan**, **In Progress**, and **Overdue** sections
- Stat cards: total, due-today, overdue, completion rate
- JWT auth (httpOnly cookies) with seeded admin
- **Outlook calendar sync** — Coming soon placeholder
- Email notifications — currently mocked (toast + server log). Drop-in ready for Resend/SendGrid.

## Tech Stack
- **Frontend**: React 19, React Router 7, Tailwind, shadcn/ui base, iconoir-react, Sonner
- **Backend**: FastAPI, Motor (async Mongo), PyJWT, bcrypt
- **Database**: MongoDB

## Windows installer build (`.exe`)
A complete Inno Setup project lives at `windows/installer/` (icon already
generated). The repo also ships a GitHub Actions workflow at
`.github/workflows/release.yml` that:

- Builds **Windows `.exe`**, **macOS `.dmg`**, and **Linux `.AppImage`** on
  every push to `main`
- Attaches all three to a **GitHub Release** automatically on `v*` tags
- Optionally code-signs the Windows installer if you set the
  `TASKFORGE_SIGN_CERT_BASE64` + `TASKFORGE_SIGN_PASSWORD` repo secrets

So the simplest way to get installers is:

1. `git push` this project to a GitHub repo.
2. Open the **Actions** tab → grab the three artifacts (`TaskForge-Windows`,
   `TaskForge-macOS`, `TaskForge-Linux`), **or**
3. `git tag v1.0.0 && git push --tags` to also get a polished GitHub Release.

If you'd rather build locally, see **[WINDOWS_INSTALL.md](./WINDOWS_INSTALL.md)** and `windows/installer/BUILD_EXE.md`.

## Run locally on your laptop (Docker)
Prereqs: Docker Desktop or Docker + Compose v2.

```bash
docker compose up --build
```

- UI: http://localhost:3000
- API: http://localhost:8001/api
- Login: `admin@taskforge.app` / `admin123`

### Windows users
See **[WINDOWS_INSTALL.md](./WINDOWS_INSTALL.md)** for a one-double-click installer (`windows\install.bat`) that handles Docker Desktop setup, builds the images and opens the app for you.

## Local dev without Docker
```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8001 --reload

# Frontend (in another terminal)
cd frontend
yarn install
echo "REACT_APP_BACKEND_URL=http://localhost:8001" > .env
yarn start
```

## API quickstart
```bash
curl -c c.txt -X POST http://localhost:8001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@taskforge.app","password":"admin123"}'
curl -b c.txt http://localhost:8001/api/tasks
```

## Roadmap
1. **v1 (this build)** — auth, workspaces, tasks, dashboard, mocked email
2. **v1.1** — drag-and-drop board, recurring tasks, comments
3. **v1.2** — Resend/SendGrid email integration with template scheduling
4. **v1.3** — Microsoft Graph (Outlook calendar + reminders)
5. **v2** — Real-time updates (WebSocket), mobile PWA, analytics
