
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  ArrowUpCircle,
  ArrowDownCircle,
  CalendarDays,
  Filter,
  RefreshCw,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { formatCurrency } from "../utils/currency";

interface Transaction {
  _id: string;
  title: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  note?: string;
  date: string;
}

interface TransactionForm {
  title: string;
  amount: string;
  type: "income" | "expense";
  category: string;
  note: string;
  date: string;
}

const createEmptyForm = (): TransactionForm => ({
  title: "",
  amount: "",
  type: "expense",
  category: "",
  note: "",
  date: new Date().toLocaleDateString("en-CA"),
});

const formatDateForInput = (date: string) => {
  const value = new Date(date);
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TransactionForm>(createEmptyForm);

  const fetchTransactions = async () => {
    try {
      setLoading(true);

      const params: Record<string, string> = {};

      if (typeFilter) params.type = typeFilter;
      if (categoryFilter) params.category = categoryFilter;
      if (fromDate) params.from = fromDate;
      if (toDate) params.to = toDate;

      const response = await api.get("/transactions", { params });

      setTransactions(response.data.transactions || []);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Unable to load transactions"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchTransactions();
  }, [typeFilter, categoryFilter, fromDate, toDate]);

  const filteredTransactions = transactions.filter((transaction) =>
    `${transaction.title} ${transaction.category} ${transaction.note || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalIncome = filteredTransactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpense = filteredTransactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const handleFormChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setShowForm(true);
  };

  const openEditForm = (transaction: Transaction) => {
    setEditingId(transaction._id);

    setForm({
      title: transaction.title,
      amount: String(transaction.amount),
      type: transaction.type,
      category: transaction.category,
      note: transaction.note || "",
      date: formatDateForInput(transaction.date),
    });

    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(createEmptyForm());
  };

  const handleSaveTransaction = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setSubmitting(true);

      const payload = {
        ...form,
        amount: Number(form.amount),
      };

      if (editingId) {
        await api.put(`/transactions/${editingId}`, payload);
        toast.success("Transaction updated successfully!");
      } else {
        await api.post("/transactions", payload);
        toast.success("Transaction added successfully!");
      }

      closeForm();
      await fetchTransactions();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Unable to save transaction"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/transactions/${id}`);
      toast.success("Transaction deleted successfully!");
      await fetchTransactions();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to delete transaction"
      );
    }
  };

  const resetFilters = () => {
    setSearch("");
    setTypeFilter("");
    setCategoryFilter("");
    setFromDate("");
    setToDate("");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <Sidebar onLogout={handleLogout} />

      <main className="min-w-0 flex-1">
        <Navbar />

        <div className="p-5 sm:p-8">
          <div className="mx-auto max-w-7xl">
            {/* Page heading */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                  Transactions
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  Manage and track all your income and expenses.
                </p>
              </div>

              <button
                onClick={openAddForm}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <Plus size={19} />
                Add Transaction
              </button>
            </div>

            {/* Income and expense summaries */}
            <div className="mb-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                    <ArrowUpCircle size={23} />
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Income in results
                    </p>
                    <h2 className="text-xl font-bold text-slate-900">
                      {formatCurrency(totalIncome)}
                    </h2>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-red-50 p-3 text-red-500">
                    <ArrowDownCircle size={23} />
                  </div>

                  <div>
                    <p className="text-sm text-slate-500">
                      Expenses in results
                    </p>
                    <h2 className="text-xl font-bold text-slate-900">
                      {formatCurrency(totalExpense)}
                    </h2>
                  </div>
                </div>
              </div>
            </div>

            {/* Add and edit transaction form */}
            {showForm && (
              <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {editingId ? "Edit Transaction" : "Add New Transaction"}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {editingId
                        ? "Update your transaction details."
                        : "Enter your income or expense details."}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closeForm}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    aria-label="Close form"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleSaveTransaction}>
                  <div className="mb-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Transaction Type
                      </label>
                      <select
                        name="type"
                        value={form.type}
                        onChange={handleFormChange}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
                      >
                        <option value="expense">Expense</option>
                        <option value="income">Income</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Title
                      </label>
                      <input
                        name="title"
                        value={form.title}
                        onChange={handleFormChange}
                        placeholder="e.g. Monthly Salary"
                        required
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Amount
                      </label>
                      <input
                        name="amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={form.amount}
                        onChange={handleFormChange}
                        placeholder="Enter amount"
                        required
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Category
                      </label>
                      <input
                        name="category"
                        value={form.category}
                        onChange={handleFormChange}
                        placeholder="e.g. Food, Salary, Travel"
                        required
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Date
                      </label>
                      <input
                        name="date"
                        type="date"
                        value={form.date}
                        onChange={handleFormChange}
                        required
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Note (Optional)
                      </label>
                      <input
                        name="note"
                        value={form.note}
                        onChange={handleFormChange}
                        placeholder="Add a short note"
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {submitting
                        ? "Saving..."
                        : editingId
                          ? "Save Changes"
                          : "Save Transaction"}
                    </button>

                    <button
                      type="button"
                      onClick={closeForm}
                      className="rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Search and filters */}
            <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Filter size={19} className="text-emerald-600" />
                <h2 className="font-semibold text-slate-900">
                  Search and Filters
                </h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search transactions..."
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 outline-none focus:border-emerald-500"
                  />
                </div>

                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
                >
                  <option value="">All Types</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>

                <input
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  placeholder="Filter by category"
                  className="rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                />

                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 outline-none focus:border-emerald-500"
                    aria-label="From date"
                  />
                </div>

                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 outline-none focus:border-emerald-500"
                    aria-label="To date"
                  />
                </div>

                <button
                  onClick={resetFilters}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <RefreshCw size={16} />
                  Clear Filters
                </button>
              </div>
            </div>

            {/* Transactions table */}
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 p-5">
                <h2 className="font-bold text-slate-900">
                  All Transactions
                </h2>
                <span className="text-sm text-slate-500">
                  {filteredTransactions.length} records
                </span>
              </div>

              {loading ? (
                <div className="p-12 text-center text-slate-500">
                  Loading transactions...
                </div>
              ) : filteredTransactions.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="mx-auto mb-3 w-fit rounded-full bg-slate-100 p-4 text-slate-400">
                    <Search size={25} />
                  </div>
                  <h3 className="font-semibold text-slate-800">
                    No transactions found
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Add a transaction or adjust your search filters.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px] text-left">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-4">Transaction</th>
                        <th className="px-5 py-4">Category</th>
                        <th className="px-5 py-4">Date</th>
                        <th className="px-5 py-4">Type</th>
                        <th className="px-5 py-4">Amount</th>
                        <th className="px-5 py-4 text-right">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredTransactions.map((transaction) => (
                        <tr
                          key={transaction._id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-800">
                              {transaction.title}
                            </p>
                            {transaction.note && (
                              <p className="mt-1 text-xs text-slate-500">
                                {transaction.note}
                              </p>
                            )}
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-600">
                            {transaction.category}
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-600">
                            {new Date(
                              transaction.date
                            ).toLocaleDateString("en-IN")}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                transaction.type === "income"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-red-50 text-red-600"
                              }`}
                            >
                              {transaction.type}
                            </span>
                          </td>

                          <td
                            className={`px-5 py-4 font-bold ${
                              transaction.type === "income"
                                ? "text-emerald-600"
                                : "text-red-500"
                            }`}
                          >
                            {transaction.type === "income" ? "+" : "-"}
                            {formatCurrency(transaction.amount)}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => openEditForm(transaction)}
                                title="Edit transaction"
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                              >
                                <Pencil size={18} />
                              </button>

                              <button
                                onClick={() =>
                                  handleDelete(transaction._id)
                                }
                                title="Delete transaction"
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Transactions;
