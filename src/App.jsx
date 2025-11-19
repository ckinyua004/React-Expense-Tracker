import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import './App.css'

const App = () => {
  const [expenses, setExpenses] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editExpense, setEditExpense] = useState(null)

  useEffect(() => {
    const storedExpenses = JSON.parse(localStorage.getItem('expenses')) || []
    setExpenses(storedExpenses)
  }, [])

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses))
  }, [expenses])

  const addExpensehandler = (expenseData) => {
    if (editExpense) {
      setExpenses((prev) =>
        prev.map((expense) =>
          expense.id === editExpense.id
            ? { ...expenseData, id: editExpense.id }
            : expense
        )
      )
      setEditExpense(null)
    } else {
      setExpenses((prev) => [
        ...prev,
        { id: Date.now(), ...expenseData }
      ])
    }

    setShowForm(false)
  }

  const toggleFormHandler = () => {
    setShowForm((prev) => !prev)
    setEditExpense(null)
  }

  const editExpenseHandler = (expense) => {
    setEditExpense(expense)
    setShowForm(true)
  }

  const deleteExpenseHandler = (id) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id))
  }

  const getMonthlyData = (expenses) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ]

    const monthlyData = Array(12).fill(0)
    expenses.forEach(exp => {
      const monthIndex = new Date(exp.date).getMonth()
      monthlyData[monthIndex] += Number(exp.amount)
    })

    return months.map((month, index) => ({
      month,
      total: monthlyData[index]
    }))
  }

  return (
    <div className="container">

      <header>
        <h1>Expense Tracker</h1>
        <button className="add-btn" onClick={toggleFormHandler}>
          {showForm ? "Close" : "+ Add Expense"}
        </button>
      </header>

      {showForm && (
        <ExpenseFormHandler
          onSaveExpense={addExpensehandler}
          editExpense={editExpense}
        />
      )}

      <MonthlyChart data={getMonthlyData(expenses)} />

      <ExpenseList
        items={expenses}
        onEditExpense={editExpenseHandler}
        onDeleteExpense={deleteExpenseHandler}
      />

    </div>
  )
}

const ExpenseList = ({ items, onEditExpense, onDeleteExpense }) => {
  return (
    <div className="card">
      <h2>Recent Expenses</h2>
      <ul className="expense-list">
        {items.map((expense) => (
          <li key={expense.id} className="expense-item">
            <div>
              <strong>{expense.title}</strong>    
              <span>Ksh {expense.amount}</span>
              <small>{expense.date}</small>
            </div>

            <div className="actions">
              <button className="edit-btn" onClick={() => onEditExpense(expense)}>Edit</button>
              <button className="delete-btn" onClick={() => onDeleteExpense(expense.id)}>Delete</button>
            </div>

          </li>
        ))}
      </ul>
    </div>
  )
}

const ExpenseFormHandler = ({ onSaveExpense, editExpense }) => {
  const [data, setData] = useState({
    title: '',
    amount: '',
    date: '',
  })

  useEffect(() => {
    if (editExpense) {
      setData({
        title: editExpense.title,
        amount: editExpense.amount,
        date: editExpense.date,
      })
    }
  }, [editExpense])

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!data.title || !data.amount || !data.date) {
      alert("Please fill in all fields")
      return
    }

    onSaveExpense(data)

    setData({ title: "", amount: "", date: "" })
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setData((prev) => ({ ...prev, [name]: value }))
  }

  return (
    <div className="card form-card">
      <h3>{editExpense ? "Edit Expense" : "Add Expense"}</h3>

      <form onSubmit={handleSubmit} className="form">
        <input type="text" name="title" placeholder="Title" value={data.title} onChange={handleChange} />
        <input type="number" name="amount" placeholder="Amount" value={data.amount} onChange={handleChange} />
        <input type="date" name="date" value={data.date} onChange={handleChange} />

        <button type="submit" className="submit-btn">Save</button>
      </form>
    </div>
  )
}

const MonthlyChart = ({ data }) => {
  return (
    <div className="card">
      <h3>Monthly Expense Chart</h3>
      <div style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="total" fill="#4f46e5" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default App
