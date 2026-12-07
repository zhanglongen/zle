/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 科技新闻列表页脚本：请求 /api/news/list（Supabase 数据源）并渲染列表、搜索、分类与分页
 */
(function zhangInitNewsPage() {
  const zhangApiPath = '/api/news/list';
  const zhangPageSize = 6;
  const zhangAccentMap = {
    人工智能: '#4cc9f0',
    前端开发: '#7b61ff',
    后端架构: '#38d39f',
    数据库: '#f4b740',
    网络安全: '#f0616f',
    产品设计: '#ff9f68'
  };

  const zhangState = {
    page: 1,
    category: '',
    keyword: '',
    total: 0,
    totalPage: 1,
    categories: [],
    loading: false
  };

  const zhangEl = {
    total: document.getElementById('zhangStatTotal'),
    category: document.getElementById('zhangStatCategory'),
    page: document.getElementById('zhangStatPage'),
    updated: document.getElementById('zhangStatUpdated'),
    search: document.getElementById('zhangNewsSearch'),
    filters: document.getElementById('zhangNewsFilters'),
    featured: document.getElementById('zhangNewsFeatured'),
    list: document.getElementById('zhangNewsList'),
    pager: document.getElementById('zhangNewsPager')
  };

  zhangBindEvents();
  zhangLoadNews();

  function zhangBindEvents() {
    let zhangTimer = null;
    zhangEl.search.addEventListener('input', function () {
      clearTimeout(zhangTimer);
      zhangTimer = setTimeout(function () {
        zhangState.keyword = zhangEl.search.value.trim();
        zhangState.page = 1;
        zhangLoadNews();
      }, 350);
    });

    zhangEl.search.addEventListener('keydown', function (zhangEvent) {
      if (zhangEvent.key === 'Enter') {
        clearTimeout(zhangTimer);
        zhangState.keyword = zhangEl.search.value.trim();
        zhangState.page = 1;
        zhangLoadNews();
      }
    });

    zhangEl.filters.addEventListener('click', function (zhangEvent) {
      const zhangBtn = zhangEvent.target.closest('.zhang_news_chip');
      if (!zhangBtn) {
        return;
      }
      zhangState.category = zhangBtn.dataset.category || '';
      zhangState.page = 1;
      zhangLoadNews();
    });

    zhangEl.pager.addEventListener('click', function (zhangEvent) {
      const zhangBtn = zhangEvent.target.closest('.zhang_news_page_btn');
      if (!zhangBtn || zhangBtn.disabled) {
        return;
      }
      const zhangPage = Number(zhangBtn.dataset.page);
      if (!zhangPage || zhangPage === zhangState.page) {
        return;
      }
      zhangState.page = zhangPage;
      zhangLoadNews();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /**
   * 请求接口并渲染
   */
  async function zhangLoadNews() {
    if (zhangState.loading) {
      return;
    }
    zhangState.loading = true;
    zhangShowSkeleton();

    const zhangParams = new URLSearchParams({
      page: String(zhangState.page),
      pageSize: String(zhangPageSize)
    });
    if (zhangState.category) {
      zhangParams.set('category', zhangState.category);
    }
    if (zhangState.keyword) {
      zhangParams.set('keyword', zhangState.keyword);
    }
    const zhangUrl = zhangApiPath + '?' + zhangParams.toString();

    try {
      const zhangRes = await fetch(zhangUrl);
      const zhangJson = await zhangRes.json();
      console.log('[新闻列表] 接口 ' + zhangUrl + ' 返回数据：', zhangJson);

      if (zhangJson.code !== 0) {
        zhangShowError(zhangJson.msg || '接口返回失败');
        return;
      }

      const zhangData = zhangJson.data;
      zhangState.total = zhangData.zhangTotal;
      zhangState.totalPage = zhangData.zhangTotalPage;
      zhangState.categories = zhangData.zhangCategories || [];

      zhangRenderStats(zhangData.zhangList || []);
      zhangRenderFilters();
      zhangRenderContent(zhangData.zhangList || []);
      zhangRenderPager();
    } catch (zhangErr) {
      console.error('[新闻列表] 请求失败：', zhangErr);
      zhangShowError('请求后端接口失败，请确认 8528 服务已启动');
    } finally {
      zhangState.loading = false;
    }
  }

  function zhangRenderStats(zhangList) {
    zhangEl.total.textContent = zhangState.total;
    zhangEl.category.textContent = zhangState.categories.length;
    zhangEl.page.textContent = zhangState.page + ' / ' + zhangState.totalPage;

    const zhangTimes = zhangList
      .map(function (zhangItem) {
        return new Date(zhangItem.zhangNewsPublishTime).getTime();
      })
      .filter(function (zhangTime) {
        return !Number.isNaN(zhangTime);
      });
    zhangEl.updated.textContent = zhangTimes.length
      ? zhangFormatDate(Math.max.apply(null, zhangTimes), true)
      : '—';
  }

  function zhangRenderFilters() {
    zhangEl.filters.innerHTML = '';
    zhangEl.filters.hidden = !zhangState.categories.length;
    zhangEl.filters.appendChild(zhangCreateChip('全部', '', zhangState.category === ''));
    zhangState.categories.forEach(function (zhangCategory) {
      zhangEl.filters.appendChild(
        zhangCreateChip(zhangCategory, zhangCategory, zhangState.category === zhangCategory)
      );
    });
  }

  function zhangCreateChip(zhangLabel, zhangValue, zhangActive) {
    const zhangBtn = document.createElement('button');
    zhangBtn.type = 'button';
    zhangBtn.className = 'zhang_news_chip' + (zhangActive ? ' zhang_news_chip_active' : '');
    zhangBtn.dataset.category = zhangValue;
    zhangBtn.textContent = zhangLabel;
    return zhangBtn;
  }

  function zhangRenderContent(zhangList) {
    zhangEl.list.innerHTML = '';
    zhangEl.featured.hidden = true;
    zhangEl.featured.innerHTML = '';

    if (!zhangList.length) {
      zhangEl.list.appendChild(
        zhangCreateEmpty('没有匹配的新闻', '换个关键词或分类试试', false)
      );
      return;
    }

    let zhangRest = zhangList;
    if (zhangState.page === 1 && zhangList[0].zhangNewsIsTop) {
      zhangRenderFeatured(zhangList[0]);
      zhangRest = zhangList.slice(1);
    }

    const zhangOffset = (zhangState.page - 1) * zhangPageSize;
    zhangRest.forEach(function (zhangItem, zhangIndex) {
      zhangEl.list.appendChild(zhangCreateCard(zhangItem, zhangOffset + zhangIndex + 1));
    });
  }

  function zhangRenderFeatured(zhangItem) {
    const zhangWrap = document.createElement('article');
    zhangWrap.style.setProperty('--zhang_news_accent', zhangGetAccent(zhangItem.zhangNewsCategory));

    const zhangNo = document.createElement('div');
    zhangNo.className = 'zhang_news_featured_no';
    const zhangLabel = document.createElement('span');
    zhangLabel.className = 'zhang_news_featured_label';
    zhangLabel.textContent = 'TOP STORY';
    const zhangNum = document.createElement('span');
    zhangNum.textContent = '01';
    zhangNo.appendChild(zhangLabel);
    zhangNo.appendChild(zhangNum);

    const zhangBody = document.createElement('div');
    zhangBody.className = 'zhang_news_featured_body';

    const zhangHead = document.createElement('div');
    zhangHead.className = 'zhang_news_card_head';
    const zhangTag = document.createElement('span');
    zhangTag.className = 'zhang_news_tag';
    zhangTag.textContent = zhangItem.zhangNewsCategory;
    zhangHead.appendChild(zhangTag);

    const zhangTitle = document.createElement('h2');
    zhangTitle.className = 'zhang_news_featured_title';
    zhangTitle.textContent = zhangItem.zhangNewsTitle;

    const zhangSummary = document.createElement('p');
    zhangSummary.className = 'zhang_news_featured_summary';
    zhangSummary.textContent = zhangItem.zhangNewsSummary;

    zhangBody.appendChild(zhangHead);
    zhangBody.appendChild(zhangTitle);
    zhangBody.appendChild(zhangSummary);
    zhangBody.appendChild(zhangCreateMeta(zhangItem));

    zhangWrap.appendChild(zhangNo);
    zhangWrap.appendChild(zhangBody);
    zhangEl.featured.appendChild(zhangWrap);
    zhangEl.featured.hidden = false;
  }

  function zhangCreateCard(zhangItem, zhangIndex) {
    const zhangCard = document.createElement('article');
    zhangCard.className = 'zhang_news_card';
    zhangCard.style.setProperty('--zhang_news_accent', zhangGetAccent(zhangItem.zhangNewsCategory));
    zhangCard.dataset.index = String(zhangIndex).padStart(2, '0');

    const zhangHead = document.createElement('div');
    zhangHead.className = 'zhang_news_card_head';

    const zhangTag = document.createElement('span');
    zhangTag.className = 'zhang_news_tag';
    zhangTag.textContent = zhangItem.zhangNewsCategory;
    zhangHead.appendChild(zhangTag);

    if (zhangItem.zhangNewsIsTop) {
      const zhangTop = document.createElement('span');
      zhangTop.className = 'zhang_news_top_flag';
      zhangTop.textContent = '置顶';
      zhangHead.appendChild(zhangTop);
    }

    const zhangTitle = document.createElement('h3');
    zhangTitle.className = 'zhang_news_title';
    zhangTitle.textContent = zhangItem.zhangNewsTitle;

    const zhangSummary = document.createElement('p');
    zhangSummary.className = 'zhang_news_summary';
    zhangSummary.textContent = zhangItem.zhangNewsSummary;

    zhangCard.appendChild(zhangHead);
    zhangCard.appendChild(zhangTitle);
    zhangCard.appendChild(zhangSummary);
    zhangCard.appendChild(zhangCreateMeta(zhangItem));
    return zhangCard;
  }

  function zhangCreateMeta(zhangItem) {
    const zhangMeta = document.createElement('div');
    zhangMeta.className = 'zhang_news_card_meta';

    [zhangItem.zhangNewsSource, zhangItem.zhangNewsAuthor, zhangFormatDate(zhangItem.zhangNewsPublishTime), zhangFormatViews(zhangItem.zhangNewsViewCount)].forEach(
      function (zhangText) {
        if (!zhangText) {
          return;
        }
        const zhangSpan = document.createElement('span');
        zhangSpan.textContent = zhangText;
        zhangMeta.appendChild(zhangSpan);
      }
    );
    return zhangMeta;
  }

  function zhangRenderPager() {
    zhangEl.pager.innerHTML = '';
    if (zhangState.totalPage <= 1) {
      return;
    }

    zhangEl.pager.appendChild(zhangCreatePageBtn('上一页', zhangState.page - 1, zhangState.page === 1));

    zhangGetPageNumbers(zhangState.page, zhangState.totalPage).forEach(function (zhangPage) {
      if (zhangPage === '...') {
        const zhangGap = document.createElement('span');
        zhangGap.className = 'zhang_news_page_gap';
        zhangGap.textContent = '…';
        zhangEl.pager.appendChild(zhangGap);
        return;
      }
      const zhangBtn = zhangCreatePageBtn(String(zhangPage), zhangPage, false);
      if (zhangPage === zhangState.page) {
        zhangBtn.classList.add('zhang_news_page_active');
      }
      zhangEl.pager.appendChild(zhangBtn);
    });

    zhangEl.pager.appendChild(
      zhangCreatePageBtn('下一页', zhangState.page + 1, zhangState.page === zhangState.totalPage)
    );
  }

  function zhangCreatePageBtn(zhangLabel, zhangPage, zhangDisabled) {
    const zhangBtn = document.createElement('button');
    zhangBtn.type = 'button';
    zhangBtn.className = 'zhang_news_page_btn';
    zhangBtn.dataset.page = zhangPage;
    zhangBtn.textContent = zhangLabel;
    zhangBtn.disabled = zhangDisabled;
    return zhangBtn;
  }

  function zhangGetPageNumbers(zhangCurrent, zhangTotal) {
    if (zhangTotal <= 7) {
      return Array.from({ length: zhangTotal }, function (zhangV, zhangI) {
        return zhangI + 1;
      });
    }
    const zhangPages = [1];
    const zhangStart = Math.max(2, zhangCurrent - 1);
    const zhangEnd = Math.min(zhangTotal - 1, zhangCurrent + 1);
    if (zhangStart > 2) {
      zhangPages.push('...');
    }
    for (let zhangI = zhangStart; zhangI <= zhangEnd; zhangI++) {
      zhangPages.push(zhangI);
    }
    if (zhangEnd < zhangTotal - 1) {
      zhangPages.push('...');
    }
    zhangPages.push(zhangTotal);
    return zhangPages;
  }

  function zhangShowSkeleton() {
    zhangEl.featured.hidden = true;
    zhangEl.featured.innerHTML = '';
    zhangEl.pager.innerHTML = '';
    zhangEl.list.innerHTML = '';
    for (let zhangI = 0; zhangI < zhangPageSize; zhangI++) {
      const zhangItem = document.createElement('div');
      zhangItem.className = 'zhang_news_skeleton';
      zhangEl.list.appendChild(zhangItem);
    }
  }

  function zhangShowError(zhangMessage) {
    zhangEl.featured.hidden = true;
    zhangEl.featured.innerHTML = '';
    zhangEl.list.innerHTML = '';
    zhangEl.pager.innerHTML = '';
    zhangEl.total.textContent = '0';
    const zhangBox = zhangCreateEmpty('加载失败', zhangMessage, true);
    const zhangRetry = document.createElement('button');
    zhangRetry.type = 'button';
    zhangRetry.className = 'zhang_news_chip zhang_news_chip_active';
    zhangRetry.textContent = '重新加载';
    zhangRetry.addEventListener('click', zhangLoadNews);
    zhangBox.appendChild(zhangRetry);
    zhangEl.list.appendChild(zhangBox);
  }

  function zhangCreateEmpty(zhangTitle, zhangDesc, zhangIsError) {
    const zhangBox = document.createElement('div');
    zhangBox.className = 'zhang_news_empty' + (zhangIsError ? ' zhang_news_empty_error' : '');
    const zhangStrong = document.createElement('strong');
    zhangStrong.textContent = zhangTitle;
    const zhangText = document.createElement('p');
    zhangText.style.margin = '0';
    zhangText.textContent = zhangDesc;
    zhangBox.appendChild(zhangStrong);
    zhangBox.appendChild(zhangText);
    return zhangBox;
  }

  function zhangGetAccent(zhangCategory) {
    return zhangAccentMap[zhangCategory] || '#4cc9f0';
  }

  function zhangFormatDate(zhangValue, zhangWithYear) {
    if (!zhangValue) {
      return '';
    }
    const zhangDate = new Date(zhangValue);
    if (Number.isNaN(zhangDate.getTime())) {
      return String(zhangValue);
    }
    const zhangPad = function (zhangNum) {
      return String(zhangNum).padStart(2, '0');
    };
    const zhangMonthDay = zhangPad(zhangDate.getMonth() + 1) + '-' + zhangPad(zhangDate.getDate());
    return zhangWithYear ? zhangDate.getFullYear() + '-' + zhangMonthDay : zhangMonthDay;
  }

  function zhangFormatViews(zhangCount) {
    const zhangNum = Number(zhangCount);
    if (!zhangNum && zhangNum !== 0) {
      return '';
    }
    if (zhangNum >= 10000) {
      return (zhangNum / 10000).toFixed(1) + ' 万阅读';
    }
    return zhangNum + ' 阅读';
  }
})();
