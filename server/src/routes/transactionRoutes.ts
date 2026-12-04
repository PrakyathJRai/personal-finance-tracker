
import { Router } from "express";
import protect from "../middlewares/authMiddleware.js";

import {
  createTransaction,
  getTransactions,
  deleteTransaction,
  getSummary,
  updateTransaction,
} from "../controllers/transactionController.js";

const router = Router();

router.use(protect);

router.post("/", createTransaction);

router.get("/", getTransactions);

router.get("/summary", getSummary);

router.put("/:id", updateTransaction);

router.delete("/:id", deleteTransaction);

export default router;
