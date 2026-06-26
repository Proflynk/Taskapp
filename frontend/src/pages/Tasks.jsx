import React, { useEffect, useMemo, useState } from "react";
import api from "@/lib/api";
import TaskCard from "@/components/TaskCard";
import TaskFormDialog from "@/components/TaskFormDialog";
import { toast } from "sonner";
import { Plus, Search } from "iconoir-react";

const STATUSES = ["todo", "in_progress", "done", "blocked"];

export default function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [workspaces, setWorkspaces] = useState([]);
    const [scope, setScope] = useState("all"); // all | personal | assigned | ws id
    const [statusFilter, setStatusFilter] = useState("");
    const [q, setQ] = useState("");
    const [openForm, setOpenForm] = useState(false);
    const [editing, setEditing] = useState(null);

    const load = async () => {
        try {
            const params = {};
            if (scope === "personal") params.scope = "personal";
            else if (scope === "assigned") params.scope = "assigned";
            else if (scope.startsWith("ws:")) params.workspace_id = scope.slice(3);
            const [t, w] = await Promise.all([
                api.get("/tasks", { params }),
                api.get("/workspaces"),
            ]);
            setTasks(t.data);
            setWorkspaces(w.data);
        } catch {
            toast.error("Failed to load tasks");
        }
    };

    useEffect(() => {
        load();
    }, [scope]);

    const filtered = useMemo(() => {
        return tasks.filter((t) => {
            if (statusFilter && t.status !== statusFilter) return false;
            if (q && !t.title.toLowerCase().includes(q.toLowerCase())) return false;
            return true;
        });
    }, [tasks, statusFilter, q]);

    const board = useMemo(() => {
        const m = { todo: [], in_progress: [], done: [], blocked: [] };
        for (const t of filtered) m[t.status]?.push(t);
        return m;
    }, [filtered]);

    const handleStatusChange = async (task, status) => {
        try {
            await api.patch(`/tasks/${task.id}`, { status });
            toast.success(`Marked ${status.replace("_", " ")}`);
            load();
        } catch {
            toast.error("Could not update");
        }
    };

    const handleDelete = async (task) => {
        if (!confirm(`Delete "${task.title}"?`)) return;
        try {
            await api.delete(`/tasks/${task.id}`);
            toast.success("Deleted");
            load();
        } catch {
            toast.error("Failed to delete");
        }
    };

    const columnAccents = {
        todo: "bg-zinc-100",
        in_progress: "bg-violet-300",
        done: "bg-lime-400",
        blocked: "bg-[#FFA69E]",
    };
    const columnLabels = {
        todo: "Todo",
        in_progress: "In Progress",
        done: "Done",
        blocked: "Blocked",
    };

    return (
        <div className="p-6 md:p-8 lg:p-10 max-w-7xl">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
                <div>
                    <h1 className="font-heading font-black text-4xl sm:text-5xl tracking-tighter">
                        Tasks
                    </h1>
                    <p className="text-base text-zinc-600 mt-2">All your work, organized into lanes.</p>
                </div>
                <button
                    onClick={() => {
                        setEditing(null);
                        setOpenForm(true);
                    }}
                    data-testid="tasks-new"
                    className="brutal-btn flex items-center gap-2 self-start"
                >
                    <Plus width={16} height={16} strokeWidth={2.5} />
                    New Task
                </button>
            </div>

            {/* Filters */}
            <div className="brutal-card p-4 mb-8 flex flex-col md:flex-row gap-3 md:items-center">
                <div className="flex-1 relative">
                    <Search
                        width={16}
                        height={16}
                        strokeWidth={2.5}
                        className="absolute left-3 top-1/2 -translate-y-1/2"
                    />
                    <input
                        data-testid="tasks-search"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Search tasks..."
                        className="brutal-input pl-9"
                    />
                </div>
                <select
                    data-testid="tasks-scope"
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                    className="brutal-input md:w-56"
                >
                    <option value="all">All visible tasks</option>
                    <option value="personal">Personal only</option>
                    <option value="assigned">Assigned to me</option>
                    {workspaces.map((w) => (
                        <option key={w.id} value={`ws:${w.id}`}>
                            Workspace: {w.name}
                        </option>
                    ))}
                </select>
                <select
                    data-testid="tasks-status-filter"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="brutal-input md:w-44"
                >
                    <option value="">All statuses</option>
                    {STATUSES.map((s) => (
                        <option key={s} value={s}>
                            {columnLabels[s]}
                        </option>
                    ))}
                </select>
            </div>

            {/* Board */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                {STATUSES.map((s) => (
                    <div key={s} data-testid={`column-${s}`}>
                        <div className="flex items-center gap-2 mb-3">
                            <div className={`w-5 h-5 ${columnAccents[s]} border-2 border-black`} />
                            <h2 className="font-heading font-black text-lg uppercase tracking-tight">
                                {columnLabels[s]}
                            </h2>
                            <span className="text-xs font-bold text-zinc-500">{board[s].length}</span>
                        </div>
                        <div className="flex flex-col gap-3">
                            {board[s].length === 0 && (
                                <div className="border-2 border-dashed border-black/30 p-4 text-xs text-zinc-500">
                                    No tasks
                                </div>
                            )}
                            {board[s].map((t) => (
                                <TaskCard
                                    key={t.id}
                                    task={t}
                                    onEdit={(task) => {
                                        setEditing(task);
                                        setOpenForm(true);
                                    }}
                                    onDelete={handleDelete}
                                    onStatusChange={handleStatusChange}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <TaskFormDialog
                open={openForm}
                onClose={() => setOpenForm(false)}
                onSaved={load}
                initial={editing}
                workspaces={workspaces}
            />
        </div>
    );
}
