/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 * LLM 聊天路由
 */
const express = require('express');
const zhangChatController = require('../controllers/zhang_chat_controller');

const zhangChatRouter = express.Router();

zhangChatRouter.post('/send', zhangChatController.zhangChat);

module.exports = zhangChatRouter;
