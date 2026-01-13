import express from "express";
import auth from "../middleware/auth.js";
import { evaluateAndCreateTransaction } from "../controllers/fraudController.js";
const router = express.Router();
router.post("/evaluate", auth, evaluateAndCreateTransaction);
export default router;
