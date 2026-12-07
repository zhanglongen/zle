/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 * AI 聊天页脚本：维护多轮 messages 数组，调用 /api/chat/send，
 *                所有 user 提示词与 assistant 响应均 console.log 输出
 */
(function zhangInitChat() {
  const ZHANG_API_PATH = '/api/chat/send';
  const ZHANG_SYSTEM_PROMPT = '你是一个友好、简洁的中文 AI 助手。回答尽量简明扼要。';

  /** @type {Array<{role:string, content:string}>} */
  let zhangMessages = [{ role: 'system', content: ZHANG_SYSTEM_PROMPT }];

  const zhangWindow = document.getElementById('zhangChatWindow');
  const zhangForm = document.getElementById('zhangChatForm');
  const zhangInput = document.getElementById('zhangChatInput');
  const zhangSendBtn = document.getElementById('zhangChatSend');
  const zhangResetBtn = document.getElementById('zhangChatReset');

  zhangForm.addEventListener('submit', zhangHandleSend);
  zhangResetBtn.addEventListener('click', zhangHandleReset);
  zhangInput.addEventListener('keydown', zhangHandleInputKey);

  console.log('%c[chat.html] 已就绪', 'color:#4cc9f0');
  console.log('[chat.html] System Prompt =', ZHANG_SYSTEM_PROMPT);

  async function zhangHandleSend(zhangEvent) {
    zhangEvent.preventDefault();
    const zhangText = zhangInput.value.trim();
    if (!zhangText) return;

    zhangAppendMessage('user', zhangText);
    zhangMessages.push({ role: 'user', content: zhangText });
    console.log('%c[chat.html] 发送提示词：', 'color:#4cc9f0', zhangText);
    console.log('[chat.html] 当前 messages 数组：', zhangMessages);

    zhangInput.value = '';
    zhangInput.style.height = 'auto';
    zhangSendBtn.disabled = true;

    const zhangLoadingEl = zhangAppendLoading();

    try {
      const zhangRes = await fetch(ZHANG_API_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ zhangMessages: zhangMessages })
      });
      const zhangJson = await zhangRes.json();

      zhangRemoveElement(zhangLoadingEl);

      if (zhangJson.code !== 0) {
        console.error('[chat.html] 接口返回失败：', zhangJson);
        zhangAppendMessage('assistant', '请求失败：' + zhangJson.msg + '（code=' + zhangJson.code + '）');
        return;
      }

      const zhangReply = zhangJson.data.zhangReply;
      zhangMessages.push({ role: 'assistant', content: zhangReply });

      console.log('%c[chat.html] 收到 AI 回复：', 'color:#7b61ff', zhangReply);
      console.log('[chat.html] 完整响应 JSON：', zhangJson);
      console.log('[chat.html] usage =', zhangJson.data.zhangUsage);

      zhangAppendMessage('assistant', zhangReply);
    } catch (zhangErr) {
      console.error('[chat.html] 请求异常：', zhangErr);
      zhangRemoveElement(zhangLoadingEl);
      zhangAppendMessage('assistant', '请求异常，请确认后端服务已在 8528 端口启动。');
    } finally {
      zhangSendBtn.disabled = false;
      zhangInput.focus();
    }
  }

  function zhangHandleReset() {
    zhangMessages = [{ role: 'system', content: ZHANG_SYSTEM_PROMPT }];
    zhangWindow.innerHTML = '';
    const zhangSys = document.createElement('div');
    zhangSys.className = 'zhang_chat_msg zhang_chat_msg_system';
    zhangSys.innerHTML = '<div class="zhang_chat_msg_body">对话已清空，所有历史 messages 已重置。</div>';
    zhangWindow.appendChild(zhangSys);
    console.log('[chat.html] 对话已重置');
  }

  function zhangHandleInputKey(zhangEvent) {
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
    zhangScrollBottom();
    return zhangWrap;
  }

  function zhangAppendLoading() {
    const zhangWrap = document.createElement('div');
    zhangWrap.className = 'zhang_chat_msg zhang_chat_msg_loading';
    const zhangBody = document.createElement('div');
    zhangBody.className = 'zhang_chat_msg_body zhang_typing';
    zhangBody.textContent = 'AI 正在思考';
    zhangWrap.appendChild(zhangBody);
    zhangWindow.appendChild(zhangWrap);
    zhangScrollBottom();
    return zhangWrap;
  }

  function zhangRemoveElement(zhangEl) {
    if (zhangEl && zhangEl.parentNode) zhangEl.parentNode.removeChild(zhangEl);
  }

  function zhangScrollBottom() {
    zhangWindow.scrollTop = zhangWindow.scrollHeight;
  }
})();
