import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../config/api";
import toast from "react-hot-toast";

const statusColors = { created:"#16a34a", with_distributor:"#b45309", with_retailer:"#7c3aed", sold:"#64748b" };

export default function AdminBatches() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    API.get("/admin/batches")
      .then(res => setBatches(res.data.batches))
      .catch(() => toast.error("Failed to load batches"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = batches.filter(b =>
    b.cropType?.toLowerCase().includes(search.toLowerCase()) ||
    b.farmer?.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div style={{display:"flex",justifyContent:"center",padding:60}}><div className="spinner"/></div>;

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:26 }}>All Batches</h1>
          <p style={{ color:"var(--slate-500)" }}>{batches.length} batches in system</p>
        </div>
        <input className="form-input" placeholder="Search by crop or farmer..." style={{ width:280 }}
          value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      <div className="card" style={{ padding:0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Batch #</th><th>Crop</th><th>Farmer</th><th>Distributor</th><th>Retailer</th><th>Status</th><th>Price</th><th>Date</th><th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(b => (
                <tr key={b._id}>
                  <td style={{fontFamily:"monospace",color:"var(--slate-500)"}}>#{b.batchId}</td>
                  <td style={{fontWeight:600}}>{b.cropType}</td>
                  <td style={{fontSize:13}}>{b.farmer?.name || "—"}</td>
                  <td style={{fontSize:13}}>{b.distributor?.name || "—"}</td>
                  <td style={{fontSize:13}}>{b.retailer?.name || "—"}</td>
                  <td>
                    <span className="badge" style={{ background:`${statusColors[b.status]}15`, color:statusColors[b.status] }}>
                      {b.status?.replace(/_/g," ")}
                    </span>
                  </td>
                  <td style={{fontSize:13}}>₹{(b.retailerPrice||b.distributorPrice||b.farmerPrice)?.toLocaleString()}</td>
                  <td style={{fontSize:13,color:"var(--slate-500)"}}>{new Date(b.createdAt).toLocaleDateString("en-IN")}</td>
                  <td><Link to={`/batches/${b._id}`} className="btn btn-secondary btn-sm">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
