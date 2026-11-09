/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 首页脚本：渲染页面导航卡片 + 检测后端服务状态
 */
(function zhangInitMain() {
  // 已完成的 HTML 页面清单：新建页面后在此追加一条记录
  const zhangPageList = [
    {
      zhangName: '首页',
      zhangPath: 'index.html',
      zhangDesc: '项目入口，汇总所有已完成页面'
    },
    {
      zhangName: '数据库连接测试',
      zhangPath: 'database.html',
      zhangDesc: '输入用户名与密码，测试 MySQL 连接'
    }
  ];

  const zhangNavGrid = document.getElementById('zhangNavGrid');
  const zhangNavCount = document.getElementById('zhangNavCount');
  const zhangStatusEl = document.getElementById('zhangStatus');

  zhangRenderNav();
  zhangFetchHealth();

  function zhangRenderNav() {
    zhangNavCount.textContent = '共 ' + zhangPageList.length + ' 个页面';

    if (zhangPageList.length === 0) {
      const zhangEmpty = document.createElement('div');
      zhangEmpty.className = 'zhang_nav_empty';
      zhangEmpty.textContent = '暂无页面';
      zhangNavGrid.appendChild(zhangEmpty);
      return;
    }

    zhangPageList.forEach((zhangPage, zhangIndex) => {
      const zhangCard = document.createElement('a');
      zhangCard.className = 'zhang_nav_card';
      zhangCard.href = zhangPage.zhangPath;

      const zhangIndexEl = document.createElement('span');
      zhangIndexEl.className = 'zhang_nav_index';
      zhangIndexEl.textContent = String(zhangIndex + 1).padStart(2, '0');

      const zhangNameEl = document.createElement('h3');
      zhangNameEl.className = 'zhang_nav_name';
      zhangNameEl.textContent = zhangPage.zhangName;

      const zhangPathEl = document.createElement('p');
      zhangPathEl.className = 'zhang_nav_path';
      zhangPathEl.textContent = zhangPage.zhangDesc + ' · ' + zhangPage.zhangPath;

      zhangCard.appendChild(zhangIndexEl);
      zhangCard.appendChild(zhangNameEl);
      zhangCard.appendChild(zhangPathEl);
      zhangNavGrid.appendChild(zhangCard);
    });
  }

  async function zhangFetchHealth() {
    try {
      const zhangRes = await fetch('/api/health');
      const zhangJson = await zhangRes.json();
      console.log('[健康检查] 返回数据：', zhangJson);

      if (zhangJson.code === 0) {
        zhangStatusEl.textContent = '后端服务正常 · 数据库已连接';
        zhangStatusEl.className = 'zhang_footer_status zhang_status_success';
      } else {
        zhangStatusEl.textContent = '后端服务正常 · ' + zhangJson.msg;
        zhangStatusEl.className = 'zhang_footer_status zhang_status_error';
      }
    } catch (zhangErr) {
      console.error('[健康检查] 请求失败：', zhangErr);
      zhangStatusEl.textContent = '后端服务未连接，请查看控制台';
      zhangStatusEl.className = 'zhang_footer_status zhang_status_error';
    }
  }
})();
