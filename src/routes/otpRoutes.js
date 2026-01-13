import express from "express";
import {
  sendOtpController,
  verifyOtpController
} from "../controllers/otpController.js";

const router = express.Router();

/**
 * POST /api/otp/send
 */
router.post("/send", sendOtpController);

/**
 * POST /api/otp/verify
 */
router.post("/verify", verifyOtpController);

// IMPORTANT
export default router;
