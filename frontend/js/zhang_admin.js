/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理脚本：管理员守卫 + 概览 + 新闻 CRUD + 用户状态管理
 */
(function zhangInitAdmin() {
  const ZHANG_TOKEN_KEY = 'zhang_auth_token';
  const ZHANG_USER_KEY = 'zhang_auth_user';

  const zhangState = {
    zhangView: 'overview',
    zhangNews: { zhangPage: 1, zhangPageSize: 10, zhangKeyword: '', zhangTotal: 0, zhangList: [] },
    zhangUsers: { zhangPage: 1, zhangPageSize: 10, zhangKeyword: '', zhangTotal: 0, zhangList: [] }
  };

  const zhangEl = {
    layout: document.getElementById('zhangAdminLayout'),
    blocked: document.getElementById('zhangAdminBlocked'),
    blockedTip: document.getElementById('zhangAdminBlockedTip'),
    title: document.getElementById('zhangAdminTitle'),
    sub: document.getElementById('zhangAdminSub'),
    userName: document.getElementById('zhangAdminUserName'),
    logout: document.getElementById('zhangAdminLogout'),
    toast: document.getElementById('zhangAdminToast'),
    statUsers: document.getElementById('zhangStatUsers'),
    statDisabled: document.getElementById('zhangStatDisabled'),
    statAdmins: document.getElementById('zhangStatAdmins'),
    statNews: document.getElementById('zhangStatNews'),
    newsTbody: document.getElementById('zhangNewsTbody'),
    newsKeyword: document.getElementById('zhangNewsKeyword'),
    newsSearchBtn: document.getElementById('zhangNewsSearchBtn'),
    newsResetBtn: document.getElementById('zhangNewsResetBtn'),
    newsCreateBtn: document.getElementById('zhangNewsCreateBtn'),
    newsPrev: document.getElementById('zhangNewsPrev'),
    newsNext: document.getElementById('zhangNewsNext'),
    newsPageInfo: document.getElementById('zhangNewsPageInfo'),
    userTbody: document.getElementById('zhangUserTbody'),
    userKeyword: document.getElementById('zhangUserKeyword'),
    userSearchBtn: document.getElementById('zhangUserSearchBtn'),
    userResetBtn: document.getElementById('zhangUserResetBtn'),
    userPrev: document.getElementById('zhangUserPrev'),
    userNext: document.getElementById('zhangUserNext'),
    userPageInfo: document.getElementById('zhangUserPageInfo'),
    modal: document.getElementById('zhangNewsModal'),
    modalTitle: document.getElementById('zhangNewsModalTitle'),
    modalClose: document.getElementById('zhangNewsModalClose'),
    form: document.getElementById('zhangNewsForm'),
    formId: document.getElementById('zhangNewsId'),
    formTitle: document.getElementById('zhangNewsTitleInput'),
    formSummary: document.getElementById('zhangNewsSummaryInput'),
    formContent: document.getElementById('zhangNewsContentInput'),
    formCategory: document.getElementById('zhangNewsCategoryInput'),
    formSource: document.getElementById('zhangNewsSourceInput'),
    formAuthor: document.getElementById('zhangNewsAuthorInput'),
    formTime: document.getElementById('zhangNewsTimeInput'),
    formView: document.getElementById('zhangNewsViewInput'),
    formTop: document.getElementById('zhangNewsTopInput'),
    formSubmit: document.getElementById('zhangNewsSubmitBtn'),
    formCancel: document.getElementById('zhangNewsCancelBtn')
  };

  /* ---------- 工具 ---------- */
  function zhangGetToken() {
    return localStorage.getItem(ZHANG_TOKEN_KEY) || '';
  }

  function zhangEscape(zhangText) {
    return String(zhangText == null ? '' : zhangText)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function zhangFormatTime(zhangValue) {
    if (!zhangValue) {
      return '-';
    }
    const zhangDate = new Date(zhangValue);
    if (Number.isNaN(zhangDate.getTime())) {
      return '-';
    }
    const zhangPad = (zhangN) => String(zhangN).padStart(2, '0');
    return zhangDate.getFullYear() + '-' + zhangPad(zhangDate.getMonth() + 1) + '-' +
      zhangPad(zhangDate.getDate()) + ' ' + zhangPad(zhangDate.getHours()) + ':' +
      zhangPad(zhangDate.getMinutes());
  }

  function zhangFormatInput(zhangValue) {
    if (!zhangValue) {
      return '';
    }
    const zhangDate = new Date(zhangValue);
    if (Number.isNaN(zhangDate.getTime())) {
      return '';
    }
    const zhangPad = (zhangN) => String(zhangN).padStart(2, '0');
    return zhangDate.getFullYear() + '-' + zhangPad(zhangDate.getMonth() + 1) + '-' +
      zhangPad(zhangDate.getDate()) + 'T' + zhangPad(zhangDate.getHours()) + ':' +
      zhangPad(zhangDate.getMinutes());
  }

  function zhangToast(zhangText, zhangOk) {
    if (!zhangEl.toast) {
      return;
    }
    zhangEl.toast.textContent = zhangText;
    zhangEl.toast.className = 'zhang_admin_toast zhang_show' + (zhangOk ? '' : ' zhang_err');
    clearTimeout(zhangEl.toast._timer);
    zhangEl.toast._timer = setTimeout(function () {
      zhangEl.toast.classList.remove('zhang_show');
    }, 2600);
  }

  async function zhangApi(zhangPath, zhangOptions) {
    const zhangOpt = zhangOptions || {};
    const zhangRes = await fetch(zhangPath, {
      method: zhangOpt.method || 'GET',
      headers: Object.assign(
        { 'Content-Type': 'application/json', Authorization: 'Bearer ' + zhangGetToken() },
        zhangOpt.headers || {}
      ),
      body: zhangOpt.body
    });
    const zhangJson = await zhangRes.json();
    console.log('[admin]', zhangOpt.method || 'GET', zhangPath, zhangJson);
    return zhangJson;
  }

  /* ---------- 守卫 ---------- */
  function zhangShowBlocked(zhangTip) {
    if (zhangEl.blockedTip) {
      zhangEl.blockedTip.textContent = zhangTip;
    }
    if (zhangEl.blocked) {
      zhangEl.blocked.hidden = false;
    }
    if (zhangEl.layout) {
      zhangEl.layout.hidden = true;
    }
  }

  async function zhangGuard() {
    if (!zhangGetToken()) {
      zhangShowBlocked('当前未登录，请先使用管理员账号登录。');
      return false;
    }
    try {
      const zhangJson = await zhangApi('/api/auth/me');
      if (zhangJson.code === 401) {
        zhangShowBlocked('登录已过期，请重新登录管理员账号。');
        return false;
      }
      if (zhangJson.code !== 0 || !zhangJson.data || Number(zhangJson.data.zhangUser.zhangRole) !== 9) {
        zhangShowBlocked('当前账号不是管理员，无法进入后台管理。');
        return false;
      }
      if (zhangEl.userName) {
        zhangEl.userName.textContent =
          zhangJson.data.zhangUser.zhangNickname || zhangJson.data.zhangUser.zhangUsername;
      }
      if (zhangEl.layout) {
        zhangEl.layout.hidden = false;
      }
      if (zhangEl.blocked) {
        zhangEl.blocked.hidden = true;
      }
      return true;
    } catch (zhangErr) {
      console.error('[admin] 守卫校验失败', zhangErr);
      zhangShowBlocked('登录状态校验失败，请重新登录。');
      return false;
    }
  }

  /* ---------- 视图切换 ---------- */
  const ZHANG_VIEW_META = {
    overview: ['概览', '数据总览与快捷入口'],
    news: ['新闻管理', '新增、编辑、删除 Supabase 中的科技新闻'],
    users: ['用户管理', '查看用户并启用 / 禁用账号']
  };

  function zhangSwitchView(zhangView) {
    zhangState.zhangView = zhangView;
    document.querySelectorAll('.zhang_admin_nav_item').forEach(function (zhangBtn) {
      zhangBtn.classList.toggle('zhang_active', zhangBtn.dataset.view === zhangView);
    });
    document.querySelectorAll('.zhang_admin_view').forEach(function (zhangSection) {
      zhangSection.classList.toggle('zhang_admin_view_active', zhangSection.id === 'zhangView' +
        zhangView.charAt(0).toUpperCase() + zhangView.slice(1));
    });
    if (zhangEl.title && ZHANG_VIEW_META[zhangView]) {
      zhangEl.title.textContent = ZHANG_VIEW_META[zhangView][0];
      zhangEl.sub.textContent = ZHANG_VIEW_META[zhangView][1];
    }
    if (zhangView === 'news') {
      zhangLoadNews();
    } else if (zhangView === 'users') {
      zhangLoadUsers();
    } else {
      zhangLoadOverview();
    }
  }

  /* ---------- 概览 ---------- */
  async function zhangLoadOverview() {
    try {
      const zhangJson = await zhangApi('/api/admin/overview');
      if (zhangJson.code !== 0) {
        zhangToast(zhangJson.msg, false);
        return;
      }
      zhangEl.statUsers.textContent = zhangJson.data.zhangUserTotal;
      zhangEl.statDisabled.textContent = zhangJson.data.zhangUserDisabled;
      zhangEl.statAdmins.textContent = zhangJson.data.zhangAdminCount;
      zhangEl.statNews.textContent = zhangJson.data.zhangNewsTotal;
    } catch (zhangErr) {
      console.error('[admin] 概览加载失败', zhangErr);
      zhangToast('概览加载失败', false);
    }
  }

  /* ---------- 新闻列表 ---------- */
  async function zhangLoadNews() {
    const zhangNews = zhangState.zhangNews;
    try {
      const zhangJson = await zhangApi(
        '/api/admin/news?page=' + zhangNews.zhangPage + '&pageSize=' + zhangNews.zhangPageSize +
        '&keyword=' + encodeURIComponent(zhangNews.zhangKeyword)
      );
      if (zhangJson.code !== 0) {
        zhangToast(zhangJson.msg, false);
        return;
      }
      zhangNews.zhangList = zhangJson.data.zhangList;
      zhangNews.zhangTotal = zhangJson.data.zhangTotal;
      zhangRenderNews();
    } catch (zhangErr) {
      console.error('[admin] 新闻加载失败', zhangErr);
      zhangToast('新闻加载失败', false);
    }
  }

  function zhangRenderNews() {
    const zhangNews = zhangState.zhangNews;
    if (!zhangEl.newsTbody) {
      return;
    }
    if (!zhangNews.zhangList.length) {
      zhangEl.newsTbody.innerHTML =
        '<tr><td colspan="6" class="zhang_admin_cell_empty">暂无新闻数据</td></tr>';
    } else {
      zhangEl.newsTbody.innerHTML = zhangNews.zhangList.map(function (zhangItem) {
        return '<tr>' +
          '<td class="zhang_admin_cell_title" title="' + zhangEscape(zhangItem.zhang_news_title) + '">' +
            zhangEscape(zhangItem.zhang_news_title) + '</td>' +
          '<td><span class="zhang_admin_tag">' + zhangEscape(zhangItem.zhang_news_category) + '</span></td>' +
          '<td>' + (zhangItem.zhang_news_is_top ? '置顶' : '-') + '</td>' +
          '<td>' + zhangFormatTime(zhangItem.zhang_news_publish_time) + '</td>' +
          '<td>' + zhangEscape(zhangItem.zhang_news_view_count) + '</td>' +
          '<td class="zhang_admin_col_action"><span class="zhang_admin_row_actions">' +
            '<button class="zhang_admin_btn zhang_admin_btn_small" type="button" data-news-edit="' +
              zhangEscape(zhangItem.zhang_news_id) + '">编辑</button>' +
            '<button class="zhang_admin_btn zhang_admin_btn_small zhang_admin_btn_danger" type="button" data-news-del="' +
              zhangEscape(zhangItem.zhang_news_id) + '">删除</button>' +
          '</span></td>' +
        '</tr>';
      }).join('');
    }

    const zhangTotalPages = Math.max(1, Math.ceil(zhangNews.zhangTotal / zhangNews.zhangPageSize));
    zhangEl.newsPageInfo.textContent =
      '共 ' + zhangNews.zhangTotal + ' 条 · 第 ' + zhangNews.zhangPage + ' / ' + zhangTotalPages + ' 页';
    zhangEl.newsPrev.disabled = zhangNews.zhangPage <= 1;
    zhangEl.newsNext.disabled = zhangNews.zhangPage >= zhangTotalPages;
  }

  /* ---------- 新闻弹窗 ---------- */
  function zhangOpenNewsModal(zhangItem) {
    if (!zhangEl.modal) {
      return;
    }
    zhangEl.modalTitle.textContent = zhangItem ? '编辑新闻' : '新增新闻';
    zhangEl.formId.value = zhangItem ? zhangItem.zhang_news_id : '';
    zhangEl.formTitle.value = zhangItem ? zhangItem.zhang_news_title : '';
    zhangEl.formSummary.value = zhangItem ? zhangItem.zhang_news_summary : '';
    zhangEl.formContent.value = zhangItem ? zhangItem.zhang_news_content : '';
    zhangEl.formCategory.value = zhangItem ? zhangItem.zhang_news_category : '';
    zhangEl.formSource.value = zhangItem ? zhangItem.zhang_news_source : '';
    zhangEl.formAuthor.value = zhangItem ? zhangItem.zhang_news_author : '';
    zhangEl.formTime.value = zhangFormatInput(zhangItem ? zhangItem.zhang_news_publish_time : new Date());
    zhangEl.formView.value = zhangItem ? zhangItem.zhang_news_view_count : 0;
    zhangEl.formTop.checked = Boolean(zhangItem && zhangItem.zhang_news_is_top);
    zhangEl.modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function zhangCloseNewsModal() {
    if (!zhangEl.modal) {
      return;
    }
    zhangEl.modal.hidden = true;
    document.body.style.overflow = '';
  }

  async function zhangSubmitNews(zhangEvent) {
    zhangEvent.preventDefault();
    const zhangId = zhangEl.formId.value;
    const zhangPayload = {
      zhangNewsTitle: zhangEl.formTitle.value.trim(),
      zhangNewsSummary: zhangEl.formSummary.value.trim(),
      zhangNewsContent: zhangEl.formContent.value.trim(),
      zhangNewsCategory: zhangEl.formCategory.value.trim(),
      zhangNewsSource: zhangEl.formSource.value.trim(),
      zhangNewsAuthor: zhangEl.formAuthor.value.trim(),
      zhangNewsPublishTime: zhangEl.formTime.value || new Date().toISOString(),
      zhangNewsViewCount: Number(zhangEl.formView.value) || 0,
      zhangNewsIsTop: zhangEl.formTop.checked
    };

    zhangEl.formSubmit.disabled = true;
    try {
      const zhangJson = await zhangApi(
        zhangId ? '/api/admin/news/' + zhangId : '/api/admin/news',
        {
          method: zhangId ? 'PUT' : 'POST',
          body: JSON.stringify(zhangPayload)
        }
      );
      if (zhangJson.code !== 0) {
        zhangToast(zhangJson.msg, false);
        return;
      }
      zhangToast(zhangJson.msg, true);
      zhangCloseNewsModal();
      zhangLoadNews();
      zhangLoadOverview();
    } catch (zhangErr) {
      console.error('[admin] 保存新闻失败', zhangErr);
      zhangToast('保存失败，请检查后端服务', false);
    } finally {
      zhangEl.formSubmit.disabled = false;
    }
  }

  async function zhangDeleteNews(zhangId) {
    const zhangItem = zhangState.zhangNews.zhangList.find(function (zhangRow) {
      return zhangRow.zhang_news_id === zhangId;
    });
    if (!window.confirm('确认删除《' + (zhangItem ? zhangItem.zhang_news_title : '该新闻') + '》？删除后不可恢复。')) {
      return;
    }
    try {
      const zhangJson = await zhangApi('/api/admin/news/' + zhangId, { method: 'DELETE' });
      zhangToast(zhangJson.msg, zhangJson.code === 0);
      if (zhangJson.code === 0) {
        const zhangTotalPages = Math.max(
          1,
          Math.ceil((zhangState.zhangNews.zhangTotal - 1) / zhangState.zhangNews.zhangPageSize)
        );
        if (zhangState.zhangNews.zhangPage > zhangTotalPages) {
          zhangState.zhangNews.zhangPage = zhangTotalPages;
        }
        zhangLoadNews();
        zhangLoadOverview();
      }
    } catch (zhangErr) {
      console.error('[admin] 删除新闻失败', zhangErr);
      zhangToast('删除失败', false);
    }
  }

  /* ---------- 用户列表 ---------- */
  async function zhangLoadUsers() {
    const zhangUsers = zhangState.zhangUsers;
    try {
      const zhangJson = await zhangApi(
        '/api/admin/users?page=' + zhangUsers.zhangPage + '&pageSize=' + zhangUsers.zhangPageSize +
        '&keyword=' + encodeURIComponent(zhangUsers.zhangKeyword)
      );
      if (zhangJson.code !== 0) {
        zhangToast(zhangJson.msg, false);
        return;
      }
      zhangUsers.zhangList = zhangJson.data.zhangList;
      zhangUsers.zhangTotal = zhangJson.data.zhangTotal;
      zhangRenderUsers();
    } catch (zhangErr) {
      console.error('[admin] 用户加载失败', zhangErr);
      zhangToast('用户加载失败', false);
    }
  }

  function zhangRenderUsers() {
    const zhangUsers = zhangState.zhangUsers;
    if (!zhangEl.userTbody) {
      return;
    }
    if (!zhangUsers.zhangList.length) {
      zhangEl.userTbody.innerHTML =
        '<tr><td colspan="8" class="zhang_admin_cell_empty">暂无用户数据</td></tr>';
    } else {
      zhangEl.userTbody.innerHTML = zhangUsers.zhangList.map(function (zhangItem) {
        const zhangIsAdmin = Number(zhangItem.zhang_role) === 9;
        const zhangOn = Number(zhangItem.zhang_status) === 1;
        let zhangAction = '<span class="zhang_admin_tag">管理员</span>';
        if (!zhangIsAdmin) {
          zhangAction = zhangOn
            ? '<button class="zhang_admin_btn zhang_admin_btn_small zhang_admin_btn_danger" type="button" data-user-id="' +
                zhangItem.zhang_user_id + '" data-user-status="0">禁用</button>'
            : '<button class="zhang_admin_btn zhang_admin_btn_small zhang_admin_btn_ok" type="button" data-user-id="' +
                zhangItem.zhang_user_id + '" data-user-status="1">启用</button>';
        }
        return '<tr>' +
          '<td>' + zhangItem.zhang_user_id + '</td>' +
          '<td>' + zhangEscape(zhangItem.zhang_username) + (zhangIsAdmin ? ' <span class="zhang_admin_tag">管理员</span>' : '') + '</td>' +
          '<td>' + zhangEscape(zhangItem.zhang_nickname || '-') + '</td>' +
          '<td>' + zhangEscape(zhangItem.zhang_email || '-') + '</td>' +
          '<td><span class="zhang_admin_state ' + (zhangOn ? 'zhang_admin_state_on' : 'zhang_admin_state_off') + '">' +
            (zhangOn ? '正常' : '已禁用') + '</span></td>' +
          '<td>' + zhangFormatTime(zhangItem.zhang_create_time) + '</td>' +
          '<td>' + zhangFormatTime(zhangItem.zhang_last_login) + '</td>' +
          '<td class="zhang_admin_col_action">' + zhangAction + '</td>' +
        '</tr>';
      }).join('');
    }

    const zhangTotalPages = Math.max(1, Math.ceil(zhangUsers.zhangTotal / zhangUsers.zhangPageSize));
    zhangEl.userPageInfo.textContent =
      '共 ' + zhangUsers.zhangTotal + ' 条 · 第 ' + zhangUsers.zhangPage + ' / ' + zhangTotalPages + ' 页';
    zhangEl.userPrev.disabled = zhangUsers.zhangPage <= 1;
    zhangEl.userNext.disabled = zhangUsers.zhangPage >= zhangTotalPages;
  }

  async function zhangToggleUser(zhangUserId, zhangStatus) {
    const zhangTip = zhangStatus === 1 ? '确认启用该用户？' : '确认禁用该用户？禁用后该账号将无法登录。';
    if (!window.confirm(zhangTip)) {
      return;
    }
    try {
      const zhangJson = await zhangApi('/api/admin/users/' + zhangUserId + '/status', {
        method: 'PATCH',
        body: JSON.stringify({ zhangStatus: zhangStatus })
      });
      zhangToast(zhangJson.msg, zhangJson.code === 0);
      if (zhangJson.code === 0) {
        zhangLoadUsers();
        zhangLoadOverview();
      }
    } catch (zhangErr) {
      console.error('[admin] 修改用户状态失败', zhangErr);
      zhangToast('操作失败', false);
    }
  }

  /* ---------- 事件绑定 ---------- */
  function zhangBindEvents() {
    document.querySelectorAll('.zhang_admin_nav_item').forEach(function (zhangBtn) {
      zhangBtn.addEventListener('click', function () {
        zhangSwitchView(zhangBtn.dataset.view);
      });
    });

    document.querySelectorAll('[data-jump]').forEach(function (zhangBtn) {
      zhangBtn.addEventListener('click', function () {
        zhangSwitchView(zhangBtn.dataset.jump);
      });
    });

    zhangEl.logout.addEventListener('click', async function () {
      try {
        await zhangApi('/api/auth/logout', { method: 'POST', body: '{}' });
      } catch (zhangErr) {
        console.error('[admin] 登出请求失败', zhangErr);
      }
      localStorage.removeItem(ZHANG_TOKEN_KEY);
      localStorage.removeItem(ZHANG_USER_KEY);
      window.location.href = 'login.html';
    });

    /* 新闻 */
    zhangEl.newsSearchBtn.addEventListener('click', function () {
      zhangState.zhangNews.zhangKeyword = zhangEl.newsKeyword.value.trim();
      zhangState.zhangNews.zhangPage = 1;
      zhangLoadNews();
    });
    zhangEl.newsKeyword.addEventListener('keydown', function (zhangEvent) {
      if (zhangEvent.key === 'Enter') {
        zhangEl.newsSearchBtn.click();
      }
    });
    zhangEl.newsResetBtn.addEventListener('click', function () {
      zhangEl.newsKeyword.value = '';
      zhangState.zhangNews.zhangKeyword = '';
      zhangState.zhangNews.zhangPage = 1;
      zhangLoadNews();
    });
    zhangEl.newsPrev.addEventListener('click', function () {
      if (zhangState.zhangNews.zhangPage > 1) {
        zhangState.zhangNews.zhangPage -= 1;
        zhangLoadNews();
      }
    });
    zhangEl.newsNext.addEventListener('click', function () {
      zhangState.zhangNews.zhangPage += 1;
      zhangLoadNews();
    });
    zhangEl.newsCreateBtn.addEventListener('click', function () {
      zhangOpenNewsModal(null);
    });
    zhangEl.newsTbody.addEventListener('click', function (zhangEvent) {
      const zhangEditBtn = zhangEvent.target.closest('[data-news-edit]');
      if (zhangEditBtn) {
        const zhangItem = zhangState.zhangNews.zhangList.find(function (zhangRow) {
          return zhangRow.zhang_news_id === zhangEditBtn.dataset.newsEdit;
        });
        if (zhangItem) {
          zhangOpenNewsModal(zhangItem);
        }
        return;
      }
      const zhangDelBtn = zhangEvent.target.closest('[data-news-del]');
      if (zhangDelBtn) {
        zhangDeleteNews(zhangDelBtn.dataset.newsDel);
      }
    });

    zhangEl.modalClose.addEventListener('click', zhangCloseNewsModal);
    zhangEl.formCancel.addEventListener('click', zhangCloseNewsModal);
    zhangEl.modal.addEventListener('click', function (zhangEvent) {
      if (zhangEvent.target === zhangEl.modal) {
        zhangCloseNewsModal();
      }
    });
    zhangEl.form.addEventListener('submit', zhangSubmitNews);

    /* 用户 */
    zhangEl.userSearchBtn.addEventListener('click', function () {
      zhangState.zhangUsers.zhangKeyword = zhangEl.userKeyword.value.trim();
      zhangState.zhangUsers.zhangPage = 1;
      zhangLoadUsers();
    });
    zhangEl.userKeyword.addEventListener('keydown', function (zhangEvent) {
      if (zhangEvent.key === 'Enter') {
        zhangEl.userSearchBtn.click();
      }
    });
    zhangEl.userResetBtn.addEventListener('click', function () {
      zhangEl.userKeyword.value = '';
      zhangState.zhangUsers.zhangKeyword = '';
      zhangState.zhangUsers.zhangPage = 1;
      zhangLoadUsers();
    });
    zhangEl.userPrev.addEventListener('click', function () {
      if (zhangState.zhangUsers.zhangPage > 1) {
        zhangState.zhangUsers.zhangPage -= 1;
        zhangLoadUsers();
      }
    });
    zhangEl.userNext.addEventListener('click', function () {
      zhangState.zhangUsers.zhangPage += 1;
      zhangLoadUsers();
    });
    zhangEl.userTbody.addEventListener('click', function (zhangEvent) {
      const zhangBtn = zhangEvent.target.closest('[data-user-id]');
      if (zhangBtn) {
        zhangToggleUser(Number(zhangBtn.dataset.userId), Number(zhangBtn.dataset.userStatus));
      }
    });

    document.addEventListener('keydown', function (zhangEvent) {
      if (zhangEvent.key === 'Escape' && zhangEl.modal && !zhangEl.modal.hidden) {
        zhangCloseNewsModal();
      }
    });
  }

  /* ---------- 启动 ---------- */
  async function zhangStart() {
    const zhangOk = await zhangGuard();
    if (!zhangOk) {
      return;
    }
    zhangBindEvents();
    zhangLoadOverview();
  }

  zhangStart();
})();
