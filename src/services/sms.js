/**
 * 短信服务 - 阿里云SMS实现
 * 可切换为腾讯云或其他服务商，只需实现 sendCode(phone, code) 接口
 */
const Dysmsapi = require('@alicloud/dysmsapi20170525');
const OpenApi = require('@alicloud/openapi-client');
const Util = require('@alicloud/tea-util');
const config = require('../config');

let client;

function getClient() {
  if (!client) {
    const apiConfig = new OpenApi.Config({
      accessKeyId: config.sms.accessKeyId,
      accessKeySecret: config.sms.accessKeySecret,
    });
    apiConfig.endpoint = 'dysmsapi.aliyuncs.com';
    client = new Dysmsapi.default(apiConfig);
  }
  return client;
}

/**
 * 发送验证码短信
 * @param {string} phone - 手机号
 * @param {string} code - 验证码
 * @returns {Promise<{success: boolean, message: string}>}
 */
async function sendCode(phone, code) {
  // 开发环境跳过实际发送，打印到控制台
  if (process.env.NODE_ENV === 'development') {
    console.log(`[SMS-DEV] 手机号: ${phone}, 验证码: ${code}`);
    return { success: true, message: '开发模式，验证码已打印到控制台' };
  }

  try {
    const request = new Dysmsapi.SendSmsRequest({
      phoneNumbers: phone,
      signName: config.sms.signName,
      templateCode: config.sms.templateCode,
      templateParam: JSON.stringify({ code }),
    });
    const runtime = new Util.RuntimeOptions({});
    const response = await getClient().sendSmsWithOptions(request, runtime);

    if (response.body.code === 'OK') {
      return { success: true, message: '发送成功' };
    }
    return { success: false, message: response.body.message || '发送失败' };
  } catch (err) {
    console.error('[SMS] 发送失败:', err.message);
    return { success: false, message: '短信服务异常' };
  }
}

// 生成6位随机验证码
function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

module.exports = { sendCode, generateCode };
