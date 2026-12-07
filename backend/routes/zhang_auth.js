/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 认证路由
 */
const express = require('express');
const zhangAuthController = require('../controllers/zhang_auth_controller');

const zhangAuthRouter = express.Router();

zhangAuthRouter.get('/captcha', zhangAuthController.zhangGetCaptcha);
zhangAuthRouter.post('/register', zhangAuthController.zhangRegister);
zhangAuthRouter.post('/login', zhangAuthController.zhangLogin);
zhangAuthRouter.get('/me', zhangAuthController.zhangMe);
zhangAuthRouter.post('/logout', zhangAuthController.zhangLogout);

module.exports = zhangAuthRouter;
