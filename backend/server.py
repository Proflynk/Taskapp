from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import uuid
import logging
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Literal
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response, status
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr, ConfigDict


# --- Mongo ---
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# --- App ---
app = FastAPI(title="TaskForge API")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
log = logging.getLogger("taskforge")

JWT_ALG = "HS256"
JWT_SECRET = os.environ["JWT_SECRET"]


# --- Helpers ---
def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id() -> str:
    return str(uuid.uuid4())


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


def set_auth_cookie(response: Response, token: str):
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=False,
        samesite="lax",
        max_age=60 * 60 * 24 * 7,
        path="/",
    )


# --- Models ---
class RegisterIn(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: str = "user"
    created_at: str


class WorkspaceIn(BaseModel):
    name: str
    description: Optional[str] = ""


class WorkspaceOut(BaseModel):
    id: str
    name: str
    description: str = ""
    owner_id: str
    members: List[str] = []
    created_at: str


class InviteIn(BaseModel):
    email: EmailStr


TaskStatus = Literal["todo", "in_progress", "done", "blocked"]
TaskPriority = Literal["low", "medium", "high"]


class TaskIn(BaseModel):
    title: str
    description: Optional[str] = ""
    status: TaskStatus = "todo"
    priority: TaskPriority = "medium"
    due_date: Optional[str] = None  # ISO string
    assignee_id: Optional[str] = None  # user id
    workspace_id: Optional[str] = None  # null = personal


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    due_date: Optional[str] = None
    assignee_id: Optional[str] = None
    workspace_id: Optional[str] = None


class TaskOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str = ""
    status: TaskStatus
    priority: TaskPriority
    due_date: Optional[str] = None
    assignee_id: Optional[str] = None
    assignee_name: Optional[str] = None
    workspace_id: Optional[str] = None
    creator_id: str
    creator_name: Optional[str] = None
    created_at: str
    updated_at: str
    completed_at: Optional[str] = None


# --- AUTH ---
@api.post("/auth/register", response_model=UserOut)
async def register(payload: RegisterIn, response: Response):
    email = payload.email.lower().strip()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user_doc = {
        "id": new_id(),
        "name": payload.name.strip(),
        "email": email,
        "password_hash": hash_password(payload.password),
        "role": "user",
        "created_at": now_iso(),
    }
    await db.users.insert_one(user_doc)
    token = create_access_token(user_doc["id"], email)
    set_auth_cookie(response, token)
    user_doc.pop("password_hash", None)
    user_doc.pop("_id", None)
    return user_doc


@api.post("/auth/login", response_model=UserOut)
async def login(payload: LoginIn, response: Response):
    email = payload.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["id"], email)
    set_auth_cookie(response, token)
    user.pop("password_hash", None)
    user.pop("_id", None)
    return user


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}


@api.get("/auth/me", response_model=UserOut)
async def me(user: dict = Depends(get_current_user)):
    return user


# --- WORKSPACES ---
@api.get("/workspaces", response_model=List[WorkspaceOut])
async def list_workspaces(user: dict = Depends(get_current_user)):
    cursor = db.workspaces.find(
        {"$or": [{"owner_id": user["id"]}, {"members": user["id"]}]}, {"_id": 0}
    )
    return await cursor.to_list(500)


@api.post("/workspaces", response_model=WorkspaceOut)
async def create_workspace(payload: WorkspaceIn, user: dict = Depends(get_current_user)):
    ws = {
        "id": new_id(),
        "name": payload.name.strip(),
        "description": (payload.description or "").strip(),
        "owner_id": user["id"],
        "members": [user["id"]],
        "created_at": now_iso(),
    }
    await db.workspaces.insert_one(ws)
    ws.pop("_id", None)
    return ws


@api.post("/workspaces/{ws_id}/invite", response_model=WorkspaceOut)
async def invite_member(ws_id: str, payload: InviteIn, user: dict = Depends(get_current_user)):
    ws = await db.workspaces.find_one({"id": ws_id}, {"_id": 0})
    if not ws:
        raise HTTPException(404, "Workspace not found")
    if ws["owner_id"] != user["id"]:
        raise HTTPException(403, "Only owner can invite")
    target = await db.users.find_one({"email": payload.email.lower().strip()}, {"_id": 0})
    if not target:
        raise HTTPException(404, "No user with that email. Ask them to sign up first.")
    if target["id"] in ws["members"]:
        return ws
    ws["members"].append(target["id"])
    await db.workspaces.update_one({"id": ws_id}, {"$set": {"members": ws["members"]}})
    # mock email log
    log.info(f"[EMAIL MOCK] Sent workspace invite to {target['email']} for workspace '{ws['name']}'")
    return ws


