-- 用户登录功能 - 数据库初始化
-- 执行前请先创建数据库: CREATE DATABASE login_service DEFAULT CHARACTER SET utf8mb4;

USE login_service;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  phone       VARCHAR(20) NOT NULL UNIQUE,
  nickname    VARCHAR(50) DEFAULT NULL,
  avatar_url  VARCHAR(255) DEFAULT NULL,
  status      TINYINT NOT NULL DEFAULT 1 COMMENT '1=正常 0=禁用',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 验证码记录表
CREATE TABLE IF NOT EXISTS sms_codes (
  id            BIGINT PRIMARY KEY AUTO_INCREMENT,
  phone         VARCHAR(20) NOT NULL,
  code          VARCHAR(6) NOT NULL,
  purpose       VARCHAR(20) NOT NULL DEFAULT 'login' COMMENT 'login/register/reset',
  status        TINYINT NOT NULL DEFAULT 0 COMMENT '0=未使用 1=已使用 2=已过期',
  verify_count  TINYINT NOT NULL DEFAULT 0 COMMENT '验证尝试次数',
  ip            VARCHAR(45) DEFAULT NULL,
  expire_at     DATETIME NOT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_phone_purpose (phone, purpose, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 登录锁定记录表（连续5次错误锁定15分钟）
CREATE TABLE IF NOT EXISTS login_locks (
  id            BIGINT PRIMARY KEY AUTO_INCREMENT,
  phone         VARCHAR(20) NOT NULL,
  fail_count    TINYINT NOT NULL DEFAULT 0,
  locked_until  DATETIME DEFAULT NULL,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE INDEX idx_phone (phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
