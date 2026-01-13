import Transaction from "../models/Transaction.js";

export const getHistory = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const rows = await Transaction.find({ user: userId }).sort({ createdAt: -1 }).limit(200);
    return res.json({ transactions: rows });
  } catch (err) {
    console.error("getHistory", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getSummary = async (req, res) => {
  try {
    const userId = req.user?.userId;

    const totalTransactions = await Transaction.countDocuments({ user: userId });
    const recent = await Transaction.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5);

    const agg = await Transaction.aggregate([
      { $match: { user: req.user.userId } },
      { $group: { _id: null, sum: { $sum: "$amount" } } }
    ]);

    const totalAmount = agg[0]?.sum || 0;

    return res.json({
      totalTransactions,
      totalAmount,
      recent
    });

  } catch (err) {
    console.error("getSummary", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const confirmTransaction = async (req, res) => {
  try {
    const { transactionId, decision, riskScore, reasons } = req.body;
    const userId = req.user.userId;

    if (!transactionId || !decision) {
      return res.status(400).json({ message: "transactionId and decision required" });
    }

    const txn = await Transaction.findOneAndUpdate(
      { _id: transactionId, user: userId },
      {
        decision,
        riskScore: riskScore ?? 0,
        reasons: reasons ?? [],
      },
      { new: true }
    );

    if (!txn) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.json({
      success: true,
      transaction: txn,
    });
  } catch (err) {
    console.error("CONFIRM TRANSACTION ERROR:", err);
    res.status(500).json({ message: "Transaction confirmation failed" });
  }
};

export const initTransaction = async (req, res) => {
  try {
    const { amount } = req.body;
    const userId = req.user.userId;

    const txn = await Transaction.create({
      user: userId,
      amount,
      decision: "manual_review",
      riskScore: 30,
      reasons: [],
      faceMatch: null,
    });

    res.json({ transactionId: txn._id });
  } catch (err) {
    console.error("INIT TXN ERROR", err);
    res.status(500).json({ message: "Failed to init transaction" });
  }
};

export const updateTransaction = async (req, res) => {
  try {
    const { transactionId, decision, status } = req.body;

    await Transaction.findByIdAndUpdate(transactionId, {
      decision,
      status,
    });

    res.json({ success: true });
  } catch (err) {
    console.error("UPDATE TXN ERROR", err);
    res.status(500).json({ message: "Update failed" });
  }
};
