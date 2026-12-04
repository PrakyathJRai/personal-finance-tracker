
import { useEffect, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import SummaryCard from "../components/SummaryCard";
import api from "../services/api";
import { formatCurrency } from "../utils/currency";

interface Summary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  expenseCategories: {
    category: string;
    total: number;
  }[];
  monthlyTrends: {
    year: number;
    month: number;
    type: "income" | "expense";
    total: number;
  }[];
}

const COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#8b5cf6",
  "#ef4444",
  "#06b6d4",
  "#ec4899",
  "#64748b",
];

function Analytics() {
  const navigate = useNavigate();

  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/transactions/summary");
      setSummary(response.data.summary);
    } catch (err: any) {
      console.error("Analytics loading error:", err);

      const message =
        err.response?.data?.message || "Unable to load analytics.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchAnalytics();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const monthlyData = (() => {
    const months = new Map<
      string,
      {
        key: string;
        month: string;
        income: number;
        expense: number;
        savings: number;
      }
    >();

    summary?.monthlyTrends.forEach((item) => {
      const key = `${item.year}-${String(item.month).padStart(2, "0")}`;

      if (!months.has(key)) {
        const monthName = new Date(
          item.year,
          item.month - 1
        ).toLocaleString("en-IN", {
          month: "short",
          year: "numeric",
        });

        months.set(key, {
          key,
          month: monthName,
          income: 0,
          expense: 0,
          savings: 0,
        });
      }

      const entry = months.get(key)!;
      entry[item.type] = item.total;
    });

    return Array.from(months.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .map((item) => ({
        ...item,
        savings: item.income - item.expense,
      }));
  })();

  const savingsRate =
    summary && summary.totalIncome > 0
      ? (summary.balance / summary.totalIncome) * 100
      : 0;

  const totalCategoryExpense =
    summary?.expenseCategories.reduce(
      (sum, item) => sum + item.total,
      0
    ) || 0;

  const highestExpenseCategory =
    summary?.expenseCategories.length
      ? summary.expenseCategories[0]
      : null;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-emerald-600"
            size={32}
          />
          <p className="mt-3 text-sm text-slate-500">
            Loading your financial analytics...
          </p>
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
          <Wallet className="mx-auto text-emerald-600" size={40} />
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Analytics unavailable
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {error || "No analytics data available."}
          </p>
          <button
            onClick={fetchAnalytics}
            className="mt-5 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <Sidebar onLogout={handleLogout} />

      <main className="min-w-0 flex-1">
        <Navbar userName="User" />

        <div className="space-y-7 p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Financial Analytics
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Understand your spending, savings and financial trends.
              </p>
            </div>

            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={17} />
              Dashboard
            </button>
          </div>

          {/* Summary cards */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Total Balance"
              amount={summary.balance}
              icon={<Wallet size={22} />}
              color="blue"
              description="Income minus expenses"
            />

            <SummaryCard
              title="Total Income"
              amount={summary.totalIncome}
              icon={<TrendingUp size={22} />}
              color="green"
              description="All recorded income"
            />

            <SummaryCard
              title="Total Expenses"
              amount={summary.totalExpense}
              icon={<TrendingDown size={22} />}
              color="red"
              description="All recorded expenses"
            />

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                  <PiggyBank size={22} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Savings Rate</p>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {savingsRate.toFixed(1)}%
                  </h2>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Balance as a percentage of total income
              </p>
            </div>
          </section>

          {/* Monthly income vs expenses and expense breakdown */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Monthly Income vs Expenses
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Compare your monthly cash flow.
              </p>

              {monthlyData.length === 0 ? (
                <p className="py-16 text-center text-sm text-slate-400">
                  No monthly data available yet.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickFormatter={(value) =>
                        formatCurrency(Number(value))
                      }
                    />
                    <Tooltip
                      formatter={(value) =>
                        formatCurrency(Number(value))
                      }
                    />
                    <Legend />
                    <Bar
                      dataKey="income"
                      name="Income"
                      fill="#10b981"
                      radius={[5, 5, 0, 0]}
                    />
                    <Bar
                      dataKey="expense"
                      name="Expenses"
                      fill="#f87171"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Expense Breakdown
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                See how your expenses are distributed.
              </p>

              {summary.expenseCategories.length === 0 ? (
                <p className="py-16 text-center text-sm text-slate-400">
                  No expenses recorded yet.
                </p>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={270}>
                    <PieChart>
                      <Pie
                        data={summary.expenseCategories}
                        dataKey="total"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={100}
                        paddingAngle={3}
                      >
                        {summary.expenseCategories.map((item, index) => (
                          <Cell
                            key={item.category}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) =>
                          formatCurrency(Number(value))
                        }
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="space-y-3">
                    {summary.expenseCategories.map((item, index) => {
                      const percentage =
                        totalCategoryExpense > 0
                          ? (item.total / totalCategoryExpense) * 100
                          : 0;

                      return (
                        <div key={item.category}>
                          <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-3 w-3 rounded-full"
                                style={{
                                  backgroundColor:
                                    COLORS[index % COLORS.length],
                                }}
                              />
                              <span className="font-medium text-slate-700">
                                {item.category}
                              </span>
                            </div>
                            <span className="font-semibold text-slate-900">
                              {formatCurrency(item.total)}
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${percentage}%`,
                                backgroundColor:
                                  COLORS[index % COLORS.length],
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Monthly savings trend */}
          <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Monthly Savings Trend
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Monthly income minus monthly expenses.
            </p>

            {monthlyData.length === 0 ? (
              <p className="py-16 text-center text-sm text-slate-400">
                No savings trend data available yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickFormatter={(value) =>
                      formatCurrency(Number(value))
                    }
                  />
                  <Tooltip
                    formatter={(value) =>
                      formatCurrency(Number(value))
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="savings"
                    name="Monthly Savings"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </section>

          {/* Financial insights */}
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Highest Expense Category
              </p>

              {highestExpenseCategory ? (
                <>
                  <h3 className="mt-3 text-2xl font-bold text-slate-900">
                    {highestExpenseCategory.category}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {formatCurrency(highestExpenseCategory.total)} spent
                    in this category.
                  </p>
                </>
              ) : (
                <p className="mt-3 text-sm text-slate-400">
                  No expense categories available yet.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Overall Savings
              </p>
              <h3
                className={`mt-3 text-2xl font-bold ${
                  summary.balance >= 0
                    ? "text-emerald-600"
                    : "text-red-500"
                }`}
              >
                {formatCurrency(summary.balance)}
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Calculated from all recorded income and expenses.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Analytics;
