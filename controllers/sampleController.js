import pool from "../config/dbconnection.js";

// export async function getAllSamples(req, res) {
//   try {
//     const [rows] = await pool.query(
//       `SELECT 
//          s.sample_id,
//          s.sample_code,
//          s.status,
//          s.dimensions,
//          s.colour,
//          s.weight,
//          s.water_absorption,
//          s.breaking_strength,
//          s.test_results,
//          s.storage_location,
//          s.note,              -- 🔹 note
//          s.created_at,
//          s.sample_type_id,
//          s.created_by,
//          st.name AS sample_type_name,
//          s.production_id,
//          pl.line_code,
//          pl.line_name,
//          pl.line_type
//        FROM samples s
//        LEFT JOIN sample_types st ON s.sample_type_id = st.sample_type_id
//        LEFT JOIN production_lines pl ON s.production_id = pl.production_id
//        ORDER BY s.sample_id ASC`
//     );

//     return res.json({ samples: rows });
//   } catch (err) {
//     console.error("Get all samples error:", err);
//     return res.status(500).json({ error: "Internal server error" });
//   }
// }

export async function getAllSamples(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT 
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
         s.created_by,

         st.name AS sample_type_name,

         s.production_id,
         pl.line_code,
         pl.line_name,
         pl.line_type,

         -- 🔥 ADDED FIELDS (Only this part)
         u.first_name AS created_by_first_name,
         u.last_name  AS created_by_last_name

       FROM samples s
       LEFT JOIN sample_types st ON s.sample_type_id = st.sample_type_id
       LEFT JOIN production_lines pl ON s.production_id = pl.production_id

       -- 🔥 ADDED JOIN (Only this line)
       LEFT JOIN users u ON s.created_by = u.user_id

       ORDER BY s.sample_id ASC`
    );

    return res.json({ samples: rows });
  } catch (err) {
    console.error("Get all samples error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}


// GET single sample by id
export async function getSampleById(req, res) {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `SELECT 
         s.sample_id,
         s.sample_code,
         s.sample_type_id,
         s.production_id,
         s.created_by,
         s.status,
         s.dimensions,
         s.colour,
         s.weight,
         s.water_absorption,
         s.breaking_strength,
         s.test_results,
         s.storage_location,
         s.note,          -- 🔹 note
         s.created_at
       FROM samples s
       WHERE s.sample_id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Sample not found" });
    }

    return res.json(rows[0]);
  } catch (err) {
    console.error("Get sample by id error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// CREATE sample
export async function createSample(req, res) {
  try {
    const {
      sample_code,
      sample_type_id,
      production_id,
      created_by,
      status,
      dimensions,
      colour,
      weight,
      water_absorption,
      breaking_strength,
      test_results,
      storage_location,
      note,          // 🔹 from body
    } = req.body;

    if (!sample_code || !sample_type_id || !production_id) {
      return res.status(400).json({
        error: "sample_code, sample_type_id and production_id are required",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO samples
       (sample_code, sample_type_id, production_id, created_by,
        status, dimensions, colour, weight, water_absorption,
        breaking_strength, test_results, storage_location, note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sample_code,
        sample_type_id,
        production_id,
        created_by || null,
        status || null,
        dimensions || null,
        colour || null,
        weight ?? null,
        water_absorption ?? null,
        breaking_strength ?? null,
        test_results || null,
        storage_location || null,
        note || null,      // 🔹 insert note
      ]
    );

    return res.status(201).json({
      message: "Sample created successfully",
      sample_id: result.insertId,
    });
  } catch (err) {
    console.error("Create sample error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// UPDATE sample (no change to sample_id)
export async function updateSample(req, res) {
  try {
    const { id } = req.params;
    const {
      sample_code,
      sample_type_id,
      production_id,
      status,
      dimensions,
      colour,
      weight,
      water_absorption,
      breaking_strength,
      test_results,
      storage_location,
      note,          // 🔹 from body
    } = req.body;

    const [existing] = await pool.query(
      "SELECT * FROM samples WHERE sample_id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: "Sample not found" });
    }

    const fields = [];
    const values = [];

    if (sample_code)        { fields.push("sample_code = ?");        values.push(sample_code); }
    if (sample_type_id)     { fields.push("sample_type_id = ?");     values.push(sample_type_id); }
    if (production_id)      { fields.push("production_id = ?");      values.push(production_id); }
    if (status)             { fields.push("status = ?");             values.push(status); }
    if (dimensions)         { fields.push("dimensions = ?");         values.push(dimensions); }
    if (colour)             { fields.push("colour = ?");             values.push(colour); }
    if (weight !== undefined)            { fields.push("weight = ?");            values.push(weight); }
    if (water_absorption !== undefined)  { fields.push("water_absorption = ?");  values.push(water_absorption); }
    if (breaking_strength !== undefined) { fields.push("breaking_strength = ?"); values.push(breaking_strength); }
    if (test_results !== undefined)      { fields.push("test_results = ?");      values.push(test_results); }
    if (storage_location !== undefined)  { fields.push("storage_location = ?");  values.push(storage_location); }
    if (note !== undefined)              { fields.push("note = ?");              values.push(note); } // 🔹 update note

    if (fields.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    values.push(id);

    const query = `UPDATE samples SET ${fields.join(", ")} WHERE sample_id = ?`;
    await pool.query(query, values);

    return res.json({ message: "Sample updated successfully" });
  } catch (err) {
    console.error("Update sample error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

// DELETE sample
export async function deleteSample(req, res) {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "DELETE FROM samples WHERE sample_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Sample not found" });
    }

    return res.json({ message: "Sample deleted successfully" });
  } catch (err) {
    console.error("Delete sample error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}


// GET single sample by sample_code
export async function getSampleByCode(req, res) {
  try {
    const { code } = req.params;

    const [rows] = await pool.query(
      `SELECT 
         s.sample_id,
         s.sample_code,
         s.sample_type_id,
         s.production_id,
         s.created_by,
         s.status,
         s.dimensions,
         s.colour,
         s.weight,
         s.water_absorption,
         s.breaking_strength,
         s.test_results,
         s.storage_location,
         s.note,
         s.created_at
       FROM samples s
       WHERE s.sample_code = ?`,
      [code]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Sample not found" });
    }

    return res.json(rows[0]);
  } catch (err) {
    console.error("Get sample by code error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
