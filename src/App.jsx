import { useState, useEffect } from "react";

function App() {
  const [text, setText] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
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

  function handleSubmit(e) {
    e.preventDefault();
    if (text === "" || amount === "") return;

    const newTransaction = {
      id: Date.now(),
      text: text,
      amount: Number(amount),
      type: type,
    };

    setTransactions([...transactions, newTransaction]);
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
        <button type="submit" className="add-btn">Add</button>
      </form>

      <h3>History</h3>
      <ul className="list">
        {transactions.length === 0 && (
          <p className="empty">No transactions yet.</p>
        )}
        {transactions.map((t) => (
          <li key={t.id} className={t.type}>
            <span>{t.text}</span>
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