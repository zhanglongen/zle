/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 首页 canvas 背景动画：粒子网络 + 鼠标交互
 */
(function zhangInitCanvas() {
  const zhangCanvas = document.getElementById('zhangCanvas');
  if (!zhangCanvas) {
    return;
  }

  const zhangCtx = zhangCanvas.getContext('2d');
  const zhangReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let zhangWidth = 0;
  let zhangHeight = 0;
  let zhangDpr = Math.min(window.devicePixelRatio || 1, 2);
  let zhangParticles = [];
  let zhangFrameId = 0;

  const zhangMouse = { zhangX: -9999, zhangY: -9999, zhangActive: false };
  const zhangLinkDistance = 150;
  const zhangMouseDistance = 180;

  zhangResize();

  if (zhangReduceMotion) {
    zhangDrawOnce();
  } else {
    zhangBindEvents();
    zhangAnimate();
  }

  function zhangResize() {
    zhangWidth = window.innerWidth;
    zhangHeight = window.innerHeight;
    zhangDpr = Math.min(window.devicePixelRatio || 1, 2);
    zhangCanvas.width = Math.floor(zhangWidth * zhangDpr);
    zhangCanvas.height = Math.floor(zhangHeight * zhangDpr);
    zhangCtx.setTransform(zhangDpr, 0, 0, zhangDpr, 0, 0);
    zhangCreateParticles();
  }

  function zhangCreateParticles() {
    const zhangCount = Math.min(110, Math.floor((zhangWidth * zhangHeight) / 15000));
    zhangParticles = [];

    for (let zhangI = 0; zhangI < zhangCount; zhangI++) {
      zhangParticles.push({
        zhangX: Math.random() * zhangWidth,
        zhangY: Math.random() * zhangHeight,
        zhangVx: (Math.random() - 0.5) * 0.5,
        zhangVy: (Math.random() - 0.5) * 0.5,
        zhangRadius: Math.random() * 1.8 + 0.8,
        zhangHue: Math.random() > 0.5 ? 190 : 258
      });
    }
  }

  function zhangBindEvents() {
    window.addEventListener('resize', zhangResize);

    window.addEventListener('mousemove', (zhangEvent) => {
      zhangMouse.zhangX = zhangEvent.clientX;
      zhangMouse.zhangY = zhangEvent.clientY;
      zhangMouse.zhangActive = true;
    });

    window.addEventListener('mouseleave', () => {
      zhangMouse.zhangActive = false;
      zhangMouse.zhangX = -9999;
      zhangMouse.zhangY = -9999;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(zhangFrameId);
      } else {
        zhangAnimate();
      }
    });
  }

  function zhangDrawOnce() {
    zhangParticles.forEach((zhangP) => {
      zhangCtx.beginPath();
      zhangCtx.arc(zhangP.zhangX, zhangP.zhangY, zhangP.zhangRadius, 0, Math.PI * 2);
      zhangCtx.fillStyle = 'hsla(' + zhangP.zhangHue + ', 90%, 72%, 0.55)';
      zhangCtx.fill();
    });
  }

  function zhangAnimate() {
    zhangUpdateParticles();
    zhangRender();
    zhangFrameId = requestAnimationFrame(zhangAnimate);
  }

  function zhangUpdateParticles() {
    zhangParticles.forEach((zhangP) => {
      zhangP.zhangX += zhangP.zhangVx;
      zhangP.zhangY += zhangP.zhangVy;

      if (zhangP.zhangX <= 0 || zhangP.zhangX >= zhangWidth) {
        zhangP.zhangVx *= -1;
        zhangP.zhangX = Math.max(0, Math.min(zhangWidth, zhangP.zhangX));
      }
      if (zhangP.zhangY <= 0 || zhangP.zhangY >= zhangHeight) {
        zhangP.zhangVy *= -1;
        zhangP.zhangY = Math.max(0, Math.min(zhangHeight, zhangP.zhangY));
      }

      if (zhangMouse.zhangActive) {
        const zhangDx = zhangP.zhangX - zhangMouse.zhangX;
        const zhangDy = zhangP.zhangY - zhangMouse.zhangY;
        const zhangDist = Math.hypot(zhangDx, zhangDy);

        if (zhangDist < zhangMouseDistance && zhangDist > 0) {
          const zhangForce = (zhangMouseDistance - zhangDist) / zhangMouseDistance;
          zhangP.zhangX += (zhangDx / zhangDist) * zhangForce * 1.2;
          zhangP.zhangY += (zhangDy / zhangDist) * zhangForce * 1.2;
        }
      }
    });
  }

  function zhangRender() {
    zhangCtx.clearRect(0, 0, zhangWidth, zhangHeight);

    // 粒子之间的连线
    for (let zhangI = 0; zhangI < zhangParticles.length; zhangI++) {
      const zhangA = zhangParticles[zhangI];

      for (let zhangJ = zhangI + 1; zhangJ < zhangParticles.length; zhangJ++) {
        const zhangB = zhangParticles[zhangJ];
        const zhangDist = Math.hypot(zhangA.zhangX - zhangB.zhangX, zhangA.zhangY - zhangB.zhangY);

        if (zhangDist < zhangLinkDistance) {
          const zhangAlpha = (1 - zhangDist / zhangLinkDistance) * 0.35;
          zhangCtx.beginPath();
          zhangCtx.moveTo(zhangA.zhangX, zhangA.zhangY);
          zhangCtx.lineTo(zhangB.zhangX, zhangB.zhangY);
          zhangCtx.strokeStyle = 'rgba(110, 178, 255, ' + zhangAlpha + ')';
          zhangCtx.lineWidth = 1;
          zhangCtx.stroke();
        }
      }

      // 粒子与鼠标的连线
      if (zhangMouse.zhangActive) {
        const zhangDist = Math.hypot(zhangA.zhangX - zhangMouse.zhangX, zhangA.zhangY - zhangMouse.zhangY);
        if (zhangDist < zhangMouseDistance) {
          const zhangAlpha = (1 - zhangDist / zhangMouseDistance) * 0.5;
          zhangCtx.beginPath();
          zhangCtx.moveTo(zhangA.zhangX, zhangA.zhangY);
          zhangCtx.lineTo(zhangMouse.zhangX, zhangMouse.zhangY);
          zhangCtx.strokeStyle = 'rgba(124, 156, 255, ' + zhangAlpha + ')';
          zhangCtx.lineWidth = 1;
          zhangCtx.stroke();
        }
      }

      zhangCtx.beginPath();
      zhangCtx.arc(zhangA.zhangX, zhangA.zhangY, zhangA.zhangRadius, 0, Math.PI * 2);
      zhangCtx.fillStyle = 'hsla(' + zhangA.zhangHue + ', 92%, 72%, 0.75)';
      zhangCtx.fill();
    }
  }
})();
