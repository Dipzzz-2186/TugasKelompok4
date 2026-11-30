const mysql = require('mysql2/promise');
require('dotenv').config();

const cleanEnv = (val) => (val ? val.trim().replace(/^['"]|['"]$/g, '') : val);

const host = cleanEnv(process.env.DB_HOST) || 'localhost';
const useSsl = process.env.DB_SSL === 'true' || host.includes('tidbcloud.com');

const pool = mysql.createPool({
  host,
  port: Number(cleanEnv(process.env.DB_PORT)) || 3306,
  user: cleanEnv(process.env.DB_USER || process.env.DB_USERNAME) || 'root',
  password: cleanEnv(process.env.DB_PASSWORD) || '',
  database: cleanEnv(process.env.DB_NAME || process.env.DB_DATABASE) || 'si_tkb',
  ssl: useSsl ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

module.exports = pool;
