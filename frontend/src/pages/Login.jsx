import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowRight } from "iconoir-react";

export default function Login() {
    const { login, user } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (user) return <Navigate to="/" replace />;

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        const res = await login(email, password);
        setLoading(false);
        if (res.ok) navigate("/");
        else setError(res.error);
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-[#FCFBF7]">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-lime-400 border-2 border-black flex items-center justify-center brutalist-shadow">
                            <span className="font-heading font-black text-xl">T</span>
                        </div>
                    </div>
                    <h1 className="font-heading font-black text-4xl tracking-tighter">Welcome back</h1>
                    <p className="text-sm text-zinc-600 mt-2">Sign in to TaskForge to keep shipping.</p>
                </div>

                <form onSubmit={submit} className="brutal-card p-6 flex flex-col gap-4">
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider">Email</label>
                        <input
                            data-testid="login-email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="brutal-input mt-1"
                            placeholder="you@example.com"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider">Password</label>
                        <input
                            data-testid="login-password"
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="brutal-input mt-1"
                            placeholder="••••••••"
                        />
                    </div>

                    {error && (
                        <div
                            data-testid="login-error"
                            className="border-2 border-black bg-[#FFA69E] p-3 text-sm font-semibold"
                        >
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        data-testid="login-submit"
                        className="brutal-btn flex items-center justify-center gap-2"
                    >
                        {loading ? "Signing in..." : "Sign in"}
                        {!loading && <ArrowRight width={16} height={16} strokeWidth={2.5} />}
                    </button>
                </form>

                <p className="text-center text-sm mt-6">
                    No account?{" "}
                    <Link
                        to="/register"
                        data-testid="login-go-register"
                        className="font-bold underline decoration-2 underline-offset-4"
                    >
                        Create one
                    </Link>
                </p>

                <div className="mt-8 brutal-card p-4 text-xs">
                    <p className="font-bold uppercase tracking-wider mb-1">Demo</p>
                    <p>admin@taskforge.app / admin123</p>
                </div>
            </div>
        </div>
    );
}
