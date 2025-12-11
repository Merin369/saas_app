const express = require("express");
const { protect } = require("../middleware/auth");
const User = require("../models/User");

const router = express.Router();

// POST /api/subscription/upgrade
router.post("/upgrade", protect, async (req, res) => {
  try {
    const user = req.user;

    user.subscription.plan = "PRO";
    user.subscription.isActive = true;
    user.subscription.validUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    await user.save();

    res.status(200).json({
      message: "Subscription upgraded to PRO",
      subscription: user.subscription,
    });
  } catch (err) {
    console.error("Subscription upgrade error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/subscription/downgrade
router.post("/downgrade", protect, async (req, res) => {
  try {
    const user = req.user;

    user.subscription.plan = "FREE";
    user.subscription.isActive = false;
    user.subscription.validUntil = null;

    await user.save();

    res.status(200).json({
      message: "Subscription downgraded to FREE",
      subscription: user.subscription,
    });
  } catch (err) {
    console.error("Subscription downgrade error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ GET /api/subscription/me
router.get("/me", protect, async (req, res) => {
  try {
    res.status(200).json(req.user.subscription);
  } catch (err) {
    console.error("Subscription fetch error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
