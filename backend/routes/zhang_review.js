/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 * 商业评论分析路由
 */
const express = require('express');
const zhangReviewController = require('../controllers/zhang_review_controller');

const zhangReviewRouter = express.Router();

zhangReviewRouter.get('/template', zhangReviewController.zhangDownloadTemplate);
zhangReviewRouter.get('/sample/:zhangSampleId', zhangReviewController.zhangDownloadSample);
zhangReviewRouter.post('/analyze', zhangReviewController.zhangAnalyze);

module.exports = zhangReviewRouter;
