import React from "react";
import { Calendar, WarningCircle, ArrowRight } from "iconoir-react";

export default function OutlookSync() {
    return (
        <div className="p-6 md:p-8 lg:p-10 max-w-3xl">
            <div className="mb-8">
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
                    Integration
                </p>
                <h1 className="font-heading font-black text-4xl sm:text-5xl tracking-tighter">
                    Outlook Sync
                </h1>
                <p className="text-base text-zinc-600 mt-2">
                    Two-way sync between TaskForge and your Outlook Calendar — coming soon.
                </p>
            </div>

            <div
                data-testid="outlook-coming-soon"
                className="brutal-card bg-[#FFD6A5] p-8 mb-8"
            >
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-black text-white border-2 border-black flex items-center justify-center">
                        <WarningCircle width={22} height={22} strokeWidth={2.2} />
                    </div>
                    <div>
                        <h2 className="font-heading font-black text-2xl">Coming Soon</h2>
                        <p className="text-sm text-zinc-800 mt-2 leading-relaxed">
                            We're polishing the Microsoft Graph integration. When it ships, you'll be
                            able to push due dates to Outlook events, receive calendar invites for
                            assignments, and get reminders directly in your inbox.
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Feature
                    title="Calendar Sync"
                    desc="Task due dates appear as Outlook calendar events automatically."
                />
                <Feature
                    title="Email Reminders"
                    desc="Get a nudge a day before a task is due, sent to your inbox."
                />
                <Feature
                    title="Two-way Sync"
                    desc="Edit a task date in Outlook and TaskForge updates instantly."
                />
                <Feature
                    title="Team Invites"
                    desc="Assigning a teammate sends them an Outlook meeting request."
                />
            </div>

            <button
                disabled
                data-testid="outlook-connect"
                className="brutal-btn mt-10 opacity-60 cursor-not-allowed flex items-center gap-2"
            >
                <Calendar width={16} height={16} strokeWidth={2.5} />
                Connect Outlook (unavailable)
                <ArrowRight width={16} height={16} strokeWidth={2.5} />
            </button>
        </div>
    );
}

function Feature({ title, desc }) {
    return (
        <div className="brutal-card p-5">
            <h3 className="font-heading font-black text-lg">{title}</h3>
            <p className="text-sm text-zinc-600 mt-2">{desc}</p>
        </div>
    );
}
