const mysql = require('mysql2/promise');
require('dotenv').config();

async function run() {
  console.log("Connecting database...");
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
  });

  try {
    console.log("Dropping convener_staff_id and expert_staff_id columns...");
    await connection.query('ALTER TABLE project_group DROP COLUMN convener_staff_id, DROP COLUMN expert_staff_id');
    console.log("Updating staff_role enum...");
    await connection.query("ALTER TABLE staff MODIFY COLUMN staff_role ENUM('ADMIN', 'GUIDE') NOT NULL");
    console.log("Database updated successfully.");
  } catch(e) {
    console.error("Error altering DB:", e.message);
  } finally {
    await connection.end();
  }
}

run();
