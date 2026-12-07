/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理中间件：校验登录 token 与管理员角色
 */
const zhangAuthModel = require('../models/zhang_auth_model');

async function zhangAdminGuard(zhangReq, zhangRes, zhangNext) {
  const zhangToken =
    (zhangReq.headers.authorization || '').replace(/^Bearer\s+/i, '') || zhangReq.query.token;

  if (!zhangToken) {
    zhangRes.json({ code: 401, msg: '未登录', data: null });
    return;
  }

  const zhangUser = await zhangAuthModel.zhangFindUserByToken(zhangToken);
  if (!zhangUser) {
    zhangRes.json({ code: 401, msg: '登录已过期，请重新登录', data: null });
    return;
  }
  if (Number(zhangUser.zhang_status) !== 1) {
    zhangRes.json({ code: 403, msg: '账号已被禁用', data: null });
    return;
  }
  if (Number(zhangUser.zhang_role) !== 9) {
    zhangRes.json({ code: 403, msg: '无管理员权限', data: null });
    return;
  }

  zhangReq.zhangAdminUser = zhangUser;
  zhangNext();
}

module.exports = zhangAdminGuard;
