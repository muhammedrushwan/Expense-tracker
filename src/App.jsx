import { useState, useEffect } from "react";

const CATEGORIES = ["Food", "Travel", "Bills", "Shopping", "Salary", "Other"];

function App() {
  const today = new Date().toLocaleDateString("en-CA");

  const [text, setText] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(today);
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("transactions");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expenses;
  const monthTransactions = transactions.filter((t) =>
  (t.date || "").startsWith(month)
);

const monthIncome = monthTransactions
  .filter((t) => t.type === "income")
  .reduce((sum, t) => sum + t.amount, 0);

const monthExpenses = monthTransactions
  .filter((t) => t.type === "expense")
  .reduce((sum, t) => sum + t.amount, 0);

const categoryTotals = CATEGORIES.map((c) => ({
  name: c,
  total: monthTransactions
    .filter((t) => t.type === "expense" && (t.category || "Other") === c)
    .reduce((sum, t) => sum + t.amount, 0),
}))
  .filter((c) => c.total > 0)
  .sort((a, b) => b.total - a.total);

  const visibleTransactions = transactions.filter(
    (t) => filter === "all" || t.type === filter
  );

  function resetForm() {
    setText("");
    setAmount("");
    setType("expense");
    setCategory("Food");
    setDate(today);
    setEditingId(null);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (text === "" || amount === "") return;

    if (editingId !== null) {
      setTransactions(
        transactions.map((t) =>
          t.id === editingId
            ? { ...t, text, amount: Number(amount), type, category, date }
            : t
        )
      );
    } else {
      const newTransaction = {
        id: Date.now(),
        text: text,
        amount: Number(amount),
        type: type,
        category: category,
        date: date,
      };
      setTransactions([newTransaction, ...transactions]);
    }

    resetForm();
  }

  function handleEdit(t) {
    setEditingId(t.id);
    setText(t.text);
    setAmount(t.amount);
    setType(t.type);
    setCategory(t.category || "Other");
    setDate(t.date || today);
  }

  function handleDelete(id) {
    setTransactions(transactions.filter((t) => t.id !== id));
    if (editingId === id) resetForm();
  }

  function handleReset() {
    const sure = window.confirm("Delete ALL transactions? This cannot be undone.");
    if (!sure) return;

    setTransactions([]);
    setFilter("all");
    resetForm();
  }

  return (
    <div className="container">
      <h1>Expense Tracker</h1>

      <div className="balance-card">
        <p className="label">Your Balance</p>
        <h2>₹{balance}</h2>
      </div>

      <div className="summary">
        <div className="summary-box">
          <p className="label">Income</p>
          <p className="income">₹{income}</p>
        </div>
        <div className="summary-box">
          <p className="label">Expenses</p>
          <p className="expense">₹{expenses}</p>
        </div>
      </div>

      <h3>{editingId !== null ? "Edit Transaction" : "Add Transaction"}</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Description"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <button type="submit" className="add-btn">
          {editingId !== null ? "Update" : "Add"}
        </button>
        {editingId !== null && (
          <button type="button" className="cancel-btn" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>
      <h3>Monthly Summary</h3>
<input
  type="month"
  value={month}
  onChange={(e) => setMonth(e.target.value)}
  className="month-input"
/>

<div className="summary">
  <div className="summary-box">
    <p className="label">Income</p>
    <p className="income">₹{monthIncome}</p>
  </div>
  <div className="summary-box">
    <p className="label">Expenses</p>
    <p className="expense">₹{monthExpenses}</p>
  </div>
</div>

<div className="chart">
  {categoryTotals.length === 0 && (
    <p className="empty">No expenses this month.</p>
  )}
  {categoryTotals.map((c) => {
    const percent = Math.round((c.total / monthExpenses) * 100);
    return (
      <div key={c.name} className="bar-row">
        <div className="bar-label">
          <span>{c.name}</span>
          <span>₹{c.total} ({percent}%)</span>
        </div>
        <div className="bar-track">
          <div className="bar-fill" style={{ width: `${percent}%` }}></div>
        </div>
      </div>
    );
  })}
</div>

      <div className="history-header">
        <h3>History</h3>
        {transactions.length > 0 && (
          <button className="reset-btn" onClick={handleReset}>
            Reset All
          </button>
        )}
      </div>
      <div className="filters">

        <ul className="list">
          {visibleTransactions.length === 0 && (
            <p className="empty">No transactions to show.</p>
          )}
          {visibleTransactions.map((t) => (
            <li key={t.id} className={t.type}>
              <div className="info">
                <span>{t.text}</span>
                <small className="meta">
                  {t.category || "Other"} · {t.date || "No date"}
                </small>
              </div>
              <span>
                {t.type === "income" ? "+" : "-"}₹{t.amount}
              </span>
              <button className="icon-btn" onClick={() => handleEdit(t)}>
                ✎
              </button>
              <button className="delete-btn" onClick={() => handleDelete(t.id)}>
                ✕
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
    );
}

      export default App;