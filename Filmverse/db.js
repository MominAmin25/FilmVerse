const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'your_password',
  database: process.env.DB_NAME || 'filmverse_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function ping() {
  const connection = await pool.getConnection();
  try {
    await connection.query('SELECT 1');
  } finally {
    connection.release();
  }
}

ping()
  .then(() => console.info('[DB] Connection pool ready.'))
  .catch((error) => console.error('[DB] Connection error:', error.message));

module.exports = pool;
