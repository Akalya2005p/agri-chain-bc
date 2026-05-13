const express = require("express");
const router = express.Router();
const QRCode = require("qrcode");
const Batch = require("../models/Batch");
const User = require("../models/User");
const { protect, authorize } = require("../middleware/auth");
const { getContract } = require("../config/blockchain");

// Create batch (Farmer)
router.post("/", protect, authorize("farmer"), async (req, res) => {
  try {
    const { cropType, harvestDate, quantity, unit, farmerPrice, description, location } = req.body;

    // Get batch count for ID
    const count = await Batch.countDocuments();
    const batchId = count + 1;

    let blockchainTxHash = "";
    let blockchainBatchId = batchId;

    // Record on blockchain
    try {
      const contract = getContract();
      if (contract && req.user.walletAddress) {
        const tx = await contract.createBatch(
          cropType, harvestDate, quantity,
          farmerPrice,
          JSON.stringify({ description, location })
        );
        const receipt = await tx.wait();
        blockchainTxHash = receipt.hash;
        // Get actual batchId from event
        const event = receipt.logs.find(l => l.fragment?.name === "BatchCreated");
        if (event) blockchainBatchId = Number(event.args[0]);
      }
    } catch (e) { console.warn("Blockchain tx skipped:", e.message); }

    const batch = await Batch.create({
      batchId: blockchainBatchId,
      cropType, harvestDate, quantity,
      unit: unit || "kg",
      farmerPrice,
      description, location,
      farmer: req.user._id,
      currentOwner: req.user._id,
      blockchainTxHash,
      ownershipHistory: [{
        from: null, to: req.user._id,
        role: "farmer", price: farmerPrice,
        txHash: blockchainTxHash,
        transferNote: "Batch created by farmer"
      }]
    });

    // Generate QR code
    const qrData = `${process.env.FRONTEND_URL || "http://localhost:3000"}/verify/${batch._id}`;
    const qrCode = await QRCode.toDataURL(qrData);
    batch.qrCode = qrCode;
    await batch.save();

    await batch.populate("farmer", "name email walletAddress");
    res.status(201).json({ success: true, batch });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get all batches (filtered by role)
router.get("/", protect, async (req, res) => {
  try {
    let query = {};
    const { role, _id } = req.user;
    if (role === "farmer") query.farmer = _id;
    else if (role === "distributor") query.$or = [{ distributor: _id }, { status: "created" }];
    else if (role === "retailer") query.$or = [{ retailer: _id }, { status: "with_distributor" }];
    else if (role === "consumer") query.status = "with_retailer";
    // admin sees all

    const batches = await Batch.find(query)
      .populate("farmer distributor retailer currentOwner", "name email role walletAddress")
      .sort("-createdAt");

    res.json({ success: true, batches });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get single batch
router.get("/:id", protect, async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id)
      .populate("farmer distributor retailer currentOwner", "name email role walletAddress phone")
      .populate("ownershipHistory.from ownershipHistory.to", "name email role");
    if (!batch) return res.status(404).json({ success: false, message: "Batch not found" });
    res.json({ success: true, batch });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Transfer to distributor (Farmer)
router.post("/:id/transfer-distributor", protect, authorize("farmer"), async (req, res) => {
  try {
    const { distributorId, note } = req.body;
    const batch = await Batch.findById(req.params.id);
    if (!batch) return res.status(404).json({ success: false, message: "Batch not found" });
    if (batch.farmer.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not your batch" });
    if (batch.status !== "created")
      return res.status(400).json({ success: false, message: "Batch already transferred" });

    const distributor = await User.findById(distributorId);
    if (!distributor || distributor.role !== "distributor")
      return res.status(400).json({ success: false, message: "Invalid distributor" });

    let txHash = "";
    try {
      const contract = getContract();
      if (contract && distributor.walletAddress) {
        const tx = await contract.transferToDistributor(batch.batchId, distributor.walletAddress, note || "");
        const receipt = await tx.wait();
        txHash = receipt.hash;
      }
    } catch (e) { console.warn("Blockchain transfer skipped:", e.message); }

    batch.distributor = distributorId;
    batch.currentOwner = distributorId;
    batch.status = "with_distributor";
    batch.ownershipHistory.push({
      from: req.user._id, to: distributorId,
      role: "distributor", price: batch.farmerPrice,
      txHash, transferNote: note || "Transferred to distributor"
    });
    await batch.save();
    await batch.populate("farmer distributor retailer currentOwner", "name email role walletAddress");
    res.json({ success: true, batch });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Transfer to retailer (Distributor)
router.post("/:id/transfer-retailer", protect, authorize("distributor"), async (req, res) => {
  try {
    const { retailerId, distributorPrice, note } = req.body;
    const batch = await Batch.findById(req.params.id);
    if (!batch) return res.status(404).json({ success: false, message: "Batch not found" });
    if (batch.distributor?.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not your batch" });
    if (batch.status !== "with_distributor")
      return res.status(400).json({ success: false, message: "Invalid batch status" });

    const retailer = await User.findById(retailerId);
    if (!retailer || retailer.role !== "retailer")
      return res.status(400).json({ success: false, message: "Invalid retailer" });

    let txHash = "";
    try {
      const contract = getContract();
      if (contract && retailer.walletAddress) {
        const tx = await contract.transferToRetailer(
          batch.batchId, retailer.walletAddress,
          Math.floor(distributorPrice), note || ""
        );
        const receipt = await tx.wait();
        txHash = receipt.hash;
      }
    } catch (e) { console.warn("Blockchain transfer skipped:", e.message); }

    batch.retailer = retailerId;
    batch.currentOwner = retailerId;
    batch.distributorPrice = distributorPrice;
    batch.status = "with_retailer";
    batch.ownershipHistory.push({
      from: req.user._id, to: retailerId,
      role: "retailer", price: distributorPrice,
      txHash, transferNote: note || "Transferred to retailer"
    });
    await batch.save();
    await batch.populate("farmer distributor retailer currentOwner", "name email role walletAddress");
    res.json({ success: true, batch });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Set retailer price
router.put("/:id/set-price", protect, authorize("retailer"), async (req, res) => {
  try {
    const { retailerPrice } = req.body;
    const batch = await Batch.findById(req.params.id);
    if (!batch) return res.status(404).json({ success: false, message: "Batch not found" });
    if (batch.retailer?.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Not your batch" });

    batch.retailerPrice = retailerPrice;
    await batch.save();
    res.json({ success: true, batch });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get QR for batch
router.get("/:id/qr", async (req, res) => {
  try {
    const batch = await Batch.findById(req.params.id).select("qrCode cropType");
    if (!batch) return res.status(404).json({ success: false, message: "Batch not found" });
    res.json({ success: true, qrCode: batch.qrCode });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
