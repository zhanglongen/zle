/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 图集路由
 */
const express = require('express');
const zhangGalleryController = require('../controllers/zhang_gallery_controller');

const zhangGalleryRouter = express.Router();

zhangGalleryRouter.get('/list', zhangGalleryController.zhangGetGalleryList);

module.exports = zhangGalleryRouter;
