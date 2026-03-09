require('dotenv').config();
const express = require('express');
const path = require('path');
const config = require('./config');
const authRoutes = require('./routes/auth');

const app = express();

// 中间件
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件
app.use(express.static(path.join(__dirname, '../public')));

// 信任代理（获取真实IP）
app.set('trust proxy', true);

// 路由
app.use('/api/auth', authRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 全局错误处理
app.use((err, req, res, next) => {
  console.error('[App] 未捕获错误:', err);
  res.status(500).json({ code: 9999, message: '服务器内部错误' });
});

app.listen(config.server.port, () => {
  console.log(`[App] 登录服务已启动，端口: ${config.server.port}`);
});

module.exports = app;
