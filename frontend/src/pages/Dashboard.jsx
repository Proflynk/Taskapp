import React, { useEffect, useMemo, useState } from "react";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import TaskCard from "@/components/TaskCard";
import TaskFormDialog from "@/components/TaskFormDialog";
import { toast } from "sonner";
import { Plus, Calendar, WarningTriangle, CheckCircle, Clock } from "iconoir-react";

function todayISO() {
    return new Date().toISOString().slice(0, 10);
}
function isSameDay(iso, dayISO) {
    if (!iso) return false;
    try {
        return new Date(iso).toISOString().slice(0, 10) === dayISO;
    } catch {
        return false;
    }
}
function isOverdueDate(iso, status) {
    if (!iso || status === "done") return false;
    try {
        const d = new Date(iso);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return d < today;
    } catch {
        return false;
    }
}

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [workspaces, setWorkspaces] = useState([]);
    const [openForm, setOpenForm] = useState(false);
    const [editing, setEditing] = useState(null);

    const load = async () => {
        try {
            const [s, t, w] = await Promise.all([
                api.get("/tasks/stats"),
                api.get("/tasks"),
                api.get("/workspaces"),
            ]);
            setStats(s.data);
            setTasks(t.data);
            setWorkspaces(w.data);
        } catch (e) {
            toast.error("Failed to load dashboard");
        }
    };

    useEffect(() => {
        load();
    }, []);

    const today = todayISO();
    const overdueTasks = useMemo(
        () => tasks.filter((t) => isOverdueDate(t.due_date, t.status)),
        [tasks]
    );
    const todayTasks = useMemo(
        () => tasks.filter((t) => isSameDay(t.due_date, today) && t.status !== "done"),
        [tasks, today]
    );
    const inProgress = useMemo(() => tasks.filter((t) => t.status === "in_progress"), [tasks]);

    const handleStatusChange = async (task, status) => {
        try {
            await api.patch(`/tasks/${task.id}`, { status });
            toast.success(`Marked as ${status.replace("_", " ")}`);
            if (status === "done") toast("Email Sent", { description: "Progress update notified (mock)." });
            load();
        } catch {
            toast.error("Could not update");
        }
    };

    const handleDelete = async (task) => {
        if (!confirm(`Delete "${task.title}"?`)) return;
        try {
            await api.delete(`/tasks/${task.id}`);
            toast.success("Task deleted");
            load();
        } catch {
            toast.error("Failed to delete");
        }
    };

    const statCards = [
        {
            label: "Total Tasks",
            value: stats?.total ?? 0,
            color: "bg-white",
            icon: Calendar,
        },
        {
            label: "Due Today",
            value: stats?.due_today ?? 0,
            color: "bg-[#FFD6A5]",
            icon: Clock,
        },
        {
            label: "Overdue",
            value: stats?.overdue ?? 0,
            color: "bg-[#FFA69E]",
            icon: WarningTriangle,
        },
        {
            label: "Completion",
            value: `${stats?.completion_rate ?? 0}%`,
            color: "bg-lime-400",
            icon: CheckCircle,
        },
    ];

    return (
        <div className="p-6 md:p-8 lg:p-10 max-w-7xl">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
                <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
                        {new Date().toLocaleDateString(undefined, {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                        })}
                    </p>
                    <h1 className="font-heading font-black text-4xl sm:text-5xl tracking-tighter leading-none">
                        Hello, {user?.name?.split(" ")[0]}.
                    </h1>
                    <p className="text-base text-zinc-600 mt-2">
                        Here's your task overview across personal and team work.
                    </p>
                </div>
                <button
                    onClick={() => {
                        setEditing(null);
                        setOpenForm(true);
                    }}
                    data-testid="dashboard-new-task"
                    className="brutal-btn flex items-center gap-2 self-start"
                >
                    <Plus width={16} height={16} strokeWidth={2.5} />
                    New Task
                </button>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                {statCards.map((c) => {
                    const Icon = c.icon;
                    return (
                        <div
                            key={c.label}
                            data-testid={`stat-${c.label.toLowerCase().replace(/\s/g, "-")}`}
                            className={`brutal-card ${c.color} p-5`}
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase tracking-widest">
                                    {c.label}
                                </span>
                                <Icon width={18} height={18} strokeWidth={2.2} />
                            </div>
                            <p className="font-heading font-black text-4xl mt-3">{c.value}</p>
                        </div>
                    );
                })}
            </div>

            {/* Three columns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
                <Section
                    title="Today's Plan"
                    accent="bg-[#FFD6A5]"
                    empty="Nothing scheduled for today — enjoy a clean slate."
                    tasks={todayTasks}
                    onEdit={(t) => {
                        setEditing(t);
                        setOpenForm(true);
                    }}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                    testid="section-today"
                />
                <Section
                    title="In Progress"
                    accent="bg-violet-300"
                    empty="No work in progress. Move a task forward!"
                    tasks={inProgress}
                    onEdit={(t) => {
                        setEditing(t);
                        setOpenForm(true);
                    }}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                    testid="section-in-progress"
                />
                <Section
                    title="Overdue"
                    accent="bg-[#FFA69E]"
                    empty="No overdue tasks. You're on top of things."
                    tasks={overdueTasks}
                    onEdit={(t) => {
                        setEditing(t);
                        setOpenForm(true);
                    }}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                    testid="section-overdue"
                />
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

function Section({ title, accent, empty, tasks, onEdit, onDelete, onStatusChange, testid }) {
    return (
        <section data-testid={testid}>
            <div className="flex items-center gap-3 mb-4">
                <div className={`w-6 h-6 ${accent} border-2 border-black`} />
                <h2 className="font-heading font-black text-2xl tracking-tight">{title}</h2>
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                    {tasks.length}
                </span>
            </div>
            <div className="flex flex-col gap-3">
                {tasks.length === 0 ? (
                    <div className="brutal-card p-5 text-sm text-zinc-600">{empty}</div>
                ) : (
                    tasks
                        .slice(0, 6)
                        .map((t) => (
                            <TaskCard
                                key={t.id}
                                task={t}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onStatusChange={onStatusChange}
                            />
                        ))
                )}
            </div>
        </section>
    );
}
