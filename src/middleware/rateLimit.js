const config = require('../config');
const smsCodeModel = require('../models/smsCode');

/**
 * 发送验证码频率限制中间件
 */
async function smsSendLimit(req, res, next) {
  const { phone } = req.body;
  const ip = req.ip || req.connection.remoteAddress;

  if (!phone) {
    return res.json({ code: 1001, message: '请输入正确的手机号' });
  }

  // 手机号格式校验
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    return res.json({ code: 1001, message: '手机号格式错误' });
  }

  try {
    // 检查发送间隔（60秒）
    const last = await smsCodeModel.findLastByPhone(phone);
    if (last) {
      const elapsed = (Date.now() - new Date(last.created_at).getTime()) / 1000;
      if (elapsed < config.rateLimit.smsIntervalSeconds) {
        const wait = Math.ceil(config.rateLimit.smsIntervalSeconds - elapsed);
        return res.json({ code: 1002, message: `发送频率过快，请${wait}秒后重试` });
      }
    }

    // 检查同号每日上限
    const phoneCount = await smsCodeModel.countRecentByPhone(phone);
    if (phoneCount >= config.rateLimit.smsPerDayPerPhone) {
      return res.json({ code: 1003, message: '该手机号今日发送次数已达上限，请明天再试' });
    }

    // 检查同IP每日上限
    const ipCount = await smsCodeModel.countRecentByIp(ip);
    if (ipCount >= config.rateLimit.smsPerDayPerIp) {
      return res.json({ code: 1003, message: '当前网络今日发送次数已达上限，请明天再试' });
    }

    req.clientIp = ip;
    next();
  } catch (err) {
    console.error('[RateLimit] 检查失败:', err.message);
    res.status(500).json({ code: 9999, message: '服务器内部错误' });
  }
}

module.exports = { smsSendLimit };
