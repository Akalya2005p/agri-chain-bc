import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../config/api";
import toast from "react-hot-toast";

const statusColors = { created:"#16a34a", with_distributor:"#b45309", with_retailer:"#7c3aed", sold:"#64748b" };

export default function Batches() {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ cropType:"", harvestDate:"", quantity:"", unit:"kg", farmerPrice:"", description:"", location:"" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchBatches();
    if (user?.role === "farmer") fetchUsers("distributor");
  }, []);

  const fetchBatches = async () => {
    try {
      const res = await API.get("/batches");
      setBatches(res.data.batches);
    } catch { toast.error("Failed to load batches"); }
    finally { setLoading(false); }
  };

  const fetchUsers = async (role) => {
    try {
      const res = await API.get(`/admin/users`).catch(() => null);
      if (res) setUsers(res.data.users.filter(u => u.role === role));
    } catch {}
  };

  const createBatch = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await API.post("/batches", form);
      toast.success("🌾 Batch created and recorded on blockchain!");
      setShowCreate(false);
      setForm({ cropType:"", harvestDate:"", quantity:"", unit:"kg", farmerPrice:"", description:"", location:"" });
      fetchBatches();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create batch");
    } finally { setCreating(false); }
  };

  if (loading) return <div style={{display:"flex",justifyContent:"center",padding:60}}><div className="spinner"/></div>;

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28 }}>
        <div>
          <h1 style={{ fontSize: 26 }}>
            {user?.role === "farmer" ? "My Batches" :
             user?.role === "consumer" ? "Available Produce" : "Produce Batches"}
          </h1>
          <p style={{ color:"var(--slate-500)", marginTop:4 }}>{batches.length} batches found</p>
        </div>
        {user?.role === "farmer" && (
          <button className="btn btn-primary" onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? "✕ Cancel" : "🌾 Create Batch"}
          </button>
        )}
      </div>

      {/* Create Batch Form */}
      {showCreate && user?.role === "farmer" && (
        <div className="card" style={{ marginBottom:24, borderTop:"3px solid var(--green-600)", animation:"fadeIn 0.2s" }}>
          <h2 style={{ fontSize:18, marginBottom:20 }}>🌾 Create New Batch</h2>
          <form onSubmit={createBatch}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:16 }}>
              <div className="form-group">
                <label className="form-label">Crop Type *</label>
                <input className="form-input" placeholder="e.g. Tomatoes, Rice, Wheat"
                  value={form.cropType} onChange={e => setForm({...form, cropType:e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Harvest Date *</label>
                <input className="form-input" type="date"
                  value={form.harvestDate} onChange={e => setForm({...form, harvestDate:e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Quantity *</label>
                <div style={{display:"flex",gap:8}}>
                  <input className="form-input" type="number" min="1" placeholder="Amount"
                    value={form.quantity} onChange={e => setForm({...form, quantity:e.target.value})} required style={{flex:1}}/>
                  <select className="form-select" value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}>
                    {["kg","ton","quintal","litre","dozen","piece"].map(u=><option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Price per {form.unit || "unit"} (₹) *</label>
                <input className="form-input" type="number" min="0" step="0.01" placeholder="e.g. 45.00"
                  value={form.farmerPrice} onChange={e => setForm({...form, farmerPrice:e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Farm Location</label>
                <input className="form-input" placeholder="Village, District"
                  value={form.location} onChange={e => setForm({...form, location:e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input className="form-input" placeholder="Quality notes, variety, etc."
                  value={form.description} onChange={e => setForm({...form, description:e.target.value})} />
              </div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={creating}>
              {creating ? "⏳ Recording on blockchain..." : "🚀 Create & Record on Blockchain"}
            </button>
          </form>
        </div>
      )}

      {/* Batches Grid */}
      {batches.length === 0 ? (
        <div className="card" style={{ textAlign:"center", padding:60 }}>
          <div style={{ fontSize:48, marginBottom:16 }}>🌾</div>
          <h2 style={{ marginBottom:8, color:"var(--slate-700)" }}>No batches yet</h2>
          <p style={{ color:"var(--slate-500)" }}>
            {user?.role === "farmer" ? "Create your first batch to get started" : "No batches available at the moment"}
          </p>
        </div>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(300px,1fr))", gap:20 }}>
          {batches.map(b => (
            <div key={b._id} className="card" style={{ borderTop:`3px solid ${statusColors[b.status] || "#64748b"}`, transition:"transform 0.15s" }}
              onMouseEnter={e => e.currentTarget.style.transform = "translateY(-3px)"}
              onMouseLeave={e => e.currentTarget.style.transform = ""}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                <div>
                  <h3 style={{ fontSize:17, marginBottom:4 }}>{b.cropType}</h3>
                  <p style={{ fontSize:12, color:"var(--slate-500)" }}>
                    Batch #{b.batchId} · Harvested {new Date(b.harvestDate).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <span className="badge" style={{ background:`${statusColors[b.status]}18`, color:statusColors[b.status] }}>
                  {b.status?.replace(/_/g," ")}
                </span>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14, fontSize:13 }}>
                <div style={{ background:"var(--green-50)", padding:"8px 12px", borderRadius:8 }}>
                  <div style={{ color:"var(--slate-500)", fontSize:11 }}>QUANTITY</div>
                  <div style={{ fontWeight:600, color:"var(--green-800)" }}>{b.quantity} {b.unit}</div>
                </div>
                <div style={{ background:"var(--earth-100)", padding:"8px 12px", borderRadius:8 }}>
                  <div style={{ color:"var(--slate-500)", fontSize:11 }}>
                    {b.status==="with_retailer" ? "SELLING PRICE" : "BASE PRICE"}
                  </div>
                  <div style={{ fontWeight:600, color:"var(--earth-800)" }}>
                    ₹{(b.retailerPrice || b.distributorPrice || b.farmerPrice)?.toLocaleString()}
                  </div>
                </div>
              </div>

              {b.farmer && (
                <p style={{ fontSize:12, color:"var(--slate-500)", marginBottom:10 }}>
                  👨‍🌾 {b.farmer.name}
                  {b.location && ` · 📍 ${b.location}`}
                </p>
              )}

              {b.blockchainTxHash && (
                <div style={{ fontSize:11, fontFamily:"monospace", color:"var(--green-700)", background:"var(--green-50)", padding:"4px 8px", borderRadius:6, marginBottom:12 }}>
                  ⛓ {b.blockchainTxHash.slice(0,20)}...
                </div>
              )}

              <Link to={`/batches/${b._id}`} className="btn btn-secondary" style={{ width:"100%", fontSize:13 }}>
                View Details →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
