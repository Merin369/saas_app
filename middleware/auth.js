const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  // ✅ Bypass security if DISABLE_AUTH=true
  if (process.env.DISABLE_AUTH === "true") {
    req.user = {
      _id: "dev-user-id",
      name: "Dev User",
      email: process.env.ADMIN_EMAIL || "dev@saasapp.local",
      role: process.env.DEV_ADMIN_IS_ADMIN === "true" ? "admin" : "user",
      subscription: {
        plan: "PRO",
        isActive: true,
        validUntil: null,
      },
    };
    console.log("⚠️ Auth bypass active → using dev user:", req.user.email);
    return next();
  }

  // ✅ Normal authentication flow
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    req.user = user;
    next();
  } catch (err) {
    console.error("Auth error:", err.message);
    res.status(401).json({ message: "Token failed or expired" });
  }
};

const adminOnly = (req, res, next) => {
  // ✅ Bypass admin restriction if DISABLE_AUTH=true
  if (process.env.DISABLE_AUTH === "true") {
    console.log("⚠️ Admin-only check bypassed in development");
    return next();
  }

  if (req.user && req.user.role === "admin") return next();
  return res.status(403).json({ message: "Admin only" });
};

module.exports = { protect, adminOnly };
