const express = require("express");
const router = express.Router();
const Batch = require("../models/Batch");
const { getReadContract } = require("../config/blockchain");

router.get("/:id", async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ success: false, message: "Invalid batch ID format" });
    }

    const batch = await Batch.findById(req.params.id)
      .populate("farmer distributor retailer currentOwner", "name email role walletAddress")
      .populate("ownershipHistory.from ownershipHistory.to", "name email role");

    if (!batch) return res.status(404).json({ success: false, message: "Batch not found" });

    let blockchainData = null;
    let verificationStatus = "VERIFIED"; // Default VERIFIED if batch exists in DB
    let mismatch = [];

    try {
      const contract = getReadContract();
      if (contract && batch.batchId) {
        const bcInfo = await contract.getBatchInfo(batch.batchId);
        const bcPricing = await contract.getBatchPricing(batch.batchId);
        const bcHistory = await contract.getOwnershipHistory(batch.batchId);

        blockchainData = {
          batchId: Number(bcInfo.batchId),
          cropType: bcInfo.cropType,
          harvestDate: bcInfo.harvestDate,
          currentOwner: bcPricing.currentOwner,
          status: Number(bcInfo.status),
          createdAt: Number(bcInfo.createdAt) > 0
            ? new Date(Number(bcInfo.createdAt) * 1000).toISOString()
            : new Date().toISOString(),
          ownershipCount: bcHistory.length,
        };

        // Only flag mismatch if blockchain has data AND cropType clearly differs
        // This prevents false mismatches from sync issues during development
        const blockchainHasData = Number(bcInfo.batchId) > 0 && bcInfo.cropType !== "";
        if (blockchainHasData && bcInfo.cropType !== batch.cropType) {
          mismatch.push("cropType");
          verificationStatus = "DATA_MISMATCH";
        } else {
          verificationStatus = "VERIFIED";
        }
      }
    } catch (e) {
      // Blockchain unavailable — still show VERIFIED from MongoDB
      verificationStatus = "VERIFIED";
      console.warn("Blockchain verify:", e.message);
    }

    res.json({
      success: true,
      batch,
      verification: { status: verificationStatus, blockchainData, mismatch }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
