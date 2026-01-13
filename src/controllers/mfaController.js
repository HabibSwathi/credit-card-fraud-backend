// backend/src/controllers/mfaController.js

import { verifyFace } from "../services/faceService.js";
import { generateOTP, sendOTP, storeOTP, verifyOTP } from "../services/otpService.js";

/**
 * Step 1: Start MFA
 * POST /api/mfa/start
 * Body: { userId, faceImage, contact }
 */
export const startMfaController = async (req, res) => {
  try {
    const { userId, faceImage, contact } = req.body;
    if (!userId || !faceImage || !contact) {
      return res.status(400).json({ message: "userId, faceImage, and contact required" });
    }

    // Step 1: Verify face
    const faceMatch = await verifyFace(userId, faceImage);
    if (!faceMatch) {
      return res.status(401).json({ message: "Face verification failed" });
    }

    // Step 2: Generate and send OTP
    const otp = generateOTP();
    storeOTP(contact, otp);
    await sendOTP(contact, otp);

    return res.status(200).json({ message: "Face verified. OTP sent to contact." });
  } catch (err) {
    console.error("startMfaController error:", err);
    return res.status(500).json({ message: "Server error during MFA start" });
  }
};

/**
 * Step 2: Verify OTP
 * POST /api/mfa/verify
 * Body: { contact, otp }
 */
export const verifyMfaController = (req, res) => {
  try {
    const { contact, otp } = req.body;
    if (!contact || !otp) return res.status(400).json({ message: "Contact and OTP required" });

    const isValid = verifyOTP(contact, otp);
    if (!isValid) return res.status(400).json({ message: "Invalid or expired OTP" });

    return res.status(200).json({ message: "MFA successful" });
  } catch (err) {
    console.error("verifyMfaController error:", err);
    return res.status(500).json({ message: "Server error during MFA verification" });
  }
};
