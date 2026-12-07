/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 认证控制器：注册、登录、登出、状态、图形验证码
 */
const crypto = require('crypto');
const zhangAuthService = require('../services/zhang_auth_service');
const zhangAuthModel = require('../models/zhang_auth_model');

/* ---------- 图形验证码：返回 SVG + token ---------- */
function zhangGetCaptcha(zhangReq, zhangRes) {
  const zhangToken = crypto.randomBytes(16).toString('hex');
  const zhangCode = zhangAuthService.zhangGenerateCaptchaText();
  zhangAuthModel.zhangSaveCaptcha(zhangToken, zhangCode, 5).catch(() => {});

  const zhangSvg = zhangBuildCaptchaSvg(zhangCode);
  const zhangB64 = Buffer.from(zhangSvg).toString('base64');
  console.log('[验证码] token =', zhangToken, 'code =', zhangCode);

  zhangRes.json({
    code: 0,
    msg: 'ok',
    data: { zhangCaptchaToken: zhangToken, zhangCaptchaImage: 'data:image/svg+xml;base64,' + zhangB64 }
  });
}

function zhangBuildCaptchaSvg(zhangCode) {
  const zhangColors = ['#4cc9f0', '#7b61ff', '#3ddc97', '#ffd166', '#ff8a9b'];
  let zhangSvg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="44" viewBox="0 0 120 44">' +
    '<rect width="120" height="44" fill="#0a0e1f" rx="6"/>';
  // 干扰线
  for (let i = 0; i < 4; i++) {
    const x1 = Math.random() * 120, y1 = Math.random() * 44;
    const x2 = Math.random() * 120, y2 = Math.random() * 44;
    zhangSvg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${zhangColors[i % zhangColors.length]}" stroke-width="1" opacity="0.5"/>`;
  }
  // 干扰点
  for (let i = 0; i < 20; i++) {
    const cx = Math.random() * 120, cy = Math.random() * 44;
    zhangSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1" fill="white" opacity="${(Math.random() * 0.4 + 0.2).toFixed(2)}"/>`;
  }
  // 字符
  for (let i = 0; i < zhangCode.length; i++) {
    const x = 18 + i * 24 + (Math.random() * 4 - 2);
    const y = 30 + (Math.random() * 4 - 2);
    const rotate = Math.floor(Math.random() * 40 - 20);
    const color = zhangColors[i % zhangColors.length];
    zhangSvg += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-family="Courier New, monospace" font-size="22" font-weight="bold" fill="${color}" transform="rotate(${rotate} ${x} ${y})">${zhangCode.charAt(i)}</text>`;
  }
  zhangSvg += '</svg>';
  return zhangSvg;
}

/* ---------- 注册 ---------- */
async function zhangRegister(zhangReq, zhangRes) {
  const { zhangUsername, zhangPassword, zhangEmail, zhangNickname, zhangCaptchaToken, zhangCaptchaCode } = zhangReq.body || {};

  // 基础校验
  if (!zhangUsername || !/^[a-zA-Z0-9_]{3,20}$/.test(zhangUsername)) {
    zhangRes.json({ code: 4001, msg: '用户名需 3-20 位字母/数字/下划线', data: null }); return;
  }
  if (!zhangPassword || zhangPassword.length < 6 || zhangPassword.length > 32) {
    zhangRes.json({ code: 4002, msg: '密码需 6-32 位', data: null }); return;
  }
  if (!zhangEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(zhangEmail)) {
    zhangRes.json({ code: 4003, msg: '邮箱格式不合法', data: null }); return;
  }

  // 图形验证码
  const zhangCaptchaOk = await zhangAuthModel.zhangVerifyCaptcha(zhangCaptchaToken, zhangCaptchaCode);
  if (!zhangCaptchaOk) {
    zhangRes.json({ code: 4004, msg: '图形验证码错误或已过期', data: null }); return;
  }

  // 用户名唯一
  const zhangExist = await zhangAuthModel.zhangFindUserByName(zhangUsername);
  if (zhangExist) {
    zhangRes.json({ code: 4005, msg: '用户名已存在', data: null }); return;
  }

  const zhangPwdHash = zhangAuthService.zhangHashPassword(zhangPassword);
  const zhangId = await zhangAuthModel.zhangCreateUser({
    zhangUsername, zhangPassword: zhangPwdHash,
    zhangEmail, zhangNickname: zhangNickname || zhangUsername
  });

  console.log('[注册] 用户 =', zhangUsername, 'id =', zhangId);
  zhangRes.json({ code: 0, msg: '注册成功，请登录', data: { zhangUserId: zhangId } });
}

/* ---------- 登录 ---------- */
async function zhangLogin(zhangReq, zhangRes) {
  const { zhangUsername, zhangPassword, zhangCaptchaToken, zhangCaptchaCode } = zhangReq.body || {};

  if (!zhangUsername || !zhangPassword) {
    zhangRes.json({ code: 4001, msg: '请输入用户名和密码', data: null }); return;
  }

  const zhangCaptchaOk = await zhangAuthModel.zhangVerifyCaptcha(zhangCaptchaToken, zhangCaptchaCode);
  if (!zhangCaptchaOk) {
    zhangRes.json({ code: 4004, msg: '图形验证码错误或已过期', data: null }); return;
  }

  const zhangUser = await zhangAuthModel.zhangFindUserByName(zhangUsername);
  if (!zhangUser || !zhangAuthService.zhangVerifyPassword(zhangPassword, zhangUser.zhang_password)) {
    zhangRes.json({ code: 4006, msg: '用户名或密码错误', data: null }); return;
  }
  if (zhangUser.zhang_status !== 1) {
    zhangRes.json({ code: 4007, msg: '账号已被禁用', data: null }); return;
  }

  const zhangToken = zhangAuthService.zhangGenerateToken();
  await zhangAuthModel.zhangSaveToken(zhangUser.zhang_user_id, zhangToken);
  await zhangAuthModel.zhangTouchLogin(zhangUser.zhang_user_id);

  console.log('[登录] 用户 =', zhangUsername, 'token =', zhangToken.slice(0, 8) + '...');
  zhangRes.json({
    code: 0, msg: '登录成功',
    data: {
      zhangToken: zhangToken,
      zhangUser: {
        zhangUserId: zhangUser.zhang_user_id,
        zhangUsername: zhangUser.zhang_username,
        zhangNickname: zhangUser.zhang_nickname,
        zhangEmail: zhangUser.zhang_email,
        zhangRole: Number(zhangUser.zhang_role) || 1
      }
    }
  });
}

/* ---------- 登录态校验 ---------- */
async function zhangMe(zhangReq, zhangRes) {
  const zhangToken = (zhangReq.headers.authorization || '').replace(/^Bearer\s+/i, '') || zhangReq.query.token;
  if (!zhangToken) {
    zhangRes.json({ code: 401, msg: '未登录', data: null }); return;
  }
  const zhangUser = await zhangAuthModel.zhangFindUserByToken(zhangToken);
  if (!zhangUser) {
    zhangRes.json({ code: 401, msg: '登录已过期', data: null }); return;
  }
  zhangRes.json({
    code: 0, msg: 'ok',
    data: {
      zhangUser: {
        zhangUserId: zhangUser.zhang_user_id,
        zhangUsername: zhangUser.zhang_username,
        zhangNickname: zhangUser.zhang_nickname,
        zhangEmail: zhangUser.zhang_email,
        zhangRole: Number(zhangUser.zhang_role) || 1,
        zhangLastLogin: zhangUser.zhang_last_login
      }
    }
  });
}

/* ---------- 登出 ---------- */
async function zhangLogout(zhangReq, zhangRes) {
  const zhangToken = (zhangReq.headers.authorization || '').replace(/^Bearer\s+/i, '') || zhangReq.body.zhangToken;
  if (zhangToken) {
    await zhangAuthModel.zhangInvalidateToken(zhangToken);
    console.log('[登出] token =', zhangToken.slice(0, 8) + '...');
  }
  zhangRes.json({ code: 0, msg: '已登出', data: null });
}

module.exports = { zhangGetCaptcha, zhangRegister, zhangLogin, zhangMe, zhangLogout };
