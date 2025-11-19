import mysql from "mysql2/promise";

const pool = mysql.createPool({
    host: "127.0.0.1",
    user: "root",       
    password: "",        
    database: "lab_sample"
  });
  
  (async () => {
    try {
      const conn = await pool.getConnection();
      console.log(" MySQL connected successfully");
      conn.release();
    } catch (err) {
      console.error(" MySQL connection failed:", err.message);
    }
  })();

export default pool;  