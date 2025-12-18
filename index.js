const express = require("express")
const cors = require("cors")
const pool = require("./db")

const app = express()
const PORT = 5000

// MIDDLEWARE
app.use(cors())
app.use(express.json())

// TEST
app.get("/", (req, res) => {
  res.send("Backend is running 🚀")
})

// LOGIN
app.post("/login", async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" })
  }

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE email=$1 AND password=$2",
      [email, password]
    )

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" })
    }

    res.json({ message: "Login successful", user: result.rows[0] })
  } catch (err) {
    res.status(500).json({ message: "Server error" })
  }
})

// 👥 GET ALL EMPLOYEES
app.get("/employees", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM employees")
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: "Server error" })
  }
})

// ➕ ADD EMPLOYEE
app.post("/employees", async (req, res) => {
  const {
    first_name,
    last_name,
    job_position,
    email,
    phone,
    mobile,
    fax,
  } = req.body

  if (!first_name || !email || !job_position) {
    return res.status(400).json({ message: "Required fields missing" })
  }

  try {
    const result = await pool.query(
      `INSERT INTO employees
      (first_name, last_name, job_position, email, phone, mobile, fax)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING *`,
      [first_name, last_name, job_position, email, phone, mobile, fax]
    )

    res.status(201).json(result.rows[0])
  } catch (err) {
    res.status(500).json({ message: "Server error" })
  }
})

// 📊 ATTENDANCE SUMMARY
app.get("/attendance/summary", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        e.id,
        e.first_name,
        e.last_name,
        COUNT(a.id) AS total_days,
        COUNT(CASE WHEN a.status = 'PRESENT' THEN 1 END) AS present_days,
        COUNT(CASE WHEN a.status = 'ABSENT' THEN 1 END) AS absent_days
      FROM employees e
      LEFT JOIN attendance a ON e.id = a.employee_id
      GROUP BY e.id
      ORDER BY e.id
    `)

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Failed to fetch attendance" })
  }
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
