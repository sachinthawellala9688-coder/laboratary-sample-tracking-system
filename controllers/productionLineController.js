// server/controllers/productionLineController.js
import pool from "../config/dbconnection.js";

// GET all production lines
export async function getAllProductionLines(req, res) {
  try {
    const [rows] = await pool.query(
      "SELECT production_id, line_code, line_name, line_type FROM production_lines ORDER BY production_id ASC"
    );
    return res.json({ production_lines: rows });
  } catch (err) {
    console.error("Get all production lines error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// GET single production line
export async function getProductionLineById(req, res) {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      "SELECT production_id, line_code, line_name, line_type FROM production_lines WHERE production_id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Production line not found" });
    }

    return res.json(rows[0]);
  } catch (err) {
    console.error("Get production line by id error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// CREATE production line
export async function createProductionLine(req, res) {
  try {
    const { line_code, line_name, line_type } = req.body;

    if (!line_code || !line_name) {
      return res.status(400).json({ error: "line_code and line_name are required" });
    }

    const [result] = await pool.query(
      "INSERT INTO production_lines (line_code, line_name, line_type) VALUES (?, ?, ?)",
      [line_code, line_name, line_type || null]
    );

    return res.status(201).json({
      message: "Production line created successfully",
      production_id: result.insertId,
    });
  } catch (err) {
    console.error("Create production line error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// UPDATE production line
export async function updateProductionLine(req, res) {
  try {
    const { id } = req.params;
    const { line_code, line_name, line_type } = req.body;

    const [existing] = await pool.query(
      "SELECT * FROM production_lines WHERE production_id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: "Production line not found" });
    }

    const fields = [];
    const values = [];

    if (line_code) { fields.push("line_code = ?"); values.push(line_code); }
    if (line_name) { fields.push("line_name = ?"); values.push(line_name); }
    if (line_type !== undefined) { fields.push("line_type = ?"); values.push(line_type); }

    if (fields.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    values.push(id);

    const query = `UPDATE production_lines SET ${fields.join(", ")} WHERE production_id = ?`;
    await pool.query(query, values);

    return res.json({ message: "Production line updated successfully" });
  } catch (err) {
    console.error("Update production line error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// DELETE production line
export async function deleteProductionLine(req, res) {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "DELETE FROM production_lines WHERE production_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Production line not found" });
    }

    return res.json({ message: "Production line deleted successfully" });
  } catch (err) {
    console.error("Delete production line error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
