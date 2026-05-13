import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Layout from '../components/Shared/Layout';
import { batchAPI, orderAPI } from '../utils/api';
import toast from 'react-hot-toast';

const orderStatusBadge = (status) => {
  const map = { pending: 'badge-yellow', accepted: 'badge-green', rejected: 'badge-red', shipped: 'badge-blue', delivered: 'badge-green', cancelled: 'badge-gray' };
  return <span className={`badge ${map[status] || 'badge-gray'}`} style={{ textTransform: 'capitalize' }}>{status}</span>;
};

const RetailerHome = () => {
  const [batches, setBatches] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [priceModal, setPriceModal] = useState(null);
  const [newPrice, setNewPrice] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      batchAPI.getMyBatches().then(r => setBatches(r.data.batches)),
      orderAPI.getOrders().then(r => setOrders(r.data.orders))
    ]).finally(() => setLoading(false));
  }, []);

  const updatePrice = async () => {
    try {
      await batchAPI.updatePrice(priceModal._id, newPrice);
      toast.success('Price updated!');
      setBatches(prev => prev.map(b => b._id === priceModal._id ? { ...b, currentPrice: newPrice } : b));
      setPriceModal(null);
    } catch { toast.error('Failed to update price'); }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await orderAPI.updateStatus(orderId, status);
      toast.success(`Order ${status}!`);
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const pending = orders.filter(o => o.status === 'pending').length;
  const withMe = batches.filter(b => b.status === 'with_retailer').length;

  if (loading) return <div className="loading-overlay"><div className="spinner" /><p>Loading...</p></div>;

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon">🌾</div><div className="stat-info"><h4>{withMe}</h4><p>Batches In Stock</p></div></div>
        <div className="stat-card orange"><div className="stat-icon">📋</div><div className="stat-info"><h4>{pending}</h4><p>Pending Orders</p></div></div>
        <div className="stat-card blue"><div className="stat-icon">📦</div><div className="stat-info"><h4>{orders.length}</h4><p>Total Orders</p></div></div>
      </div>

      {/* Stock */}
      <div className="card mb-6">
        <div className="card-header"><h3>🌾 My Stock</h3></div>
        <div className="table-wrapper">
          {batches.length === 0 ? <div className="empty-state"><div className="empty-icon">📦</div><h3>No batches in stock</h3></div> : (
            <table>
              <thead><tr><th>Batch ID</th><th>Crop</th><th>Qty</th><th>Price/unit</th><th>QR</th><th>Actions</th></tr></thead>
              <tbody>{batches.map(b => (
                <tr key={b._id}>
                  <td><code style={{ fontSize: '0.8rem' }}>{b.batchId}</code></td>
                  <td><strong>{b.cropType}</strong></td>
                  <td>{b.quantity} {b.unit}</td>
                  <td>₹{b.currentPrice}</td>
                  <td>{b.qrCode ? <img src={b.qrCode} alt="QR" style={{ width: 48, height: 48 }} /> : 'N/A'}</td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => { setPriceModal(b); setNewPrice(b.currentPrice); }}>Set Price</button>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </div>
      </div>

      {/* Orders */}
      <div className="card">
        <div className="card-header"><h3>📋 Incoming Orders</h3></div>
        <div className="table-wrapper">
          {orders.length === 0 ? <div className="empty-state"><div className="empty-icon">📋</div><h3>No orders yet</h3></div> : (
            <table>
              <thead><tr><th>Order ID</th><th>Consumer</th><th>Batch</th><th>Qty</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{orders.map(o => (
                <tr key={o._id}>
                  <td><code style={{ fontSize: '0.8rem' }}>{o.orderId}</code></td>
                  <td>{o.consumer?.name}</td>
                  <td>{o.batchId}</td>
                  <td>{o.quantity}</td>
                  <td>₹{o.totalPrice}</td>
                  <td>{orderStatusBadge(o.status)}</td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    {o.status === 'pending' && <>
                      <button className="btn btn-success btn-sm" onClick={() => updateOrderStatus(o._id, 'accepted')}>✅ Accept</button>
                      <button className="btn btn-danger btn-sm" onClick={() => updateOrderStatus(o._id, 'rejected')}>❌ Reject</button>
                    </>}
                    {o.status === 'accepted' && <button className="btn btn-primary btn-sm" onClick={() => updateOrderStatus(o._id, 'shipped')}>🚚 Ship</button>}
                  </td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </div>
      </div>

      {/* Price Modal */}
      {priceModal && (
        <div className="modal-overlay" onClick={() => setPriceModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><h3>Set Price — {priceModal.cropType}</h3><button className="modal-close" onClick={() => setPriceModal(null)}>×</button></div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Final Price (₹ per {priceModal.unit})</label>
                <input className="form-control" type="number" value={newPrice} onChange={e => setNewPrice(e.target.value)} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setPriceModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={updatePrice}>Update Price</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const RetailerDashboard = () => (
  <Layout title="Retailer Dashboard">
    <Routes>
      <Route path="/" element={<RetailerHome />} />
      <Route path="/batches" element={<RetailerHome />} />
      <Route path="/orders" element={<RetailerHome />} />
      <Route path="/profile" element={<div className="card"><div className="card-body"><p>Profile settings</p></div></div>} />
    </Routes>
  </Layout>
);

export default RetailerDashboard;
