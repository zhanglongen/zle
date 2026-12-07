/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 用户/验证码/token 数据访问
 */
const zhangPool = require('../config/zhang_db');

async function zhangFindUserByName(zhangUsername) {
  const [rows] = await zhangPool.query(
    'SELECT * FROM zhang_user WHERE zhang_username = ? LIMIT 1',
    [zhangUsername]
  );
  return rows[0] || null;
}

async function zhangCreateUser(zhangUser) {
  const [r] = await zhangPool.query(
    'INSERT INTO zhang_user ' +
      '(zhang_username, zhang_password, zhang_email, zhang_nickname, zhang_status, zhang_create_time) ' +
      'VALUES (?, ?, ?, ?, 1, NOW())',
    [zhangUser.zhangUsername, zhangUser.zhangPassword, zhangUser.zhangEmail, zhangUser.zhangNickname]
  );
  return r.insertId;
}

async function zhangSaveCaptcha(zhangToken, zhangCode, zhangExpireMinutes) {
  const zhangExpire = new Date(Date.now() + (zhangExpireMinutes || 5) * 60 * 1000);
  const [r] = await zhangPool.query(
    'INSERT INTO zhang_captcha (zhang_token, zhang_code, zhang_expire, zhang_create_time) VALUES (?, ?, ?, NOW())',
    [zhangToken, zhangCode, zhangExpire]
  );
  return r.insertId;
}

async function zhangVerifyCaptcha(zhangToken, zhangCode) {
  const [rows] = await zhangPool.query(
    'SELECT * FROM zhang_captcha WHERE zhang_token = ? AND zhang_used = 0 AND zhang_expire > NOW() LIMIT 1',
    [zhangToken]
  );
  if (rows.length === 0) return false;
  const zhangOk = rows[0].zhang_code.toUpperCase() === String(zhangCode || '').toUpperCase();
  await zhangPool.query('UPDATE zhang_captcha SET zhang_used = 1 WHERE zhang_captcha_id = ?', [rows[0].zhang_captcha_id]);
  return zhangOk;
}

async function zhangSaveToken(zhangUserId, zhangToken) {
  const zhangExpire = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await zhangPool.query(
    'INSERT INTO zhang_user_token (zhang_user_id, zhang_token, zhang_expire, zhang_create_time) VALUES (?, ?, ?, NOW())',
    [zhangUserId, zhangToken, zhangExpire]
  );
}

async function zhangFindUserByToken(zhangToken) {
  const [rows] = await zhangPool.query(
    'SELECT u.* FROM zhang_user_token t JOIN zhang_user u ON t.zhang_user_id = u.zhang_user_id ' +
      'WHERE t.zhang_token = ? AND t.zhang_expire > NOW() LIMIT 1',
    [zhangToken]
  );
  return rows[0] || null;
}

async function zhangInvalidateToken(zhangToken) {
  await zhangPool.query('DELETE FROM zhang_user_token WHERE zhang_token = ?', [zhangToken]);
}

async function zhangTouchLogin(zhangUserId) {
  await zhangPool.query('UPDATE zhang_user SET zhang_last_login = NOW() WHERE zhang_user_id = ?', [zhangUserId]);
}

module.exports = {
  zhangFindUserByName, zhangCreateUser,
  zhangSaveCaptcha, zhangVerifyCaptcha,
  zhangSaveToken, zhangFindUserByToken, zhangInvalidateToken, zhangTouchLogin
};
