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


export async function getSamplesByDateAndUser(req, res) {
  const { user_id, start, end } = req.query;

  // Basic validation
  if (!user_id || !start) {
    return res.status(400).json({
      error: "user_id and start (YYYY-MM-DD) are required",
    });
  }

  try {
    let query = `
      SELECT 
         s.sample_id,
         s.sample_code,
         s.status,
         s.dimensions,
         s.colour,
         s.weight,
         s.water_absorption,
         s.breaking_strength,
         s.test_results,
         s.storage_location,
         s.note,
         s.created_at,

         s.sample_type_id,
         st.name AS sample_type_name,
         st.description AS sample_type_description,

         s.production_id,
         pl.line_code,
         pl.line_name,
         pl.line_type,

         s.created_by,
         u.first_name AS created_by_first_name,
         u.last_name AS created_by_last_name,
         u.role AS created_by_role

      FROM samples s
      LEFT JOIN sample_types st ON s.sample_type_id = st.sample_type_id
      LEFT JOIN production_lines pl ON s.production_id = pl.production_id
      LEFT JOIN users u ON s.created_by = u.user_id
      WHERE s.created_by = ?
        AND DATE(s.created_at) >= ?
    `;

    const params = [user_id, start];

    if (end) {
      query += " AND DATE(s.created_at) <= ?";
      params.push(end);
    }

    query += " ORDER BY s.created_at DESC, s.sample_id ASC";

    const [rows] = await pool.query(query, params);

    return res.json({
      count: rows.length,
      samples: rows,
    });
  } catch (err) {
    console.error("Get samples by date & user error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

export async function getSamplesByDate(req, res) {
  const { start, end } = req.query;

  // Basic validation
  if (!start) {
    return res.status(400).json({
      error: "start (YYYY-MM-DD) is required",
    });
  }

  try {
    let query = `
      SELECT 
         s.sample_id,
         s.sample_code,
         s.status,
         s.dimensions,
         s.colour,
         s.weight,
         s.water_absorption,
         s.breaking_strength,
         s.test_results,
         s.storage_location,
         s.note,
         s.created_at,

         s.sample_type_id,
         st.name AS sample_type_name,
         st.description AS sample_type_description,

         s.production_id,
         pl.line_code,
         pl.line_name,
         pl.line_type,

         s.created_by,
         u.first_name AS created_by_first_name,
         u.last_name AS created_by_last_name,
         u.role AS created_by_role

      FROM samples s
      LEFT JOIN sample_types st ON s.sample_type_id = st.sample_type_id
      LEFT JOIN production_lines pl ON s.production_id = pl.production_id
      LEFT JOIN users u ON s.created_by = u.user_id
      WHERE DATE(s.created_at) >= ?
    `;

    const params = [start];

    if (end) {
      query += " AND DATE(s.created_at) <= ?";
      params.push(end);
    }

    query += " ORDER BY s.created_at DESC, s.sample_id ASC";

    const [rows] = await pool.query(query, params);

    return res.json({
      count: rows.length,
      samples: rows,
    });
  } catch (err) {
    console.error("Get samples by date error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
