import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../config/api";
import toast from "react-hot-toast";

const statusColors = { pending:"#b45309", accepted:"#16a34a", shipped:"#2563eb", delivered:"#166534", cancelled:"#dc2626" };
const statusIcons = { pending:"⏳", accepted:"✅", shipped:"🚢", delivered:"📦", cancelled:"❌" };

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const res = await API.get("/orders");
      setOrders(res.data.orders);
    } catch { toast.error("Failed to load orders"); }
    finally { setLoading(false); }
  };

  const updateStatus = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await API.put(`/orders/${orderId}/status`, { status });
      toast.success(`Order ${status}!`);
      fetchOrders();
    } catch (err) { toast.error(err.response?.data?.message || "Update failed"); }
    finally { setUpdating(null); }
  };

  if (loading) return <div style={{display:"flex",justifyContent:"center",padding:60}}><div className="spinner"/></div>;

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontSize:26 }}>{user?.role === "consumer" ? "My Orders" : "Customer Orders"}</h1>
        <p style={{ color:"var(--slate-500)", marginTop:4 }}>{orders.length} orders</p>
      </div>

      {orders.length === 0 ? (
        <div className="card" style={{ textAlign:"center", padding:60 }}>
          <div style={{ fontSize:48, marginBottom:16 }}>📦</div>
          <h2 style={{ marginBottom:8, color:"var(--slate-700)" }}>No orders yet</h2>
          <p style={{ color:"var(--slate-500)" }}>
            {user?.role === "consumer" ? "Browse produce and place your first order" : "No orders from consumers yet"}
          </p>
          {user?.role === "consumer" && <Link to="/batches" className="btn btn-primary" style={{marginTop:16}}>Browse Produce</Link>}
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          {orders.map(order => (
            <div key={order._id} className="card" style={{ borderLeft:`4px solid ${statusColors[order.status] || "#64748b"}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:12 }}>
                <div>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
                    <h3 style={{ fontSize:16 }}>{order.batch?.cropType}</h3>
                    <span className="badge" style={{ background:`${statusColors[order.status]}18`, color:statusColors[order.status] }}>
                      {statusIcons[order.status]} {order.status}
                    </span>
                  </div>
                  <p style={{ fontSize:13, color:"var(--slate-500)" }}>
                    Order #{order.orderId} · {new Date(order.createdAt).toLocaleDateString("en-IN", {day:"numeric",month:"short",year:"numeric"})}
                  </p>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:20, fontWeight:700, color:"var(--green-800)", fontFamily:"'DM Serif Display',serif" }}>
                    ₹{order.totalPrice?.toLocaleString()}
                  </div>
                  <div style={{ fontSize:12, color:"var(--slate-500)" }}>{order.quantity} units × ₹{order.pricePerUnit}</div>
                </div>
              </div>

              <div style={{ display:"flex", gap:12, marginTop:12, padding:"10px 0", borderTop:"1px solid var(--slate-100)", fontSize:13, color:"var(--slate-500)" }}>
                <span>👨‍🌾 {order.consumer?.name}</span>
                <span>🏪 {order.retailer?.name}</span>
                {order.blockchainTxHash && (
                  <span style={{ fontFamily:"monospace", fontSize:11, color:"var(--green-700)" }}>
                    ⛓ {order.blockchainTxHash.slice(0,20)}...
                  </span>
                )}
              </div>

              {/* Actions */}
              <div style={{ display:"flex", gap:8, marginTop:12, flexWrap:"wrap" }}>
                <Link to={`/orders/${order._id}`} className="btn btn-secondary btn-sm">View Details</Link>

                {user?.role === "retailer" && order.status === "pending" && (
                  <button className="btn btn-primary btn-sm" disabled={updating===order._id}
                    onClick={() => updateStatus(order._id, "accepted")}>
                    {updating===order._id ? "..." : "✅ Accept Order"}
                  </button>
                )}
                {user?.role === "retailer" && order.status === "accepted" && (
                  <button className="btn btn-primary btn-sm" disabled={updating===order._id}
                    onClick={() => updateStatus(order._id, "shipped")}>
                    {updating===order._id ? "..." : "🚢 Mark Shipped"}
                  </button>
                )}
                {user?.role === "consumer" && order.status === "shipped" && (
                  <button className="btn btn-primary btn-sm" disabled={updating===order._id}
                    onClick={() => updateStatus(order._id, "delivered")}>
                    {updating===order._id ? "..." : "📦 Confirm Delivery"}
                  </button>
                )}
                {["retailer","admin"].includes(user?.role) && ["pending","accepted"].includes(order.status) && (
                  <button className="btn btn-danger btn-sm" disabled={updating===order._id}
                    onClick={() => updateStatus(order._id, "cancelled")}>
                    {updating===order._id ? "..." : "Cancel"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
