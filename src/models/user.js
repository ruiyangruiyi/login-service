const mysql = require('mysql2/promise');
const config = require('../config');

let pool;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      ...config.db,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return pool;
}

// 根据手机号查找用户
async function findByPhone(phone) {
  const [rows] = await getPool().execute(
    'SELECT * FROM users WHERE phone = ?',
    [phone]
  );
  return rows[0] || null;
}

// 创建新用户（自动注册）
async function create(phone) {
  const [result] = await getPool().execute(
    'INSERT INTO users (phone) VALUES (?)',
    [phone]
  );
  return { id: result.insertId, phone, status: 1 };
}

module.exports = { getPool, findByPhone, create };
