const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");
const { getContract } = require("../config/blockchain");

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

// Register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, walletAddress, phone, address } = req.body;
    if (!name || !email || !password || !role)
      return res.status(400).json({ success: false, message: "All fields required" });

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: "Email already registered" });

    const user = await User.create({ name, email, password, role, walletAddress, phone, address });

    // Register on blockchain if wallet provided
    if (walletAddress) {
      try {
        const contract = getContract();
        if (contract) {
          const roleMap = { farmer: 1, distributor: 2, retailer: 3, consumer: 4, admin: 5 };
          const tx = await contract.registerUser(walletAddress, roleMap[role] || 4);
          await tx.wait();
        }
      } catch (e) { console.warn("Blockchain register skipped:", e.message); }
    }

    const token = signToken(user._id);
    res.status(201).json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: "Email and password required" });

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: "Invalid credentials" });

    if (!user.isActive)
      return res.status(403).json({ success: false, message: "Account deactivated" });

    const token = signToken(user._id);
    res.json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get me
router.get("/me", protect, (req, res) => {
  res.json({ success: true, user: req.user });
});

// Update profile
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, phone, address, walletAddress } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, address, walletAddress },
      { new: true, runValidators: true }
    );
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
