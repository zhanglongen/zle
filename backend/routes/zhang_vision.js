/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 图像识别路由
 */
const express = require('express');
const zhangVisionController = require('../controllers/zhang_vision_controller');

const zhangVisionRouter = express.Router();

zhangVisionRouter.post('/analyze', zhangVisionController.zhangHandleAnalyze);

module.exports = zhangVisionRouter;
