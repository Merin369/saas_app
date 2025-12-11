// backend/routes/authRoutes.js
const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

const router = express.Router();

/** Generate JWT Token */
const generateToken = (id) => {
  if (!process.env.JWT_SECRET) {
    console.error("❌ JWT_SECRET is not defined in .env");
  }

  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

/** ------------------------------------------
 *  @route   POST /api/auth/signup
 *  @desc    Register new user (user/admin)
 *  ------------------------------------------ */
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role === "admin" ? "admin" : "user",
    });

    return res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      subscription: user.subscription,
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error("Signup error:", err);

    if (err.code === 11000) {
      return res.status(400).json({ message: "Email already registered" });
    }

    return res.status(500).json({ message: err.message || "Server error" });
  }
});

/** ------------------------------------------
 *  @route   POST /api/auth/login
 *  @desc    Authenticate user & return token
 *  ------------------------------------------ */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // ✅ Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      console.log(`❌ No user found with email: ${email}`);
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // ✅ Compare passwords using bcrypt
    const isMatch = await bcrypt.compare(password, user.password);
    console.log(
      `🔍 Comparing password for ${email} →`,
      isMatch ? "✅ Match" : "❌ Mismatch"
    );

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // ✅ Success — return token and user info
    return res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      subscription: user.subscription,
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
});

module.exports = router;
