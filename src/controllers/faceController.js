// backend/src/controllers/faceController.js

// FACE RECOGNITION IS PERFORMED IN FRONTEND USING face-api.js
// BACKEND ONLY STORES & COMPARES FACE DESCRIPTORS (128 FLOATS)

import User from "../models/User.js";

// =========================================================
// FACE ENROLLMENT — Store Descriptor
// =========================================================
export const enrollFace = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { descriptor } = req.body;

    if (!userId)
      return res.status(401).json({ message: "Unauthorized" });

    if (!descriptor || !Array.isArray(descriptor))
      return res.status(400).json({ message: "Face descriptor missing" });

    // Save descriptor
    await User.findByIdAndUpdate(userId, {
      faceDescriptor: descriptor,
    });

    return res.json({
      success: true,
      message: "Face enrolled successfully",
    });
  } catch (err) {
    console.error("Face Enrollment Error:", err);
    return res.status(500).json({
      success: false,
      message: "Error enrolling face",
    });
  }
};

// =========================================================
// FACE VERIFICATION — Compare Descriptors
// =========================================================
export const verifyFace = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const { descriptor, amount } = req.body;

    if (!userId)
      return res.status(401).json({ message: "Unauthorized" });

    if (!descriptor || !Array.isArray(descriptor))
      return res.status(400).json({ message: "Face descriptor missing" });

    const user = await User.findById(userId);

    if (!user || !user.faceDescriptor)
      return res.status(400).json({
        message: "No enrolled face found. Please enroll first."
      });

    const stored = user.faceDescriptor;

    // ================================
    // Euclidean Distance Calculation
    // ================================
    let sum = 0;
    for (let i = 0; i < descriptor.length; i++) {
      const diff = descriptor[i] - stored[i];
      sum += diff * diff;
    }
    const distance = Math.sqrt(sum);

    const MATCH_THRESHOLD = 0.45;
    const match = distance <= MATCH_THRESHOLD;

    // ================================
    // Risk Evaluation
    // ================================
    let risk = 0;
    const reasons = [];

    if (!match) {
      risk += 80;
      reasons.push("Face mismatch");
    }

    if (amount && amount > 20000) {
      risk += 10;
      reasons.push("High amount transaction");
    }

    const decision = match && risk <= 60 ? "approved" : "rejected";

    return res.json({
      success: true,
      match,
      distance,
      riskScore: risk,
      decision,
      reasons,
    });

  } catch (err) {
    console.error("Face Verification Error:", err);
    return res.status(500).json({
      success: false,
      message: "Face verification failed",
    });
  }
};
