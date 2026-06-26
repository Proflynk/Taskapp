import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import "@/App.css";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Layout from "@/components/Layout";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Tasks from "@/pages/Tasks";
import Workspaces from "@/pages/Workspaces";
import OutlookSync from "@/pages/OutlookSync";
import Settings from "@/pages/Settings";

function App() {
    return (
        <div className="App">
            <AuthProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route
                            path="/"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Dashboard />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/tasks"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Tasks />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/workspaces"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Workspaces />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/outlook"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <OutlookSync />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/settings"
                            element={
                                <ProtectedRoute>
                                    <Layout>
                                        <Settings />
                                    </Layout>
                                </ProtectedRoute>
                            }
                        />
                    </Routes>
                </BrowserRouter>
                <Toaster position="bottom-right" richColors />
            </AuthProvider>
        </div>
    );
}

export default App;
