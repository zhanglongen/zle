/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 新闻路由
 */
const express = require('express');
const zhangNewsController = require('../controllers/zhang_news_controller');

const zhangNewsRouter = express.Router();

zhangNewsRouter.get('/list', zhangNewsController.zhangGetNewsList);

module.exports = zhangNewsRouter;
