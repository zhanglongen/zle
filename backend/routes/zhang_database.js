/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 数据库相关路由：连接测试
 */
const express = require('express');
const zhangDatabaseController = require('../controllers/zhang_database_controller');

const zhangDatabaseRouter = express.Router();

zhangDatabaseRouter.post('/test', zhangDatabaseController.zhangTestDatabase);

module.exports = zhangDatabaseRouter;
