/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 健康检查控制器
 */
const zhangPool = require('../config/zhang_db');

/**
 * 检查服务与数据库连通性
 */
async function zhangGetHealth(zhangReq, zhangRes) {
  try {
    await zhangPool.query('SELECT 1');
    zhangRes.json({
      code: 0,
      msg: '服务正常',
      data: { zhangService: 'ok', zhangDatabase: 'ok', zhangTime: new Date().toISOString() }
    });
  } catch (zhangErr) {
    console.error(zhangErr);
    zhangRes.json({
      code: 5001,
      msg: '数据库连接失败',
      data: { zhangService: 'ok', zhangDatabase: 'error' }
    });
  }
}

module.exports = { zhangGetHealth };
