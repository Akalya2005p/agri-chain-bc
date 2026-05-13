import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../config/api";

const StatCard = ({ icon, label, value, color, to }) => (
  <Link to={to || "#"} style={{ textDecoration: "none" }}>
    <div className="card" style={{ borderLeft: `4px solid ${color}`, cursor: to ? "pointer" : "default", transition: "transform 0.15s" }}
      onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
      onMouseLeave={e => e.currentTarget.style.transform = ""}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ fontSize: 13, color: "var(--slate-500)", marginBottom: 6 }}>{label}</p>
          <p style={{ fontSize: 32, fontWeight: 700, color: "var(--slate-900)", fontFamily: "'DM Serif Display', serif" }}>{value}</p>
        </div>
        <div style={{ fontSize: 28, background: `${color}18`, padding: 10, borderRadius: 12 }}>{icon}</div>
      </div>
    </div>
  </Link>
);

const roleContent = {
  farmer: {
    title: "Farmer Dashboard",
    subtitle: "Manage your produce batches and track ownership transfers",
    quick: [
      { to: "/batches", label: "Create New Batch", icon: "🌾", color: "var(--green-700)", desc: "Record a new produce batch on blockchain" },
      { to: "/batches", label: "View My Batches", icon: "📋", color: "var(--earth-600)", desc: "Track status of all your produce" },
    ]
  },
  distributor: {
    title: "Distributor Dashboard",
    subtitle: "Accept batches from farmers and distribute to retailers",
    quick: [
      { to: "/batches", label: "Available Batches", icon: "📦", color: "var(--earth-600)", desc: "Accept and manage produce batches" },
    ]
  },
  retailer: {
    title: "Retailer Dashboard",
    subtitle: "Manage your inventory and fulfill consumer orders",
    quick: [
      { to: "/batches", label: "My Inventory", icon: "🛒", color: "#7c3aed", desc: "View and price your batches" },
      { to: "/orders", label: "Pending Orders", icon: "📋", color: "var(--green-700)", desc: "Manage consumer orders" },
    ]
  },
  consumer: {
    title: "Consumer Dashboard",
    subtitle: "Browse verified produce and track your orders",
    quick: [
      { to: "/batches", label: "Browse Produce", icon: "🥦", color: "var(--green-700)", desc: "Shop verified agricultural produce" },
      { to: "/orders", label: "My Orders", icon: "📦", color: "#2563eb", desc: "Track your purchase history" },
    ]
  },
  admin: {
    title: "Admin Dashboard",
    subtitle: "System overview and management",
    quick: [
      { to: "/admin/users", label: "Manage Users", icon: "👥", color: "var(--slate-700)", desc: "View and manage all users" },
      { to: "/admin/batches", label: "All Batches", icon: "🌾", color: "var(--green-700)", desc: "Monitor all produce batches" },
      { to: "/admin/orders", label: "All Orders", icon: "📋", color: "var(--earth-600)", desc: "Track all system orders" },
    ]
  }
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ batches: 0, orders: 0 });
  const [recentBatches, setRecentBatches] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const content = roleContent[user?.role] || roleContent.consumer;

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (user?.role !== "admin") {
          const [bRes, oRes] = await Promise.all([
            API.get("/batches").catch(() => ({ data: { batches: [] } })),
            ["retailer","consumer"].includes(user?.role)
              ? API.get("/orders").catch(() => ({ data: { orders: [] } }))
              : Promise.resolve({ data: { orders: [] } })
          ]);
          setStats({ batches: bRes.data.batches?.length || 0, orders: oRes.data.orders?.length || 0 });
          setRecentBatches(bRes.data.batches?.slice(0,3) || []);
          setRecentOrders(oRes.data.orders?.slice(0,3) || []);
        }
      } catch {}
    };
    fetchData();
  }, [user]);

  const statusColor = { created:"var(--green-600)", with_distributor:"var(--earth-600)", with_retailer:"#7c3aed", sold:"var(--slate-500)", pending:"var(--earth-600)", accepted:"var(--green-600)", shipped:"#2563eb", delivered:"var(--green-800)", cancelled:"#dc2626" };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, marginBottom: 6 }}>{content.title}</h1>
        <p style={{ color: "var(--slate-500)" }}>{content.subtitle}</p>
      </div>

      {/* Stats */}
      {user?.role !== "admin" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20, marginBottom: 32 }}>
          <StatCard icon="🌾" label="Total Batches" value={stats.batches} color="var(--green-600)" to="/batches" />
          {["retailer","consumer"].includes(user?.role) && (
            <StatCard icon="📋" label="Total Orders" value={stats.orders} color="var(--earth-600)" to="/orders" />
          )}
          <StatCard icon="⛓" label="Blockchain Network" value="Ganache" color="#7c3aed" />
        </div>
      )}

      {/* Quick Actions */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 18, marginBottom: 16 }}>Quick Actions</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px,1fr))", gap: 16 }}>
          {content.quick.map(q => (
            <Link key={q.to + q.label} to={q.to} style={{ textDecoration: "none" }}>
              <div className="card" style={{
                borderTop: `3px solid ${q.color}`,
                cursor: "pointer", transition: "all 0.15s"
              }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
                onMouseLeave={e => e.currentTarget.style.transform = ""}>
                <div style={{ fontSize: 28, marginBottom: 10 }}>{q.icon}</div>
                <h3 style={{ fontSize: 15, marginBottom: 6, color: q.color }}>{q.label}</h3>
                <p style={{ fontSize: 13, color: "var(--slate-500)" }}>{q.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Batches */}
      {recentBatches.length > 0 && (
        <div style={{ marginBottom: 28 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
            <h2 style={{ fontSize: 18 }}>Recent Batches</h2>
            <Link to="/batches" style={{ fontSize:13, color:"var(--green-700)", fontWeight:600 }}>View all →</Link>
          </div>
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Crop</th><th>Status</th><th>Price</th><th>Date</th></tr></thead>
                <tbody>
                  {recentBatches.map(b => (
                    <tr key={b._id}>
                      <td><Link to={`/batches/${b._id}`} style={{ color:"var(--green-700)", fontWeight:600 }}>{b.cropType}</Link></td>
                      <td><span className="badge" style={{ background: statusColor[b.status] + "18", color: statusColor[b.status] }}>{b.status?.replace("_"," ")}</span></td>
                      <td>₹{b.farmerPrice?.toLocaleString()}/unit</td>
                      <td style={{color:"var(--slate-500)", fontSize:13}}>{new Date(b.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* How it works */}
      <div className="card" style={{ background:"linear-gradient(135deg, var(--green-50), var(--cream))", border:"1px solid var(--green-200)" }}>
        <h2 style={{ fontSize: 18, marginBottom: 16, color: "var(--green-800)" }}>🔗 How AgriChain Works</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px,1fr))", gap: 16 }}>
          {[
            { step:"1", label:"Farmer Creates Batch", icon:"🌾" },
            { step:"2", label:"Blockchain Records It", icon:"⛓" },
            { step:"3", label:"Distributor Transports", icon:"🚚" },
            { step:"4", label:"Retailer Lists It", icon:"🏪" },
            { step:"5", label:"Consumer Verifies & Buys", icon:"✅" },
          ].map(s => (
            <div key={s.step} style={{ textAlign:"center" }}>
              <div style={{ fontSize:28, marginBottom:6 }}>{s.icon}</div>
              <div style={{ fontSize:11, fontWeight:700, color:"var(--green-700)", marginBottom:4 }}>STEP {s.step}</div>
              <div style={{ fontSize:12, color:"var(--slate-600)" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
