import React, { useEffect, useState } from "react";
import api, { formatApiErrorDetail } from "@/lib/api";
import { toast } from "sonner";
import { Xmark } from "iconoir-react";

const empty = {
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
    due_date: "",
    assignee_id: "",
    workspace_id: "",
};

export default function TaskFormDialog({ open, onClose, onSaved, initial, workspaces }) {
    const [form, setForm] = useState(empty);
    const [members, setMembers] = useState([]);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (open) {
            setForm(
                initial
                    ? {
                          ...empty,
                          ...initial,
                          due_date: initial.due_date ? initial.due_date.slice(0, 10) : "",
                          assignee_id: initial.assignee_id || "",
                          workspace_id: initial.workspace_id || "",
                      }
                    : empty
            );
        }
    }, [open, initial]);

    useEffect(() => {
        const load = async () => {
            if (!form.workspace_id) {
                setMembers([]);
                return;
            }
            try {
                const { data } = await api.get(`/workspaces/${form.workspace_id}/members`);
                setMembers(data);
            } catch {
                setMembers([]);
            }
        };
        load();
    }, [form.workspace_id]);

    if (!open) return null;

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                title: form.title.trim(),
                description: form.description,
                status: form.status,
                priority: form.priority,
                due_date: form.due_date ? new Date(form.due_date).toISOString() : null,
                assignee_id: form.assignee_id || null,
                workspace_id: form.workspace_id || null,
            };
            if (initial?.id) {
                await api.patch(`/tasks/${initial.id}`, payload);
                toast.success("Task updated");
            } else {
                await api.post("/tasks", payload);
                toast.success("Task created");
                if (payload.assignee_id) {
                    toast("Email Sent", { description: "Assignee notified (mock)." });
                }
            }
            onSaved?.();
            onClose?.();
        } catch (e) {
            toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Failed to save");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40 p-4"
            onClick={onClose}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="brutal-card w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
                data-testid="task-form-dialog"
            >
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-heading font-black text-2xl">
                        {initial?.id ? "Edit Task" : "New Task"}
                    </h2>
                    <button
                        onClick={onClose}
                        data-testid="task-form-close"
                        className="border-2 border-black p-1.5 bg-white"
                    >
                        <Xmark width={18} height={18} strokeWidth={2.5} />
                    </button>
                </div>

                <form onSubmit={submit} className="flex flex-col gap-4">
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider">Title</label>
                        <input
                            data-testid="task-input-title"
                            className="brutal-input mt-1"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            required
                        />
                    </div>

                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider">Description</label>
                        <textarea
                            data-testid="task-input-description"
                            className="brutal-input mt-1 min-h-[80px]"
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider">Status</label>
                            <select
                                data-testid="task-input-status"
                                className="brutal-input mt-1"
                                value={form.status}
                                onChange={(e) => setForm({ ...form, status: e.target.value })}
                            >
                                <option value="todo">Todo</option>
                                <option value="in_progress">In Progress</option>
                                <option value="done">Done</option>
                                <option value="blocked">Blocked</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider">Priority</label>
                            <select
                                data-testid="task-input-priority"
                                className="brutal-input mt-1"
                                value={form.priority}
                                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider">Due date</label>
                        <input
                            data-testid="task-input-due-date"
                            type="date"
                            className="brutal-input mt-1"
                            value={form.due_date}
                            onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider">Workspace</label>
                        <select
                            data-testid="task-input-workspace"
                            className="brutal-input mt-1"
                            value={form.workspace_id}
                            onChange={(e) =>
                                setForm({ ...form, workspace_id: e.target.value, assignee_id: "" })
                            }
                        >
                            <option value="">Personal (just me)</option>
                            {workspaces?.map((w) => (
                                <option key={w.id} value={w.id}>
                                    {w.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {form.workspace_id && (
                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider">Assignee</label>
                            <select
                                data-testid="task-input-assignee"
                                className="brutal-input mt-1"
                                value={form.assignee_id}
                                onChange={(e) => setForm({ ...form, assignee_id: e.target.value })}
                            >
                                <option value="">Unassigned</option>
                                {members.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name} ({m.email})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={saving}
                        data-testid="task-form-submit"
                        className="brutal-btn mt-2"
                    >
                        {saving ? "Saving..." : initial?.id ? "Save changes" : "Create task"}
                    </button>
                </form>
            </div>
        </div>
    );
}
