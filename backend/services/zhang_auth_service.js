/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 认证服务：密码加密（sha256+salt）、图形验证码生成/校验、token 签发/校验
 */
const crypto = require('crypto');

/** 密码加密：salt$sha256(salt:password) */
function zhangHashPassword(zhangPassword, zhangSalt) {
  const zhangS = zhangSalt || crypto.randomBytes(16).toString('hex');
  const zhangH = crypto.createHash('sha256').update(zhangS + ':' + zhangPassword).digest('hex');
  return zhangS + '$' + zhangH;
}

/** 校验密码 */
function zhangVerifyPassword(zhangPassword, zhangStored) {
  if (!zhangStored || zhangStored.indexOf('$') === -1) return false;
  const zhangParts = zhangStored.split('$');
  const zhangSalt = zhangParts[0];
  return zhangHashPassword(zhangPassword, zhangSalt) === zhangStored;
}

/** 生成 token（48 位 hex） */
function zhangGenerateToken() {
  return crypto.randomBytes(24).toString('hex');
}

/** 生成 4 位图形验证码文本（排除易混淆字符） */
function zhangGenerateCaptchaText() {
  const zhangChars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let zhangCode = '';
  for (let i = 0; i < 4; i++) {
    zhangCode += zhangChars.charAt(Math.floor(Math.random() * zhangChars.length));
  }
  return zhangCode;
}

module.exports = {
  zhangHashPassword,
  zhangVerifyPassword,
  zhangGenerateToken,
  zhangGenerateCaptchaText
};
