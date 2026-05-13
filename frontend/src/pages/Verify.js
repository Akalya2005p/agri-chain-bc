import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../config/api";

export default function Verify() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    API.get(`/verify/${id}`)
      .then(res => setData(res.data))
      .catch(err => setError(err.response?.data?.message || "Verification failed"))
      .finally(() => setLoading(false));
  }, [id]);

  const vStatus = data?.verification?.status;

  const sealStyle = {
    VERIFIED: { bg:"#dcfce7", color:"#166534", border:"#4ade80", icon:"✅", text:"VERIFIED ON BLOCKCHAIN" },
    DATA_MISMATCH: { bg:"#fee2e2", color:"#991b1b", border:"#f87171", icon:"🚨", text:"DATA MISMATCH DETECTED" },
    BLOCKCHAIN_UNAVAILABLE: { bg:"#fef3c7", color:"#78350f", border:"#fbbf24", icon:"⚠️", text:"BLOCKCHAIN UNAVAILABLE" },
    UNVERIFIED: { bg:"#f1f5f9", color:"#475569", border:"#94a3b8", icon:"❓", text:"UNVERIFIED" },
  }[vStatus] || { bg:"#f1f5f9", color:"#475569", border:"#94a3b8", icon:"❓", text:"UNKNOWN" };

  return (
    <div style={{
      minHeight:"100vh",
      background:"linear-gradient(135deg, #0f172a 0%, #14532d 60%, #1e293b 100%)",
      padding:"40px 24px", display:"flex", flexDirection:"column", alignItems:"center"
    }}>
      {/* Header */}
      <div style={{ textAlign:"center", marginBottom:32 }}>
        <div style={{ fontSize:40, marginBottom:12 }}>🌱</div>
        <h1 style={{ color:"white", fontFamily:"'DM Serif Display',serif", fontSize:28, marginBottom:6 }}>AgriChain Verification</h1>
        <p style={{ color:"rgba(255,255,255,0.5)", fontSize:14 }}>Blockchain-powered produce authenticity check</p>
      </div>

      {loading && <div className="spinner" style={{ borderTopColor:"#22c55e" }} />}
      {error && (
        <div style={{ maxWidth:500, width:"100%" }}>
          <div className="card" style={{ textAlign:"center", padding:40 }}>
            <div style={{ fontSize:40, marginBottom:12 }}>❌</div>
            <h2>Batch Not Found</h2>
            <p style={{ color:"var(--slate-500)", marginTop:8 }}>{error}</p>
            <Link to="/" className="btn btn-primary" style={{ marginTop:16 }}>Go Home</Link>
          </div>
        </div>
      )}

      {data && (
        <div style={{ maxWidth:640, width:"100%" }}>
          {/* Verification Seal */}
          <div style={{
            background: sealStyle.bg, border:`2px solid ${sealStyle.border}`,
            borderRadius:16, padding:"20px 28px", marginBottom:24,
            textAlign:"center"
          }}>
            <div style={{ fontSize:36, marginBottom:8 }}>{sealStyle.icon}</div>
            <div style={{ fontFamily:"monospace", fontWeight:700, fontSize:18, color:sealStyle.color, letterSpacing:2 }}>
              {sealStyle.text}
            </div>
            {data.verification?.mismatch?.length > 0 && (
              <p style={{ color:sealStyle.color, fontSize:13, marginTop:8 }}>
                Mismatched fields: {data.verification.mismatch.join(", ")}
              </p>
            )}
          </div>

          {/* Batch Details */}
          <div className="card" style={{ marginBottom:20 }}>
            <h2 style={{ fontSize:18, marginBottom:16 }}>📋 Produce Information</h2>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[
                { label:"Crop Type", value: data.batch.cropType },
                { label:"Harvest Date", value: new Date(data.batch.harvestDate).toLocaleDateString("en-IN") },
                { label:"Quantity", value: `${data.batch.quantity} ${data.batch.unit}` },
                { label:"Farm Location", value: data.batch.location || "—" },
                { label:"Farmer", value: data.batch.farmer?.name },
                { label:"Description", value: data.batch.description || "—" },
              ].map(item => (
                <div key={item.label} style={{ padding:"8px 12px", background:"var(--slate-50)", borderRadius:8 }}>
                  <div style={{ fontSize:11, color:"var(--slate-500)", fontWeight:600, marginBottom:3 }}>{item.label}</div>
                  <div style={{ fontSize:14, fontWeight:500 }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="card" style={{ marginBottom:20 }}>
            <h2 style={{ fontSize:18, marginBottom:16 }}>💰 Price Transparency</h2>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {[
                { label:"Farmer Price", value: data.batch.farmerPrice, icon:"👨‍🌾" },
                { label:"Distributor Price", value: data.batch.distributorPrice, icon:"🚚" },
                { label:"Retail Price", value: data.batch.retailerPrice, icon:"🏪" },
              ].map(p => (
                <div key={p.label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 14px", background:"var(--green-50)", borderRadius:8 }}>
                  <span style={{ fontSize:14 }}>{p.icon} {p.label}</span>
                  <span style={{ fontWeight:700, color:"var(--green-800)" }}>
                    {p.value ? `₹${p.value.toLocaleString()}` : "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Supply Chain */}
          <div className="card" style={{ marginBottom:20 }}>
            <h2 style={{ fontSize:18, marginBottom:16 }}>🔗 Ownership Journey</h2>
            <div className="timeline">
              {data.batch.ownershipHistory?.map((record, i) => (
                <div key={i} className="timeline-item">
                  <div className="timeline-dot" />
                  <div>
                    <div style={{ fontSize:13, fontWeight:600 }}>
                      {record.to?.name || "Unknown"} <span style={{ color:"var(--slate-500)", fontSize:12 }}>({record.to?.role})</span>
                    </div>
                    <div style={{ fontSize:12, color:"var(--slate-500)" }}>
                      {new Date(record.timestamp).toLocaleString("en-IN")} · ₹{record.price?.toLocaleString()}
                    </div>
                    {record.txHash && (
                      <div style={{ fontSize:11, fontFamily:"monospace", color:"var(--green-700)" }}>
                        ⛓ {record.txHash.slice(0,28)}...
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Blockchain data */}
          {data.verification?.blockchainData && (
            <div className="card" style={{ background:"var(--green-50)", border:"1px solid var(--green-200)" }}>
              <h2 style={{ fontSize:16, marginBottom:12, color:"var(--green-800)" }}>⛓ Blockchain Record</h2>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, fontSize:13 }}>
                <div><span style={{color:"var(--slate-500)"}}>Batch ID:</span> #{data.verification.blockchainData.batchId}</div>
                <div><span style={{color:"var(--slate-500)"}}>Transfers:</span> {data.verification.blockchainData.ownershipCount}</div>
                <div><span style={{color:"var(--slate-500)"}}>Created:</span> {new Date(data.verification.blockchainData.createdAt).toLocaleDateString()}</div>
                <div><span style={{color:"var(--slate-500)"}}>Network:</span> Ganache Local</div>
              </div>
              <div style={{ marginTop:10, fontSize:11, fontFamily:"monospace", color:"var(--green-700)", wordBreak:"break-all" }}>
                Owner: {data.verification.blockchainData.currentOwner}
              </div>
            </div>
          )}

          <div style={{ textAlign:"center", marginTop:24 }}>
            <Link to="/" style={{ color:"rgba(255,255,255,0.6)", fontSize:13 }}>← Back to AgriChain</Link>
          </div>
        </div>
      )}
    </div>
  );
}
