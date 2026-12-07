/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 * 知识库路由：文件管理与 RAG 问答
 */
const express = require('express');
const zhangKnowledgeController = require('../controllers/zhang_knowledge_controller');

const zhangKnowledgeRouter = express.Router();

zhangKnowledgeRouter.get('/files', zhangKnowledgeController.zhangGetFiles);
zhangKnowledgeRouter.post('/upload', zhangKnowledgeController.zhangUploadFile);
zhangKnowledgeRouter.delete('/files/:zhangFileId', zhangKnowledgeController.zhangRemoveFile);
zhangKnowledgeRouter.post('/ask', zhangKnowledgeController.zhangAsk);

module.exports = zhangKnowledgeRouter;
