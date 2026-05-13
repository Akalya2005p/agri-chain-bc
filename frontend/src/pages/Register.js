import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const roles = ["farmer","distributor","retailer","consumer","admin"];
const roleDesc = {
  farmer: "Create and track produce batches", distributor: "Manage distribution logistics",
  retailer: "Receive batches and manage orders", consumer: "Browse and purchase produce",
  admin: "System administration"
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:"", email:"", password:"", role:"consumer", walletAddress:"", phone:"", address:"" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters");
    setLoading(true);
    try {
      const user = await register(form);
      toast.success(`Welcome to AgriChain, ${user.name}!`);
      navigate(user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #14532d 0%, #166534 40%, #1e293b 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, position: "relative", overflow: "hidden"
    }}>
      <div style={{ position:"absolute", inset:0, opacity:0.04, backgroundImage:"radial-gradient(circle at 2px 2px, white 1px, transparent 0)", backgroundSize:"32px 32px" }} />

      <div style={{ width: "100%", maxWidth: 520, position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: "linear-gradient(135deg, #22c55e, #16a34a)",
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            fontSize: 26, marginBottom: 12, boxShadow: "0 8px 32px rgba(34,197,94,0.4)"
          }}>🌱</div>
          <h1 style={{ color: "white", fontSize: 28 }}>Join AgriChain</h1>
        </div>

        <div className="card" style={{ borderRadius: 20 }}>
          <h2 style={{ marginBottom: 24, fontSize: 20 }}>Create Account</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0 }}>
              <div className="form-group" style={{ gridColumn: "1/-1" }}>
                <label className="form-label">Your Role *</label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
                  {roles.map(r => (
                    <button key={r} type="button" onClick={() => setForm({...form, role: r})}
                      style={{
                        padding: "8px 4px", borderRadius: 8, border: "2px solid",
                        borderColor: form.role === r ? "var(--green-600)" : "var(--slate-300)",
                        background: form.role === r ? "var(--green-50)" : "white",
                        color: form.role === r ? "var(--green-800)" : "var(--slate-500)",
                        fontSize: 12, fontWeight: 600, textTransform: "capitalize",
                        cursor: "pointer", transition: "all 0.15s"
                      }}>
                      {r}
                    </button>
                  ))}
                </div>
                <p style={{ fontSize: 11, color: "var(--slate-500)", marginTop: 4 }}>
                  {roleDesc[form.role]}
                </p>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" placeholder="John Doe"
                value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-input" type="email" placeholder="you@example.com"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input className="form-input" type="password" placeholder="Min. 6 characters"
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Ethereum Wallet Address (Ganache)</label>
              <input className="form-input" placeholder="0x..." style={{fontFamily:"monospace", fontSize:13}}
                value={form.walletAddress} onChange={e => setForm({...form, walletAddress: e.target.value})} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" placeholder="+91 9876543210"
                  value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <input className="form-input" placeholder="City, State"
                  value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
              </div>
            </div>

            <button className="btn btn-primary btn-lg" type="submit" disabled={loading}
              style={{ width: "100%", marginTop: 8 }}>
              {loading ? "Creating account..." : "Create Account →"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 16, fontSize: 14, color: "var(--slate-500)" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "var(--green-700)", fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
