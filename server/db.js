// Opens the database: SQLite (default, local, zero setup) or MySQL (DB_MODE=mysql, used on Vercel / cloud hosting)
const DDL = [
  `CREATE TABLE IF NOT EXISTS users(id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL, role ENUM('user','admin') DEFAULT 'user', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS items(id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, type ENUM('lost','found') NOT NULL,
    title VARCHAR(150) NOT NULL, description TEXT, category VARCHAR(50), location VARCHAR(150), event_date DATE, image VARCHAR(255),
    status ENUM('open','returned') DEFAULT 'open', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE) DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS claims(id INT AUTO_INCREMENT PRIMARY KEY, item_id INT NOT NULL, user_id INT NOT NULL, proof TEXT NOT NULL,
    status ENUM('pending','approved','rejected') DEFAULT 'pending', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(item_id) REFERENCES items(id) ON DELETE CASCADE, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE) DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS consents(id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, consent_type VARCHAR(40) NOT NULL,
    version VARCHAR(20) NOT NULL, accepted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE) DEFAULT CHARSET=utf8mb4`,
  // Uploaded photos live in the database in cloud mode (serverless hosts have no writable disk)
  `CREATE TABLE IF NOT EXISTS images(id INT AUTO_INCREMENT PRIMARY KEY, mime VARCHAR(30) NOT NULL, data LONGBLOB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) DEFAULT CHARSET=utf8mb4`,
];
module.exports = async function open() {
  if (process.env.DB_MODE === 'mysql') {
    const mysql = require('mysql2/promise');
    const ssl = process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
      : process.env.DB_SSL === 'no-verify' ? { rejectUnauthorized: false } : undefined;
    const pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost', port: +(process.env.DB_PORT || 3306), user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '', database: process.env.DB_NAME || 'findit', ssl,
      dateStrings: true, charset: 'utf8mb4', connectionLimit: 3, waitForConnections: true,
    });
    for (const q of DDL) await pool.query(q); // tables are created automatically on first start
    return pool;
  }
  return require('./db-sqlite')();
};
