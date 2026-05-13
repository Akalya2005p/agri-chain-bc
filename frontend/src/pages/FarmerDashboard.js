import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Layout from '../components/Shared/Layout';
import { batchAPI, userAPI, blockchainAPI } from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const statusBadge = (status) => {
  const map = {
    with_farmer: { cls: 'badge-green', label: 'With Farmer' },
    transferred_to_distributor: { cls: 'badge-blue', label: 'Transferred' },
    with_distributor: { cls: 'badge-blue', label: 'With Distributor' },
    transferred_to_retailer: { cls: 'badge-yellow', label: 'To Retailer' },
    with_retailer: { cls: 'badge-orange', label: 'With Retailer' },
    sold: { cls: 'badge-gray', label: 'Sold' },
  };
  const s = map[status] || { cls: 'badge-gray', label: status };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
};

// Create Batch Form
const CreateBatch = () => {
  const [form, setForm] = useState({ cropType: '', variety: '', harvestDate: '', quantity: '', unit: 'kg', farmLocation: '', description: '', currentPrice: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await batchAPI.createBatch(form);
      toast.success('Batch created successfully! 🌾');
      navigate('/farmer/batches');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create batch');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h3>🌾 Create New Produce Batch</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Crop Type *</label>
                <input className="form-control" required value={form.cropType} onChange={e => set('cropType', e.target.value)} placeholder="e.g. Tomatoes, Wheat, Rice" />
              </div>
              <div className="form-group">
                <label className="form-label">Variety</label>
                <input className="form-control" value={form.variety} onChange={e => set('variety', e.target.value)} placeholder="e.g. Cherry Tomato" />
              </div>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Harvest Date *</label>
                <input className="form-control" type="date" required value={form.harvestDate} onChange={e => set('harvestDate', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Farm Location *</label>
                <input className="form-control" required value={form.farmLocation} onChange={e => set('farmLocation', e.target.value)} placeholder="Village, District, State" />
              </div>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Quantity *</label>
                <input className="form-control" type="number" min="1" required value={form.quantity} onChange={e => set('quantity', e.target.value)} placeholder="100" />
              </div>
              <div className="form-group">
                <label className="form-label">Unit</label>
                <select className="form-control" value={form.unit} onChange={e => set('unit', e.target.value)}>
                  <option value="kg">Kg</option>
                  <option value="quintal">Quintal</option>
                  <option value="ton">Ton</option>
                  <option value="pieces">Pieces</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Initial Price (₹ per unit) *</label>
              <input className="form-control" type="number" min="1" required value={form.currentPrice} onChange={e => set('currentPrice', e.target.value)} placeholder="e.g. 25" />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Additional details about the produce..." />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? '⏳ Creating...' : '✅ Create Batch & Generate QR'}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => navigate('/farmer/batches')}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Batches List
const BatchList = () => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBatch, setSelectedBatch] = useState(null);

  useEffect(() => {
    batchAPI.getMyBatches().then(res => setBatches(res.data.batches)).catch(() => toast.error('Failed to load batches')).finally(() => setLoading(false));
  }, []);

  const recordOnBlockchain = async (batch) => {
    try {
      const res = await blockchainAPI.record({ batchId: batch.batchId, ownerWallet: batch.currentOwner?.walletAddress || '0x000', price: batch.currentPrice });
      toast.success('Recorded on blockchain! TX: ' + res.data.txHash.substring(0, 12) + '...');
      setBatches(prev => prev.map(b => b._id === batch._id ? { ...b, blockchainTxHash: res.data.txHash, isVerified: true } : b));
    } catch {
      toast.error('Failed to record on blockchain');
    }
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" /><p>Loading batches...</p></div>;

  return (
    <div>
      {batches.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">🌾</div>
            <h3>No batches yet</h3>
            <p>Create your first produce batch to get started</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <h3>📦 My Produce Batches ({batches.length})</h3>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Batch ID</th><th>Crop</th><th>Quantity</th><th>Price/unit</th><th>Status</th><th>Blockchain</th><th>Actions</th></tr></thead>
              <tbody>
                {batches.map(b => (
                  <tr key={b._id}>
                    <td><code style={{ fontSize: '0.8rem' }}>{b.batchId}</code></td>
                    <td><strong>{b.cropType}</strong>{b.variety && <small style={{ color: 'var(--text-muted)', display: 'block' }}>{b.variety}</small>}</td>
                    <td>{b.quantity} {b.unit}</td>
                    <td>₹{b.currentPrice}</td>
                    <td>{statusBadge(b.status)}</td>
                    <td>{b.isVerified ? <span className="badge badge-green">✅ On-Chain</span> : <button className="btn btn-outline btn-sm" onClick={() => recordOnBlockchain(b)}>Record</button>}</td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => setSelectedBatch(b)}>View QR</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* QR Modal */}
      {selectedBatch && (
        <div className="modal-overlay" onClick={() => setSelectedBatch(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>QR Code — {selectedBatch.batchId}</h3>
              <button className="modal-close" onClick={() => setSelectedBatch(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="qr-container">
                {selectedBatch.qrCode ? <img src={selectedBatch.qrCode} alt="QR Code" /> : <p>QR not generated yet</p>}
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Batch ID: <strong>{selectedBatch.batchId}</strong></p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Verify URL: {selectedBatch.qrCodeUrl}</p>
                <p style={{ fontSize: '0.85rem' }}>Crop: <strong>{selectedBatch.cropType}</strong> | Qty: <strong>{selectedBatch.quantity} {selectedBatch.unit}</strong></p>
                {selectedBatch.blockchainTxHash && <p style={{ fontSize: '0.75rem', wordBreak: 'break-all', color: 'var(--primary)' }}>TX: {selectedBatch.blockchainTxHash}</p>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Transfer Batch
const TransferBatch = () => {
  const [batches, setBatches] = useState([]);
  const [distributors, setDistributors] = useState([]);
  const [form, setForm] = useState({ batchId: '', recipientId: '', newPrice: '', logisticsDetails: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    batchAPI.getMyBatches().then(res => setBatches(res.data.batches.filter(b => b.status === 'with_farmer')));
    userAPI.getByRole('distributor').then(res => setDistributors(res.data.users));
  }, []);

  const handleTransfer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await batchAPI.transferBatch(form.batchId, { recipientId: form.recipientId, newPrice: form.newPrice, logisticsDetails: form.logisticsDetails });
      toast.success('Batch transferred to distributor! 🚛');
      setForm({ batchId: '', recipientId: '', newPrice: '', logisticsDetails: '' });
      setBatches(prev => prev.filter(b => b._id !== form.batchId));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header"><h3>🔄 Transfer Batch to Distributor</h3></div>
      <div className="card-body">
        {batches.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📦</div><h3>No batches available to transfer</h3></div>
        ) : (
          <form onSubmit={handleTransfer}>
            <div className="form-group">
              <label className="form-label">Select Batch *</label>
              <select className="form-control" required value={form.batchId} onChange={e => setForm({ ...form, batchId: e.target.value })}>
                <option value="">-- Choose a batch --</option>
                {batches.map(b => <option key={b._id} value={b._id}>{b.batchId} — {b.cropType} ({b.quantity} {b.unit})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Select Distributor *</label>
              <select className="form-control" required value={form.recipientId} onChange={e => setForm({ ...form, recipientId: e.target.value })}>
                <option value="">-- Choose a distributor --</option>
                {distributors.map(d => <option key={d._id} value={d._id}>{d.name} ({d.email})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Transfer Price (₹ per unit) *</label>
              <input className="form-control" type="number" required value={form.newPrice} onChange={e => setForm({ ...form, newPrice: e.target.value })} placeholder="Enter price at handoff" />
            </div>
            <div className="form-group">
              <label className="form-label">Logistics / Notes</label>
              <input className="form-control" value={form.logisticsDetails} onChange={e => setForm({ ...form, logisticsDetails: e.target.value })} placeholder="e.g. Cold chain transport" />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? '⏳ Transferring...' : '🔄 Transfer to Distributor'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

// Farmer Home
const FarmerHome = () => {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    batchAPI.getMyBatches().then(res => setBatches(res.data.batches)).finally(() => setLoading(false));
  }, []);

  const stats = {
    total: batches.length,
    withMe: batches.filter(b => b.status === 'with_farmer').length,
    transferred: batches.filter(b => ['with_distributor', 'with_retailer'].includes(b.status)).length,
    sold: batches.filter(b => b.status === 'sold').length,
  };

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon">📦</div><div className="stat-info"><h4>{stats.total}</h4><p>Total Batches</p></div></div>
        <div className="stat-card orange"><div className="stat-icon">🌾</div><div className="stat-info"><h4>{stats.withMe}</h4><p>With Me</p></div></div>
        <div className="stat-card blue"><div className="stat-icon">🚛</div><div className="stat-info"><h4>{stats.transferred}</h4><p>In Transit</p></div></div>
        <div className="stat-card red"><div className="stat-icon">✅</div><div className="stat-info"><h4>{stats.sold}</h4><p>Sold</p></div></div>
      </div>

      <div className="card mb-6">
        <div className="card-body" style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => navigate('/farmer/create')}>➕ Create New Batch</button>
          <button className="btn btn-secondary" onClick={() => navigate('/farmer/transfer')}>🔄 Transfer Batch</button>
          <button className="btn btn-outline" onClick={() => navigate('/farmer/batches')}>📦 View All Batches</button>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h3>Recent Batches</h3></div>
        {loading ? <div className="loading-overlay"><div className="spinner" /></div> : (
          <div className="table-wrapper">
            {batches.length === 0 ? <div className="empty-state"><div className="empty-icon">🌾</div><h3>No batches yet</h3></div> : (
              <table>
                <thead><tr><th>Batch ID</th><th>Crop</th><th>Qty</th><th>Price</th><th>Status</th></tr></thead>
                <tbody>{batches.slice(0, 5).map(b => (
                  <tr key={b._id}>
                    <td><code style={{ fontSize: '0.8rem' }}>{b.batchId}</code></td>
                    <td>{b.cropType}</td>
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

const FarmerDashboard = () => (
  <Layout title="Farmer Dashboard">
    <Routes>
      <Route path="/" element={<FarmerHome />} />
      <Route path="/batches" element={<BatchList />} />
      <Route path="/create" element={<CreateBatch />} />
      <Route path="/transfer" element={<TransferBatch />} />
      <Route path="/profile" element={<div className="card"><div className="card-body"><p>Profile page — update your wallet address and contact info.</p></div></div>} />
    </Routes>
  </Layout>
);

export default FarmerDashboard;
