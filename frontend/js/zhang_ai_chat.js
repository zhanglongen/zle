/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 * AI 对话页脚本：直接调用 Supabase Edge Function（zhang-ai-chat），LLM 调用在服务端完成
 */
(function zhangInitAiChat() {
  const zhangFunctionUrl = 'https://jhtoftpilswtinvfuicd.supabase.co/functions/v1/zhang-ai-chat';
  const zhangStorageKey = 'zhang_ai_chat_session_id';

  const zhangEl = {
    welcome: document.getElementById('zhangChatWelcome'),
    list: document.getElementById('zhangChatList'),
    scroll: document.getElementById('zhangChatScroll'),
    form: document.getElementById('zhangChatForm'),
    input: document.getElementById('zhangChatInput'),
    send: document.getElementById('zhangChatSend'),
    suggest: document.getElementById('zhangChatSuggest'),
    newChat: document.getElementById('zhangNewChat')
  };

  let zhangSessionId = localStorage.getItem(zhangStorageKey) || '';
  let zhangSending = false;

  zhangBindEvents();
  if (zhangSessionId) {
    zhangLoadHistory();
  }

  function zhangBindEvents() {
    zhangEl.form.addEventListener('submit', function (zhangEvent) {
      zhangEvent.preventDefault();
      zhangSend();
    });

    zhangEl.input.addEventListener('keydown', function (zhangEvent) {
      if (zhangEvent.key === 'Enter' && !zhangEvent.shiftKey) {
        zhangEvent.preventDefault();
        zhangSend();
      }
    });

    zhangEl.input.addEventListener('input', function () {
      zhangEl.input.style.height = 'auto';
      zhangEl.input.style.height = Math.min(zhangEl.input.scrollHeight, 140) + 'px';
    });

    zhangEl.suggest.addEventListener('click', function (zhangEvent) {
      const zhangBtn = zhangEvent.target.closest('button[data-prompt]');
      if (!zhangBtn || zhangSending) {
        return;
      }
      zhangEl.input.value = zhangBtn.dataset.prompt;
      zhangSend();
    });

    zhangEl.newChat.addEventListener('click', function () {
      zhangSessionId = '';
      localStorage.removeItem(zhangStorageKey);
      zhangEl.list.innerHTML = '';
      zhangEl.welcome.hidden = false;
      zhangEl.input.value = '';
      zhangEl.input.style.height = 'auto';
      zhangEl.input.focus();
      console.log('[AI 聊天] 已新建对话，会话 ID 已清空');
    });
  }

  /**
   * 读取当前会话的历史消息
   */
  async function zhangLoadHistory() {
    try {
      const zhangRes = await fetch(zhangFunctionUrl + '?sessionId=' + encodeURIComponent(zhangSessionId));
      const zhangJson = await zhangRes.json();
      console.log('[AI 聊天] 历史消息接口返回：', zhangJson);

      if (zhangJson.code !== 0) {
        localStorage.removeItem(zhangStorageKey);
        zhangSessionId = '';
        return;
      }

      const zhangMessages = (zhangJson.data && zhangJson.data.zhangMessages) || [];
      if (!zhangMessages.length) {
        return;
      }

      zhangEl.welcome.hidden = true;
      zhangMessages.forEach(function (zhangItem) {
        zhangAppendBubble(zhangItem.zhang_role, zhangItem.zhang_content, zhangItem.zhang_create_time);
      });
      zhangScrollToBottom();
    } catch (zhangErr) {
      console.error('[AI 聊天] 读取历史失败：', zhangErr);
    }
  }

  /**
   * 发送消息
   */
  async function zhangSend() {
    const zhangText = zhangEl.input.value.trim();
    if (!zhangText || zhangSending) {
      return;
    }

    zhangSending = true;
    zhangSetBusy(true);
    zhangEl.welcome.hidden = true;
    zhangAppendBubble('user', zhangText, null);
    zhangEl.input.value = '';
    zhangEl.input.style.height = 'auto';
    const zhangTyping = zhangAppendTyping();

    const zhangPayload = { zhangMessage: zhangText };
    if (zhangSessionId) {
      zhangPayload.zhangSessionId = zhangSessionId;
    }

    try {
      const zhangRes = await fetch(zhangFunctionUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zhangPayload)
      });
      const zhangJson = await zhangRes.json();
      console.log('[AI 聊天] 聊天接口返回：', zhangJson);

      zhangTyping.remove();

      if (zhangJson.code === 0) {
        zhangSessionId = zhangJson.data.zhangSessionId;
        localStorage.setItem(zhangStorageKey, zhangSessionId);
        zhangAppendBubble('assistant', zhangJson.data.zhangReply, null);
      } else {
        console.error('[AI 聊天] 接口返回失败：', zhangJson.msg);
        zhangAppendBubble('assistant', '⚠ ' + zhangJson.msg, null, true);
      }
    } catch (zhangErr) {
      console.error('[AI 聊天] 请求失败：', zhangErr);
      zhangTyping.remove();
      zhangAppendBubble('assistant', '⚠ 请求 Edge Function 失败，请检查网络或函数是否已部署', null, true);
    } finally {
      zhangSending = false;
      zhangSetBusy(false);
      zhangEl.input.focus();
    }
  }

  function zhangSetBusy(zhangBusy) {
    zhangEl.send.disabled = zhangBusy;
    zhangEl.input.disabled = zhangBusy;
    zhangEl.send.querySelector('.zhang_ai_send_text').textContent = zhangBusy ? '思考中' : '发送';
  }

  function zhangAppendBubble(zhangRole, zhangContent, zhangTime, zhangIsError) {
    const zhangIsUser = zhangRole === 'user';

    const zhangRow = document.createElement('div');
    zhangRow.className = 'zhang_ai_row' + (zhangIsUser ? ' zhang_ai_row_user' : '');

    const zhangAvatar = document.createElement('div');
    zhangAvatar.className = 'zhang_ai_avatar_small';
    zhangAvatar.textContent = zhangIsUser ? '我' : 'AI';

    const zhangBubble = document.createElement('div');
    zhangBubble.className = 'zhang_ai_bubble' + (zhangIsError ? ' zhang_ai_bubble_error' : '');
    zhangBubble.textContent = zhangContent;

    if (zhangTime) {
      const zhangTimeEl = document.createElement('span');
      zhangTimeEl.className = 'zhang_ai_time';
      zhangTimeEl.textContent = zhangFormatTime(zhangTime);
      zhangBubble.appendChild(zhangTimeEl);
    }

    zhangRow.appendChild(zhangAvatar);
    zhangRow.appendChild(zhangBubble);
    zhangEl.list.appendChild(zhangRow);
    zhangScrollToBottom();
    return zhangRow;
  }

  function zhangAppendTyping() {
    const zhangRow = document.createElement('div');
    zhangRow.className = 'zhang_ai_row';

    const zhangAvatar = document.createElement('div');
    zhangAvatar.className = 'zhang_ai_avatar_small';
    zhangAvatar.textContent = 'AI';

    const zhangBubble = document.createElement('div');
    zhangBubble.className = 'zhang_ai_bubble';
    const zhangDots = document.createElement('span');
    zhangDots.className = 'zhang_ai_typing';
    for (let zhangI = 0; zhangI < 3; zhangI++) {
      zhangDots.appendChild(document.createElement('span'));
    }
    zhangBubble.appendChild(zhangDots);

    zhangRow.appendChild(zhangAvatar);
    zhangRow.appendChild(zhangBubble);
    zhangEl.list.appendChild(zhangRow);
    zhangScrollToBottom();
    return zhangRow;
  }

  function zhangScrollToBottom() {
    zhangEl.scroll.scrollTop = zhangEl.scroll.scrollHeight;
  }

  function zhangFormatTime(zhangValue) {
    const zhangDate = new Date(zhangValue);
    if (Number.isNaN(zhangDate.getTime())) {
      return '';
    }
    const zhangPad = function (zhangNum) {
      return String(zhangNum).padStart(2, '0');
    };
    return zhangPad(zhangDate.getHours()) + ':' + zhangPad(zhangDate.getMinutes());
  }
})();
