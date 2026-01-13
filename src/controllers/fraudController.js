// backend/src/controllers/fraudController.js
import { evaluateRisk } from "../services/fraudService.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import axios from "axios";

export const evaluateAndCreateTransaction = async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { amount, merchant, purpose, useFace } = req.body;

    const ip = req.headers["x-forwarded-for"]?.split(",")[0] || req.ip || req.connection?.remoteAddress || "";
    const userAgent = req.headers["user-agent"] || "";

    // Evaluate risk
    const evaluation = await evaluateRisk({ userId, amount: Number(amount), ip, userAgent, merchant, purpose });

    // optionally run face verification if provided
    let faceMatch = null;

    if (evaluation.requireFace === true) {
      return res.json({
        decision: "manual_review",
        requireFace: true,
        reasons: evaluation.reasons,
        riskScore: evaluation.riskScore,
      });
    }

    if (useFace && req.body.image) {
      try {
        // If you have face verification enabled, call internal endpoint
        const backendUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
        const faceRes = await axios.post(`${backendUrl}/api/face/verify`, { image: req.body.image }, {
          headers: { Authorization: req.headers.authorization } // forward token
        });
        faceMatch = faceRes.data.match ?? null;
        if (faceMatch === false) {
          evaluation.riskScore += 40;
          evaluation.reasons.push("Face mismatch");
          if (evaluation.riskScore >= 60) evaluation.decision = "rejected";
        }
      } catch (err) {
        console.warn("Face verify error (ignored):", err.message || err);
      }
    }

    // Save transaction
// ✅ SAVE TRANSACTION ONLY IF NOT MANUAL REVIEW
if (evaluation.decision !== "manual_review") {
  const trx = await Transaction.create({
    user: userId,
    amount,
    merchant: merchant || "default",
    purpose: purpose || "",
    ip,
    ipLocation: evaluation.ipLocation,
    deviceInfo: evaluation.deviceInfo,
    riskScore: evaluation.riskScore,
    decision: evaluation.decision,
    faceMatch
  });

  // Update user's last IP & location
  await User.findByIdAndUpdate(userId, {
    lastIp: ip,
    lastIpLocation: evaluation.ipLocation
  });

  return res.json({
    message: "Transaction evaluated",
    transaction: trx,
    riskScore: evaluation.riskScore,
    decision: evaluation.decision,
    reasons: evaluation.reasons
  });
}

return res.json({
  decision: "manual_review",
  requireFace: true,
  reasons: evaluation.reasons,
  riskScore: evaluation.riskScore
});

  } catch (err) {
    console.error("evaluateAndCreateTransaction error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
