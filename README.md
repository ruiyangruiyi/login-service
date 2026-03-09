# 手机号验证码登录服务

基于 Node.js + Express + MySQL + 阿里云短信的登录服务。

## 功能特性

- 📱 手机号 + 短信验证码登录
- 🆕 新用户自动注册
- 🔐 JWT Token 认证
- 🛡️ 安全防护：频率限制、错误锁定、防刷机制

## 快速部署

### 1. 环境要求

- Node.js 18+
- MySQL 5.7+
- 阿里云短信服务账号

### 2. 下载代码

```bash
# 将 login-service 文件夹复制到服务器
cd login-service
```

### 3. 安装依赖

```bash
npm install
```

### 4. 配置数据库

登录 MySQL，创建数据库并初始化表：

```bash
mysql -u root -p
```

```sql
CREATE DATABASE login_service DEFAULT CHARACTER SET utf8mb4;
USE login_service;
SOURCE sql/init.sql;
```

### 5. 配置环境变量

复制配置模板：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```ini
# ========== 阿里云短信配置（必填）==========
ALIBABA_CLOUD_ACCESS_KEY_ID=你的AccessKey ID
ALIBABA_CLOUD_ACCESS_KEY_SECRET=你的AccessKey Secret
SMS_SIGN_NAME=你的短信签名
SMS_TEMPLATE_CODE=你的模板CODE

# ========== 数据库配置（必填）==========
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_NAME=login_service

# ========== JWT配置（必填）==========
JWT_SECRET=修改为随机字符串，建议32位以上
JWT_EXPIRES_IN=7d

# ========== 服务配置 ==========
PORT=3000
NODE_ENV=production
```

### 6. 启动服务

```bash
# 直接启动
node src/app.js

# 或使用 PM2（推荐生产环境）
npm install -g pm2
pm2 start src/app.js --name login-service
pm2 save
pm2 startup
```

### 7. 验证部署

浏览器访问：`http://你的服务器IP:3000`

应该能看到登录测试页面。

---

## 阿里云短信配置指南

### 获取 AccessKey

1. 登录 [阿里云控制台](https://console.aliyun.com)
2. 右上角头像 → AccessKey 管理
3. 创建 AccessKey，保存 ID 和 Secret

### 创建短信签名

1. 进入 [短信服务控制台](https://dysms.console.aliyun.com)
2. 国内消息 → 签名管理 → 添加签名
3. 签名类型选择对应资质，等待审核（1-2个工作日）

### 创建短信模板

1. 模板管理 → 添加模板
2. 模板类型：验证码
3. 模板内容示例：
   ```
   您的验证码是${code}，5分钟内有效。如非本人操作，请忽略。
   ```
4. 等待审核通过后，获取模板 CODE

---

## API 接口文档

### 发送验证码

```
POST /api/auth/sms/send
Content-Type: application/json

{
  "phone": "13812345678"
}
```

成功响应：
```json
{
  "code": 0,
  "message": "验证码已发送",
  "data": { "expireSeconds": 300 }
}
```

### 验证码登录

```
POST /api/auth/sms/login
Content-Type: application/json

{
  "phone": "13812345678",
  "code": "123456"
}
```

成功响应：
```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "userId": "u_1",
    "isNewUser": true
  }
}
```

### 错误码说明

| 错误码 | 说明 |
|--------|------|
| 0 | 成功 |
| 1001 | 手机号格式错误 |
| 1002 | 发送频率过快（60秒内） |
| 1003 | 发送次数超限 |
| 2001 | 验证码格式错误 |
| 2002 | 验证码已过期 |
| 2004 | 错误次数过多，已锁定 |
| 2005 | 账号已被禁用 |

---

## 安全机制

| 机制 | 说明 |
|------|------|
| 发送间隔 | 同一手机号 60 秒内只能发送一次 |
| 每日上限 | 同一手机号每天最多 10 条 |
| IP 限制 | 同一 IP 每天最多 20 条 |
| 错误锁定 | 连续输错 5 次，锁定 15 分钟 |
| 验证码有效期 | 5 分钟 |
| 一次性使用 | 验证码使用后立即失效 |

---

## 常见问题

### Q: 开发测试时不想发真短信？

将 `.env` 中 `NODE_ENV` 设为 `development`，验证码会打印到控制台而不发送短信。

### Q: 如何修改验证码有效期？

编辑 `src/config.js` 中的 `codeExpireMinutes`。

### Q: 如何部署到云服务器？

推荐使用 Nginx 反向代理 + PM2 进程管理：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 技术支持

如有问题，请联系 TWINSUN 团队。
