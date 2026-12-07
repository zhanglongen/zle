/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 * 语音识别路由
 */
const express = require('express');
const multer = require('multer');
const zhangSpeechController = require('../controllers/zhang_speech_controller');

const zhangSpeechRouter = express.Router();
const zhangUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 30 * 1024 * 1024 },
  fileFilter: (zhangReq, zhangFile, zhangCb) => { zhangCb(null, true); }
});

zhangSpeechRouter.post('/transcribe', zhangUpload.single('file'), zhangSpeechController.zhangHandleTranscribe);

module.exports = zhangSpeechRouter;
