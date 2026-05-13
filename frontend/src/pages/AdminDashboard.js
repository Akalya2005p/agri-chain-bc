import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from '../components/Shared/Layout';
import { adminAPI } from '../utils/api';
import toast from 'react-hot-toast';

const AdminHome = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getStats().then(r => setStats(r.data.stats)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon">👥</div><div className="stat-info"><h4>{stats?.totalUsers}</h4><p>Total Users</p></div></div>
        <div className="stat-card orange"><div className="stat-icon">📦</div><div className="stat-info"><h4>{stats?.totalBatches}</h4><p>Total Batches</p></div></div>
        <div className="stat-card blue"><div className="stat-icon">📋</div><div className="stat-info"><h4>{stats?.totalOrders}</h4><p>Total Orders</p></div></div>
        <div className="stat-card red"><div className="stat-icon">✅</div><div className="stat-info"><h4>{stats?.deliveredOrders}</h4><p>Delivered Orders</p></div></div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><h3>👥 Users by Role</h3></div>
          <div className="card-body">
            {stats?.usersByRole?.map(r => (
              <div key={r._id} className="price-row">
                <span style={{ textTransform: 'capitalize' }}>{r._id}</span>
                <span className="badge badge-green">{r.count}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-header"><h3>📦 Batches by Status</h3></div>
          <div className="card-body">
            {stats?.batchesByStatus?.map(r => (
              <div key={r._id} className="price-row">
                <span style={{ textTransform: 'capitalize' }}>{r._id?.replace(/_/g, ' ')}</span>
                <span className="badge badge-blue">{r.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getUsers().then(r => setUsers(r.data.users)).finally(() => setLoading(false));
  }, []);

  const toggle = async (id) => {
    try {
      const res = await adminAPI.toggleUser(id);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: res.data.user.isActive } : u));
      toast.success('User status updated');
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div className="card">
      <div className="card-header"><h3>👥 All Users ({users.length})</h3></div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Wallet</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{users.map(u => (
            <tr key={u._id}>
              <td><strong>{u.name}</strong></td>
              <td>{u.email}</td>
              <td><span className="badge badge-blue" style={{ textTransform: 'capitalize' }}>{u.role}</span></td>
              <td><code style={{ fontSize: '0.75rem' }}>{u.walletAddress ? u.walletAddress.substring(0, 10) + '...' : 'N/A'}</code></td>
              <td><span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
              <td><button className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`} onClick={() => toggle(u._id)}>{u.isActive ? 'Deactivate' : 'Activate'}</button></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getOrders().then(r => setOrders(r.data.orders)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-overlay"><div className="spinner" /></div>;

  return (
    <div className="card">
      <div className="card-header"><h3>📋 All Orders ({orders.length})</h3></div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>Order ID</th><th>Consumer</th><th>Retailer</th><th>Batch</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>{orders.map(o => (
            <tr key={o._id}>
              <td><code style={{ fontSize: '0.8rem' }}>{o.orderId}</code></td>
              <td>{o.consumer?.name}</td>
              <td>{o.retailer?.name}</td>
              <td>{o.batch?.cropType}</td>
              <td>₹{o.totalPrice}</td>
              <td><span className="badge badge-blue" style={{ textTransform: 'capitalize' }}>{o.status}</span></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
};

const AdminDashboard = () => (
  <Layout title="Admin Dashboard">
    <Routes>
      <Route path="/" element={<AdminHome />} />
      <Route path="/users" element={<AdminUsers />} />
      <Route path="/orders" element={<AdminOrders />} />
      <Route path="/batches" element={<div className="card"><div className="card-body"><p>All batches view</p></div></div>} />
    </Routes>
  </Layout>
);

export default AdminDashboard;
