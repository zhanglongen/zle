/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 登录页脚本
 */
(function () {
  const zhangForm = document.getElementById('zhangLoginForm');
  const zhangMsg = document.getElementById('zhangAuthMsg');
  const zhangCaptchaImg = document.getElementById('zhangCaptchaImg');
  const zhangSubmit = document.getElementById('zhangSubmitBtn');
  const zhangTokenHolder = { zhangCaptchaToken: '' };

  console.log('[登录] 页面已加载');

  // 已登录直接跳
  (async function zhangCheckLogin() {
    const u = await window.ZHANG_AUTH.me();
    if (u) {
      console.log('[登录] 已有登录态', u.zhangUsername);
      zhangRenderWelcome(u);
    }
  })();

  window.ZHANG_REFRESH_CAPTCHA(zhangCaptchaImg, zhangTokenHolder);
  zhangCaptchaImg.addEventListener('click', () => window.ZHANG_REFRESH_CAPTCHA(zhangCaptchaImg, zhangTokenHolder));

  zhangForm.addEventListener('submit', async function zhangOnSubmit(zhangEv) {
    zhangEv.preventDefault();

    const zhangUsername = document.getElementById('zhangUsername').value.trim();
    const zhangPassword = document.getElementById('zhangPassword').value;
    const zhangCaptchaCode = document.getElementById('zhangCaptchaCode').value.trim();

    // 前端校验
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(zhangUsername)) {
      window.ZHANG_SHOW_MSG(zhangMsg, '用户名需 3-20 位字母/数字/下划线', false);
      window.ZHANG_SHAKE(document.getElementById('zhangUsername')); return;
    }
    if (zhangPassword.length < 6) {
      window.ZHANG_SHOW_MSG(zhangMsg, '密码至少 6 位', false);
      window.ZHANG_SHAKE(document.getElementById('zhangPassword')); return;
    }
    if (zhangCaptchaCode.length !== 4) {
      window.ZHANG_SHOW_MSG(zhangMsg, '请输入 4 位图形验证码', false);
      window.ZHANG_SHAKE(document.getElementById('zhangCaptchaCode')); return;
    }

    zhangSubmit.disabled = true; zhangSubmit.classList.add('zhang_loading');
    window.ZHANG_SHOW_MSG(zhangMsg, '登录中……', true);

    const zhangPayload = {
      zhangUsername, zhangPassword,
      zhangCaptchaToken: zhangTokenHolder.zhangCaptchaToken,
      zhangCaptchaCode
    };
    console.log('[登录] 发送给后端：', { zhangUsername, zhangCaptchaCode });

    try {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zhangPayload)
      });
      const j = await r.json();
      console.log('[登录] 后端返回：', j);

      if (j.code !== 0) {
        console.error('[登录] 失败：', j);
        window.ZHANG_SHOW_MSG(zhangMsg, j.msg || '登录失败', false);
        // 密码错后刷新验证码
        if (j.code === 4004 || j.code === 4006) {
          window.ZHANG_REFRESH_CAPTCHA(zhangCaptchaImg, zhangTokenHolder);
          document.getElementById('zhangCaptchaCode').value = '';
        }
        zhangSubmit.disabled = false; zhangSubmit.classList.remove('zhang_loading');
        return;
      }

      window.ZHANG_AUTH.save(j.data.zhangToken, j.data.zhangUser);
      console.group('[登录] 登录成功');
      console.log('token =', j.data.zhangToken);
      console.log('user =', j.data.zhangUser);
      console.groupEnd();

      window.ZHANG_SHOW_MSG(zhangMsg, '登录成功！', true);
      setTimeout(() => zhangRenderWelcome(j.data.zhangUser), 600);
    } catch (e) {
      console.error('[登录] 网络异常', e);
      window.ZHANG_SHOW_MSG(zhangMsg, '请求异常，请确认后端服务已在 8528 端口启动。', false);
      zhangSubmit.disabled = false; zhangSubmit.classList.remove('zhang_loading');
    }
  });

  function zhangRenderWelcome(zhangUser) {
    // 登录成功彩带动画
    if (window.ZHANG_CONFETTI) window.ZHANG_CONFETTI(140);

    document.getElementById('zhangAuthBox').outerHTML =
      '<div class="zhang_auth_page">' +
        '<div class="zhang_auth_welcome">' +
          '<h2>👋 你好，' + (zhangUser.zhangNickname || zhangUser.zhangUsername) + '</h2>' +
          '<p>账号 ' + zhangUser.zhangUsername + ' 已登录，欢迎回来。</p>' +
          '<div class="zhang_auth_actions">' +
            '<a href="index.html">← 返回首页</a>' +
            '<button id="zhangLogoutBtn" type="button">退出登录</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.getElementById('zhangLogoutBtn').addEventListener('click', async () => {
      await window.ZHANG_AUTH.logout();
      location.href = 'login.html';
    });
  }
})();
