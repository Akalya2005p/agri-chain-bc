import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Layout from '../components/Shared/Layout';
import { batchAPI, userAPI } from '../utils/api';
import toast from 'react-hot-toast';

const statusBadge = (status) => {
  const map = { with_distributor: { cls: 'badge-blue', label: 'With Me' }, with_retailer: { cls: 'badge-green', label: 'Transferred' }, with_farmer: { cls: 'badge-yellow', label: 'From Farmer' } };
  const s = map[status] || { cls: 'badge-gray', label: status };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
};

const DistributorHome = () => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    batchAPI.getMyBatches().then(res => setBatches(res.data.batches)).finally(() => setLoading(false));
  }, []);

  const withMe = batches.filter(b => b.status === 'with_distributor').length;
  const transferred = batches.filter(b => b.status === 'with_retailer').length;

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon">📦</div><div className="stat-info"><h4>{batches.length}</h4><p>Total Received</p></div></div>
        <div className="stat-card orange"><div className="stat-icon">🚛</div><div className="stat-info"><h4>{withMe}</h4><p>In My Possession</p></div></div>
        <div className="stat-card blue"><div className="stat-icon">🏪</div><div className="stat-info"><h4>{transferred}</h4><p>Sent to Retailer</p></div></div>
      </div>

      <div className="card mb-6">
        <div className="card-body" style={{ display: 'flex', gap: 16 }}>
          <button className="btn btn-primary" onClick={() => navigate('/distributor/batches')}>📦 View Batches</button>
          <button className="btn btn-secondary" onClick={() => navigate('/distributor/transfer')}>🔄 Transfer to Retailer</button>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h3>Recent Batches</h3></div>
        {loading ? <div className="loading-overlay"><div className="spinner" /></div> : (
          <div className="table-wrapper">
            {batches.length === 0 ? <div className="empty-state"><div className="empty-icon">📦</div><h3>No batches received yet</h3></div> : (
              <table>
                <thead><tr><th>Batch ID</th><th>Crop</th><th>Farmer</th><th>Qty</th><th>Price</th><th>Status</th></tr></thead>
                <tbody>{batches.slice(0, 8).map(b => (
                  <tr key={b._id}>
                    <td><code style={{ fontSize: '0.8rem' }}>{b.batchId}</code></td>
                    <td>{b.cropType}</td>
                    <td>{b.farmer?.name || 'N/A'}</td>
                    <td>{b.quantity} {b.unit}</td>
                    <td>₹{b.currentPrice}</td>
                    <td>{statusBadge(b.status)}</td>
                  </tr>
                ))}</tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const TransferToRetailer = () => {
  const [batches, setBatches] = useState([]);
  const [retailers, setRetailers] = useState([]);
  const [form, setForm] = useState({ batchId: '', recipientId: '', newPrice: '', logisticsDetails: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    batchAPI.getMyBatches().then(res => setBatches(res.data.batches.filter(b => b.status === 'with_distributor')));
    userAPI.getByRole('retailer').then(res => setRetailers(res.data.users));
  }, []);

  const handleTransfer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await batchAPI.transferBatch(form.batchId, { recipientId: form.recipientId, newPrice: form.newPrice, logisticsDetails: form.logisticsDetails });
      toast.success('Batch transferred to retailer! 🏪');
      setBatches(prev => prev.filter(b => b._id !== form.batchId));
      setForm({ batchId: '', recipientId: '', newPrice: '', logisticsDetails: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header"><h3>🔄 Transfer Batch to Retailer</h3></div>
      <div className="card-body">
        {batches.length === 0 ? <div className="empty-state"><div className="empty-icon">📦</div><h3>No batches available to transfer</h3></div> : (
          <form onSubmit={handleTransfer}>
            <div className="form-group">
              <label className="form-label">Select Batch *</label>
              <select className="form-control" required value={form.batchId} onChange={e => setForm({ ...form, batchId: e.target.value })}>
                <option value="">-- Choose a batch --</option>
                {batches.map(b => <option key={b._id} value={b._id}>{b.batchId} — {b.cropType} ({b.quantity} {b.unit})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Select Retailer *</label>
              <select className="form-control" required value={form.recipientId} onChange={e => setForm({ ...form, recipientId: e.target.value })}>
                <option value="">-- Choose a retailer --</option>
                {retailers.map(r => <option key={r._id} value={r._id}>{r.name} — {r.address || r.email}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Handoff Price (₹ per unit) *</label>
              <input className="form-control" type="number" required value={form.newPrice} onChange={e => setForm({ ...form, newPrice: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Logistics Notes</label>
              <input className="form-control" value={form.logisticsDetails} onChange={e => setForm({ ...form, logisticsDetails: e.target.value })} placeholder="e.g. Refrigerated truck, Highway 12" />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Transferring...' : '🔄 Transfer to Retailer'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

const DistributorDashboard = () => (
  <Layout title="Distributor Dashboard">
    <Routes>
      <Route path="/" element={<DistributorHome />} />
      <Route path="/batches" element={<DistributorHome />} />
      <Route path="/transfer" element={<TransferToRetailer />} />
      <Route path="/profile" element={<div className="card"><div className="card-body"><p>Profile settings</p></div></div>} />
    </Routes>
  </Layout>
);

export default DistributorDashboard;
