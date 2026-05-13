import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../config/api";
import toast from "react-hot-toast";

const statusColor = { created:"#16a34a", with_distributor:"#b45309", with_retailer:"#7c3aed", sold:"#64748b" };

export default function BatchDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [batch, setBatch] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTransfer, setShowTransfer] = useState(false);
  const [showOrder, setShowOrder] = useState(false);
  const [form, setForm] = useState({ targetId:"", price:"", note:"" });
  const [orderForm, setOrderForm] = useState({ quantity:1, deliveryAddress:"", notes:"" });
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchBatch();
    if (user?.role !== "consumer") fetchUsers();
  }, [id]);

  const fetchBatch = async () => {
    try {
      const res = await API.get(`/batches/${id}`);
      setBatch(res.data.batch);
    } catch { toast.error("Failed to load batch"); navigate("/batches"); }
    finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    try {
      const roleMap = { farmer:"distributor", distributor:"retailer" };
      const targetRole = roleMap[user?.role];
      if (!targetRole) return;
      const res = await API.get(`/users/by-role/${targetRole}`);
      setUsers(res.data.users);
    } catch {}
  };

  const handleTransferDistributor = async (e) => {
    e.preventDefault(); setProcessing(true);
    try {
      await API.post(`/batches/${id}/transfer-distributor`, { distributorId: form.targetId, note: form.note });
      toast.success("✅ Batch transferred to distributor!");
      setShowTransfer(false); fetchBatch();
    } catch (err) { toast.error(err.response?.data?.message || "Transfer failed"); }
    finally { setProcessing(false); }
  };

  const handleTransferRetailer = async (e) => {
    e.preventDefault(); setProcessing(true);
    try {
      await API.post(`/batches/${id}/transfer-retailer`, { retailerId: form.targetId, distributorPrice: parseFloat(form.price), note: form.note });
      toast.success("✅ Batch transferred to retailer!");
      setShowTransfer(false); fetchBatch();
    } catch (err) { toast.error(err.response?.data?.message || "Transfer failed"); }
    finally { setProcessing(false); }
  };

  const handleSetPrice = async (e) => {
    e.preventDefault(); setProcessing(true);
    try {
      await API.put(`/batches/${id}/set-price`, { retailerPrice: parseFloat(form.price) });
      toast.success("💰 Selling price updated!");
      setShowTransfer(false); fetchBatch();
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setProcessing(false); }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault(); setProcessing(true);
    try {
      await API.post("/orders", { batchId: id, ...orderForm });
      toast.success("🛒 Order placed successfully!");
      setShowOrder(false); navigate("/orders");
    } catch (err) { toast.error(err.response?.data?.message || "Order failed"); }
    finally { setProcessing(false); }
  };

  if (loading) return <div style={{display:"flex",justifyContent:"center",padding:60}}><div className="spinner"/></div>;
  if (!batch) return null;

  const isOwner = batch.currentOwner?._id === user?._id;
  const canTransferToDist = user?.role === "farmer" && batch.farmer?._id === user?._id && batch.status === "created";
  const canTransferToRetailer = user?.role === "distributor" && batch.distributor?._id === user?._id && batch.status === "with_distributor";
  const canSetPrice = user?.role === "retailer" && batch.retailer?._id === user?._id && batch.status === "with_retailer";
  const canOrder = user?.role === "consumer" && batch.status === "with_retailer";

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
        <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm">← Back</button>
        <h1 style={{ fontSize:24 }}>{batch.cropType}</h1>
        <span className="badge" style={{ background:`${statusColor[batch.status]}18`, color:statusColor[batch.status], fontSize:13 }}>
          {batch.status?.replace(/_/g," ")}
        </span>
        {batch.batchId && <span style={{ fontSize:13, color:"var(--slate-500)" }}>Batch #{batch.batchId}</span>}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:24 }}>
        {/* Left */}
        <div>
          {/* Info Card */}
          <div className="card" style={{ marginBottom:20 }}>
            <h2 style={{ fontSize:16, marginBottom:16 }}>📋 Batch Information</h2>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:16 }}>
              {[
                { label:"Crop Type", value: batch.cropType },
                { label:"Harvest Date", value: new Date(batch.harvestDate).toLocaleDateString("en-IN") },
                { label:"Quantity", value: `${batch.quantity} ${batch.unit}` },
                { label:"Farmer Price", value: `₹${batch.farmerPrice?.toLocaleString()}` },
                { label:"Distributor Price", value: batch.distributorPrice ? `₹${batch.distributorPrice?.toLocaleString()}` : "—" },
                { label:"Retail Price", value: batch.retailerPrice ? `₹${batch.retailerPrice?.toLocaleString()}` : "—" },
                { label:"Location", value: batch.location || "—" },
                { label:"Description", value: batch.description || "—" },
              ].map(item => (
                <div key={item.label} style={{ padding:"10px 0", borderBottom:"1px solid var(--slate-100)" }}>
                  <div style={{ fontSize:11, color:"var(--slate-500)", fontWeight:600, marginBottom:4 }}>{item.label}</div>
                  <div style={{ fontSize:14, fontWeight:500 }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Ownership Timeline */}
          <div className="card" style={{ marginBottom:20 }}>
            <h2 style={{ fontSize:16, marginBottom:20 }}>⛓ Ownership History</h2>
            <div className="timeline">
              {batch.ownershipHistory?.map((record, i) => (
                <div key={i} className="timeline-item">
                  <div className="timeline-dot" />
                  <div>
                    <div style={{ fontSize:13, fontWeight:600 }}>
                      {record.from ? `${record.from?.name || "Unknown"} → ${record.to?.name || "Unknown"}` : `Created by ${record.to?.name || "Farmer"}`}
                    </div>
                    <div style={{ fontSize:12, color:"var(--slate-500)", margin:"2px 0" }}>
                      ₹{record.price?.toLocaleString()} · {new Date(record.timestamp).toLocaleString("en-IN")}
                    </div>
                    {record.transferNote && <div style={{ fontSize:12, color:"var(--slate-600)", fontStyle:"italic" }}>{record.transferNote}</div>}
                    {record.txHash && (
                      <div style={{ fontSize:11, fontFamily:"monospace", color:"var(--green-700)", marginTop:4 }}>
                        ⛓ {record.txHash.slice(0,32)}...
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Blockchain data */}
          {batch.blockchainTxHash && (
            <div className="card" style={{ background:"var(--green-50)", border:"1px solid var(--green-200)" }}>
              <h2 style={{ fontSize:16, marginBottom:12, color:"var(--green-800)" }}>⛓ Blockchain Record</h2>
              <div style={{ fontSize:12, fontFamily:"monospace", color:"var(--green-700)", wordBreak:"break-all" }}>
                <strong>TX Hash:</strong> {batch.blockchainTxHash}
              </div>
              <div style={{ fontSize:12, marginTop:8, color:"var(--green-700)" }}>
                <strong>Contract Batch ID:</strong> #{batch.batchId}
              </div>
            </div>
          )}
        </div>

        {/* Right */}
        <div>
          {/* Supply chain */}
          <div className="card" style={{ marginBottom:20 }}>
            <h2 style={{ fontSize:16, marginBottom:16 }}>🔗 Supply Chain</h2>
            {[
              { label:"Farmer", user: batch.farmer, icon:"👨‍🌾", active: true },
              { label:"Distributor", user: batch.distributor, icon:"🚚", active: !!batch.distributor },
              { label:"Retailer", user: batch.retailer, icon:"🏪", active: !!batch.retailer },
            ].map((s, i) => (
              <div key={s.label} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 0", borderBottom:"1px solid var(--slate-100)" }}>
                <div style={{ fontSize:20 }}>{s.icon}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, color:"var(--slate-500)" }}>{s.label}</div>
                  <div style={{ fontSize:13, fontWeight:600, color: s.active ? "var(--slate-900)" : "var(--slate-400)" }}>
                    {s.user ? s.user.name : "Not assigned"}
                  </div>
                  {s.user?.walletAddress && (
                    <div style={{ fontSize:10, fontFamily:"monospace", color:"var(--slate-400)" }}>
                      {s.user.walletAddress.slice(0,10)}...
                    </div>
                  )}
                </div>
                <div style={{ width:8, height:8, borderRadius:"50%", background: s.active ? "var(--green-500)" : "var(--slate-300)" }} />
              </div>
            ))}
          </div>

          {/* QR Code */}
          {batch.qrCode && (
            <div className="card" style={{ textAlign:"center", marginBottom:20 }}>
              <h2 style={{ fontSize:16, marginBottom:12 }}>📱 QR Verification</h2>
              <img src={batch.qrCode} alt="QR Code" style={{ width:160, height:160, margin:"0 auto" }} />
              <p style={{ fontSize:12, color:"var(--slate-500)", marginTop:8 }}>Scan to verify authenticity</p>
              <a href={`/verify/${batch._id}`} target="_blank" rel="noreferrer"
                className="btn btn-secondary btn-sm" style={{ marginTop:10 }}>
                🔍 Verify Online
              </a>
            </div>
          )}

          {/* Actions */}
          <div className="card">
            <h2 style={{ fontSize:16, marginBottom:14 }}>⚡ Actions</h2>

            {canTransferToDist && (
              <button className="btn btn-primary" style={{width:"100%", marginBottom:8}} onClick={() => setShowTransfer(!showTransfer)}>
                🚚 Transfer to Distributor
              </button>
            )}
            {canTransferToRetailer && (
              <button className="btn btn-primary" style={{width:"100%", marginBottom:8}} onClick={() => setShowTransfer(!showTransfer)}>
                🏪 Transfer to Retailer
              </button>
            )}
            {canSetPrice && (
              <button className="btn btn-primary" style={{width:"100%", marginBottom:8}} onClick={() => setShowTransfer(!showTransfer)}>
                💰 Set Selling Price
              </button>
            )}
            {canOrder && (
              <button className="btn btn-primary" style={{width:"100%", marginBottom:8}} onClick={() => setShowOrder(!showOrder)}>
                🛒 Place Order
              </button>
            )}

            {/* Transfer to distributor form */}
            {showTransfer && canTransferToDist && (
              <form onSubmit={handleTransferDistributor} style={{ marginTop:16, padding:16, background:"var(--slate-100)", borderRadius:10 }}>
                <div className="form-group">
                  <label className="form-label">Select Distributor</label>
                  <select className="form-select" style={{width:"100%"}} value={form.targetId} onChange={e=>setForm({...form,targetId:e.target.value})} required>
                    <option value="">-- Choose --</option>
                    {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Transfer Note</label>
                  <input className="form-input" placeholder="Any notes..." value={form.note} onChange={e=>setForm({...form,note:e.target.value})}/>
                </div>
                <button className="btn btn-primary btn-sm" type="submit" disabled={processing}>
                  {processing ? "Transferring..." : "Confirm Transfer"}
                </button>
              </form>
            )}

            {/* Transfer to retailer form */}
            {showTransfer && canTransferToRetailer && (
              <form onSubmit={handleTransferRetailer} style={{ marginTop:16, padding:16, background:"var(--slate-100)", borderRadius:10 }}>
                <div className="form-group">
                  <label className="form-label">Select Retailer</label>
                  <select className="form-select" style={{width:"100%"}} value={form.targetId} onChange={e=>setForm({...form,targetId:e.target.value})} required>
                    <option value="">-- Choose --</option>
                    {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.email})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Your Selling Price (₹)</label>
                  <input className="form-input" type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required/>
                </div>
                <div className="form-group">
                  <label className="form-label">Transfer Note</label>
                  <input className="form-input" placeholder="Logistics notes..." value={form.note} onChange={e=>setForm({...form,note:e.target.value})}/>
                </div>
                <button className="btn btn-primary btn-sm" type="submit" disabled={processing}>
                  {processing ? "Transferring..." : "Confirm Transfer"}
                </button>
              </form>
            )}

            {/* Set retailer price form */}
            {showTransfer && canSetPrice && (
              <form onSubmit={handleSetPrice} style={{ marginTop:16, padding:16, background:"var(--slate-100)", borderRadius:10 }}>
                <div className="form-group">
                  <label className="form-label">Selling Price per {batch.unit} (₹)</label>
                  <input className="form-input" type="number" min="0" step="0.01" placeholder="0.00"
                    value={form.price} onChange={e=>setForm({...form,price:e.target.value})} required/>
                </div>
                <button className="btn btn-primary btn-sm" type="submit" disabled={processing}>
                  {processing ? "Updating..." : "Set Price"}
                </button>
              </form>
            )}

            {/* Place order form */}
            {showOrder && canOrder && (
              <form onSubmit={handlePlaceOrder} style={{ marginTop:16, padding:16, background:"var(--green-50)", borderRadius:10, border:"1px solid var(--green-200)" }}>
                <div className="form-group">
                  <label className="form-label">Quantity ({batch.unit})</label>
                  <input className="form-input" type="number" min="1" max={batch.quantity}
                    value={orderForm.quantity} onChange={e=>setOrderForm({...orderForm,quantity:parseInt(e.target.value)})} required/>
                </div>
                <div style={{ background:"var(--green-100)", padding:"8px 12px", borderRadius:8, marginBottom:12, fontSize:13, color:"var(--green-800)" }}>
                  💰 Total: ₹{(orderForm.quantity * batch.retailerPrice)?.toLocaleString()}
                </div>
                <div className="form-group">
                  <label className="form-label">Delivery Address</label>
                  <input className="form-input" placeholder="Your address" value={orderForm.deliveryAddress} onChange={e=>setOrderForm({...orderForm,deliveryAddress:e.target.value})}/>
                </div>
                <button className="btn btn-primary btn-sm" type="submit" disabled={processing} style={{width:"100%"}}>
                  {processing ? "Placing order..." : "🛒 Confirm Order"}
                </button>
              </form>
            )}

            {!canTransferToDist && !canTransferToRetailer && !canSetPrice && !canOrder && (
              <p style={{ fontSize:13, color:"var(--slate-500)", textAlign:"center" }}>No actions available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
