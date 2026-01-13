import mongoose from "mongoose";

const FaceLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    image: { type: String, required: true },
    result: { type: String, required: true },  // matched / failed
    confidence: { type: Number },
    success: Boolean,
    similarity: Number,
    createdAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

const FaceLog = mongoose.model("FaceLog", FaceLogSchema);

export default FaceLog;
