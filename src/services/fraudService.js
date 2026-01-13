// backend/src/services/fraudService.js
import geoip from "geoip-lite";
import { UAParser } from "ua-parser-js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

const AMOUNT_HIGH_RISK = 20000; // tuneable
const SUSPICIOUS_HOURS = [0,1,2,3,4]; // suspicious early morning hours

export async function evaluateRisk({ userId, amount, ip, userAgent, merchant, purpose }) {

  // -------------------------------
  // 1️⃣ AMOUNT-BASED HARD RULES
  // -------------------------------

  // ❌ Reject above 50k
  if (amount > 50000) {
    return {
      decision: "rejected",
      risk: "HIGH",
      riskScore: 100,
      reasons: ["Amount exceeds ₹50,000 limit"],
      requireFace: false,
    };
  }

  // 🔐 Face required between 15k–50k
  if (amount > 15000) {
    return {
      decision: "manual_review",
      risk: "MEDIUM",
      riskScore: 50,
      reasons: ["Face verification required for medium-value transaction"],
      requireFace: true,
    };
  }

  // ✅ Auto approve ≤15k
  return {
    decision: "approved",
    risk: "LOW",
    riskScore: 10,
    reasons: ["Low-value transaction"],
    requireFace: false,
  };
}


export async function evaluateRiskSimple({ amount, faceMatch }) {
  let risk = 0;
  const reasons = [];

  // DIRECT REJECT ABOVE ₹10,000
  if (amount > 10000) {
    return {
      riskScore: 100,
      decision: "rejected",
      reasons: ["Amount exceeds ₹10,000 limit"],
      deviceInfo,
      ipLocation
    };
  }

  // REQUIRE FACE VERIFICATION ABOVE ₹5,000
  if (amount > 5000) {
    return {
      riskScore: 40,
      decision: "manual_review",
      reasons: ["High-value transaction – Face verification required"],
      requireFace: true,
      deviceInfo,
      ipLocation
    };
  }

  if (amount >= 20000) { risk += 50; reasons.push("High amount"); }
  else if (amount >= 5000) { risk += 15; reasons.push("Medium amount"); }

  if (faceMatch === false) { risk += 60; reasons.push("Face mismatch"); }
  else if (faceMatch === true) { risk -= 10; }

  risk = Math.max(0, Math.min(100, risk));
  const decision = risk >= 60 ? "rejected" : "approved";
  return { riskScore: risk, decision, reasons };
}


export function haversineDistance([lat1, lon1], [lat2, lon2]) {
  if (!lat1 || !lat2) return 0;
  function toRad(x) { return x * Math.PI / 180; }
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}
