const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect } = require("../middleware/auth");

// Get users by role - accessible to all logged in users
router.get("/by-role/:role", protect, async (req, res) => {
  try {
    const users = await User.find({ role: req.params.role, isActive: true })
      .select("name email walletAddress role");
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
