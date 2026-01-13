import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
  generateOTP,
  sendOTP,
  storeOTP,
  verifyOTP
} from "../services/otpService.js";

/* ----------------------------------------------------
   SEND OTP
---------------------------------------------------- */
export const sendOtpController = async (req, res) => {
  try {
    // Read tempToken from headers
    const authHeader = req.headers.authorization || req.header("Authorization");
    if (!authHeader) return res.status(401).json({ message: "No token provided" });

    const token = authHeader.replace(/^Bearer\s+/i, "");
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    // Fetch user details
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.phone)
      return res.status(400).json({ message: "No phone number registered" });

    // Generate & store OTP
    const otp = generateOTP();
    storeOTP(user.phone, otp);

    // Send via Fast2SMS
    const sent = await sendOTP(user.phone, otp);

    if (!sent) {
      return res.status(500).json({ message: "OTP sending failed" });
    }

    return res.json({ message: "OTP sent successfully" });

  } catch (error) {
    console.error("sendOtpController:", error);
    return res.status(500).json({ message: "Server error sending OTP" });
  }
};

/* ----------------------------------------------------
   VERIFY OTP
---------------------------------------------------- */
export const verifyOtpController = async (req, res) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return res.status(401).json({ message: "Temp token required" });

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ message: "Invalid or expired temp token" });
    }
    const userId = decoded.userId;
    const user = await User.findById(userId);
    if (!user || !user.phone) return res.status(400).json({ message: "User phone not found" });

    const { otp } = req.body;
    if (!otp) return res.status(400).json({ message: "OTP required" });

    const valid = verifyOTP(user.phone, otp);
    if (!valid) return res.status(400).json({ message: "Invalid or expired OTP" });

    // Success -> issue final JWT
    const finalToken = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

    return res.status(200).json({ message: "OTP verified. Login successful.", token: finalToken });

  } catch (error) {
    console.error("verifyOtpController error:", error);
    return res.status(500).json({ message: "Server error verifying OTP" });
  }
};
