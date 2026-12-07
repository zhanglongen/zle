/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 注册页脚本
 */
(function () {
  const zhangForm = document.getElementById('zhangRegisterForm');
  const zhangMsg = document.getElementById('zhangAuthMsg');
  const zhangCaptchaImg = document.getElementById('zhangCaptchaImg');
  const zhangSubmit = document.getElementById('zhangSubmitBtn');
  const zhangTokenHolder = { zhangCaptchaToken: '' };

  console.log('[注册] 页面已加载');

  window.ZHANG_REFRESH_CAPTCHA(zhangCaptchaImg, zhangTokenHolder);
  zhangCaptchaImg.addEventListener('click', () => window.ZHANG_REFRESH_CAPTCHA(zhangCaptchaImg, zhangTokenHolder));

  zhangForm.addEventListener('submit', async function zhangOnSubmit(zhangEv) {
    zhangEv.preventDefault();

    const zhangUsername = document.getElementById('zhangUsername').value.trim();
    const zhangNickname = document.getElementById('zhangNickname').value.trim();
    const zhangEmail = document.getElementById('zhangEmail').value.trim();
    const zhangPassword = document.getElementById('zhangPassword').value;
    const zhangPassword2 = document.getElementById('zhangPassword2').value;
    const zhangCaptchaCode = document.getElementById('zhangCaptchaCode').value.trim();

    // 前端校验
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(zhangUsername)) {
      window.ZHANG_SHOW_MSG(zhangMsg, '用户名需 3-20 位字母/数字/下划线', false);
      window.ZHANG_SHAKE(document.getElementById('zhangUsername')); return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(zhangEmail)) {
      window.ZHANG_SHOW_MSG(zhangMsg, '邮箱格式不合法', false);
      window.ZHANG_SHAKE(document.getElementById('zhangEmail')); return;
    }
    if (zhangPassword.length < 6) {
      window.ZHANG_SHOW_MSG(zhangMsg, '密码至少 6 位', false);
      window.ZHANG_SHAKE(document.getElementById('zhangPassword')); return;
    }
    if (zhangPassword !== zhangPassword2) {
      window.ZHANG_SHOW_MSG(zhangMsg, '两次输入的密码不一致', false);
      window.ZHANG_SHAKE(document.getElementById('zhangPassword2')); return;
    }
    if (zhangCaptchaCode.length !== 4) {
      window.ZHANG_SHOW_MSG(zhangMsg, '请输入 4 位图形验证码', false);
      window.ZHANG_SHAKE(document.getElementById('zhangCaptchaCode')); return;
    }

    zhangSubmit.disabled = true; zhangSubmit.classList.add('zhang_loading');
    window.ZHANG_SHOW_MSG(zhangMsg, '提交注册……', true);

    const zhangPayload = {
      zhangUsername, zhangNickname, zhangEmail, zhangPassword,
      zhangCaptchaToken: zhangTokenHolder.zhangCaptchaToken,
      zhangCaptchaCode
    };
    console.log('[注册] 发送给后端：', { zhangUsername, zhangEmail, zhangCaptchaCode });

    try {
      const r = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zhangPayload)
      });
      const j = await r.json();
      console.log('[注册] 后端返回：', j);

      if (j.code !== 0) {
        console.error('[注册] 失败：', j);
        window.ZHANG_SHOW_MSG(zhangMsg, j.msg || '注册失败', false);
        window.ZHANG_REFRESH_CAPTCHA(zhangCaptchaImg, zhangTokenHolder);
        document.getElementById('zhangCaptchaCode').value = '';
        zhangSubmit.disabled = false; zhangSubmit.classList.remove('zhang_loading');
        return;
      }

      window.ZHANG_SHOW_MSG(zhangMsg, '注册成功！3 秒后跳转登录页……', true);
      if (window.ZHANG_CONFETTI) window.ZHANG_CONFETTI(100);
      console.log('[注册] 成功，新用户 id =', j.data.zhangUserId);
      setTimeout(() => { location.href = 'login.html'; }, 2500);
    } catch (e) {
      console.error('[注册] 网络异常', e);
      window.ZHANG_SHOW_MSG(zhangMsg, '请求异常，请确认后端服务已在 8528 端口启动。', false);
      zhangSubmit.disabled = false; zhangSubmit.classList.remove('zhang_loading');
    }
  });
})();
