// backend/routes/adminRoutes.js
const express = require("express");
const { protect, adminOnly } = require("../middleware/auth");
const User = require("../models/User");

const router = express.Router();

// GET /api/admin/users
router.get("/users", protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    console.error("Admin users error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
