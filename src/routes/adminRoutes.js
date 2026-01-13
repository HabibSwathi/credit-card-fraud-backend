// backend/src/routes/adminRoutes.js
import express from "express";
import User from "../models/User.js";
import FraudLog from "../models/FraudLog.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// Admin stats API
router.get("/stats", auth, async (req, res) => {
  try {
    // Only allow admin users
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    const totalUsers = await User.countDocuments();
    const totalTransactions = await FraudLog.countDocuments();

    const recent = await FraudLog.find()
      .sort({ createdAt: -1 })
      .limit(10);

    return res.json({
      totalUsers,
      totalTransactions,
      recent
    });

  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
