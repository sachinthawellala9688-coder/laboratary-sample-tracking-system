import pool from "../config/dbconnection.js";

// GET all reports
export async function getAllReports(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT
         report_id,
         sample_id,
         reported_by,
         report_date,
         status,
         remarks
       FROM reports
       ORDER BY report_id ASC`
    );

    return res.json({ reports: rows });
  } catch (err) {
    console.error("Get all reports error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// GET one report
export async function getReportById(req, res) {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `SELECT
         report_id,
         sample_id,
         reported_by,
         report_date,
         status,
         remarks
       FROM reports
       WHERE report_id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Report not found" });
    }

    return res.json(rows[0]);
  } catch (err) {
    console.error("Get report by id error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// CREATE report
export async function createReport(req, res) {
  try {
    const { sample_id, reported_by, status, remarks } = req.body;

    if (!sample_id || !reported_by) {
      return res.status(400).json({
        error: "sample_id and reported_by are required",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO reports (sample_id, reported_by, status, remarks)
       VALUES (?, ?, ?, ?)`,
      [sample_id, reported_by, status || null, remarks || null]
    );

    return res.status(201).json({
      message: "Report created successfully",
      report_id: result.insertId,
    });
  } catch (err) {
    console.error("Create report error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// UPDATE report
export async function updateReport(req, res) {
  try {
    const { id } = req.params;
    const { sample_id, reported_by, status, remarks } = req.body;

    const [existing] = await pool.query(
      "SELECT * FROM reports WHERE report_id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: "Report not found" });
    }

    const fields = [];
    const values = [];

    if (sample_id)   { fields.push("sample_id = ?");   values.push(sample_id); }
    if (reported_by) { fields.push("reported_by = ?"); values.push(reported_by); }
    if (status)      { fields.push("status = ?");      values.push(status); }
    if (remarks !== undefined) { fields.push("remarks = ?"); values.push(remarks); }

    if (fields.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    values.push(id);

    const query = `UPDATE reports SET ${fields.join(", ")} WHERE report_id = ?`;
    await pool.query(query, values);

    return res.json({ message: "Report updated successfully" });
  } catch (err) {
    console.error("Update report error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// DELETE report
export async function deleteReport(req, res) {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "DELETE FROM reports WHERE report_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Report not found" });
    }

    return res.json({ message: "Report deleted successfully" });
  } catch (err) {
    console.error("Delete report error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
