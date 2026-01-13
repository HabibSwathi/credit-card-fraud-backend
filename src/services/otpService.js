import axios from "axios";
import crypto from "crypto";

// In-memory OTP store
const otpStore = new Map();

/**
 * Generate 6-digit OTP
 */
export function generateOTP() {
  return crypto.randomInt(100000, 999999).toString();
}

/**
 * SEND OTP VIA FAST2SMS QUICK API
 */
export async function sendOTP(recipient, otp) {
  try {
    const apiKey = process.env.FAST2SMS_API_KEY;

    const payload = {
      route: "q",                                   // QUICK SMS (No DLT needed)
      message: `Your OTP is ${otp}`,
      language: "english",
      numbers: recipient
    };

    const response = await axios.post(
      "https://www.fast2sms.com/dev/bulkV2",
      payload,
      {
        headers: {
          authorization: apiKey,
          "Content-Type": "application/json"
        }
      }
    );

    console.log("Fast2SMS Response:", response.data);

    if (response.data.return === true) return true;

    return false;

  } catch (error) {
    console.error("Fast2SMS ERROR:", error.response?.data || error);
    return false;
  }
}

/**
 * Store OTP temporarily
 */
export function storeOTP(recipient, otp, ttl = 300) {
  const expiresAt = Date.now() + ttl * 1000;
  otpStore.set(recipient, { otp, expiresAt });
}

/**
 * Verify OTP
 */
export function verifyOTP(recipient, inputOtp) {
  const record = otpStore.get(recipient);
  if (!record) return false;

  if (Date.now() > record.expiresAt) {
    otpStore.delete(recipient);
    return false;
  }

  if (record.otp === inputOtp) {
    otpStore.delete(recipient);
    return true;
  }

  return false;
}

export async function sendSMS(recipient, otp) {
  if (!process.env.FAST2SMS_API_KEY) return false;
  try {
    const payload = { route: "q", message: `Your OTP is ${otp}`, language: "english", numbers: recipient };
    const r = await axios.post("https://www.fast2sms.com/dev/bulkV2", payload, { headers: { authorization: process.env.FAST2SMS_API_KEY, "Content-Type":"application/json" } });
    return r.data?.return === true;
  } catch (err) {
    console.error("FAST2SMS error:", err.response?.data || err.message || err);
    return false;
  }
}