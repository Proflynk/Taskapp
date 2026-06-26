import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowRight } from "iconoir-react";

export default function Register() {
    const { register, user } = useAuth();
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    if (user) return <Navigate to="/" replace />;

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        const res = await register(name, email, password);
        setLoading(false);
        if (res.ok) navigate("/");
        else setError(res.error);
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 bg-[#FCFBF7]">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-violet-300 border-2 border-black flex items-center justify-center brutalist-shadow">
                            <span className="font-heading font-black text-xl">T</span>
                        </div>
                    </div>
                    <h1 className="font-heading font-black text-4xl tracking-tighter">Get organized</h1>
                    <p className="text-sm text-zinc-600 mt-2">Build your TaskForge workspace in seconds.</p>
                </div>

                <form onSubmit={submit} className="brutal-card p-6 flex flex-col gap-4">
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider">Full name</label>
                        <input
                            data-testid="register-name"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="brutal-input mt-1"
                            placeholder="Jane Doe"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold uppercase tracking-wider">Email</label>
                        <input
                            data-testid="register-email"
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
                            data-testid="register-password"
                            type="password"
                            required
                            minLength={6}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="brutal-input mt-1"
                            placeholder="Min 6 characters"
                        />
                    </div>

                    {error && (
                        <div
                            data-testid="register-error"
                            className="border-2 border-black bg-[#FFA69E] p-3 text-sm font-semibold"
                        >
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        data-testid="register-submit"
                        className="brutal-btn flex items-center justify-center gap-2"
                    >
                        {loading ? "Creating..." : "Create account"}
                        {!loading && <ArrowRight width={16} height={16} strokeWidth={2.5} />}
                    </button>
                </form>

                <p className="text-center text-sm mt-6">
                    Already a member?{" "}
                    <Link
                        to="/login"
                        data-testid="register-go-login"
                        className="font-bold underline decoration-2 underline-offset-4"
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