@api.get("/workspaces/{ws_id}/members", response_model=List[UserOut])
async def list_members(ws_id: str, user: dict = Depends(get_current_user)):
    ws = await db.workspaces.find_one({"id": ws_id})
    if not ws:
        raise HTTPException(404, "Workspace not found")
    if user["id"] not in ws["members"]:
        raise HTTPException(403, "Not a member")
    users = await db.users.find(
        {"id": {"$in": ws["members"]}}, {"_id": 0, "password_hash": 0}
    ).to_list(500)
    return users


@api.delete("/workspaces/{ws_id}")
async def delete_workspace(ws_id: str, user: dict = Depends(get_current_user)):
    ws = await db.workspaces.find_one({"id": ws_id})
    if not ws:
        raise HTTPException(404, "Workspace not found")
    if ws["owner_id"] != user["id"]:
        raise HTTPException(403, "Only owner can delete")
    await db.workspaces.delete_one({"id": ws_id})
    await db.tasks.delete_many({"workspace_id": ws_id})
    return {"ok": True}


# --- TASKS ---
async def _enrich_task(t: dict) -> dict:
    t.pop("_id", None)
    assignee_name = None
    creator_name = None
    if t.get("assignee_id"):
        a = await db.users.find_one({"id": t["assignee_id"]}, {"_id": 0, "name": 1})
        assignee_name = a["name"] if a else None
    if t.get("creator_id"):
        c = await db.users.find_one({"id": t["creator_id"]}, {"_id": 0, "name": 1})
        creator_name = c["name"] if c else None
    t["assignee_name"] = assignee_name
    t["creator_name"] = creator_name
    return t


async def _user_has_workspace_access(user_id: str, ws_id: Optional[str]) -> bool:
    if not ws_id:
        return True
    ws = await db.workspaces.find_one({"id": ws_id}, {"members": 1})
    if not ws:
        return False
    return user_id in ws.get("members", [])


@api.get("/tasks", response_model=List[TaskOut])
async def list_tasks(
    workspace_id: Optional[str] = None,
    scope: Optional[str] = None,  # 'personal' | 'assigned' | 'all'
    user: dict = Depends(get_current_user),
):
    q: dict = {}
    if scope == "personal":
        q = {"creator_id": user["id"], "workspace_id": None}
    elif scope == "assigned":
        q = {"assignee_id": user["id"]}
    elif workspace_id:
        if not await _user_has_workspace_access(user["id"], workspace_id):
            raise HTTPException(403, "No access to workspace")
        q = {"workspace_id": workspace_id}
    else:
        # all tasks user can see: personal + assigned + workspaces they belong to
        wss = await db.workspaces.find(
            {"members": user["id"]}, {"id": 1}
        ).to_list(500)
        ws_ids = [w["id"] for w in wss]
        q = {
            "$or": [
                {"creator_id": user["id"]},
                {"assignee_id": user["id"]},
                {"workspace_id": {"$in": ws_ids}},
            ]
        }
    docs = await db.tasks.find(q, {"_id": 0}).sort("created_at", -1).to_list(2000)
    return [await _enrich_task(t) for t in docs]


@api.post("/tasks", response_model=TaskOut)
async def create_task(payload: TaskIn, user: dict = Depends(get_current_user)):
    if payload.workspace_id and not await _user_has_workspace_access(user["id"], payload.workspace_id):
        raise HTTPException(403, "No access to workspace")
    t = {
        "id": new_id(),
        "title": payload.title.strip(),
        "description": (payload.description or "").strip(),
        "status": payload.status,
        "priority": payload.priority,
        "due_date": payload.due_date,
        "assignee_id": payload.assignee_id,
        "workspace_id": payload.workspace_id,
        "creator_id": user["id"],
        "created_at": now_iso(),
        "updated_at": now_iso(),
        "completed_at": None,
    }
    await db.tasks.insert_one(t)
    # mock email notification for assignment
    if payload.assignee_id and payload.assignee_id != user["id"]:
        a = await db.users.find_one({"id": payload.assignee_id}, {"email": 1, "name": 1})
        if a:
            log.info(f"[EMAIL MOCK] Notified {a['email']} of new task assignment: {t['title']}")
    return await _enrich_task(t)


