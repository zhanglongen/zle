/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 * 功能系统说明页脚本：滚动淡入 + 截图灯箱
 */
(function zhangInitFeatures() {
  const zhangCards = Array.from(document.querySelectorAll('.zhang_feat_reveal'));
  const zhangLightbox = document.getElementById('zhangFeatLightbox');
  const zhangLightboxImg = document.getElementById('zhangFeatLightboxImg');
  const zhangLightboxClose = document.getElementById('zhangFeatLightboxClose');

  function zhangOpenLightbox(zhangSrc, zhangAlt) {
    if (!zhangLightbox || !zhangLightboxImg) {
      return;
    }
    zhangLightboxImg.src = zhangSrc;
    zhangLightboxImg.alt = zhangAlt || '页面截图放大预览';
    zhangLightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    console.log('[features] 打开截图预览：', zhangSrc);
  }

  function zhangCloseLightbox() {
    if (!zhangLightbox || !zhangLightboxImg) {
      return;
    }
    zhangLightbox.hidden = true;
    zhangLightboxImg.src = '';
    document.body.style.overflow = '';
  }

  function zhangReveal(zhangCard) {
    zhangCard.classList.remove('zhang_feat_pending');
    zhangCard.classList.add('zhang_feat_show');
  }

  if ('IntersectionObserver' in window) {
    zhangCards.forEach(function (zhangCard) {
      zhangCard.classList.add('zhang_feat_pending');
    });

    const zhangObserver = new IntersectionObserver(function (zhangEntries) {
      zhangEntries.forEach(function (zhangEntry) {
        if (zhangEntry.isIntersecting) {
          zhangReveal(zhangEntry.target);
          zhangObserver.unobserve(zhangEntry.target);
        }
      });
    }, { threshold: 0.12 });

    zhangCards.forEach(function (zhangCard) {
      zhangObserver.observe(zhangCard);
    });

    // 兜底：若浏览器未触发观察回调，1.2s 后强制显示，保证内容可见
    window.setTimeout(function () {
      zhangCards.forEach(zhangReveal);
    }, 1200);
  } else {
    zhangCards.forEach(zhangReveal);
  }

  document.querySelectorAll('.zhang_feat_shot').forEach(function (zhangShot) {
    zhangShot.addEventListener('click', function () {
      const zhangImg = zhangShot.querySelector('img');
      zhangOpenLightbox(zhangShot.dataset.src, zhangImg ? zhangImg.alt : '');
    });
  });

  if (zhangLightboxClose) {
    zhangLightboxClose.addEventListener('click', zhangCloseLightbox);
  }

  if (zhangLightbox) {
    zhangLightbox.addEventListener('click', function (zhangEvent) {
      if (zhangEvent.target === zhangLightbox) {
        zhangCloseLightbox();
      }
    });
  }

  document.addEventListener('keydown', function (zhangEvent) {
    if (zhangEvent.key === 'Escape' && zhangLightbox && !zhangLightbox.hidden) {
      zhangCloseLightbox();
    }
  });
})();
