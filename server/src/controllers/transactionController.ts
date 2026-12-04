
import type { Request, Response } from "express";
import mongoose from "mongoose";
import Transaction from "../models/Transaction.js";

// CREATE TRANSACTION
export const createTransaction = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { title, amount, type, category, note, date } = req.body;

    if (!title || !amount || !type || !category) {
      res.status(400).json({
        success: false,
        message: "Title, amount, type, and category are required",
      });
      return;
    }

    if (typeof title !== "string" || title.trim().length === 0) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid transaction title",
      });
      return;
    }

    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      res.status(400).json({
        success: false,
        message: "Amount must be a valid number greater than zero",
      });
      return;
    }

    if (type !== "income" && type !== "expense") {
      res.status(400).json({
        success: false,
        message: "Transaction type must be income or expense",
      });
      return;
    }

    if (typeof category !== "string" || category.trim().length === 0) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid category",
      });
      return;
    }

    const transactionDate = date ? new Date(date) : new Date();

    if (Number.isNaN(transactionDate.getTime())) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid transaction date",
      });
      return;
    }

    const transaction = await Transaction.create({
      user: req.userId,
      title: title.trim(),
      amount: parsedAmount,
      type,
      category: category.trim(),
      note: typeof note === "string" ? note.trim() : "",
      date: transactionDate,
    });

    res.status(201).json({
      success: true,
      message: "Transaction created successfully",
      transaction,
    });
  } catch (error) {
    console.error("Create transaction error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create transaction",
    });
  }
};

// GET ALL TRANSACTIONS WITH FILTERS
export const getTransactions = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const filter: Record<string, any> = {
      user: req.userId,
    };

    const { type, category, from, to } = req.query;

    if (typeof type === "string") {
      if (type === "income" || type === "expense") {
        filter.type = type;
      }
    }

    if (typeof category === "string" && category.trim()) {
      filter.category = category.trim();
    }

    if (typeof from === "string" || typeof to === "string") {
      filter.date = {};

      if (typeof from === "string") {
        const fromDate = new Date(from);

        if (Number.isNaN(fromDate.getTime())) {
          res.status(400).json({
            success: false,
            message: "Invalid start date",
          });
          return;
        }

        fromDate.setHours(0, 0, 0, 0);
        filter.date.$gte = fromDate;
      }

      if (typeof to === "string") {
        const toDate = new Date(to);

        if (Number.isNaN(toDate.getTime())) {
          res.status(400).json({
            success: false,
            message: "Invalid end date",
          });
          return;
        }

        toDate.setHours(23, 59, 59, 999);
        filter.date.$lte = toDate;
      }
    }

    const transactions = await Transaction.find(filter).sort({
      date: -1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    console.error("Get transactions error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch transactions",
    });
  }
};

// DELETE TRANSACTION
export const deleteTransaction = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const transactionId = req.params.id;

    // Ensure the ID is a single string
    if (typeof transactionId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid transaction ID",
      });
      return;
    }

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(transactionId)) {
      res.status(400).json({
        success: false,
        message: "Invalid transaction ID",
      });
      return;
    }

    // Delete only the logged-in user's transaction
    const transaction = await Transaction.findOneAndDelete({
      _id: transactionId,
      user: req.userId,
    });

    if (!transaction) {
      res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    console.error("Delete transaction error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete transaction",
    });
  }
};

// GET FINANCIAL SUMMARY
export const getSummary = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;

    const objectUserId = new mongoose.Types.ObjectId(userId);

    // Calculate total income and expenses
    const totals = await Transaction.aggregate([
      {
        $match: {
          user: objectUserId,
        },
      },
      {
        $group: {
          _id: "$type",
          total: {
            $sum: "$amount",
          },
        },
      },
    ]);

    const totalIncome =
      totals.find((item) => item._id === "income")?.total || 0;

    const totalExpense =
      totals.find((item) => item._id === "expense")?.total || 0;

    const balance = totalIncome - totalExpense;

    // Calculate expenses by category
    const expenseCategories = await Transaction.aggregate([
      {
        $match: {
          user: objectUserId,
          type: "expense",
        },
      },
      {
        $group: {
          _id: "$category",
          total: {
            $sum: "$amount",
          },
        },
      },
      {
        $sort: {
          total: -1,
        },
      },
    ]);

    // Calculate monthly income and expenses
    const monthlyTrends = await Transaction.aggregate([
      {
        $match: {
          user: objectUserId,
        },
      },
      {
        $group: {
          _id: {
            year: {
              $year: "$date",
            },
            month: {
              $month: "$date",
            },
            type: "$type",
          },
          total: {
            $sum: "$amount",
          },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      summary: {
        totalIncome,
        totalExpense,
        balance,
        expenseCategories: expenseCategories.map((item) => ({
          category: item._id,
          total: item.total,
        })),
        monthlyTrends: monthlyTrends.map((item) => ({
          year: item._id.year,
          month: item._id.month,
          type: item._id.type,
          total: item.total,
        })),
      },
    });
  } catch (error) {
    console.error("Get summary error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch financial summary",
    });
  }
};


// UPDATE TRANSACTION
export const updateTransaction = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const transactionId = req.params.id;

    if (
      typeof transactionId !== "string" ||
      !mongoose.Types.ObjectId.isValid(transactionId)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid transaction ID",
      });
      return;
    }

    const { title, amount, type, category, note, date } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      amount === undefined ||
      type === undefined ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Title, amount, type, and category are required",
      });
      return;
    }

    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      res.status(400).json({
        success: false,
        message: "Amount must be greater than zero",
      });
      return;
    }

    if (type !== "income" && type !== "expense") {
      res.status(400).json({
        success: false,
        message: "Transaction type must be income or expense",
      });
      return;
    }

    let transactionDate: Date | undefined;

    if (date !== undefined) {
      transactionDate = new Date(date);

      if (Number.isNaN(transactionDate.getTime())) {
        res.status(400).json({
          success: false,
          message: "Please provide a valid transaction date",
        });
        return;
      }
    }

    const updatedTransaction = await Transaction.findOneAndUpdate(
      {
        _id: transactionId,
        user: req.userId,
      },
      {
        $set: {
          title: title.trim(),
          amount: parsedAmount,
          type,
          category: category.trim(),
          note: typeof note === "string" ? note.trim() : "",
          ...(transactionDate ? { date: transactionDate } : {}),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedTransaction) {
      res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Transaction updated successfully",
      transaction: updatedTransaction,
    });
  } catch (error) {
    console.error("Update transaction error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update transaction",
    });
  }
};
