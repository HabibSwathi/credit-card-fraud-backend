// backend/src/routes/mfaRoutes.js

import express from "express";
import { startMfaController, verifyMfaController } from "../controllers/mfaController.js";

const router = express.Router();

// Start MFA (face + send OTP)
router.post("/start", startMfaController);

// Verify OTP
router.post("/verify", verifyMfaController);

export default router;
