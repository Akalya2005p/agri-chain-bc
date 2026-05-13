const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Batch = require("../models/Batch");
const Order = require("../models/Order");
const { protect, authorize } = require("../middleware/auth");

// All admin routes require admin role
router.use(protect, authorize("admin"));

// Dashboard stats
router.get("/dashboard", async (req, res) => {
  try {
    const [totalUsers, totalBatches, totalOrders, recentBatches, recentOrders] = await Promise.all([
      User.countDocuments(),
      Batch.countDocuments(),
      Order.countDocuments(),
      Batch.find().sort("-createdAt").limit(5).populate("farmer", "name email"),
      Order.find().sort("-createdAt").limit(5).populate("consumer retailer", "name email"),
    ]);

    const usersByRole = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } }
    ]);
    const batchesByStatus = await Batch.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    const ordersByStatus = await Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    res.json({
      success: true,
      stats: { totalUsers, totalBatches, totalOrders },
      usersByRole, batchesByStatus, ordersByStatus,
      recentBatches, recentOrders
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// All users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().sort("-createdAt");
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Toggle user active status
router.put("/users/:id/toggle", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// All batches
router.get("/batches", async (req, res) => {
  try {
    const batches = await Batch.find()
      .populate("farmer distributor retailer currentOwner", "name email role")
      .sort("-createdAt");
    res.json({ success: true, batches });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// All orders
router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("batch", "cropType batchId")
      .populate("consumer retailer", "name email")
      .sort("-createdAt");
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
