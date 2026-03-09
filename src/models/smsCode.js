const { getPool } = require('./user');
const config = require('../config');

// 保存验证码
async function saveCode(phone, code, ip) {
  const expireAt = new Date(Date.now() + config.rateLimit.codeExpireMinutes * 60 * 1000);
  const [result] = await getPool().execute(
    'INSERT INTO sms_codes (phone, code, purpose, ip, expire_at) VALUES (?, ?, ?, ?, ?)',
    [phone, code, 'login', ip, expireAt]
  );
  return result.insertId;
}

// 查询最近一条未使用的验证码
async function findLatestValid(phone) {
  const [rows] = await getPool().execute(
    `SELECT * FROM sms_codes 
     WHERE phone = ? AND purpose = 'login' AND status = 0 AND expire_at > NOW()
     ORDER BY created_at DESC LIMIT 1`,
    [phone]
  );
  return rows[0] || null;
}

// 标记验证码已使用
async function markUsed(id) {
  await getPool().execute(
    'UPDATE sms_codes SET status = 1 WHERE id = ?',
    [id]
  );
}

// 增加验证尝试次数
async function incrementVerifyCount(id) {
  await getPool().execute(
    'UPDATE sms_codes SET verify_count = verify_count + 1 WHERE id = ?',
    [id]
  );
}

// 统计同号最近24小时发送次数
async function countRecentByPhone(phone) {
  const [rows] = await getPool().execute(
    `SELECT COUNT(*) as cnt FROM sms_codes 
     WHERE phone = ? AND created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)`,
    [phone]
  );
  return rows[0].cnt;
}

// 统计同IP最近24小时发送次数
async function countRecentByIp(ip) {
  const [rows] = await getPool().execute(
    `SELECT COUNT(*) as cnt FROM sms_codes 
     WHERE ip = ? AND created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)`,
    [ip]
  );
  return rows[0].cnt;
}

// 查询最近一条记录（用于判断发送间隔）
async function findLastByPhone(phone) {
  const [rows] = await getPool().execute(
    'SELECT * FROM sms_codes WHERE phone = ? ORDER BY created_at DESC LIMIT 1',
    [phone]
  );
  return rows[0] || null;
}

module.exports = {
  saveCode,
  findLatestValid,
  markUsed,
  incrementVerifyCount,
  countRecentByPhone,
  countRecentByIp,
  findLastByPhone,
};
