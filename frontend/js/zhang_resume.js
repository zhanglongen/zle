/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 * 个人简历页脚本：Canvas 粒子网络背景 + 滚动淡入
 */
(function zhangInitResume() {
  zhangInitReveal();
  zhangInitCanvas();

  /**
   * 滚动到视口时淡入
   */
  function zhangInitReveal() {
    const zhangItems = document.querySelectorAll('.zhang_resume_reveal');
    if (!('IntersectionObserver' in window)) {
      zhangItems.forEach(function (zhangItem) {
        zhangItem.classList.add('zhang_resume_visible');
      });
      return;
    }

    const zhangObserver = new IntersectionObserver(
      function (zhangEntries) {
        zhangEntries.forEach(function (zhangEntry) {
          if (zhangEntry.isIntersecting) {
            zhangEntry.target.classList.add('zhang_resume_visible');
            zhangObserver.unobserve(zhangEntry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    zhangItems.forEach(function (zhangItem) {
      zhangObserver.observe(zhangItem);
    });
  }

  /**
   * Canvas 粒子网络背景
   */
  function zhangInitCanvas() {
    const zhangCanvas = document.getElementById('zhangResumeCanvas');
    if (!zhangCanvas) {
      return;
    }
    const zhangCtx = zhangCanvas.getContext('2d');
    const zhangReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const zhangColors = ['76,201,240', '123,97,255', '56,211,159'];
    const zhangLinkDistance = 132;
    const zhangMouseRadius = 150;

    let zhangWidth = 0;
    let zhangHeight = 0;
    let zhangDpr = 1;
    let zhangParticles = [];
    let zhangFrame = null;
    const zhangMouse = { x: -9999, y: -9999 };

    function zhangResize() {
      zhangDpr = Math.min(window.devicePixelRatio || 1, 2);
      zhangWidth = window.innerWidth;
      zhangHeight = window.innerHeight;
      zhangCanvas.width = Math.floor(zhangWidth * zhangDpr);
      zhangCanvas.height = Math.floor(zhangHeight * zhangDpr);
      zhangCanvas.style.width = zhangWidth + 'px';
      zhangCanvas.style.height = zhangHeight + 'px';
      zhangCtx.setTransform(zhangDpr, 0, 0, zhangDpr, 0, 0);
      zhangBuildParticles();
    }

    function zhangBuildParticles() {
      const zhangCount = Math.min(110, Math.max(36, Math.round((zhangWidth * zhangHeight) / 17000)));
      zhangParticles = [];
      for (let zhangI = 0; zhangI < zhangCount; zhangI++) {
        zhangParticles.push({
          zhangX: Math.random() * zhangWidth,
          zhangY: Math.random() * zhangHeight,
          zhangVx: (Math.random() - 0.5) * 0.32,
          zhangVy: (Math.random() - 0.5) * 0.32,
          zhangR: Math.random() * 1.7 + 0.8,
          zhangColor: zhangColors[zhangI % zhangColors.length]
        });
      }
    }

    function zhangDraw() {
      zhangCtx.clearRect(0, 0, zhangWidth, zhangHeight);

      for (let zhangI = 0; zhangI < zhangParticles.length; zhangI++) {
        const zhangA = zhangParticles[zhangI];

        if (!zhangReduced) {
          zhangA.zhangX += zhangA.zhangVx;
          zhangA.zhangY += zhangA.zhangVy;

          if (zhangA.zhangX < -20) {
            zhangA.zhangX = zhangWidth + 20;
          } else if (zhangA.zhangX > zhangWidth + 20) {
            zhangA.zhangX = -20;
          }
          if (zhangA.zhangY < -20) {
            zhangA.zhangY = zhangHeight + 20;
          } else if (zhangA.zhangY > zhangHeight + 20) {
            zhangA.zhangY = -20;
          }
        }

        const zhangDx = zhangA.zhangX - zhangMouse.x;
        const zhangDy = zhangA.zhangY - zhangMouse.y;
        const zhangMouseDist = Math.hypot(zhangDx, zhangDy);

        if (zhangMouseDist < zhangMouseRadius) {
          zhangCtx.beginPath();
          zhangCtx.strokeStyle = 'rgba(76,201,240,' + (0.22 * (1 - zhangMouseDist / zhangMouseRadius)).toFixed(3) + ')';
          zhangCtx.lineWidth = 0.8;
          zhangCtx.moveTo(zhangA.zhangX, zhangA.zhangY);
          zhangCtx.lineTo(zhangMouse.x, zhangMouse.y);
          zhangCtx.stroke();
        }

        zhangCtx.beginPath();
        zhangCtx.fillStyle = 'rgba(' + zhangA.zhangColor + ',0.72)';
        zhangCtx.arc(zhangA.zhangX, zhangA.zhangY, zhangA.zhangR, 0, Math.PI * 2);
        zhangCtx.fill();

        for (let zhangJ = zhangI + 1; zhangJ < zhangParticles.length; zhangJ++) {
          const zhangB = zhangParticles[zhangJ];
          const zhangDistX = zhangA.zhangX - zhangB.zhangX;
          const zhangDistY = zhangA.zhangY - zhangB.zhangY;
          const zhangDist = Math.hypot(zhangDistX, zhangDistY);

          if (zhangDist < zhangLinkDistance) {
            const zhangAlpha = (1 - zhangDist / zhangLinkDistance) * 0.18;
            zhangCtx.beginPath();
            zhangCtx.strokeStyle = 'rgba(140,180,255,' + zhangAlpha.toFixed(3) + ')';
            zhangCtx.lineWidth = 0.7;
            zhangCtx.moveTo(zhangA.zhangX, zhangA.zhangY);
            zhangCtx.lineTo(zhangB.zhangX, zhangB.zhangY);
            zhangCtx.stroke();
          }
        }
      }

      if (!zhangReduced) {
        zhangFrame = requestAnimationFrame(zhangDraw);
      }
    }

    window.addEventListener('resize', function () {
      zhangResize();
      if (zhangReduced) {
        zhangDraw();
      }
    });

    window.addEventListener('mousemove', function (zhangEvent) {
      zhangMouse.x = zhangEvent.clientX;
      zhangMouse.y = zhangEvent.clientY;
    });

    window.addEventListener('mouseout', function () {
      zhangMouse.x = -9999;
      zhangMouse.y = -9999;
    });

    document.addEventListener('visibilitychange', function () {
      if (zhangReduced) {
        return;
      }
      if (document.hidden) {
        cancelAnimationFrame(zhangFrame);
      } else {
        zhangFrame = requestAnimationFrame(zhangDraw);
      }
    });

    zhangResize();
    zhangDraw();
  }
})();
