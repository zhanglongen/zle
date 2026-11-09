/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接测试页脚本
 */
(function zhangInitDatabase() {
  const zhangForm = document.getElementById('zhangDbForm');
  const zhangUserInput = document.getElementById('zhangDbUser');
  const zhangPasswordInput = document.getElementById('zhangDbPassword');
  const zhangSubmitBtn = document.getElementById('zhangDbSubmit');
  const zhangResultEl = document.getElementById('zhangDbResult');
  const zhangResultTitleEl = document.getElementById('zhangDbResultTitle');
  const zhangResultBodyEl = document.getElementById('zhangDbResultBody');

  zhangForm.addEventListener('submit', zhangHandleSubmit);

  async function zhangHandleSubmit(zhangEvent) {
    zhangEvent.preventDefault();

    const zhangUser = zhangUserInput.value.trim();
    const zhangPassword = zhangPasswordInput.value;

    if (!zhangUser) {
      zhangShowResult('error', '用户名不能为空', '请填写数据库用户名后再测试。');
      return;
    }

    zhangShowResult('loading', '正在连接……', '正在请求后端测试数据库连接，请稍候。');
    zhangSubmitBtn.disabled = true;
    zhangSubmitBtn.textContent = '连接中……';

    try {
      const zhangRes = await fetch('/api/database/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ zhangUser: zhangUser, zhangPassword: zhangPassword })
      });
      const zhangJson = await zhangRes.json();
      console.log('[数据库测试] 返回数据：', zhangJson);

      if (zhangJson.code === 0) {
        zhangShowSuccess(zhangJson);
      } else {
        zhangShowResult('error', '连接失败', zhangJson.msg + '（错误码 ' + zhangJson.code + '）');
      }
    } catch (zhangErr) {
      console.error('[数据库测试] 请求失败：', zhangErr);
      zhangShowResult('error', '请求失败', '无法连接后端服务，请确认服务已在 8418 端口启动。');
    } finally {
      zhangSubmitBtn.disabled = false;
      zhangSubmitBtn.textContent = '测试连接';
    }
  }

  function zhangShowSuccess(zhangJson) {
    const zhangData = zhangJson.data || {};

    zhangSetPanelStyle('success', '连接成功', '');
    zhangResultTitleEl.textContent = '数据库连接成功';
    zhangResultBodyEl.innerHTML = '';

    const zhangRows = [
      ['主机', zhangData.zhangHost],
      ['用户名', zhangData.zhangUser],
      ['MySQL 版本', zhangData.zhangVersion],
      ['数据库数量', zhangData.zhangDatabaseCount],
      ['数据库列表', (zhangData.zhangDatabases || []).join('、')]
    ];

    zhangRows.forEach((zhangRow) => {
      zhangResultBodyEl.appendChild(zhangCreateKv(zhangRow[0], zhangRow[1]));
    });
  }

  function zhangShowResult(zhangType, zhangTitle, zhangMessage) {
    zhangSetPanelStyle(zhangType, zhangTitle, '');
    zhangResultBodyEl.textContent = zhangMessage;
  }

  function zhangSetPanelStyle(zhangType, zhangTitle, zhangMessage) {
    zhangResultEl.className = 'zhang_db_result zhang_db_result_' + zhangType;
    zhangResultTitleEl.textContent = zhangTitle + (zhangMessage ? '：' + zhangMessage : '');

    if (zhangType !== 'success') {
      zhangResultBodyEl.textContent = '';
    }
  }

  function zhangCreateKv(zhangKey, zhangValue) {
    const zhangRowEl = document.createElement('div');
    zhangRowEl.className = 'zhang_db_kv';

    const zhangKeyEl = document.createElement('span');
    zhangKeyEl.className = 'zhang_db_kv_key';
    zhangKeyEl.textContent = zhangKey;

    const zhangValueEl = document.createElement('span');
    zhangValueEl.className = 'zhang_db_kv_value';
    zhangValueEl.textContent = zhangValue === undefined || zhangValue === null || zhangValue === '' ? '—' : String(zhangValue);

    zhangRowEl.appendChild(zhangKeyEl);
    zhangRowEl.appendChild(zhangValueEl);
    return zhangRowEl;
  }
})();
