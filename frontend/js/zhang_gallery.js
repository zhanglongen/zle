/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 图文列表页脚本：请求 /api/gallery/list 并渲染图文卡片
 */
(function zhangInitGallery() {
  const zhangApiPath = '/api/gallery/list';
  const zhangGridEl = document.getElementById('zhangGalleryGrid');
  const zhangTotalEl = document.getElementById('zhangGalleryTotal');
  const zhangApiLinkEl = document.getElementById('zhangApiLink');

  zhangApiLinkEl.textContent = 'GET ' + zhangApiPath;
  zhangApiLinkEl.href = zhangApiPath;

  zhangLoadGallery();

  async function zhangLoadGallery() {
    try {
      const zhangRes = await fetch(zhangApiPath);
      const zhangJson = await zhangRes.json();
      console.log('[图集列表] 接口 ' + zhangApiPath + ' 返回数据：', zhangJson);

      if (zhangJson.code !== 0) {
        zhangShowError('接口返回失败：' + zhangJson.msg);
        return;
      }

      const zhangList = zhangJson.data.zhangList || [];
      zhangTotalEl.textContent = zhangList.length + ' 组';

      if (zhangList.length === 0) {
        zhangShowError('暂无图集数据');
        return;
      }

      zhangGridEl.innerHTML = '';
      zhangList.forEach((zhangItem) => {
        zhangGridEl.appendChild(zhangCreateCard(zhangItem));
      });
    } catch (zhangErr) {
      console.error('[图集列表] 请求失败：', zhangErr);
      zhangShowError('请求后端接口失败，请确认服务已启动');
    }
  }

  function zhangCreateCard(zhangItem) {
    const zhangCard = document.createElement('article');
    zhangCard.className = 'zhang_gallery_card';

    const zhangFigure = document.createElement('figure');
    zhangFigure.className = 'zhang_gallery_figure';

    const zhangImg = document.createElement('img');
    zhangImg.className = 'zhang_gallery_img';
    zhangImg.src = zhangItem.zhangGalleryCoverUrl;
    zhangImg.alt = zhangItem.zhangGalleryTitle;
    zhangImg.loading = 'lazy';

    const zhangCategory = document.createElement('span');
    zhangCategory.className = 'zhang_gallery_category';
    zhangCategory.textContent = zhangItem.zhangGalleryCategory;

    zhangFigure.appendChild(zhangImg);
    zhangFigure.appendChild(zhangCategory);

    const zhangBody = document.createElement('div');
    zhangBody.className = 'zhang_gallery_body';

    const zhangTitle = document.createElement('h2');
    zhangTitle.className = 'zhang_gallery_title';
    zhangTitle.textContent = zhangItem.zhangGalleryTitle;

    const zhangDesc = document.createElement('p');
    zhangDesc.className = 'zhang_gallery_desc';
    zhangDesc.textContent = zhangItem.zhangGalleryDesc;

    const zhangMeta = document.createElement('div');
    zhangMeta.className = 'zhang_gallery_meta';

    const zhangLocation = document.createElement('span');
    zhangLocation.textContent = '📍 ' + zhangItem.zhangGalleryLocation;

    const zhangShootTime = document.createElement('span');
    zhangShootTime.textContent = zhangItem.zhangGalleryShootTime;

    const zhangLike = document.createElement('span');
    zhangLike.className = 'zhang_gallery_like';
    zhangLike.textContent = '♥ ' + zhangItem.zhangGalleryLikeCount;

    zhangMeta.appendChild(zhangLocation);
    zhangMeta.appendChild(zhangShootTime);
    zhangMeta.appendChild(zhangLike);

    zhangBody.appendChild(zhangTitle);
    zhangBody.appendChild(zhangDesc);
    zhangBody.appendChild(zhangMeta);

    zhangCard.appendChild(zhangFigure);
    zhangCard.appendChild(zhangBody);
    return zhangCard;
  }

  function zhangShowError(zhangMessage) {
    zhangGridEl.innerHTML = '';
    const zhangTip = document.createElement('p');
    zhangTip.className = 'zhang_list_tip zhang_list_error';
    zhangTip.textContent = zhangMessage;
    zhangGridEl.appendChild(zhangTip);
    zhangTotalEl.textContent = '0 组';
  }
})();
