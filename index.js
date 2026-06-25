let express = require("express");
let path = require("path");
const cors = require("cors");
const { Pool } = require("pg");
require("dotenv").config();
const { DATABASE_URL } = process.env;

let app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.put("/profile/:id", async (req, res) => {
  const id = req.params.id
  const email = req.body.email
  const password = req.body.password

  if (!email && !password) {
    res.status(400).json({ error: "Please provide an email or password to update" })
    return
  }

  const check = await pool.query("SELECT * FROM users WHERE id=$1", [id])

  if (check.rows.length === 0) {
    res.status(404).json({ error: "User not found" })
    return
  }

  if (email && !password) {
    await pool.query("UPDATE users SET email = $1 WHERE id = $2", [email, id])
  }

  if (!email && password) {
    await pool.query("UPDATE users SET password = $1 WHERE id = $2", [password, id])
  }

  if (email && password) {
    await pool.query("UPDATE users SET email = $1, password = $2 WHERE id = $3", [email, password, id])
  }

  res.status(200).json({ message: "Profile updated successfully" })
})

app.listen(3000, () => {
  console.log("App is listening on port 3000");
});


