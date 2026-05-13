import React, { useEffect, useState } from "react";
import API from "../../config/api";
import toast from "react-hot-toast";

const roleColors = { farmer:"#15803d", distributor:"#b45309", retailer:"#7c3aed", consumer:"#2563eb", admin:"#0f172a" };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    API.get("/admin/users")
      .then(res => setUsers(res.data.users))
      .catch(() => toast.error("Failed to load users"))
      .finally(() => setLoading(false));
  }, []);

  const toggle = async (id) => {
    try {
      const res = await API.put(`/admin/users/${id}/toggle`);
      setUsers(users.map(u => u._id === id ? res.data.user : u));
      toast.success("User status updated");
    } catch { toast.error("Update failed"); }
  };

  const filtered = filter === "all" ? users : users.filter(u => u.role === filter);

  if (loading) return <div style={{display:"flex",justifyContent:"center",padding:60}}><div className="spinner"/></div>;

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:26 }}>Users</h1>
          <p style={{ color:"var(--slate-500)" }}>{users.length} registered users</p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          {["all","farmer","distributor","retailer","consumer","admin"].map(r => (
            <button key={r} onClick={() => setFilter(r)}
              className={`btn btn-sm ${filter===r ? "btn-primary" : "btn-secondary"}`}
              style={{ textTransform:"capitalize" }}>
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding:0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Role</th><th>Wallet</th><th>Status</th><th>Joined</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u._id}>
                  <td style={{ fontWeight:600 }}>{u.name}</td>
                  <td style={{ color:"var(--slate-500)" }}>{u.email}</td>
                  <td>
                    <span className="badge" style={{ background:`${roleColors[u.role]}15`, color:roleColors[u.role], textTransform:"capitalize" }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ fontFamily:"monospace", fontSize:12, color:"var(--slate-500)" }}>
                    {u.walletAddress ? `${u.walletAddress.slice(0,8)}...` : "—"}
                  </td>
                  <td>
                    <span className={`badge ${u.isActive ? "badge-green" : "badge-red"}`}>
                      {u.isActive ? "Active" : "Deactivated"}
                    </span>
                  </td>
                  <td style={{ color:"var(--slate-500)", fontSize:13 }}>
                    {new Date(u.createdAt).toLocaleDateString("en-IN")}
                  </td>
                  <td>
                    <button className={`btn btn-sm ${u.isActive ? "btn-danger" : "btn-primary"}`}
                      onClick={() => toggle(u._id)}>
                      {u.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
