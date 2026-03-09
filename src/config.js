require('dotenv').config();

module.exports = {
  sms: {
    accessKeyId: process.env.ALIBABA_CLOUD_ACCESS_KEY_ID,
    accessKeySecret: process.env.ALIBABA_CLOUD_ACCESS_KEY_SECRET,
    signName: process.env.SMS_SIGN_NAME,
    templateCode: process.env.SMS_TEMPLATE_CODE,
  },
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'login_service',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'change_this_secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  server: {
    port: parseInt(process.env.PORT, 10) || 3000,
  },
  rateLimit: {
    smsIntervalSeconds: 60,       // 同号发送间隔
    smsPerDayPerPhone: 10,        // 同号每日上限（PRD v1.1）
    smsPerDayPerIp: 20,           // 同IP每日上限（PRD v1.1）
    codeExpireMinutes: 5,         // 验证码有效期
    maxVerifyFails: 5,            // 最大连续错误次数
    lockMinutes: 15,              // 锁定时长
  },
};
