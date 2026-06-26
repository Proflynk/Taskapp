import React, { useEffect, useState } from "react";
import api, { formatApiErrorDetail } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Plus, UserPlus, Trash, Group } from "iconoir-react";

export default function Workspaces() {
    const { user } = useAuth();
    const [workspaces, setWorkspaces] = useState([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [creating, setCreating] = useState(false);
    const [openInvite, setOpenInvite] = useState(null);
    const [inviteEmail, setInviteEmail] = useState("");
    const [membersMap, setMembersMap] = useState({});

    const load = async () => {
        try {
            const { data } = await api.get("/workspaces");
            setWorkspaces(data);
            const m = {};
            for (const w of data) {
                try {
                    const { data: ms } = await api.get(`/workspaces/${w.id}/members`);
                    m[w.id] = ms;
                } catch {
                    m[w.id] = [];
                }
            }
            setMembersMap(m);
        } catch {
            toast.error("Failed to load workspaces");
        }
    };

    useEffect(() => {
        load();
    }, []);

    const create = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            await api.post("/workspaces", { name, description });
            toast.success("Workspace created");
            setName("");
            setDescription("");
            load();
        } catch (e) {
            toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Failed");
        } finally {
            setCreating(false);
        }
    };

    const invite = async (ws) => {
        try {
            await api.post(`/workspaces/${ws.id}/invite`, { email: inviteEmail });
            toast.success("Member added");
            toast("Email Sent", { description: `Invitation queued to ${inviteEmail} (mock).` });
            setInviteEmail("");
            setOpenInvite(null);
            load();
        } catch (e) {
            toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Failed");
        }
    };

    const remove = async (ws) => {
        if (!confirm(`Delete workspace "${ws.name}" and all its tasks?`)) return;
        try {
            await api.delete(`/workspaces/${ws.id}`);
            toast.success("Workspace deleted");
            load();
        } catch {
            toast.error("Failed");
        }
    };

    return (
        <div className="p-6 md:p-8 lg:p-10 max-w-7xl">
            <div className="mb-8">
                <h1 className="font-heading font-black text-4xl sm:text-5xl tracking-tighter">
                    Workspaces
                </h1>
                <p className="text-base text-zinc-600 mt-2">
                    Group people and tasks. Invite teammates by email.
                </p>
            </div>

            {/* Create form */}
            <form
                onSubmit={create}
                className="brutal-card p-6 mb-10 grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-end"
            >
                <div>
                    <label className="text-xs font-bold uppercase tracking-wider">Name</label>
                    <input
                        data-testid="workspace-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="brutal-input mt-1"
                        placeholder="Marketing team"
                    />
                </div>
                <div>
                    <label className="text-xs font-bold uppercase tracking-wider">Description</label>
                    <input
                        data-testid="workspace-description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="brutal-input mt-1"
                        placeholder="What this team owns"
                    />
                </div>
                <button
                    type="submit"
                    disabled={creating}
                    data-testid="workspace-create"
                    className="brutal-btn flex items-center justify-center gap-2"
                >
                    <Plus width={16} height={16} strokeWidth={2.5} />
                    {creating ? "Creating..." : "Create"}
                </button>
            </form>

            {/* List */}
            {workspaces.length === 0 ? (
                <div className="brutal-card p-6 text-sm text-zinc-600">
                    You don't belong to any workspace yet. Create one above.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {workspaces.map((w) => {
                        const isOwner = w.owner_id === user?.id;
                        const members = membersMap[w.id] || [];
                        return (
                            <div
                                key={w.id}
                                data-testid={`workspace-card-${w.id}`}
                                className="brutal-card p-6"
                            >
                                <div className="flex items-start justify-between gap-3 mb-3">
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 bg-violet-300 border-2 border-black flex items-center justify-center">
                                            <Group width={18} height={18} strokeWidth={2.2} />
                                        </div>
                                        <div>
                                            <h2 className="font-heading font-black text-2xl leading-tight">
                                                {w.name}
                                            </h2>
                                            {w.description && (
                                                <p className="text-sm text-zinc-600 mt-1">
                                                    {w.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    {isOwner && (
                                        <button
                                            onClick={() => remove(w)}
                                            data-testid={`workspace-delete-${w.id}`}
                                            className="border-2 border-black p-1.5 bg-white hover:bg-[#FFA69E]"
                                        >
                                            <Trash width={14} height={14} strokeWidth={2.2} />
                                        </button>
                                    )}
                                </div>

                                <div className="border-t-2 border-black pt-4 mt-2">
                                    <p className="text-xs font-bold uppercase tracking-wider mb-2">
                                        Members ({members.length})
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {members.map((m) => (
                                            <div
                                                key={m.id}
                                                className="brutal-badge bg-white"
                                                title={m.email}
                                            >
                                                {m.name}
                                                {m.id === w.owner_id && (
                                                    <span className="ml-1 text-[9px] bg-lime-400 px-1">
                                                        OWNER
                                                    </span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {isOwner && (
                                    <div className="mt-4">
                                        {openInvite === w.id ? (
                                            <div className="flex gap-2">
                                                <input
                                                    data-testid={`workspace-invite-email-${w.id}`}
                                                    type="email"
                                                    value={inviteEmail}
                                                    onChange={(e) => setInviteEmail(e.target.value)}
                                                    placeholder="member@example.com"
                                                    className="brutal-input"
                                                />
                                                <button
                                                    onClick={() => invite(w)}
                                                    data-testid={`workspace-invite-submit-${w.id}`}
                                                    className="brutal-btn"
                                                >
                                                    Add
                                                </button>
                                                <button
                                                    onClick={() => setOpenInvite(null)}
                                                    className="brutal-btn brutal-btn-outline"
                                                >
                                                    X
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => setOpenInvite(w.id)}
                                                data-testid={`workspace-invite-open-${w.id}`}
                                                className="brutal-btn brutal-btn-outline flex items-center gap-2"
                                            >
                                                <UserPlus width={16} height={16} strokeWidth={2.5} />
                                                Invite member
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
