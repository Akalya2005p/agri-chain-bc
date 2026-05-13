import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import API from "../../config/api";

const COLORS = ["#16a34a","#b45309","#7c3aed","#2563eb","#0f172a"];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/admin/dashboard")
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{display:"flex",justifyContent:"center",padding:60}}><div className="spinner"/></div>;

  const userChartData = data?.usersByRole?.map(u => ({ name: u._id, value: u.count })) || [];
  const batchChartData = data?.batchesByStatus?.map(b => ({ name: b._id?.replace(/_/g," "), value: b.count })) || [];

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontSize:28 }}>Admin Dashboard</h1>
        <p style={{ color:"var(--slate-500)" }}>System overview and analytics</p>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20, marginBottom:32 }}>
        {[
          { label:"Total Users", value: data?.stats?.totalUsers, icon:"👥", color:"var(--green-600)", to:"/admin/users" },
          { label:"Total Batches", value: data?.stats?.totalBatches, icon:"🌾", color:"var(--earth-600)", to:"/admin/batches" },
          { label:"Total Orders", value: data?.stats?.totalOrders, icon:"📋", color:"#7c3aed", to:"/admin/orders" },
        ].map(s => (
          <Link key={s.label} to={s.to} style={{ textDecoration:"none" }}>
            <div className="card" style={{ borderLeft:`4px solid ${s.color}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <p style={{ fontSize:13, color:"var(--slate-500)", marginBottom:6 }}>{s.label}</p>
                  <p style={{ fontSize:36, fontWeight:700, fontFamily:"'DM Serif Display',serif" }}>{s.value || 0}</p>
                </div>
                <div style={{ fontSize:30, background:`${s.color}15`, padding:12, borderRadius:14 }}>{s.icon}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24, marginBottom:32 }}>
        <div className="card">
          <h2 style={{ fontSize:16, marginBottom:20 }}>👥 Users by Role</h2>
          {userChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={userChartData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} dataKey="value" label={({name,value})=>`${name}: ${value}`} labelLine={false}>
                  {userChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : <div style={{textAlign:"center",padding:40,color:"var(--slate-400)"}}>No data yet</div>}
        </div>

        <div className="card">
          <h2 style={{ fontSize:16, marginBottom:20 }}>🌾 Batches by Status</h2>
          {batchChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={batchChartData}>
                <XAxis dataKey="name" tick={{fontSize:11}} />
                <YAxis tick={{fontSize:11}} />
                <Tooltip />
                <Bar dataKey="value" fill="#16a34a" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div style={{textAlign:"center",padding:40,color:"var(--slate-400)"}}>No data yet</div>}
        </div>
      </div>

      {/* Recent */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24 }}>
        <div className="card">
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <h2 style={{ fontSize:16 }}>Recent Batches</h2>
            <Link to="/admin/batches" style={{ fontSize:13, color:"var(--green-700)", fontWeight:600 }}>View all →</Link>
          </div>
          {data?.recentBatches?.map(b => (
            <div key={b._id} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid var(--slate-100)", fontSize:13 }}>
              <div>
                <div style={{ fontWeight:600 }}>{b.cropType}</div>
                <div style={{ color:"var(--slate-500)", fontSize:12 }}>{b.farmer?.name}</div>
              </div>
              <span className="badge badge-green">{b.status?.replace(/_/g," ")}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <h2 style={{ fontSize:16 }}>Recent Orders</h2>
            <Link to="/admin/orders" style={{ fontSize:13, color:"var(--green-700)", fontWeight:600 }}>View all →</Link>
          </div>
          {data?.recentOrders?.map(o => (
            <div key={o._id} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid var(--slate-100)", fontSize:13 }}>
              <div>
                <div style={{ fontWeight:600 }}>{o.consumer?.name}</div>
                <div style={{ color:"var(--slate-500)", fontSize:12 }}>→ {o.retailer?.name}</div>
              </div>
              <span className="badge badge-yellow">{o.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
