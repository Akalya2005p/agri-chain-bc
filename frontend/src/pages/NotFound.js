import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => (
  <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
    <div style={{ fontSize: '5rem' }}>🌿</div>
    <h1 style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--primary-dark)' }}>404</h1>
    <p style={{ color: 'var(--text-muted)' }}>Page not found</p>
    <Link to="/" className="btn btn-primary">← Back to Home</Link>
  </div>
);

export default NotFound;
