// backend/src/routes/transactionRoutes.js
import express from "express";
import auth from "../middleware/auth.js";
import { getHistory, getSummary } from "../controllers/transactionController.js";
import { confirmTransaction, initTransaction } from "../controllers/transactionController.js";

const router = express.Router();

// GET /api/transactions/history
router.get("/history", auth, getHistory);

// GET /api/transactions/summary
router.get("/summary", auth, getSummary);

router.post("/confirm", auth, confirmTransaction);

router.post("/init", auth, initTransaction);

export default router;
