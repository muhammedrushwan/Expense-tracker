import { useState, useEffect } from "react";

const CATEGORIES = ["Food", "Travel", "Bills", "Shopping", "Salary", "Other"];

function App() {
  const [text, setText] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(new Date().toLocaleDateString("en-CA"));
  const [filter, setFilter] = useState("all");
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

  const visibleTransactions = transactions.filter(
    (t) => filter === "all" || t.type === filter
  );

  function handleSubmit(e) {
    e.preventDefault();
    if (text === "" || amount === "") return;

    const newTransaction = {
      id: Date.now(),
      text: text,
      amount: Number(amount),
      type: type,
      category: category,
      date: date,
    };

    setTransactions([newTransaction, ...transactions]);
    setText("");
    setAmount("");
  }

  function handleDelete(id) {
    setTransactions(transactions.filter((t) => t.id !== id));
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

      <h3>Add Transaction</h3>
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
        <button type="submit" className="add-btn">Add</button>
      </form>

      <h3>History</h3>
      <div className="filters">
        {["all", "income", "expense"].map((f) => (
          <button
            key={f}
            className={filter === f ? "filter-btn active" : "filter-btn"}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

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
            <button className="delete-btn" onClick={() => handleDelete(t.id)}>
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;