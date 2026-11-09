/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 基础路由：健康检查
 */
const express = require('express');
const zhangIndexController = require('../controllers/zhang_index_controller');

const zhangIndexRouter = express.Router();

zhangIndexRouter.get('/health', zhangIndexController.zhangGetHealth);

module.exports = zhangIndexRouter;
