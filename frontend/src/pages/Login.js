import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #14532d 0%, #166534 40%, #1e293b 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24,
      position: "relative", overflow: "hidden"
    }}>
      {/* Background decoration */}
      <div style={{ position:"absolute", inset:0, opacity:0.04, backgroundImage:"radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize:"32px 32px" }} />

      <div style={{ width: "100%", maxWidth: 440, position: "relative" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: "linear-gradient(135deg, #22c55e, #16a34a)",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            fontSize: 30, marginBottom: 16, boxShadow: "0 8px 32px rgba(34,197,94,0.4)"
          }}>🌱</div>
          <h1 style={{ color: "white", fontSize: 32, marginBottom: 6 }}>AgriChain</h1>
          <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 14 }}>Blockchain Agricultural Supply Chain</p>
        </div>

        <div className="card" style={{ borderRadius: 20 }}>
          <h2 style={{ marginBottom: 6, fontSize: 22 }}>Sign In</h2>
          <p style={{ color: "var(--slate-500)", fontSize: 14, marginBottom: 28 }}>Enter your credentials to continue</p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••"
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
            </div>
            <button className="btn btn-primary btn-lg" type="submit" disabled={loading}
              style={{ width: "100%", marginTop: 8 }}>
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "var(--slate-500)" }}>
            Don't have an account?{" "}
            <Link to="/register" style={{ color: "var(--green-700)", fontWeight: 600 }}>Register here</Link>
          </p>
        </div>

        {/* Demo credentials */}
        <div style={{
          marginTop: 20, padding: "14px 20px", borderRadius: 12,
          background: "rgba(255,255,255,0.08)", backdropFilter: "blur(8px)",
          border: "1px solid rgba(255,255,255,0.12)"
        }}>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
            🔑 DEMO ACCOUNTS (create via Register)
          </p>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 11 }}>
            farmer@demo.com / dist@demo.com / retailer@demo.com / consumer@demo.com / admin@demo.com
            <br/>All passwords: <strong style={{color:"rgba(255,255,255,0.7)"}}>demo1234</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