@api.patch("/tasks/{task_id}", response_model=TaskOut)
async def update_task(task_id: str, payload: TaskUpdate, user: dict = Depends(get_current_user)):
    t = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    if not t:
        raise HTTPException(404, "Task not found")
    # access: creator, assignee, or workspace member
    allowed = t["creator_id"] == user["id"] or t.get("assignee_id") == user["id"]
    if not allowed and t.get("workspace_id"):
        allowed = await _user_has_workspace_access(user["id"], t["workspace_id"])
    if not allowed:
        raise HTTPException(403, "No access")

    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None or k in ["due_date", "assignee_id", "workspace_id", "description"]}
    if "status" in updates and updates["status"] == "done":
        updates["completed_at"] = now_iso()
    if "status" in updates and updates["status"] != "done":
        updates["completed_at"] = None
    updates["updated_at"] = now_iso()
    await db.tasks.update_one({"id": task_id}, {"$set": updates})
    new_doc = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    return await _enrich_task(new_doc)


@api.delete("/tasks/{task_id}")
async def delete_task(task_id: str, user: dict = Depends(get_current_user)):
    t = await db.tasks.find_one({"id": task_id})
    if not t:
        raise HTTPException(404, "Task not found")
    if t["creator_id"] != user["id"]:
        raise HTTPException(403, "Only creator can delete")
    await db.tasks.delete_one({"id": task_id})
    return {"ok": True}


@api.get("/tasks/stats")
async def task_stats(user: dict = Depends(get_current_user)):
    wss = await db.workspaces.find({"members": user["id"]}, {"id": 1}).to_list(500)
    ws_ids = [w["id"] for w in wss]
    base = {
        "$or": [
            {"creator_id": user["id"]},
            {"assignee_id": user["id"]},
            {"workspace_id": {"$in": ws_ids}},
        ]
    }
    all_tasks = await db.tasks.find(base, {"_id": 0}).to_list(5000)
    today = datetime.now(timezone.utc).date().isoformat()
    total = len(all_tasks)
    by_status = {"todo": 0, "in_progress": 0, "done": 0, "blocked": 0}
    overdue = 0
    due_today = 0
    for t in all_tasks:
        by_status[t.get("status", "todo")] = by_status.get(t.get("status", "todo"), 0) + 1
        dd = t.get("due_date")
        if dd and t.get("status") != "done":
            try:
                d = datetime.fromisoformat(dd.replace("Z", "+00:00")).date().isoformat()
                if d < today:
                    overdue += 1
                elif d == today:
                    due_today += 1
            except Exception:
                pass
    completion = round((by_status["done"] / total) * 100) if total else 0
    return {
        "total": total,
        "by_status": by_status,
        "overdue": overdue,
        "due_today": due_today,
        "completion_rate": completion,
    }


# --- EMAIL (mocked) ---
class EmailTestIn(BaseModel):
    to: EmailStr
    subject: str
    body: str


@api.post("/email/send")
async def send_email_mock(payload: EmailTestIn, user: dict = Depends(get_current_user)):
    log.info(f"[EMAIL MOCK] from={user['email']} to={payload.to} subject={payload.subject}")
    return {"ok": True, "mocked": True, "message": "Email queued (mock)"}


# --- Health ---
@api.get("/")
async def root():
    return {"service": "taskforge", "status": "ok"}


# --- App wiring ---
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.workspaces.create_index("id", unique=True)
    await db.tasks.create_index("id", unique=True)
    # seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@taskforge.app").lower()
    admin_pw = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "id": new_id(),
            "name": "Admin",
            "email": admin_email,
            "password_hash": hash_password(admin_pw),
            "role": "admin",
            "created_at": now_iso(),
        })
        log.info(f"Seeded admin user: {admin_email}")
    elif not verify_password(admin_pw, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_password(admin_pw)}})


@app.on_event("shutdown")
async def shutdown():
    client.close()
