// backend/src/routes/authRoutes.js

import express from "express";
import auth from "../middleware/auth.js";
import {
  registerController,
  loginController,
  refreshTokenController,
  logoutController,
  getProfileController
} from "../controllers/authController.js";

const router = express.Router();

/**
 * POST /api/auth/register
 * Body: { name, email, password, ... }
 */
router.post("/register", registerController);

/**
 * POST /api/auth/login
 * Body: { email, password }
 * Response: { mfa: boolean, tempToken } or { token }
 */
router.post("/login", loginController);

/**
 * POST /api/auth/refresh
 * Body: { refreshToken }
 * Optional: to issue a new JWT when using refresh tokens
 */
router.post("/refresh", refreshTokenController);

/**
 * POST /api/auth/logout
 * Body: { refreshToken? }
 */
router.post("/logout", logoutController);

/**
 * GET /api/auth/me
 * Protected route - returns logged-in user's profile
 */
router.get("/me", auth, getProfileController);

export default router;
