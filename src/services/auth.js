const userModel = require('../models/user');
const smsCodeModel = require('../models/smsCode');
const { getPool } = require('../models/user');
const jwtUtil = require('../utils/jwt');
const config = require('../config');

/**
 * 获取或创建锁定记录
 */
async function getLock(phone) {
  const pool = getPool();
  const [rows] = await pool.execute(
    'SELECT * FROM login_locks WHERE phone = ?',
    [phone]
  );
  return rows[0] || null;
}

async function upsertLock(phone, failCount, lockedUntil) {
  const pool = getPool();
  await pool.execute(
    `INSERT INTO login_locks (phone, fail_count, locked_until)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE fail_count = ?, locked_until = ?`,
    [phone, failCount, lockedUntil, failCount, lockedUntil]
  );
}

async function resetLock(phone) {
  const pool = getPool();
  await pool.execute(
    'UPDATE login_locks SET fail_count = 0, locked_until = NULL WHERE phone = ?',
    [phone]
  );
}

/**
 * 检查手机号是否被锁定
 */
async function isLocked(phone) {
  const lock = await getLock(phone);
  if (!lock || !lock.locked_until) return false;
  return new Date(lock.locked_until) > new Date();
}

/**
 * 验证码登录
 * @returns {{ code: number, message: string, data?: object }}
 */
async function loginWithCode(phone, code) {
  // 检查锁定
  if (await isLocked(phone)) {
    return { code: 2004, message: '操作过于频繁，请稍后再试' };
  }

  // 查找有效验证码
  const smsCode = await smsCodeModel.findLatestValid(phone);
  if (!smsCode) {
    return { code: 2002, message: '验证码已过期或不存在' };
  }

  // 验证码比对
  if (smsCode.code !== code) {
    await smsCodeModel.incrementVerifyCount(smsCode.id);

    // 更新失败计数
    const lock = await getLock(phone);
    const newFailCount = (lock ? lock.fail_count : 0) + 1;

    if (newFailCount >= config.rateLimit.maxVerifyFails) {
      const lockedUntil = new Date(Date.now() + config.rateLimit.lockMinutes * 60 * 1000);
      await upsertLock(phone, newFailCount, lockedUntil);
      return { code: 2004, message: '操作过于频繁，请稍后再试' };
    }

    await upsertLock(phone, newFailCount, null);
    return { code: 2001, message: '验证码错误，请重新输入' };
  }

  // 验证成功
  await smsCodeModel.markUsed(smsCode.id);
  await resetLock(phone);

  // 查找或创建用户
  let user = await userModel.findByPhone(phone);
  let isNewUser = false;
  if (!user) {
    user = await userModel.create(phone);
    isNewUser = true;
  }

  // 检查用户状态
  if (user.status === 0) {
    return { code: 2005, message: '账号已被禁用' };
  }

  // 生成 Token
  const token = jwtUtil.sign({ userId: user.id, phone: user.phone });

  return {
    code: 0,
    message: '登录成功',
    data: { token, userId: `u_${user.id}`, isNewUser },
  };
}

module.exports = { loginWithCode, isLocked };
