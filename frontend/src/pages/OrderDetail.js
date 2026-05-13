import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../config/api";
import toast from "react-hot-toast";

const statusColors = { pending:"#b45309",accepted:"#16a34a",shipped:"#2563eb",delivered:"#166534",cancelled:"#dc2626" };

export default function OrderDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    API.get(`/orders/${id}`)
      .then(res => setOrder(res.data.order))
      .catch(() => { toast.error("Order not found"); navigate("/orders"); })
      .finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async (status) => {
    setUpdating(true);
    try {
      await API.put(`/orders/${id}/status`, { status });
      toast.success(`Order ${status}!`);
      const res = await API.get(`/orders/${id}`);
      setOrder(res.data.order);
    } catch (err) { toast.error(err.response?.data?.message || "Update failed"); }
    finally { setUpdating(false); }
  };

  if (loading) return <div style={{display:"flex",justifyContent:"center",padding:60}}><div className="spinner"/></div>;
  if (!order) return null;

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
        <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm">← Back</button>
        <h1 style={{ fontSize:24 }}>Order #{order.orderId}</h1>
        <span className="badge" style={{ background:`${statusColors[order.status]}18`, color:statusColors[order.status] }}>
          {order.status}
        </span>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:24 }}>
        <div>
          <div className="card" style={{ marginBottom:20 }}>
            <h2 style={{ fontSize:16, marginBottom:16 }}>📦 Order Information</h2>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
              {[
                { label:"Product", value: order.batch?.cropType },
                { label:"Quantity", value: `${order.quantity} units` },
                { label:"Price per Unit", value: `₹${order.pricePerUnit?.toLocaleString()}` },
                { label:"Total Price", value: `₹${order.totalPrice?.toLocaleString()}` },
                { label:"Delivery Address", value: order.deliveryAddress || "—" },
                { label:"Notes", value: order.notes || "—" },
                { label:"Ordered On", value: new Date(order.createdAt).toLocaleString("en-IN") },
              ].map(item => (
                <div key={item.label} style={{ padding:"8px 0", borderBottom:"1px solid var(--slate-100)" }}>
                  <div style={{ fontSize:11, color:"var(--slate-500)", fontWeight:600, marginBottom:3 }}>{item.label}</div>
                  <div style={{ fontSize:14 }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Status Timeline */}
          <div className="card">
            <h2 style={{ fontSize:16, marginBottom:20 }}>📅 Status History</h2>
            <div className="timeline">
              {order.statusHistory?.map((s, i) => (
                <div key={i} className="timeline-item">
                  <div className="timeline-dot" style={{ background: statusColors[s.status] || "var(--green-600)" }} />
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, textTransform:"capitalize" }}>{s.status}</div>
                    <div style={{ fontSize:12, color:"var(--slate-500)" }}>{new Date(s.timestamp).toLocaleString("en-IN")}</div>
                    {s.note && <div style={{ fontSize:12, color:"var(--slate-600)", fontStyle:"italic" }}>{s.note}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="card" style={{ marginBottom:20 }}>
            <h2 style={{ fontSize:16, marginBottom:14 }}>👥 Parties</h2>
            {[
              { label:"Consumer", u: order.consumer, icon:"🛒" },
              { label:"Retailer", u: order.retailer, icon:"🏪" },
            ].map(p => (
              <div key={p.label} style={{ padding:"12px 0", borderBottom:"1px solid var(--slate-100)" }}>
                <div style={{ fontSize:11, color:"var(--slate-500)", marginBottom:4 }}>{p.icon} {p.label}</div>
                <div style={{ fontSize:14, fontWeight:600 }}>{p.u?.name}</div>
                <div style={{ fontSize:12, color:"var(--slate-500)" }}>{p.u?.email}</div>
                {p.u?.phone && <div style={{ fontSize:12, color:"var(--slate-500)" }}>{p.u?.phone}</div>}
              </div>
            ))}
          </div>

          {order.blockchainTxHash && (
            <div className="card" style={{ marginBottom:20, background:"var(--green-50)", border:"1px solid var(--green-200)" }}>
              <h2 style={{ fontSize:16, marginBottom:10, color:"var(--green-800)" }}>⛓ Blockchain</h2>
              <div style={{ fontSize:11, fontFamily:"monospace", color:"var(--green-700)", wordBreak:"break-all" }}>
                {order.blockchainTxHash}
              </div>
            </div>
          )}

          <div className="card">
            <h2 style={{ fontSize:16, marginBottom:14 }}>⚡ Actions</h2>
            {user?.role === "retailer" && order.status === "pending" && (
              <button className="btn btn-primary" style={{width:"100%",marginBottom:8}} disabled={updating}
                onClick={() => updateStatus("accepted")}>
                {updating ? "..." : "✅ Accept Order"}
              </button>
            )}
            {user?.role === "retailer" && order.status === "accepted" && (
              <button className="btn btn-primary" style={{width:"100%",marginBottom:8}} disabled={updating}
                onClick={() => updateStatus("shipped")}>
                {updating ? "..." : "🚢 Mark as Shipped"}
              </button>
            )}
            {user?.role === "consumer" && order.status === "shipped" && (
              <button className="btn btn-primary" style={{width:"100%",marginBottom:8}} disabled={updating}
                onClick={() => updateStatus("delivered")}>
                {updating ? "..." : "📦 Confirm Received"}
              </button>
            )}
            {["retailer","admin"].includes(user?.role) && ["pending","accepted"].includes(order.status) && (
              <button className="btn btn-danger" style={{width:"100%"}} disabled={updating}
                onClick={() => updateStatus("cancelled")}>
                {updating ? "..." : "❌ Cancel Order"}
              </button>
            )}
            {["delivered","cancelled"].includes(order.status) && (
              <p style={{ fontSize:13, color:"var(--slate-500)", textAlign:"center" }}>Order completed</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
