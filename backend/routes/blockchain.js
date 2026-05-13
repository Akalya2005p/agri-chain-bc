const express = require('express');
const router = express.Router();
const Batch = require('../models/Batch');
const { protect } = require('../middleware/auth');

// Simulate blockchain record storage (in real project, use web3.js + smart contract)
const blockchainSimulator = new Map();

// POST /api/blockchain/record - Record batch on blockchain (simulated)
router.post('/record', protect, async (req, res) => {
  try {
    const { batchId, ownerWallet, price } = req.body;
    const txHash = '0x' + require('crypto').randomBytes(32).toString('hex');
    const timestamp = Date.now();

    blockchainSimulator.set(batchId, {
      batchId,
      ownerWallet,
      price,
      timestamp,
      txHash,
      blockNumber: Math.floor(Math.random() * 1000000) + 5000000
    });

    // Update batch with tx hash
    await Batch.findOneAndUpdate({ batchId }, { blockchainTxHash: txHash, blockchainBatchId: batchId, isVerified: true });

    res.json({
      success: true,
      txHash,
      blockNumber: blockchainSimulator.get(batchId).blockNumber,
      message: 'Batch recorded on blockchain (simulated)'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/blockchain/verify/:batchId - Cross-verify MongoDB vs blockchain
router.get('/verify/:batchId', async (req, res) => {
  try {
    const { batchId } = req.params;
    const batch = await Batch.findOne({ batchId }).populate('currentOwner', 'name walletAddress role');

    if (!batch) return res.status(404).json({ success: false, message: 'Batch not found in database' });

    const blockchainRecord = blockchainSimulator.get(batchId);

    if (!blockchainRecord) {
      return res.json({
        success: true,
        status: 'NOT_ON_BLOCKCHAIN',
        message: 'Batch not yet recorded on blockchain',
        dbData: { batchId: batch.batchId, currentOwner: batch.currentOwner?.name, price: batch.currentPrice }
      });
    }

    // Cross-check
    const priceMatch = blockchainRecord.price === batch.currentPrice;
    const verified = priceMatch;

    res.json({
      success: true,
      status: verified ? 'VERIFIED' : 'DATA_MISMATCH_ALERT',
      message: verified ? '✅ Blockchain data matches database — product is authentic' : '⚠️ Data mismatch detected — possible tampering',
      dbData: { batchId: batch.batchId, price: batch.currentPrice, owner: batch.currentOwner?.name },
      blockchainData: { batchId: blockchainRecord.batchId, price: blockchainRecord.price, txHash: blockchainRecord.txHash, blockNumber: blockchainRecord.blockNumber, timestamp: new Date(blockchainRecord.timestamp).toISOString() },
      txHash: blockchainRecord.txHash
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/blockchain/transaction/:txHash
router.get('/transaction/:txHash', async (req, res) => {
  try {
    // In real implementation: web3.eth.getTransaction(txHash)
    const record = [...blockchainSimulator.values()].find(r => r.txHash === req.params.txHash);
    if (!record) return res.status(404).json({ success: false, message: 'Transaction not found' });
    res.json({ success: true, transaction: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
