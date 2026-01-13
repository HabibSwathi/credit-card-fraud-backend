// backend/src/models/FraudLog.js
import mongoose from "mongoose";

const FraudLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    amount: Number,
    ip: String,
    geoDistance: Number,
    device: String,
    timeRisk: Number,
    faceMatch: Boolean,
    riskScore: Number,
    decision: String,
    reasons: [String],
  },
  { timestamps: true }
);

export default mongoose.model("FraudLog", FraudLogSchema);
