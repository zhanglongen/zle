/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 * 知识库客服页脚本：POST /api/knowledge/ask，展示回答与引用分片，控制台输出提问与响应
 */
(function zhangInitService() {
  const ZHANG_ASK_PATH = '/api/knowledge/ask';
  const ZHANG_FILES_PATH = '/api/knowledge/files';

  const zhangWindow = document.getElementById('zhangChatWindow');
  const zhangForm = document.getElementById('zhangChatForm');
  const zhangInput = document.getElementById('zhangChatInput');
  const zhangSendBtn = document.getElementById('zhangChatSend');
  const zhangResetBtn = document.getElementById('zhangChatReset');
  const zhangScopeSelect = document.getElementById('zhangScopeSelect');

  zhangForm.addEventListener('submit', zhangHandleSend);
  zhangResetBtn.addEventListener('click', zhangHandleReset);
  zhangInput.addEventListener('keydown', zhangHandleKey);

  zhangLoadScope();
  console.log('[知识库客服] 页面已就绪，问答接口 = ' + ZHANG_ASK_PATH);

  async function zhangLoadScope() {
    try {
      const zhangRes = await fetch(ZHANG_FILES_PATH);
      const zhangJson = await zhangRes.json();
      console.log('[知识库客服] 可检索文件：', zhangJson);

      if (zhangJson.code !== 0) return;

      (zhangJson.data.zhangList || []).forEach((zhangItem) => {
        const zhangOption = document.createElement('option');
        zhangOption.value = String(zhangItem.zhangFileId);
        zhangOption.textContent = zhangItem.zhangFileName + '（' + zhangItem.zhangFileChunkCount + ' 分片）';
        zhangScopeSelect.appendChild(zhangOption);
      });
    } catch (zhangErr) {
      console.error('[知识库客服] 获取文件列表失败：', zhangErr);
    }
  }

  async function zhangHandleSend(zhangEvent) {
    zhangEvent.preventDefault();
    const zhangQuestion = zhangInput.value.trim();
    if (!zhangQuestion) return;

    zhangAppendMessage('user', zhangQuestion);
    console.log('%c[知识库客服] 用户提问：', 'color:#4cc9f0', zhangQuestion);

    const zhangScope = zhangScopeSelect.value;
    const zhangPayload = {
      zhangQuestion: zhangQuestion,
      zhangFileIds: zhangScope ? [Number(zhangScope)] : []
    };
    console.log('[知识库客服] 发送给后端（含 LLM 上下文）：', zhangPayload);

    zhangInput.value = '';
    zhangSendBtn.disabled = true;
    const zhangLoading = zhangAppendLoading();

    try {
      const zhangRes = await fetch(ZHANG_ASK_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zhangPayload)
      });
      const zhangJson = await zhangRes.json();
      zhangRemove(zhangLoading);

      console.log('%c[知识库客服] 后端返回：', 'color:#7b61ff', zhangJson);

      if (zhangJson.code !== 0) {
        console.error('[知识库客服] 问答失败：', zhangJson);
        zhangAppendMessage('assistant', '回答失败：' + zhangJson.msg + '（code=' + zhangJson.code + '）');
        return;
      }

      const zhangData = zhangJson.data;
      console.log('[知识库客服] LLM 回复：', zhangData.zhangReply);
      console.log('[知识库客服] 命中的知识分片：', zhangData.zhangSources);
      console.log('[知识库客服] token 用量：', zhangData.zhangUsage);

      zhangAppendAnswer(zhangData.zhangReply, zhangData.zhangSources || []);
    } catch (zhangErr) {
      console.error('[知识库客服] 请求异常：', zhangErr);
      zhangRemove(zhangLoading);
      zhangAppendMessage('assistant', '请求异常，请确认后端服务已在 8528 端口启动。');
    } finally {
      zhangSendBtn.disabled = false;
      zhangInput.focus();
    }
  }

  function zhangHandleReset() {
    zhangWindow.innerHTML = '';
    const zhangTip = document.createElement('div');
    zhangTip.className = 'zhang_chat_msg zhang_chat_msg_system';
    zhangTip.innerHTML = '<div class="zhang_chat_msg_body">对话已清空，可以开始新的提问。</div>';
    zhangWindow.appendChild(zhangTip);
    console.log('[知识库客服] 对话已清空');
  }

  function zhangHandleKey(zhangEvent) {
    if (zhangEvent.key === 'Enter' && !zhangEvent.shiftKey) {
      zhangEvent.preventDefault();
      zhangForm.requestSubmit();
    }
  }

  function zhangAppendMessage(zhangRole, zhangContent) {
    const zhangWrap = document.createElement('div');
    zhangWrap.className = 'zhang_chat_msg zhang_chat_msg_' + zhangRole;
    const zhangBody = document.createElement('div');
    zhangBody.className = 'zhang_chat_msg_body';
    zhangBody.textContent = zhangContent;
    zhangWrap.appendChild(zhangBody);
    zhangWindow.appendChild(zhangWrap);
    zhangScroll();
    return zhangWrap;
  }

  /** AI 回答 + 引用来源 */
  function zhangAppendAnswer(zhangReply, zhangSources) {
    const zhangWrap = zhangAppendMessage('assistant', zhangReply);
    if (zhangSources.length === 0) return;

    const zhangBox = document.createElement('div');
    zhangBox.className = 'zhang_source_box';

    const zhangTitle = document.createElement('span');
    zhangTitle.className = 'zhang_source_title';
    zhangTitle.textContent = '引用知识库分片（' + zhangSources.length + ' 条）';
    zhangBox.appendChild(zhangTitle);

    zhangSources.forEach((zhangSource) => {
      const zhangItem = document.createElement('span');
      zhangItem.className = 'zhang_source_item';

      const zhangHead = document.createElement('b');
      zhangHead.textContent = zhangSource.zhangFileName + ' · 第 ' + zhangSource.zhangChunkIndex + ' 段';

      const zhangScore = document.createElement('span');
      zhangScore.className = 'zhang_source_score';
      zhangScore.textContent = '匹配度 ' + zhangSource.zhangScore;

      const zhangText = document.createElement('div');
      zhangText.textContent = zhangSource.zhangContent.length > 120
        ? zhangSource.zhangContent.slice(0, 120) + '……'
        : zhangSource.zhangContent;

      zhangItem.appendChild(zhangHead);
      zhangItem.appendChild(zhangScore);
      zhangItem.appendChild(zhangText);
      zhangBox.appendChild(zhangItem);
    });

    zhangWrap.appendChild(zhangBox);
    zhangScroll();
  }

  function zhangAppendLoading() {
    const zhangWrap = document.createElement('div');
    zhangWrap.className = 'zhang_chat_msg zhang_chat_msg_loading';
    const zhangBody = document.createElement('div');
    zhangBody.className = 'zhang_chat_msg_body zhang_typing';
    zhangBody.textContent = '正在检索知识库并生成回答';
    zhangWrap.appendChild(zhangBody);
    zhangWindow.appendChild(zhangWrap);
    zhangScroll();
    return zhangWrap;
  }

  function zhangRemove(zhangEl) {
    if (zhangEl && zhangEl.parentNode) zhangEl.parentNode.removeChild(zhangEl);
  }

  function zhangScroll() {
    zhangWindow.scrollTop = zhangWindow.scrollHeight;
  }
})();
