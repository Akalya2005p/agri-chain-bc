import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../config/api";
import toast from "react-hot-toast";

const statusColors = { pending:"#b45309",accepted:"#16a34a",shipped:"#2563eb",delivered:"#166534",cancelled:"#dc2626" };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    API.get("/admin/orders")
      .then(res => setOrders(res.data.orders))
      .catch(() => toast.error("Failed to load orders"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === "all" ? orders : orders.filter(o => o.status === filter);

  if (loading) return <div style={{display:"flex",justifyContent:"center",padding:60}}><div className="spinner"/></div>;

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:26 }}>All Orders</h1>
          <p style={{ color:"var(--slate-500)" }}>{orders.length} orders in system</p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          {["all","pending","accepted","shipped","delivered","cancelled"].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`btn btn-sm ${filter===s ? "btn-primary" : "btn-secondary"}`}
              style={{ textTransform:"capitalize" }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding:0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order #</th><th>Product</th><th>Consumer</th><th>Retailer</th><th>Qty</th><th>Total</th><th>Status</th><th>Date</th><th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(o => (
                <tr key={o._id}>
                  <td style={{fontFamily:"monospace",color:"var(--slate-500)"}}>#{o.orderId}</td>
                  <td style={{fontWeight:600}}>{o.batch?.cropType}</td>
                  <td style={{fontSize:13}}>{o.consumer?.name}</td>
                  <td style={{fontSize:13}}>{o.retailer?.name}</td>
                  <td style={{fontSize:13}}>{o.quantity}</td>
                  <td style={{fontWeight:600,color:"var(--green-800)"}}>₹{o.totalPrice?.toLocaleString()}</td>
                  <td>
                    <span className="badge" style={{ background:`${statusColors[o.status]}15`, color:statusColors[o.status] }}>
                      {o.status}
                    </span>
                  </td>
                  <td style={{fontSize:13,color:"var(--slate-500)"}}>{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                  <td><Link to={`/orders/${o._id}`} className="btn btn-secondary btn-sm">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
