/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const zhangIndexRouter = require('./routes/zhang_index');

const zhangApp = express();
const zhangPort = Number(process.env.PORT) || 8528;

// 允许所有跨域访问
zhangApp.use(cors());
zhangApp.use(express.json({ limit: '10mb' }));
zhangApp.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 所有接口统一以 /api/ 为前缀
zhangApp.use('/api', zhangIndexRouter);

// 托管前端静态资源
zhangApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 统一 404 响应
zhangApp.use((zhangReq, zhangRes) => {
  zhangRes.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 统一错误响应
zhangApp.use((zhangErr, zhangReq, zhangRes, zhangNext) => {
  console.error(zhangErr);
  zhangRes.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

zhangApp.listen(zhangPort, () => {
  console.log(`服务已启动：http://localhost:${zhangPort}`);
});
