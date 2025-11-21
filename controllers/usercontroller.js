import bcrypt from "bcrypt";
import pool from "../config/dbconnection.js";
import jwt from "jsonwebtoken";
// -----------------------------
// Create a new user
// -----------------------------
export async function createUser(req, res) {
  try {
    const { user_id, first_name, last_name, email, password, role } = req.body;

    if (!user_id || !first_name || !last_name || !email || !password || !role) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check if user_id already exists
    const [idCheck] = await pool.query(
      "SELECT user_id FROM users WHERE user_id = ?",
      [user_id]
    );

    if (idCheck.length > 0) {
      return res.status(409).json({ error: "User ID already exists" });
    }

    // Check if email already exists
    const [emailCheck] = await pool.query(
      "SELECT email FROM users WHERE email = ?",
      [email]
    );

    if (emailCheck.length > 0) {
      return res.status(409).json({ error: "Email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert manually
    const query = `
      INSERT INTO users (user_id, first_name, last_name, email, password, role)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    await pool.query(query, [
      user_id,
      first_name,
      last_name,
      email,
      hashedPassword,
      role
    ]);

    res.status(201).json({
      message: "User created successfully",
      user: { user_id, first_name, last_name, email, role }
    });

  } catch (err) {
    console.error("Error inserting user:", err);
    res.status(500).json({ error: "Database error" });
  }
}


export async function getAllUsers(req, res) {
  try {
    const [rows] = await pool.query(
      "SELECT user_id, first_name, last_name, email, role FROM users ORDER BY user_id DESC"
    );

    res.json({ users: rows });

  } catch (err) {
    console.error("Get all users error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}


export async function updateUser(req, res) {
  try {
    const { user_id } = req.params;
    const { first_name, last_name, email, role } = req.body;

    const [existing] = await pool.query(
      "SELECT * FROM users WHERE user_id = ?",
      [user_id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check email uniqueness
    if (email) {
      const [emailCheck] = await pool.query(
        "SELECT * FROM users WHERE email = ? AND user_id != ?",
        [email, user_id]
      );
      if (emailCheck.length > 0) {
        return res.status(409).json({ error: "Email already in use" });
      }
    }

    const fields = [];
    const values = [];

    if (first_name) { fields.push("first_name = ?"); values.push(first_name); }
    if (last_name) { fields.push("last_name = ?"); values.push(last_name); }
    if (email) { fields.push("email = ?"); values.push(email); }
    if (role) { fields.push("role = ?"); values.push(role); }

    if (fields.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    values.push(user_id);

    const query = `UPDATE users SET ${fields.join(", ")} WHERE user_id = ?`;
    await pool.query(query, values);

    res.json({ message: "User updated successfully" });

  } catch (err) {
    console.error("Update user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}


export async function getUser(req, res) {
  try {
    const { user_id } = req.params;

    const [rows] = await pool.query(
      "SELECT user_id, first_name, last_name, email, role FROM users WHERE user_id = ?",
      [user_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user: rows[0] });

  } catch (err) {
    console.error("Get user error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

// -----------------------------
// Login user by user_id
// -----------------------------
export async function loginUser(req, res) {
  try {
    const { user_id, password } = req.body;

    if (!user_id || !password) {
      return res.status(400).json({ error: "User ID and password are required" });
    }

    const [rows] = await pool.query(
      "SELECT * FROM users WHERE user_id = ?",
      [user_id]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: "Invalid user ID or password" });
    }

    const user = rows[0];

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: "Invalid user ID or password" });
    }

    const token = jwt.sign(
      { user_id: user.user_id, role: user.role, email: user.email },
      "secretKey123",
      { expiresIn: "10h" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        user_id: user.user_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
}

export const deleteUser = async (req, res) => {
  try {
    const { user_id } = req.params;
    const [result] = await pool.query(
      "DELETE FROM users WHERE user_id = ?",
      [user_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Delete user error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

