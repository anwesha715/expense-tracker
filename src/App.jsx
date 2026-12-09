import React, { useEffect, useMemo, useState } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
} from "chart.js";
import { Pie, Bar, Line } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement
);

const CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Health", "Education", "Other"];
const today = () => new Date().toISOString().slice(0, 10);
const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("expense-tracker-transactions")) || [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState({
    title: "",
    amount: "",
    type: "Expense",
    category: "Food",
    date: today(),
  });
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState(today().slice(0, 7));

  useEffect(() => {
    localStorage.setItem("expense-tracker-transactions", JSON.stringify(transactions));
  }, [transactions]);

  const monthlyTransactions = useMemo(
    () => transactions.filter((item) => item.date.startsWith(month)),
    [transactions, month]
  );

  const income = monthlyTransactions
    .filter((item) => item.type === "Income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expenses = monthlyTransactions
    .filter((item) => item.type === "Expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const visibleTransactions = transactions
    .filter((item) => filter === "All" || item.category === filter)
    .filter((item) =>
      `${item.title} ${item.category} ${item.type}`.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  function handleSubmit(event) {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim() || !Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a title and an amount greater than zero.");
      return;
    }

    setTransactions((current) => [
      {
        ...form,
        title: form.title.trim(),
        amount,
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      },
      ...current,
    ]);
    setForm({ title: "", amount: "", type: "Expense", category: "Food", date: today() });
  }

  function deleteTransaction(id) {
    setTransactions((current) => current.filter((item) => item.id !== id));
  }

  function exportCSV() {
    const rows = [
      ["Title", "Amount", "Type", "Category", "Date"],
      ...visibleTransactions.map(({ title, amount, type, category, date }) => [
        title, amount, type, category, date,
      ]),
    ];
    const csv = rows
      .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
      .join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "expense-tracker.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  const categoryTotals = CATEGORIES.map((category) =>
    monthlyTransactions
      .filter((item) => item.type === "Expense" && item.category === category)
      .reduce((sum, item) => sum + item.amount, 0)
  );

  const pieData = {
    labels: CATEGORIES,
    datasets: [{
      data: categoryTotals,
      backgroundColor: ["#6366f1", "#06b6d4", "#f59e0b", "#10b981", "#f43f5e", "#8b5cf6", "#94a3b8"],
      borderWidth: 2,
      borderColor: "#ffffff",
    }],
  };

  const barData = {
    labels: ["Income", "Expenses"],
    datasets: [{
      label: "Amount",
      data: [income, expenses],
      backgroundColor: ["#10b981", "#f43f5e"],
      borderRadius: 8,
    }],
  };

  const expenseByDay = monthlyTransactions
    .filter((item) => item.type === "Expense")
    .reduce((result, item) => {
      result[item.date] = (result[item.date] || 0) + item.amount;
      return result;
    }, {});
  const dailyLabels = Object.keys(expenseByDay).sort();
  const lineData = {
    labels: dailyLabels,
    datasets: [{
      label: "Daily expenses",
      data: dailyLabels.map((date) => expenseByDay[date]),
      borderColor: "#6366f1",
      backgroundColor: "rgba(99, 102, 241, 0.15)",
      fill: true,
      tension: 0.35,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: "bottom" } },
    scales: {
      y: { beginAtZero: true, ticks: { callback: (value) => `₹${value}` } },
    },
  };

  return (
    <main className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">PERSONAL FINANCE</p>
          <h1>Expense Tracker</h1>
          <p className="subtitle">Track your money, understand your habits, and stay in control.</p>
        </div>
        <div className="month-picker">
          <label htmlFor="month">Monthly overview</label>
          <input id="month" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </div>
      </header>

      <section className="summary-grid" aria-label="Monthly summary">
        <article className="summary-card income-card">
          <span className="summary-icon">↗</span>
          <p>Total income</p>
          <h2>{money(income)}</h2>
        </article>
        <article className="summary-card expense-card">
          <span className="summary-icon">↘</span>
          <p>Total expenses</p>
          <h2>{money(expenses)}</h2>
        </article>
        <article className="summary-card balance-card">
          <span className="summary-icon">₹</span>
          <p>Balance</p>
          <h2>{money(income - expenses)}</h2>
        </article>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div><p className="eyebrow">NEW RECORD</p><h2>Add transaction</h2></div>
        </div>
        <form className="transaction-form" onSubmit={handleSubmit}>
          <label>Title
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Grocery shopping" required />
          </label>
          <label>Amount (₹)
            <input type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" required />
          </label>
          <label>Type
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option>Expense</option><option>Income</option>
            </select>
          </label>
          <label>Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label>Date
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </label>
          <button className="primary-button add-button" type="submit">＋ Add transaction</button>
        </form>
      </section>

      <section className="panel">
        <div className="section-heading history-heading">
          <div><p className="eyebrow">YOUR RECORDS</p><h2>Transaction history</h2></div>
          <button className="secondary-button" onClick={exportCSV}>↓ Export CSV</button>
        </div>
        <div className="filters">
          <input aria-label="Search transactions" placeholder="Search transactions..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select aria-label="Filter by category" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All categories</option>
            {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Transaction</th><th>Category</th><th>Date</th><th>Type</th><th>Amount</th><th>Action</th></tr></thead>
            <tbody>
              {visibleTransactions.map((item) => (
                <tr key={item.id}>
                  <td className="transaction-title">{item.title}</td>
                  <td><span className="category-pill">{item.category}</span></td>
                  <td>{item.date}</td>
                  <td><span className={`type-pill ${item.type.toLowerCase()}`}>{item.type}</span></td>
                  <td className={item.type === "Income" ? "positive" : "negative"}>{item.type === "Income" ? "+" : "−"}{money(item.amount)}</td>
                  <td><button className="delete-button" onClick={() => deleteTransaction(item.id)} aria-label={`Delete ${item.title}`}>Delete</button></td>
                </tr>
              ))}
              {visibleTransactions.length === 0 && <tr><td colSpan="6" className="empty-state">No transactions found. Add a transaction to get started.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="table-note">Showing {visibleTransactions.length} transaction(s). Data is saved in this browser.</p>
      </section>

      <section className="analytics-section">
        <div className="section-heading"><div><p className="eyebrow">VISUAL INSIGHTS</p><h2>Financial analytics</h2></div></div>
        <div className="charts-grid">
          <article className="panel chart-panel"><h3>Expenses by category</h3><div className="chart-area"><Pie data={pieData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } }} /></div></article>
          <article className="panel chart-panel"><h3>Income vs expenses</h3><div className="chart-area"><Bar data={barData} options={chartOptions} /></div></article>
          <article className="panel chart-panel wide-chart"><h3>Daily expense trend</h3><div className="chart-area"><Line data={lineData} options={chartOptions} />{dailyLabels.length === 0 && <p className="chart-empty">No expense data for this month yet.</p>}</div></article>
        </div>
      </section>

      <footer>Expense Tracker · Your finances, organized.</footer>
    </main>
  );
}

export default App;