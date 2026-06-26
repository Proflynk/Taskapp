import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
    ViewGrid,
    Calendar,
    Group,
    LogOut,
    Mail,
    Settings,
} from "iconoir-react";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
    { to: "/", label: "Dashboard", icon: ViewGrid, testid: "nav-dashboard" },
    { to: "/tasks", label: "Tasks", icon: Calendar, testid: "nav-tasks" },
    { to: "/workspaces", label: "Workspaces", icon: Group, testid: "nav-workspaces" },
    { to: "/outlook", label: "Outlook Sync", icon: Mail, testid: "nav-outlook" },
    { to: "/settings", label: "Settings", icon: Settings, testid: "nav-settings" },
];

export default function Layout({ children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    return (
        <div className="min-h-screen flex bg-[#FCFBF7]">
            {/* Sidebar */}
            <aside
                data-testid="sidebar"
                className="hidden md:flex w-64 lg:w-72 flex-col border-r-2 border-black bg-[#FCFBF7] sticky top-0 h-screen"
            >
                <div className="px-6 py-8 border-b-2 border-black">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-lime-400 border-2 border-black flex items-center justify-center">
                            <span className="font-heading font-black text-lg">T</span>
                        </div>
                        <div>
                            <p className="font-heading font-black text-xl leading-none">TaskForge</p>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mt-1">
                                Plan. Ship. Repeat.
                            </p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 px-4 py-6 flex flex-col gap-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.to === "/"}
                                data-testid={item.testid}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-3 border-2 font-bold uppercase text-sm tracking-wide transition-all ${
                                        isActive
                                            ? "bg-black text-white border-black brutalist-shadow-lime"
                                            : "bg-transparent text-black border-transparent hover:border-black hover:bg-white"
                                    }`
                                }
                            >
                                <Icon width={20} height={20} strokeWidth={2} />
                                <span>{item.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="border-t-2 border-black p-4">
                    <div className="brutal-card p-3 mb-3" data-testid="sidebar-user-card">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full border-2 border-black bg-violet-300 flex items-center justify-center font-heading font-black">
                                {user?.name?.charAt(0)?.toUpperCase() || "U"}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-bold text-sm truncate">{user?.name}</p>
                                <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
                            </div>
                        </div>
                    </div>
                    <button
                        data-testid="logout-button"
                        onClick={handleLogout}
                        className="brutal-btn brutal-btn-outline w-full flex items-center justify-center gap-2"
                    >
                        <LogOut width={16} height={16} />
                        Sign out
                    </button>
                </div>
            </aside>

            {/* Mobile top bar */}
            <div className="md:hidden fixed top-0 left-0 right-0 bg-[#FCFBF7] border-b-2 border-black z-50 flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-lime-400 border-2 border-black flex items-center justify-center">
                        <span className="font-heading font-black text-sm">T</span>
                    </div>
                    <span className="font-heading font-black">TaskForge</span>
                </div>
                <button
                    onClick={handleLogout}
                    data-testid="mobile-logout-button"
                    className="brutal-btn px-3 py-2 text-xs"
                >
                    Out
                </button>
            </div>

            {/* Main */}
            <main className="flex-1 min-w-0 md:pt-0 pt-14">{children}</main>

            {/* Mobile bottom nav */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#FCFBF7] border-t-2 border-black z-50 grid grid-cols-5">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === "/"}
                            className={({ isActive }) =>
                                `flex flex-col items-center justify-center py-2 text-[10px] font-bold uppercase ${
                                    isActive ? "bg-black text-white" : "text-black"
                                }`
                            }
                        >
                            <Icon width={18} height={18} strokeWidth={2} />
                            <span className="mt-0.5">{item.label.split(" ")[0]}</span>
                        </NavLink>
                    );
                })}
            </div>
        </div>
    );
}
