const mysql = require("mysql2");

const createPool = () => {
  return mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 10000,
  });
};

const pool = createPool();

async function testConnection() {
  const maxAttempts = 5;
  let attempts = 0;
  
  while (attempts < maxAttempts) {
    try {
      const conn = await pool.promise().getConnection();
      conn.release();
      console.log('Database connection established');
      return;
    } catch (err) {
      attempts++;
      console.log(`Retrying DB connection (attempt ${attempts})...`, err.message);
      if (attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      } else {
        console.error('Failed to connect to database after multiple attempts');
      }
    }
  }
}

testConnection();

module.exports = pool.promise();