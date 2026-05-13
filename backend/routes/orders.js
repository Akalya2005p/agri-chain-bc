const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Batch = require("../models/Batch");
const { protect, authorize } = require("../middleware/auth");
const { getContract } = require("../config/blockchain");

// Create order (Consumer)
router.post("/", protect, authorize("consumer"), async (req, res) => {
  try {
    const { batchId, quantity, deliveryAddress, notes } = req.body;
    const batch = await Batch.findById(batchId).populate("retailer", "name email");
    if (!batch) return res.status(404).json({ success: false, message: "Batch not found" });
    if (batch.status !== "with_retailer")
      return res.status(400).json({ success: false, message: "Batch not available for purchase" });
    if (quantity > batch.quantity)
      return res.status(400).json({ success: false, message: "Insufficient quantity" });

    // Check duplicate
    const existing = await Order.findOne({ batch: batchId, consumer: req.user._id, status: { $in: ["pending","accepted","shipped"] } });
    if (existing) return res.status(400).json({ success: false, message: "You already have an active order for this batch" });

    const count = await Order.countDocuments();
    const orderId = count + 1;
    const totalPrice = quantity * batch.retailerPrice;

    let txHash = "";
    try {
      const contract = getContract();
      if (contract) {
        const tx = await contract.createOrder(batch.batchId, quantity);
        const receipt = await tx.wait();
        txHash = receipt.hash;
      }
    } catch (e) { console.warn("Blockchain order skipped:", e.message); }

    const order = await Order.create({
      orderId, batch: batchId, batchBlockchainId: batch.batchId,
      consumer: req.user._id, retailer: batch.retailer,
      quantity, pricePerUnit: batch.retailerPrice, totalPrice,
      deliveryAddress, notes, blockchainTxHash: txHash,
      statusHistory: [{ status: "pending", updatedBy: req.user._id, note: "Order placed" }]
    });

    await order.populate("batch consumer retailer", "name email cropType");
    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get orders (filtered by role)
router.get("/", protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === "consumer") query.consumer = req.user._id;
    else if (req.user.role === "retailer") query.retailer = req.user._id;

    const orders = await Order.find(query)
      .populate("batch", "cropType harvestDate quantity batchId")
      .populate("consumer retailer", "name email phone")
      .sort("-createdAt");

    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get single order
router.get("/:id", protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("batch")
      .populate("consumer retailer", "name email phone address walletAddress");
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update order status
router.put("/:id/status", protect, async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    const { role, _id } = req.user;
    if (["accepted", "shipped"].includes(status) && role !== "retailer")
      return res.status(403).json({ success: false, message: "Only retailer can update to accepted/shipped" });
    if (status === "delivered" && role !== "consumer")
      return res.status(403).json({ success: false, message: "Only consumer can confirm delivery" });
    if (status === "cancelled" && !["retailer","admin"].includes(role))
      return res.status(403).json({ success: false, message: "Not authorized to cancel" });

    let txHash = "";
    try {
      const contract = getContract();
      if (contract) {
        const statusMap = { pending: 0, accepted: 1, shipped: 2, delivered: 3, cancelled: 4 };
        const tx = await contract.updateOrderStatus(order.orderId, statusMap[status]);
        const receipt = await tx.wait();
        txHash = receipt.hash;
      }
    } catch (e) { console.warn("Blockchain status skipped:", e.message); }

    order.status = status;
    if (txHash) order.blockchainTxHash = txHash;
    order.statusHistory.push({ status, updatedBy: _id, note: note || "" });
    await order.save();
    await order.populate("batch consumer retailer", "name email cropType");
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
