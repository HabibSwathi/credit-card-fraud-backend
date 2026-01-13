// backend/src/models/Transaction.js
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true },
  merchant: { type: String, default: "default" },
  purpose: { type: String, default: "" },
  ip: { type: String },
  ipLocation: {
    country: String,
    region: String,
    city: String,
    ll: { type: [Number], default: [] } // [lat, lon]
  },
  deviceInfo: { type: Object },
  riskScore: { type: Number, default: 30 },
  decision: { type: String, enum: ["approved","manual_review","rejected"], default: "approved" },
  faceMatch: { type: Boolean, default: null },
  reasons: [String],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Transaction", transactionSchema);
