import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Layout from '../components/Shared/Layout';
import { batchAPI, orderAPI, blockchainAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const orderStatusBadge = (status) => {
  const map = { pending: 'badge-yellow', accepted: 'badge-green', rejected: 'badge-red', shipped: 'badge-blue', delivered: 'badge-green', cancelled: 'badge-gray' };
  return <span className={`badge ${map[status] || 'badge-gray'}`} style={{ textTransform: 'capitalize' }}>{status}</span>;
};

// Browse Products
const Browse = () => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderModal, setOrderModal] = useState(null);
  const [orderForm, setOrderForm] = useState({ quantity: 1, deliveryAddress: '', consumerPhone: '', notes: '' });
  const [placing, setPlacing] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    batchAPI.getAvailable().then(res => setBatches(res.data.batches)).catch(() => toast.error('Failed to load products')).finally(() => setLoading(false));
  }, []);

  const placeOrder = async () => {
    setPlacing(true);
    try {
      await orderAPI.placeOrder({ batchId: orderModal._id, ...orderForm, pricePerUnit: orderModal.currentPrice, totalPrice: orderForm.quantity * orderModal.currentPrice });
      toast.success('Order placed successfully! 🎉');
      setOrderModal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" /><p>Loading products...</p></div>;

  return (
    <div>
      <h2 style={{ marginBottom: 20, color: 'var(--primary-dark)' }}>🛒 Available Products</h2>
      {batches.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="empty-icon">🌾</div><h3>No products available right now</h3></div></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {batches.map(b => (
            <div className="card" key={b._id}>
              <div style={{ background: 'linear-gradient(135deg, #2d6a4f, #52b788)', padding: '24px', color: 'white', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: 8 }}>🌾</div>
                <h2 style={{ fontWeight: 800 }}>{b.cropType}</h2>
                {b.variety && <p style={{ opacity: 0.8, fontSize: '0.9rem' }}>{b.variety}</p>}
              </div>
              <div className="card-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
                  <div style={{ background: 'var(--bg)', borderRadius: 8, padding: 10, textAlign: 'center' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--primary)' }}>₹{b.currentPrice}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>per {b.unit}</div>
                  </div>
                  <div style={{ background: 'var(--bg)', borderRadius: 8, padding: 10, textAlign: 'center' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.2rem' }}>{b.quantity}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.unit} available</div>
                  </div>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6 }}>📍 {b.farmer?.farmLocation || b.farmLocation}</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 16 }}>🏪 Retailer: {b.currentOwner?.name}</p>
                {b.qrCode && <div style={{ textAlign: 'center', marginBottom: 12 }}><img src={b.qrCode} alt="QR" style={{ width: 80 }} /></div>}
                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { setOrderModal(b); setOrderForm({ quantity: 1, deliveryAddress: user?.address || '', consumerPhone: user?.phone || '', notes: '' }); }}>
                  🛒 Order Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Modal */}
      {orderModal && (
        <div className="modal-overlay" onClick={() => setOrderModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Order — {orderModal.cropType}</h3>
              <button className="modal-close" onClick={() => setOrderModal(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Quantity ({orderModal.unit})</label>
                <input className="form-control" type="number" min="1" max={orderModal.quantity} value={orderForm.quantity} onChange={e => setOrderForm({ ...orderForm, quantity: e.target.value })} />
              </div>
              <div className="price-breakdown">
                <div className="price-row"><span>Price per unit</span><span>₹{orderModal.currentPrice}</span></div>
                <div className="price-row"><span>Quantity</span><span>{orderForm.quantity} {orderModal.unit}</span></div>
                <div className="price-row"><span><strong>Total</strong></span><span><strong>₹{(orderForm.quantity * orderModal.currentPrice).toFixed(2)}</strong></span></div>
              </div>
              <div className="form-group" style={{ marginTop: 16 }}>
                <label className="form-label">Delivery Address *</label>
                <input className="form-control" required value={orderForm.deliveryAddress} onChange={e => setOrderForm({ ...orderForm, deliveryAddress: e.target.value })} placeholder="Full delivery address" />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-control" value={orderForm.consumerPhone} onChange={e => setOrderForm({ ...orderForm, consumerPhone: e.target.value })} placeholder="Contact number" />
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <input className="form-control" value={orderForm.notes} onChange={e => setOrderForm({ ...orderForm, notes: e.target.value })} placeholder="Any special instructions" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setOrderModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={placeOrder} disabled={placing || !orderForm.deliveryAddress}>
                {placing ? '⏳ Placing...' : '✅ Confirm Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// My Orders
const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getOrders().then(res => setOrders(res.data.orders)).finally(() => setLoading(false));
  }, []);

  const confirmDelivered = async (orderId) => {
    try {
      await orderAPI.updateStatus(orderId, 'delivered', 'Delivery confirmed by consumer');
      toast.success('Delivery confirmed! ✅');
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: 'delivered' } : o));
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div className="card">
      <div className="card-header"><h3>📋 My Orders ({orders.length})</h3></div>
      <div className="table-wrapper">
        {orders.length === 0 ? <div className="empty-state"><div className="empty-icon">📋</div><h3>No orders yet. Browse products to order!</h3></div> : (
          <table>
            <thead><tr><th>Order ID</th><th>Batch</th><th>Qty</th><th>Total</th><th>Retailer</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{orders.map(o => (
              <tr key={o._id}>
                <td><code style={{ fontSize: '0.8rem' }}>{o.orderId}</code></td>
                <td>{o.batch?.cropType || o.batchId}</td>
                <td>{o.quantity}</td>
                <td>₹{o.totalPrice}</td>
                <td>{o.retailer?.name}</td>
                <td>{orderStatusBadge(o.status)}</td>
                <td>{o.status === 'shipped' && <button className="btn btn-success btn-sm" onClick={() => confirmDelivered(o._id)}>✅ Confirm Delivery</button>}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// Verify Product (manual batch ID or QR scan)
const Verify = () => {
  const [batchId, setBatchId] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const verify = async () => {
    if (!batchId.trim()) return;
    setLoading(true);
    try {
      const [dbRes, bcRes] = await Promise.all([
        batchAPI.verifyBatch(batchId.trim()),
        blockchainAPI.verify(batchId.trim()).catch(() => ({ data: { status: 'NOT_ON_BLOCKCHAIN' } }))
      ]);
      setResult({ batch: dbRes.data.batch, blockchain: bcRes.data });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Batch not found');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="card mb-6">
        <div className="card-header"><h3>🔍 Verify Product Authenticity</h3></div>
        <div className="card-body">
          <p style={{ marginBottom: 16, color: 'var(--text-muted)' }}>Enter a Batch ID to verify its blockchain authenticity and view full ownership history.</p>
          <div style={{ display: 'flex', gap: 12 }}>
            <input className="form-control" value={batchId} onChange={e => setBatchId(e.target.value)} placeholder="Enter Batch ID (e.g. BATCH-XXXX)" onKeyDown={e => e.key === 'Enter' && verify()} />
            <button className="btn btn-primary" onClick={verify} disabled={loading}>{loading ? '⏳' : '🔍 Verify'}</button>
          </div>
        </div>
      </div>

      {result && (
        <div>
          <div className={`verify-status ${result.blockchain.status === 'VERIFIED' ? 'verified' : result.blockchain.status === 'DATA_MISMATCH_ALERT' ? 'mismatch' : 'pending'}`}>
            <span style={{ fontSize: '2rem' }}>{result.blockchain.status === 'VERIFIED' ? '✅' : result.blockchain.status === 'DATA_MISMATCH_ALERT' ? '⚠️' : '🔶'}</span>
            <div>
              <div>{result.blockchain.message || result.blockchain.status}</div>
              {result.blockchain.txHash && <div style={{ fontSize: '0.8rem', opacity: 0.8, marginTop: 4 }}>TX: {result.blockchain.txHash}</div>}
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header"><h3>🌾 Batch Details</h3></div>
              <div className="card-body">
                {[
                  ['Batch ID', result.batch.batchId],
                  ['Crop Type', result.batch.cropType],
                  ['Variety', result.batch.variety || 'N/A'],
                  ['Harvest Date', new Date(result.batch.harvestDate).toLocaleDateString()],
                  ['Quantity', `${result.batch.quantity} ${result.batch.unit}`],
                  ['Farm Location', result.batch.farmLocation],
                  ['Current Price', `₹${result.batch.currentPrice}`],
                  ['Farmer', result.batch.farmer?.name],
                  ['Status', result.batch.status?.replace(/_/g, ' ')],
                ].map(([k, v]) => (
                  <div key={k} className="price-row"><span style={{ color: 'var(--text-muted)' }}>{k}</span><span><strong>{v}</strong></span></div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-header"><h3>🔗 Ownership History</h3></div>
              <div className="card-body">
                <div className="timeline">
                  {result.batch.ownershipHistory?.map((h, i) => (
                    <div className="timeline-item" key={i}>
                      <div className="timeline-dot" />
                      <div className="timeline-content">
                        <h4 style={{ textTransform: 'capitalize' }}>{h.ownerRole} — {h.ownerName}</h4>
                        <p>₹{h.price}/unit · {new Date(h.timestamp).toLocaleString()}</p>
                        <p style={{ color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 700 }}>{h.action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: 20 }}>
            <div className="card-header"><h3>💰 Price Journey</h3></div>
            <div className="card-body">
              <div className="price-breakdown">
                {result.batch.priceHistory?.map((p, i) => (
                  <div className="price-row" key={i}>
                    <span style={{ textTransform: 'capitalize' }}>{p.role}</span>
                    <span>₹{p.price}/unit</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ConsumerHome = () => {
  const navigate = useNavigate();
  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/consumer/browse')}><div className="stat-icon">🛒</div><div className="stat-info"><h4>Browse</h4><p>Available Products</p></div></div>
        <div className="stat-card orange" style={{ cursor: 'pointer' }} onClick={() => navigate('/consumer/orders')}><div className="stat-icon">📋</div><div className="stat-info"><h4>My Orders</h4><p>Track status</p></div></div>
        <div className="stat-card blue" style={{ cursor: 'pointer' }} onClick={() => navigate('/consumer/verify')}><div className="stat-icon">🔍</div><div className="stat-info"><h4>Verify</h4><p>Check authenticity</p></div></div>
      </div>
      <div className="card">
        <div className="card-body">
          <h3 style={{ marginBottom: 8, color: 'var(--primary-dark)' }}>Welcome to AgriChain Consumer Portal</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>Browse certified agricultural produce, verify authenticity via QR codes, and track your orders.</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => navigate('/consumer/browse')}>🛒 Browse Products</button>
            <button className="btn btn-outline" onClick={() => navigate('/consumer/verify')}>🔍 Verify a Product</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ConsumerDashboard = () => (
  <Layout title="Consumer Dashboard">
    <Routes>
      <Route path="/" element={<ConsumerHome />} />
      <Route path="/browse" element={<Browse />} />
      <Route path="/orders" element={<MyOrders />} />
      <Route path="/verify" element={<Verify />} />
      <Route path="/profile" element={<div className="card"><div className="card-body"><p>Profile settings</p></div></div>} />
    </Routes>
  </Layout>
);

export default ConsumerDashboard;
