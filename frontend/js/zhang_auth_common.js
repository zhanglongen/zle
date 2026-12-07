/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 登录注册页共用：canvas 粒子背景 + token 存储 + 验证码刷新 + 状态检查
 */
(function () {
  // ---------- 粒子背景 ----------
  const ZHANG_CANVAS = document.getElementById('zhangAuthBg');
  if (ZHANG_CANVAS) {
    const zhangCtx = ZHANG_CANVAS.getContext('2d');
    let zhangW = 0, zhangH = 0;
    const zhangDPR = Math.min(window.devicePixelRatio || 1, 2);
    const zhangParticles = [];
    const zhangColors = ['rgba(76, 201, 240, 0.5)', 'rgba(123, 97, 255, 0.5)', 'rgba(61, 220, 151, 0.4)'];

    function zhangResize() {
      zhangW = window.innerWidth; zhangH = window.innerHeight;
      ZHANG_CANVAS.width = zhangW * zhangDPR; ZHANG_CANVAS.height = zhangH * zhangDPR;
      ZHANG_CANVAS.style.width = zhangW + 'px'; ZHANG_CANVAS.style.height = zhangH + 'px';
      zhangCtx.setTransform(zhangDPR, 0, 0, zhangDPR, 0, 0);
    }

    function zhangInit() {
      zhangParticles.length = 0;
      const zhangCount = Math.max(40, Math.min(90, Math.floor((zhangW * zhangH) / 22000)));
      for (let i = 0; i < zhangCount; i++) {
        zhangParticles.push({
          x: Math.random() * zhangW, y: Math.random() * zhangH,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          r: Math.random() * 1.6 + 0.6,
          c: zhangColors[Math.floor(Math.random() * zhangColors.length)]
        });
      }
    }

    function zhangTick() {
      zhangCtx.clearRect(0, 0, zhangW, zhangH);
      // 背景渐变
      const g = zhangCtx.createLinearGradient(0, 0, zhangW, zhangH);
      g.addColorStop(0, '#0a0e1f'); g.addColorStop(1, '#140a2e');
      zhangCtx.fillStyle = g;
      zhangCtx.fillRect(0, 0, zhangW, zhangH);

      for (let i = 0; i < zhangParticles.length; i++) {
        const p = zhangParticles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > zhangW) p.vx *= -1;
        if (p.y < 0 || p.y > zhangH) p.vy *= -1;

        zhangCtx.beginPath();
        zhangCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        zhangCtx.fillStyle = p.c;
        zhangCtx.fill();

        for (let j = i + 1; j < zhangParticles.length; j++) {
          const q = zhangParticles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 120) {
            zhangCtx.strokeStyle = 'rgba(123, 97, 255,' + (0.18 * (1 - d / 120)).toFixed(3) + ')';
            zhangCtx.lineWidth = 0.7;
            zhangCtx.beginPath();
            zhangCtx.moveTo(p.x, p.y); zhangCtx.lineTo(q.x, q.y);
            zhangCtx.stroke();
          }
        }
      }
      requestAnimationFrame(zhangTick);
    }

    zhangResize(); zhangInit(); zhangTick();
    window.addEventListener('resize', () => { zhangResize(); zhangInit(); });
  }

  // ---------- Token 存储 ----------
  window.ZHANG_AUTH = {
    TOKEN_KEY: 'zhang_auth_token',
    USER_KEY: 'zhang_auth_user',
    save(zhangToken, zhangUser) {
      try {
        localStorage.setItem(this.TOKEN_KEY, zhangToken);
        localStorage.setItem(this.USER_KEY, JSON.stringify(zhangUser));
        console.log('[Auth] 已保存登录态');
      } catch (e) { console.error('[Auth] 存储失败', e); }
    },
    getToken() { return localStorage.getItem(this.TOKEN_KEY); },
    getUser() {
      try { return JSON.parse(localStorage.getItem(this.USER_KEY) || 'null'); }
      catch { return null; }
    },
    clear() {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
      console.log('[Auth] 已清除登录态');
    },
    async me() {
      const t = this.getToken();
      if (!t) return null;
      try {
        const r = await fetch('/api/auth/me', { headers: { Authorization: 'Bearer ' + t } });
        const j = await r.json();
        if (j.code === 0) return j.data.zhangUser;
        console.warn('[Auth] /me 返回', j.code, j.msg);
        return null;
      } catch (e) { return null; }
    },
    async logout() {
      const t = this.getToken();
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (t || '') },
          body: JSON.stringify({ zhangToken: t })
        });
      } catch (e) {}
      this.clear();
    }
  };

  // ---------- 验证码 ----------
  window.ZHANG_REFRESH_CAPTCHA = async function (zhangImgEl, zhangTokenHolder) {
    if (!zhangImgEl) return;
    try {
      const r = await fetch('/api/auth/captcha?t=' + Date.now());
      const j = await r.json();
      console.log('[Auth] 获取验证码 token =', j.data.zhangCaptchaToken);
      zhangImgEl.src = j.data.zhangCaptchaImage;
      if (zhangTokenHolder) zhangTokenHolder.zhangCaptchaToken = j.data.zhangCaptchaToken;
    } catch (e) {
      console.error('[Auth] 验证码获取失败', e);
      if (zhangImgEl) zhangImgEl.alt = '验证码加载失败';
    }
  };

  // ---------- 通用消息条 ----------
  window.ZHANG_SHOW_MSG = function (zhangEl, zhangText, zhangOk) {
    if (!zhangEl) return;
    zhangEl.textContent = zhangText;
    zhangEl.className = 'zhang_auth_msg zhang_show ' + (zhangOk ? 'zhang_ok' : 'zhang_err');
    if (!zhangOk) {
      clearTimeout(zhangEl._timer);
      zhangEl._timer = setTimeout(() => { zhangEl.classList.remove('zhang_show'); }, 4200);
    }
  };

  // ---------- 通用：输入抖动 ----------
  window.ZHANG_SHAKE = function (zhangInput) {
    if (!zhangInput) return;
    zhangInput.classList.add('zhang_invalid');
    setTimeout(() => zhangInput.classList.remove('zhang_invalid'), 400);
  };

  // ---------- 彩带庆祝（canvas 手绘，无第三方库） ----------
  window.ZHANG_CONFETTI = function (zhangCount) {
    const ZHANG_COUNT = zhangCount || 120;
    const ZHANG_COLORS = ['#4cc9f0', '#7b61ff', '#3ddc97', '#ffd166', '#ff8a9b', '#f0616f', '#06d6a0'];
    const canvas = document.createElement('canvas');
    canvas.className = 'zhang_confetti';
    canvas.width = window.innerWidth * 2;
    canvas.height = window.innerHeight * 2;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    const W = window.innerWidth, H = window.innerHeight;
    const parts = [];
    for (let i = 0; i < ZHANG_COUNT; i++) {
      parts.push({
        x: Math.random() * W,
        y: -20 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 4,
        size: 6 + Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        swing: Math.random() * Math.PI * 2,
        swingSpeed: 0.03 + Math.random() * 0.05,
        color: ZHANG_COLORS[Math.floor(Math.random() * ZHANG_COLORS.length)],
        shape: Math.random() > 0.5 ? 'rect' : 'circle'
      });
    }

    let frame = 0;
    const MAX_FRAME = 260;
    function tick() {
      ctx.clearRect(0, 0, W, H);
      let alive = 0;
      for (const p of parts) {
        p.swing += p.swingSpeed;
        p.x += p.vx + Math.sin(p.swing) * 1.2;
        p.y += p.vy;
        p.vy += 0.05; // 重力
        p.rot += p.vr;

        if (p.y < H + 40) alive++;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, 1 - frame / MAX_FRAME);
        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.5);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      frame++;
      if (alive > 0 && frame < MAX_FRAME) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(() => canvas.remove(), 600);
      }
    }
    tick();
  };

  console.log('[Auth] 共用脚本已加载');
})();
