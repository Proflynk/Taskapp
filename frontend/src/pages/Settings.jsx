import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import api, { formatApiErrorDetail } from "@/lib/api";
import { toast } from "sonner";
import { Mail, BellNotification } from "iconoir-react";

export default function Settings() {
    const { user } = useAuth();
    const [subject, setSubject] = useState("Reminder: weekly review");
    const [body, setBody] = useState("Hey team, friendly nudge to update your task statuses.");
    const [to, setTo] = useState(user?.email || "");
    const [sending, setSending] = useState(false);

    const send = async (e) => {
        e.preventDefault();
        setSending(true);
        try {
            await api.post("/email/send", { to, subject, body });
            toast.success("Email Sent (mock)", {
                description: `Logged on server. Hook a real provider in production.`,
            });
        } catch (e) {
            toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Failed");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="p-6 md:p-8 lg:p-10 max-w-3xl">
            <div className="mb-8">
                <h1 className="font-heading font-black text-4xl sm:text-5xl tracking-tighter">
                    Settings
                </h1>
                <p className="text-base text-zinc-600 mt-2">Profile, notifications & integrations.</p>
            </div>

            <section className="brutal-card p-6 mb-8">
                <h2 className="font-heading font-black text-2xl mb-4">Profile</h2>
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full border-2 border-black bg-lime-400 flex items-center justify-center font-heading font-black text-2xl">
                        {user?.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                        <p className="font-bold text-lg">{user?.name}</p>
                        <p className="text-sm text-zinc-600">{user?.email}</p>
                        <p className="text-xs uppercase font-bold mt-1 tracking-wider">
                            Role: {user?.role}
                        </p>
                    </div>
                </div>
            </section>

            <section className="brutal-card bg-violet-300 p-6 mb-8">
                <div className="flex items-start gap-3 mb-4">
                    <BellNotification width={22} height={22} strokeWidth={2.5} />
                    <div>
                        <h2 className="font-heading font-black text-2xl">Email Notifications</h2>
                        <p className="text-sm text-zinc-800 mt-1">
                            Mocked for this build — emails are logged to the server. Wire up Resend or
                            SendGrid later by dropping in your API key.
                        </p>
                    </div>
                </div>

                <form onSubmit={send} className="grid grid-cols-1 gap-3">
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider">To</label>
                        <input
                            data-testid="email-to"
                            type="email"
                            value={to}
                            onChange={(e) => setTo(e.target.value)}
                            required
                            className="brutal-input mt-1"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider">Subject</label>
                        <input
                            data-testid="email-subject"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            required
                            className="brutal-input mt-1"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider">Body</label>
                        <textarea
                            data-testid="email-body"
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            className="brutal-input mt-1 min-h-[100px]"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={sending}
                        data-testid="email-send"
                        className="brutal-btn flex items-center gap-2 self-start"
                    >
                        <Mail width={16} height={16} strokeWidth={2.5} />
                        {sending ? "Sending..." : "Send test email"}
                    </button>
                </form>
            </section>

            <section className="brutal-card p-6">
                <h2 className="font-heading font-black text-2xl mb-2">Local Install</h2>
                <p className="text-sm text-zinc-600 mb-4">
                    Run TaskForge on your laptop with Docker — single command.
                </p>
                <pre className="border-2 border-black bg-black text-lime-300 p-4 text-xs overflow-x-auto">
{`git clone <your-fork>
cd taskforge
docker compose up

# UI:      http://localhost:3000
# API:     http://localhost:8001/api`}
                </pre>
                <div className="border-2 border-black bg-lime-400 p-3 mt-4 text-xs">
                    <p className="font-bold uppercase tracking-wider mb-1">Windows users</p>
                    <p>
                        Double-click <code className="bg-black text-white px-1">windows\install.bat</code>{" "}
                        — it checks Docker Desktop, builds the images, starts everything and opens
                        the app. See <code>WINDOWS_INSTALL.md</code> for full details.
                    </p>
                </div>
                <p className="text-xs text-zinc-500 mt-3">
                    See <code className="bg-zinc-100 border border-black px-1">README.md</code> for prerequisites.
                </p>
            </section>
        </div>
    );
}
