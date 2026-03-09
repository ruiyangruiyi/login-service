const express = require('express');
const authController = require('../controllers/auth');
const { smsSendLimit } = require('../middleware/rateLimit');

const router = express.Router();

// 发送验证码（带频率限制中间件）
router.post('/sms/send', smsSendLimit, authController.sendCode);

// 验证码登录
router.post('/sms/login', authController.login);

// 登出
router.post('/logout', authController.logout);

module.exports = router;
