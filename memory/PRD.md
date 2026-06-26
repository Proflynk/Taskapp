# TaskForge — Product Requirements Document

## Problem statement (original)
> Build a task scheduler web app for team management and personal productivity. Key features: task assignment (personal + team), progress tracking, reminders, status monitoring. Homepage dashboard with current tasks, overdue tasks, daily task planning. Outlook calendar sync, email notifications, tech stack recommendation, implementation roadmap, and a local install build.

## User choices captured
- Auth: JWT (custom email/password)
- Email provider: Resend mentioned but no API key → MOCKED (toast + server log)
- Outlook sync: "Coming Soon" placeholder
- Scope: Personal + Team tasks
- Teams: Multiple workspaces

## Architecture
- **Backend**: FastAPI + Motor (async MongoDB), JWT in httpOnly cookies, bcrypt
- **Frontend**: React 19, React Router 7, Tailwind, iconoir-react, sonner
- **DB**: MongoDB with collections `users`, `workspaces`, `tasks`
- **Local install**: `docker compose up` runs UI + API + Mongo

## What's been implemented (v1, 2026-06-26)
- JWT auth: register / login / logout / me (httpOnly cookie)
- Seeded admin: `admin@taskforge.app / admin123`
- Workspaces: create, list, invite by email, delete (owner)
- Tasks: full CRUD with status (todo/in_progress/done/blocked), priority (low/medium/high), due dates, assignees, workspace scoping
- Dashboard: stat cards (Total / Due Today / Overdue / Completion), Today's Plan, In Progress, Overdue sections
- Tasks board: 4-column lane view with search, scope filter (all/personal/assigned/workspace), status filter
- Outlook Sync page: "Coming Soon" placeholder with disabled Connect button
- Settings: profile, mock email send form, docker install instructions
- Mock email notifications: assignment + workspace invite + progress updates log to backend & show toast
- Docker setup: `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`
- Tested end-to-end via testing agent — all flows pass

## Backlog
### P0 (next release)
- Wire real email provider (Resend) once API key is available
- Drag-and-drop on tasks board

### P1
- Outlook integration via Microsoft Graph (OAuth, calendar push, reminders)
- Recurring tasks
- Task comments / activity timeline
- Push/in-app reminder scheduler (background worker)

### P2
- Real-time updates (WebSocket)
- Mobile PWA polish
- Analytics dashboard (velocity, throughput, burn-down)
- Two-factor auth
