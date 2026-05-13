import React from 'react';
import { Link } from 'react-router-dom';

const Landing = () => (
  <div className="landing">
    <div className="hero">
      <h1>🌿 AgriChain</h1>
      <h2 style={{ fontSize: '1.4rem', fontWeight: 400, opacity: 0.85, marginBottom: 12 }}>
        Blockchain-Powered Agricultural Supply Chain
      </h2>
      <p>
        Track produce from farm to table with full transparency. 
        Tamper-proof ownership records, QR verification, and fair pricing — all on Ethereum.
      </p>
      <div className="hero-buttons">
        <Link to="/register" className="btn btn-secondary btn-lg">Get Started</Link>
        <Link to="/login" className="btn btn-outline btn-lg" style={{ color: 'white', borderColor: 'white' }}>Sign In</Link>
      </div>
    </div>

    <div className="features" style={{ paddingTop: 80 }}>
      <h2 className="section-title">How It Works</h2>
      <p className="section-subtitle">A transparent supply chain for every stakeholder</p>
      <div className="features-grid">
        {[
          { icon: '👨‍🌾', title: 'Farmers', desc: 'Create produce batches, set initial prices, and record them on the blockchain with a single click.' },
          { icon: '🚛', title: 'Distributors', desc: 'Receive batches, update logistics, and transfer to retailers — all tracked on the immutable ledger.' },
          { icon: '🏪', title: 'Retailers', desc: 'Set final prices, generate QR codes, receive orders, and manage deliveries seamlessly.' },
          { icon: '📱', title: 'Consumers', desc: 'Scan QR codes to verify product authenticity, view full price history, and place orders securely.' },
          { icon: '🔗', title: 'Blockchain', desc: 'Every ownership transfer is recorded on Ethereum — tamper-proof and permanently auditable.' },
          { icon: '🛡️', title: 'Fraud Detection', desc: 'Cross-check MongoDB data with blockchain records. Any mismatch triggers an instant alert.' },
        ].map(f => (
          <div className="feature-card" key={f.title}>
            <div className="feature-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>

    <div style={{ background: 'var(--primary-dark)', color: 'white', padding: '60px 40px', textAlign: 'center' }}>
      <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 16 }}>Ready to bring transparency to agriculture?</h2>
      <p style={{ opacity: 0.8, marginBottom: 28 }}>Join farmers, distributors, retailers, and consumers on one trusted platform.</p>
      <Link to="/register" className="btn btn-secondary btn-lg">Start Now — It's Free</Link>
    </div>

    <footer style={{ background: '#0d2818', color: 'rgba(255,255,255,0.5)', textAlign: 'center', padding: '24px' }}>
      <p>🌿 AgriChain — Built with MERN Stack + Ethereum Blockchain | College Project</p>
    </footer>
  </div>
);

export default Landing;
