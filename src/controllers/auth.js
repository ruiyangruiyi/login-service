const smsService = require('../services/sms');
const authService = require('../services/auth');
const smsCodeModel = require('../models/smsCode');
const config = require('../config');

/**
 * POST /api/auth/sms/send - 发送验证码
 */
async function sendCode(req, res) {
  const { phone } = req.body;
  const ip = req.clientIp || req.ip;

  try {
    const code = smsService.generateCode();

    // 发送短信
    const result = await smsService.sendCode(phone, code);
    if (!result.success) {
      return res.json({ code: 1004, message: result.message });
    }

    // 保存验证码记录
    await smsCodeModel.saveCode(phone, code, ip);

    res.json({
      code: 0,
      message: '验证码已发送',
      data: { expireSeconds: config.rateLimit.codeExpireMinutes * 60 },
    });
  } catch (err) {
    console.error('[Auth] 发送验证码失败:', err.message);
    res.status(500).json({ code: 9999, message: '服务器内部错误' });
  }
}

/**
 * POST /api/auth/sms/login - 验证码登录
 */
async function login(req, res) {
  const { phone, code } = req.body;

  // 参数校验
  if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
    return res.json({ code: 1001, message: '请输入正确的手机号' });
  }
  if (!code || !/^\d{6}$/.test(code)) {
    return res.json({ code: 2001, message: '验证码格式错误' });
  }

  try {
    const result = await authService.loginWithCode(phone, code);
    res.json(result);
  } catch (err) {
    console.error('[Auth] 登录失败:', err.message);
    res.status(500).json({ code: 9999, message: '服务器内部错误' });
  }
}

/**
 * POST /api/auth/logout - 登出
 * 客户端应删除本地存储的token
 */
async function logout(req, res) {
  res.json({
    code: 0,
    message: '登出成功',
  });
}

module.exports = { sendCode, login, logout };
