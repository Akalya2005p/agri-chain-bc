import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { batchAPI, blockchainAPI } from '../utils/api';

const VerifyBatch = () => {
  const { batchId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [dbRes, bcRes] = await Promise.all([
          batchAPI.verifyBatch(batchId),
          blockchainAPI.verify(batchId).catch(() => ({ data: { status: 'NOT_ON_BLOCKCHAIN', message: 'Not recorded on blockchain yet' } }))
        ]);
        setResult({ batch: dbRes.data.batch, blockchain: bcRes.data });
      } catch (err) {
        setError(err.response?.data?.message || 'Batch not found');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [batchId]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (error) return (
    <div className="verify-page">
      <div className="verify-container">
        <div className="verify-status mismatch">⚠️ {error}</div>
        <Link to="/" className="btn btn-outline">← Back to Home</Link>
      </div>
    </div>
  );

  const { batch, blockchain } = result;
  const verifyClass = blockchain.status === 'VERIFIED' ? 'verified' : blockchain.status === 'DATA_MISMATCH_ALERT' ? 'mismatch' : 'pending';

  return (
    <div className="verify-page">
      <div className="verify-container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '2rem' }}>🌿</span>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-dark)' }}>AgriChain Verify</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Blockchain Product Verification</p>
            </div>
          </div>
          <Link to="/" className="btn btn-outline btn-sm">← Home</Link>
        </div>

        <div className={`verify-status ${verifyClass}`}>
          <span style={{ fontSize: '2rem' }}>{blockchain.status === 'VERIFIED' ? '✅' : blockchain.status === 'DATA_MISMATCH_ALERT' ? '⚠️' : '🔶'}</span>
          <div>
            <div style={{ fontWeight: 800 }}>{blockchain.status}</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 400, marginTop: 4 }}>{blockchain.message}</div>
            {blockchain.txHash && <div style={{ fontSize: '0.75rem', marginTop: 4, opacity: 0.8 }}>TX Hash: {blockchain.txHash}</div>}
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 20 }}>
          <div className="card">
            <div className="card-header"><h3>🌾 Produce Details</h3></div>
            <div className="card-body">
              {[
                ['Batch ID', <code>{batch.batchId}</code>],
                ['Crop Type', <strong>{batch.cropType}</strong>],
                ['Variety', batch.variety || 'N/A'],
                ['Harvest Date', new Date(batch.harvestDate).toLocaleDateString('en-IN')],
                ['Quantity', `${batch.quantity} ${batch.unit}`],
                ['Farm Origin', batch.farmLocation],
                ['Farmer', batch.farmer?.name],
                ['Current Price', <strong style={{ color: 'var(--primary)' }}>₹{batch.currentPrice}/{batch.unit}</strong>],
                ['Status', <span className="badge badge-green">{batch.status?.replace(/_/g, ' ')}</span>],
              ].map(([k, v]) => (
                <div key={k} className="price-row"><span style={{ color: 'var(--text-muted)' }}>{k}</span><span>{v}</span></div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header"><h3>🔗 Supply Chain History</h3></div>
            <div className="card-body">
              <div className="timeline">
                {batch.ownershipHistory?.map((h, i) => (
                  <div className="timeline-item" key={i}>
                    <div className="timeline-dot" style={{ background: i === batch.ownershipHistory.length - 1 ? 'var(--secondary)' : 'var(--primary)' }} />
                    <div className="timeline-content">
                      <h4 style={{ textTransform: 'capitalize' }}>{h.ownerRole}</h4>
                      <p style={{ fontWeight: 600, color: 'var(--text)' }}>{h.ownerName}</p>
                      <p>Price: ₹{h.price} · {new Date(h.timestamp).toLocaleString('en-IN')}</p>
                      <span className="badge badge-blue" style={{ marginTop: 4 }}>{h.action}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>💰 Price Transparency</h3></div>
          <div className="card-body">
            <div className="price-breakdown">
              {batch.priceHistory?.map((p, i) => (
                <div key={i} className="price-row">
                  <span style={{ textTransform: 'capitalize', color: 'var(--text-muted)' }}>{p.role}</span>
                  <span><strong>₹{p.price}</strong> per {batch.unit}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 24, padding: 20, background: 'white', borderRadius: 12, boxShadow: 'var(--shadow)' }}>
          {batch.qrCode && <img src={batch.qrCode} alt="QR" style={{ width: 120, marginBottom: 12 }} />}
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Scan to re-verify anytime · Powered by AgriChain + Ethereum</p>
        </div>
      </div>
    </div>
  );
};

export default VerifyBatch;
