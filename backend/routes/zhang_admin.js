/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理路由（全部需要管理员 token）
 */
const express = require('express');
const zhangAdminGuard = require('../middleware/zhang_admin_guard');
const zhangAdminController = require('../controllers/zhang_admin_controller');

const zhangAdminRouter = express.Router();

zhangAdminRouter.use(zhangAdminGuard);

zhangAdminRouter.get('/overview', zhangAdminController.zhangGetOverview);

zhangAdminRouter.get('/users', zhangAdminController.zhangGetUsers);
zhangAdminRouter.patch('/users/:zhangUserId/status', zhangAdminController.zhangUpdateUserStatus);

zhangAdminRouter.get('/news', zhangAdminController.zhangGetNews);
zhangAdminRouter.get('/news/:zhangNewsId', zhangAdminController.zhangGetNewsDetail);
zhangAdminRouter.post('/news', zhangAdminController.zhangCreateNews);
zhangAdminRouter.put('/news/:zhangNewsId', zhangAdminController.zhangUpdateNews);
zhangAdminRouter.delete('/news/:zhangNewsId', zhangAdminController.zhangDeleteNews);

module.exports = zhangAdminRouter;
