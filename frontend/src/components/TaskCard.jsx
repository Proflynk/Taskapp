import React from "react";
import { Calendar, User, Clock, Trash } from "iconoir-react";

const statusStyles = {
    todo: { label: "Todo", bg: "bg-zinc-100", text: "text-zinc-900" },
    in_progress: { label: "In Progress", bg: "bg-violet-300", text: "text-zinc-900" },
    done: { label: "Done", bg: "bg-lime-400", text: "text-zinc-900" },
    blocked: { label: "Blocked", bg: "bg-[#FFA69E]", text: "text-zinc-900" },
};

const priorityStyles = {
    low: "bg-white",
    medium: "bg-[#FFD6A5]",
    high: "bg-[#FFA69E]",
};

function formatDate(iso) {
    if (!iso) return "";
    try {
        const d = new Date(iso);
        return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    } catch {
        return "";
    }
}

function isOverdue(iso, status) {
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

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
    const s = statusStyles[task.status] || statusStyles.todo;
    const overdue = isOverdue(task.due_date, task.status);

    return (
        <div
            data-testid={`task-card-${task.id}`}
            className="brutal-card p-4 flex flex-col gap-3"
        >
            <div className="flex items-start justify-between gap-3">
                <button
                    onClick={() => onEdit?.(task)}
                    data-testid={`task-edit-${task.id}`}
                    className="flex-1 text-left"
                >
                    <h3 className="font-heading font-black text-lg leading-tight text-black break-words">
                        {task.title}
                    </h3>
                    {task.description && (
                        <p className="text-sm text-zinc-600 mt-1 line-clamp-2">{task.description}</p>
                    )}
                </button>
                {onDelete && (
                    <button
                        onClick={() => onDelete(task)}
                        data-testid={`task-delete-${task.id}`}
                        className="border-2 border-black p-1.5 bg-white hover:bg-[#FFA69E] transition-colors"
                        title="Delete"
                    >
                        <Trash width={14} height={14} strokeWidth={2.2} />
                    </button>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <span className={`brutal-badge ${s.bg} ${s.text}`}>{s.label}</span>
                <span className={`brutal-badge ${priorityStyles[task.priority]} text-black`}>
                    {task.priority}
                </span>
                {overdue && (
                    <span className="brutal-badge bg-[#FFA69E] text-black">
                        <Clock width={10} height={10} strokeWidth={2.5} />
                        Overdue
                    </span>
                )}
            </div>

            <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-3 text-zinc-600">
                    {task.due_date && (
                        <span className="inline-flex items-center gap-1 font-semibold">
                            <Calendar width={12} height={12} strokeWidth={2.2} />
                            {formatDate(task.due_date)}
                        </span>
                    )}
                    {task.assignee_name && (
                        <span className="inline-flex items-center gap-1 font-semibold">
                            <User width={12} height={12} strokeWidth={2.2} />
                            {task.assignee_name}
                        </span>
                    )}
                </div>
                {onStatusChange && (
                    <select
                        value={task.status}
                        onChange={(e) => onStatusChange(task, e.target.value)}
                        data-testid={`task-status-${task.id}`}
                        className="border-2 border-black bg-white px-2 py-1 text-xs font-bold uppercase"
                    >
                        <option value="todo">Todo</option>
                        <option value="in_progress">In Progress</option>
                        <option value="done">Done</option>
                        <option value="blocked">Blocked</option>
                    </select>
                )}
            </div>
        </div>
    );
}
