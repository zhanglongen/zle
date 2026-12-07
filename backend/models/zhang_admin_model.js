/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理：用户数据访问（MySQL）
 */
const zhangPool = require('../config/zhang_db');

/**
 * 分页查询用户（支持用户名 / 昵称 / 邮箱关键词）
 */
async function zhangFindUsers(zhangOptions) {
  const zhangPage = Math.max(1, Number(zhangOptions.page) || 1);
  const zhangPageSize = Math.min(50, Math.max(1, Number(zhangOptions.pageSize) || 10));
  const zhangOffset = (zhangPage - 1) * zhangPageSize;
  const zhangKeyword = String(zhangOptions.keyword || '').trim();

  let zhangWhere = '';
  const zhangParams = [];
  if (zhangKeyword) {
    zhangWhere =
      'WHERE zhang_username LIKE ? OR zhang_nickname LIKE ? OR zhang_email LIKE ?';
    const zhangLike = '%' + zhangKeyword + '%';
    zhangParams.push(zhangLike, zhangLike, zhangLike);
  }

  const [zhangRows] = await zhangPool.query(
    'SELECT zhang_user_id, zhang_username, zhang_nickname, zhang_email, zhang_status, zhang_role, ' +
      'zhang_create_time, zhang_last_login FROM zhang_user ' + zhangWhere +
      ' ORDER BY zhang_user_id ASC LIMIT ? OFFSET ?',
    zhangParams.concat([zhangPageSize, zhangOffset])
  );

  const [zhangCountRows] = await zhangPool.query(
    'SELECT COUNT(*) AS zhangTotal FROM zhang_user ' + zhangWhere,
    zhangParams
  );

  return {
    zhangRows,
    zhangTotal: Number(zhangCountRows[0].zhangTotal) || 0,
    zhangPage,
    zhangPageSize
  };
}

/**
 * 按 id 查询用户
 */
async function zhangFindUserById(zhangUserId) {
  const [zhangRows] = await zhangPool.query(
    'SELECT zhang_user_id, zhang_username, zhang_nickname, zhang_email, zhang_status, zhang_role ' +
      'FROM zhang_user WHERE zhang_user_id = ? LIMIT 1',
    [zhangUserId]
  );
  return zhangRows[0] || null;
}

/**
 * 修改用户状态（1 正常 / 0 禁用）
 */
async function zhangUpdateUserStatus(zhangUserId, zhangStatus) {
  const [zhangResult] = await zhangPool.query(
    'UPDATE zhang_user SET zhang_status = ? WHERE zhang_user_id = ?',
    [zhangStatus, zhangUserId]
  );
  return zhangResult.affectedRows;
}

/**
 * 概览统计：用户总数 / 禁用数 / 管理员数
 */
async function zhangGetUserStats() {
  const [zhangRows] = await zhangPool.query(
    'SELECT COUNT(*) AS zhangTotal, ' +
      'SUM(CASE WHEN zhang_status = 0 THEN 1 ELSE 0 END) AS zhangDisabled, ' +
      'SUM(CASE WHEN zhang_role = 9 THEN 1 ELSE 0 END) AS zhangAdmins ' +
      'FROM zhang_user'
  );
  const zhangRow = zhangRows[0] || {};
  return {
    zhangTotal: Number(zhangRow.zhangTotal) || 0,
    zhangDisabled: Number(zhangRow.zhangDisabled) || 0,
    zhangAdmins: Number(zhangRow.zhangAdmins) || 0
  };
}

module.exports = {
  zhangFindUsers,
  zhangFindUserById,
  zhangUpdateUserStatus,
  zhangGetUserStats
};
