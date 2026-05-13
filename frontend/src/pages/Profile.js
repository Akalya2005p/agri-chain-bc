import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../config/api";
import toast from "react-hot-toast";

const roleColors = { farmer:"#15803d", distributor:"#b45309", retailer:"#7c3aed", consumer:"#2563eb", admin:"#0f172a" };

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name||"", phone: user?.phone||"", address: user?.address||"", walletAddress: user?.walletAddress||"" });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const res = await API.put("/auth/profile", form);
      updateUser(res.data.user);
      toast.success("Profile updated!");
    } catch (err) { toast.error(err.response?.data?.message || "Update failed"); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth:640, margin:"0 auto" }}>
      <h1 style={{ fontSize:26, marginBottom:24 }}>My Profile</h1>

      {/* Role card */}
      <div className="card" style={{ marginBottom:20, borderTop:`4px solid ${roleColors[user?.role]}` }}>
        <div style={{ display:"flex", alignItems:"center", gap:16 }}>
          <div style={{
            width:60, height:60, borderRadius:"50%", fontSize:24,
            background: `${roleColors[user?.role]}18`,
            display:"flex", alignItems:"center", justifyContent:"center",
            border:`2px solid ${roleColors[user?.role]}44`
          }}>
            {user?.role === "farmer" ? "👨‍🌾" : user?.role === "distributor" ? "🚚" : user?.role === "retailer" ? "🏪" : user?.role === "consumer" ? "🛒" : "🛡"}
          </div>
          <div>
            <h2 style={{ fontSize:20 }}>{user?.name}</h2>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:4 }}>
              <span className="badge" style={{ background:`${roleColors[user?.role]}18`, color:roleColors[user?.role], textTransform:"capitalize" }}>
                {user?.role}
              </span>
              <span style={{ fontSize:13, color:"var(--slate-500)" }}>{user?.email}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="card">
        <h2 style={{ fontSize:18, marginBottom:20 }}>Edit Profile</h2>
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">Email (cannot change)</label>
            <input className="form-input" value={user?.email} disabled style={{background:"var(--slate-100)",cursor:"not-allowed"}} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-input" placeholder="+91 9876543210" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-input" placeholder="City, State" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Ethereum Wallet Address (Ganache)</label>
            <input className="form-input" style={{fontFamily:"monospace",fontSize:13}} placeholder="0x..."
              value={form.walletAddress} onChange={e=>setForm({...form,walletAddress:e.target.value})} />
            {form.walletAddress && (
              <div style={{ fontSize:11, color:"var(--green-700)", marginTop:4, fontFamily:"monospace" }}>
                ⛓ Connected: {form.walletAddress.slice(0,10)}...{form.walletAddress.slice(-6)}
              </div>
            )}
          </div>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : "💾 Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}
