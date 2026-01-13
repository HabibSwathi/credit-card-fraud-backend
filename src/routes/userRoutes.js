import express from "express";
import auth from "../middleware/auth.js";
import {
  getAllUsersController,
  getMyProfileController,
  updateUserController,
  deleteUserController
} from "../controllers/userController.js";

const router = express.Router();

/**
 * GET /api/user/
 * Get all users (protected)
 */
router.get("/", auth, getAllUsersController);

/**
 * GET /api/user/me
 * Get logged-in user's profile
 */
router.get("/me", auth, getMyProfileController);

/**
 * PUT /api/user/update
 * Update logged-in user's profile
 */
router.put("/update", auth, updateUserController);

/**
 * DELETE /api/user/delete
 * Delete logged-in user (optional)
 */
router.delete("/delete", auth, deleteUserController);

// IMPORTANT: ES MODULE DEFAULT EXPORT
export default router;
