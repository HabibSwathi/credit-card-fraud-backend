import express from "express";
import auth from "../middleware/auth.js";
import { enrollFace, verifyFace } from "../controllers/faceController.js";

const router = express.Router();

router.post("/enroll", auth, enrollFace);
router.post("/verify", auth, verifyFace);

export default router;
