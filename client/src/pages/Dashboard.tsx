
import { useEffect, useState } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  RefreshCw,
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
} from "recharts";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import SummaryCard from "../components/SummaryCard";
import api from "../services/api";
import { formatCurrency } from "../utils/currency";

interface Transaction {
  _id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  date: string;
}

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
];

function Dashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [userName, setUserName] = useState("User");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [summaryResponse, transactionResponse] = await Promise.all([
        api.get("/transactions/summary"),
        api.get("/transactions"),
      ]);

      setSummary(summaryResponse.data.summary);
      setTransactions(transactionResponse.data.transactions);
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError("Unable to load dashboard. Please log in and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchDashboardData();

    const fetchUserProfile = async () => {
      try {
        const response = await api.get("/auth/profile");
        setUserName(response.data.user.name);
      } catch (err) {
        console.error("Unable to load user profile:", err);
      }
    };

    void fetchUserProfile();
  }, []);

  const monthlyChartData = (() => {
    const months = new Map<
      string,
      { month: string; income: number; expense: number }
    >();

    summary?.monthlyTrends.forEach((item) => {
      const key = `${item.year}-${item.month}`;

      const monthName = new Date(
        item.year,
        item.month - 1
      ).toLocaleString("en-IN", { month: "short" });

      if (!months.has(key)) {
        months.set(key, {
          month: `${monthName} ${item.year}`,
          income: 0,
          expense: 0,
        });
      }

      const entry = months.get(key)!;
      entry[item.type] = item.total;
    });

    return Array.from(months.values());
  })();

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-emerald-600"
            size={32}
          />
          <p className="mt-3 text-sm text-slate-500">
            Loading your finances...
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
            Dashboard unavailable
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error || "No financial summary is available."}
          </p>

          <button
            onClick={fetchDashboardData}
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
        <Navbar userName={userName} />

        <div className="space-y-7 p-5 sm:p-8">
          {/* Page heading */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Dashboard
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Here's what's happening with your money.
              </p>
            </div>

            <button
              onClick={() => {
                window.location.href = "/transactions";
              }}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <Plus size={18} />
              Add Transaction
            </button>
          </div>

          {/* Summary cards */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryCard
              title="Total Balance"
              amount={summary.balance}
              icon={<Wallet size={22} />}
              color="blue"
              description="Your current financial balance"
            />

            <SummaryCard
              title="Total Income"
              amount={summary.totalIncome}
              icon={<TrendingUp size={22} />}
              color="green"
              description="Total money received"
            />

            <SummaryCard
              title="Total Expenses"
              amount={summary.totalExpense}
              icon={<TrendingDown size={22} />}
              color="red"
              description="Total money spent"
            />
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm xl:col-span-2">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-900">
                  Monthly Cash Flow
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Income compared with expenses
                </p>
              </div>

              {monthlyChartData.length === 0 ? (
                <p className="py-16 text-center text-sm text-slate-400">
                  No monthly data available yet.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={monthlyChartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12 }}
                    />

                    <YAxis
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) =>
                        formatCurrency(Number(value))
                      }
                    />

                    <Tooltip
                      formatter={(value) =>
                        formatCurrency(Number(value))
                      }
                    />

                    <Bar
                      dataKey="income"
                      name="Income"
                      fill="#10b981"
                      radius={[5, 5, 0, 0]}
                    />

                    <Bar
                      dataKey="expense"
                      name="Expense"
                      fill="#f87171"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Expense Categories
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Where your money goes
              </p>

              {summary.expenseCategories.length === 0 ? (
                <p className="py-16 text-center text-sm text-slate-400">
                  No expenses recorded yet.
                </p>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={210}>
                    <PieChart>
                      <Pie
                        data={summary.expenseCategories}
                        dataKey="total"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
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
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="space-y-3">
                    {summary.expenseCategories.map((item, index) => (
                      <div
                        key={item.category}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{
                              backgroundColor:
                                COLORS[index % COLORS.length],
                            }}
                          />

                          <span className="text-slate-600">
                            {item.category}
                          </span>
                        </div>

                        <span className="font-semibold text-slate-900">
                          {formatCurrency(item.total)}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Recent transactions */}
          <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Recent Transactions
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your latest financial activities
                </p>
              </div>

              <button
                onClick={() => {
                  window.location.href = "/transactions";
                }}
                className="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
              >
                View all
              </button>
            </div>

            {transactions.length === 0 ? (
              <p className="p-10 text-center text-sm text-slate-400">
                No transactions yet. Add your first transaction!
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-6 py-4">Transaction</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4 text-right">Amount</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {transactions.slice(0, 5).map((transaction) => (
                      <tr
                        key={transaction._id}
                        className="hover:bg-slate-50"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`rounded-xl p-2 ${
                                transaction.type === "income"
                                  ? "bg-emerald-50 text-emerald-600"
                                  : "bg-red-50 text-red-500"
                              }`}
                            >
                              {transaction.type === "income" ? (
                                <ArrowDownRight size={19} />
                              ) : (
                                <ArrowUpRight size={19} />
                              )}
                            </div>

                            <span className="font-semibold text-slate-800">
                              {transaction.title}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-slate-500">
                          {transaction.category}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                          {new Date(
                            transaction.date
                          ).toLocaleDateString("en-IN")}
                        </td>

                        <td
                          className={`whitespace-nowrap px-6 py-4 text-right font-bold ${
                            transaction.type === "income"
                              ? "text-emerald-600"
                              : "text-red-500"
                          }`}
                        >
                          {transaction.type === "income" ? "+" : "-"}
                          {formatCurrency(transaction.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
