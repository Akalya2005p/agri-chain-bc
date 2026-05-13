import React, { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const navItems = {
  farmer: [
    { to: "/dashboard", icon: "🏠", label: "Dashboard" },
    { to: "/batches", icon: "🌾", label: "My Batches" },
    { to: "/profile", icon: "👤", label: "Profile" },
  ],
  distributor: [
    { to: "/dashboard", icon: "🏠", label: "Dashboard" },
    { to: "/batches", icon: "📦", label: "Batches" },
    { to: "/profile", icon: "👤", label: "Profile" },
  ],
  retailer: [
    { to: "/dashboard", icon: "🏠", label: "Dashboard" },
    { to: "/batches", icon: "🛒", label: "Batches" },
    { to: "/orders", icon: "📋", label: "Orders" },
    { to: "/profile", icon: "👤", label: "Profile" },
  ],
  consumer: [
    { to: "/dashboard", icon: "🏠", label: "Dashboard" },
    { to: "/batches", icon: "🥦", label: "Browse Produce" },
    { to: "/orders", icon: "📦", label: "My Orders" },
    { to: "/profile", icon: "👤", label: "Profile" },
  ],
  admin: [
    { to: "/admin", icon: "📊", label: "Dashboard" },
    { to: "/admin/users", icon: "👥", label: "Users" },
    { to: "/admin/batches", icon: "🌾", label: "Batches" },
    { to: "/admin/orders", icon: "📋", label: "Orders" },
    { to: "/profile", icon: "👤", label: "Profile" },
  ],
};

const roleColors = {
  farmer: "#15803d", distributor: "#b45309",
  retailer: "#7c3aed", consumer: "#2563eb", admin: "#0f172a"
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const items = navItems[user?.role] || [];

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside style={{
        width: "260px", minHeight: "100vh",
        background: "linear-gradient(180deg, #0f172a 0%, #1e293b 100%)",
        display: "flex", flexDirection: "column",
        position: "fixed", left: 0, top: 0, bottom: 0, zIndex: 100,
        boxShadow: "4px 0 24px rgba(0,0,0,0.15)"
      }}>
        {/* Logo */}
        <div style={{ padding: "28px 24px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{
              width: 42, height: 42, borderRadius: 12,
              background: "linear-gradient(135deg, #22c55e, #16a34a)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 20
            }}>🌱</div>
            <div>
              <div style={{ color: "white", fontFamily: "'DM Serif Display', serif", fontSize: 18, lineHeight: 1.2 }}>AgriChain</div>
              <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11, marginTop: 2 }}>Blockchain Supply Chain</div>
            </div>
          </div>
        </div>

        {/* Role Badge */}
        <div style={{ padding: "16px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "6px 12px", borderRadius: 20,
            background: `${roleColors[user?.role]}22`,
            border: `1px solid ${roleColors[user?.role]}44`
          }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: roleColors[user?.role] }} />
            <span style={{ color: "white", fontSize: 12, fontWeight: 600, textTransform: "capitalize" }}>
              {user?.role}
            </span>
          </div>
          <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, marginTop: 8, fontWeight: 500 }}>
            {user?.name}
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: "16px 12px" }}>
          {items.map(item => (
            <NavLink key={item.to} to={item.to} style={({ isActive }) => ({
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 14px", borderRadius: 10, marginBottom: 4,
              color: isActive ? "white" : "rgba(255,255,255,0.55)",
              background: isActive ? "rgba(34,197,94,0.15)" : "transparent",
              borderLeft: isActive ? "3px solid #22c55e" : "3px solid transparent",
              fontWeight: isActive ? 600 : 400, fontSize: 14,
              transition: "all 0.15s"
            })}>
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: "16px 12px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <button onClick={handleLogout} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10,
            padding: "10px 14px", borderRadius: 10, border: "none",
            background: "rgba(239,68,68,0.1)", color: "#f87171",
            fontSize: 14, fontWeight: 600, cursor: "pointer",
            transition: "background 0.15s"
          }}>
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, marginLeft: "260px", minHeight: "100vh" }}>
        {/* Top bar */}
        <header style={{
          position: "sticky", top: 0, zIndex: 50,
          background: "rgba(255,255,255,0.95)", backdropFilter: "blur(10px)",
          borderBottom: "1px solid var(--slate-300)",
          padding: "14px 32px", display: "flex", justifyContent: "space-between", alignItems: "center"
        }}>
          <div style={{ fontSize: 13, color: "var(--slate-500)" }}>
            Welcome back, <strong style={{ color: "var(--slate-900)" }}>{user?.name}</strong>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {user?.walletAddress && (
              <div style={{
                background: "var(--green-50)", border: "1px solid var(--green-300)",
                borderRadius: 8, padding: "5px 12px",
                fontSize: 12, color: "var(--green-700)", fontFamily: "monospace"
              }}>
                ⛓ {user.walletAddress.slice(0,6)}...{user.walletAddress.slice(-4)}
              </div>
            )}
            <NavLink to="/profile" style={{
              width: 36, height: 36, borderRadius: "50%",
              background: "var(--green-700)", color: "white",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, fontWeight: 700
            }}>
              {user?.name?.[0]?.toUpperCase()}
            </NavLink>
          </div>
        </header>

        <div style={{ padding: "28px 32px" }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
