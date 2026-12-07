/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 基础路由：健康检查 / 数据库连接测试 / 新闻 / 图集 / 聊天 / 知识库
 */
const express = require('express');
const zhangIndexController = require('../controllers/zhang_index_controller');
const zhangDatabaseRouter = require('./zhang_database');
const zhangNewsRouter = require('./zhang_news');
const zhangGalleryRouter = require('./zhang_gallery');
const zhangChatRouter = require('./zhang_chat');
const zhangKnowledgeRouter = require('./zhang_knowledge');
const zhangReviewRouter = require('./zhang_review');
const zhangSpeechRouter = require('./zhang_speech');
const zhangVisionRouter = require('./zhang_vision');
const zhangAuthRouter = require('./zhang_auth');
const zhangAdminRouter = require('./zhang_admin');

const zhangIndexRouter = express.Router();

zhangIndexRouter.get('/health', zhangIndexController.zhangGetHealth);
zhangIndexRouter.use('/database', zhangDatabaseRouter);
zhangIndexRouter.use('/news', zhangNewsRouter);
zhangIndexRouter.use('/gallery', zhangGalleryRouter);
zhangIndexRouter.use('/chat', zhangChatRouter);
zhangIndexRouter.use('/knowledge', zhangKnowledgeRouter);
zhangIndexRouter.use('/review', zhangReviewRouter);
zhangIndexRouter.use('/speech', zhangSpeechRouter);
zhangIndexRouter.use('/vision', zhangVisionRouter);
zhangIndexRouter.use('/auth', zhangAuthRouter);
zhangIndexRouter.use('/admin', zhangAdminRouter);

module.exports = zhangIndexRouter;
