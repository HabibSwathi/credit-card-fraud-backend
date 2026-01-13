// backend/src/controllers/adminController.js
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

export const getAdminStats = async (req, res) => {
  try {
    // NOTE: In production, enforce admin roles. For demo, any authenticated user can access.
    const totalUsers = await User.countDocuments();
    const totalTx = await Transaction.countDocuments();
    const recent = await Transaction.find().sort({ createdAt: -1 }).limit(10);
    return res.json({ totalUsers, totalTx, recent });
  } catch (err) {
    console.error("getAdminStats error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
