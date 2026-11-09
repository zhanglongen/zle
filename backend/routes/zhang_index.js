/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 基础路由：健康检查 / 数据库连接测试
 */
const express = require('express');
const zhangIndexController = require('../controllers/zhang_index_controller');
const zhangDatabaseRouter = require('./zhang_database');

const zhangIndexRouter = express.Router();

zhangIndexRouter.get('/health', zhangIndexController.zhangGetHealth);
zhangIndexRouter.use('/database', zhangDatabaseRouter);

module.exports = zhangIndexRouter;
