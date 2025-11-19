import pool from "../config/dbconnection.js";

// GET all sample types
export async function getAllSampleTypes(req, res) {
  try {
    const [rows] = await pool.query(
      "SELECT sample_type_id, name, description FROM sample_types ORDER BY sample_type_id ASC"
    );
    return res.json({ sample_types: rows });
  } catch (err) {
    console.error("Get all sample types error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// GET one sample type by ID
export async function getSampleTypeById(req, res) {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      "SELECT sample_type_id, name, description FROM sample_types WHERE sample_type_id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Sample type not found" });
    }

    return res.json(rows[0]);
  } catch (err) {
    console.error("Get sample type by id error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// CREATE sample type
export async function createSampleType(req, res) {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Name is required" });
    }

    const [result] = await pool.query(
      "INSERT INTO sample_types (name, description) VALUES (?, ?)",
      [name, description || null]
    );

    return res.status(201).json({
      message: "Sample type created successfully",
      sample_type_id: result.insertId,
    });
  } catch (err) {
    console.error("Create sample type error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// UPDATE sample type
export async function updateSampleType(req, res) {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const [existing] = await pool.query(
      "SELECT * FROM sample_types WHERE sample_type_id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: "Sample type not found" });
    }

    const fields = [];
    const values = [];

    if (name) { fields.push("name = ?"); values.push(name); }
    if (description !== undefined) { fields.push("description = ?"); values.push(description); }

    if (fields.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    values.push(id);

    const query = `UPDATE sample_types SET ${fields.join(", ")} WHERE sample_type_id = ?`;
    await pool.query(query, values);

    return res.json({ message: "Sample type updated successfully" });
  } catch (err) {
    console.error("Update sample type error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// DELETE sample type
export async function deleteSampleType(req, res) {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "DELETE FROM sample_types WHERE sample_type_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Sample type not found" });
    }

    return res.json({ message: "Sample type deleted successfully" });
  } catch (err) {
    console.error("Delete sample type error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
