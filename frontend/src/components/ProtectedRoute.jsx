import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function ProtectedRoute({ children }) {
    const { user, checked } = useAuth();
    if (!checked) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FCFBF7]">
                <div className="brutal-card px-8 py-6">
                    <p className="font-heading font-black text-xl">Loading...</p>
                </div>
            </div>
        );
    }
    if (!user) return <Navigate to="/login" replace />;
    return children;
}
