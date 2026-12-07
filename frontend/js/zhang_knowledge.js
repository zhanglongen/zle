/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 * 知识库上传管理页脚本：读取本地文件 → base64 → POST /api/knowledge/upload
 */
(function zhangInitKnowledge() {
  const ZHANG_UPLOAD_PATH = '/api/knowledge/upload';
  const ZHANG_FILES_PATH = '/api/knowledge/files';

  const zhangDropArea = document.getElementById('zhangDropArea');
  const zhangFileInput = document.getElementById('zhangFileInput');
  const zhangPickList = document.getElementById('zhangPickList');
  const zhangUploadBtn = document.getElementById('zhangUploadBtn');
  const zhangResultBox = document.getElementById('zhangUploadResult');
  const zhangFileList = document.getElementById('zhangFileList');
  const zhangFileTotal = document.getElementById('zhangFileTotal');

  /** @type {File[]} */
  let zhangPicked = [];

  zhangFileInput.addEventListener('change', zhangHandlePick);
  zhangDropArea.addEventListener('dragover', (zhangEvent) => {
    zhangEvent.preventDefault();
    zhangDropArea.classList.add('zhang_drag_over');
  });
  zhangDropArea.addEventListener('dragleave', () => zhangDropArea.classList.remove('zhang_drag_over'));
  zhangDropArea.addEventListener('drop', zhangHandleDrop);
  zhangUploadBtn.addEventListener('click', zhangHandleUpload);

  zhangLoadFiles();
  console.log('[知识库] 页面已就绪，上传接口 = ' + ZHANG_UPLOAD_PATH);

  function zhangHandlePick() {
    zhangAddFiles(Array.from(zhangFileInput.files || []));
  }

  function zhangHandleDrop(zhangEvent) {
    zhangEvent.preventDefault();
    zhangDropArea.classList.remove('zhang_drag_over');
    zhangAddFiles(Array.from(zhangEvent.dataTransfer.files || []));
  }

  function zhangAddFiles(zhangFiles) {
    zhangFiles.forEach((zhangFile) => {
      const zhangExt = zhangFile.name.split('.').pop().toLowerCase();
      if (zhangExt !== 'txt' && zhangExt !== 'pdf') {
        zhangShowResult(false, '仅支持 TXT 与 PDF：' + zhangFile.name);
        return;
      }
      if (zhangFile.size > 10 * 1024 * 1024) {
        zhangShowResult(false, '文件超过 10MB：' + zhangFile.name);
        return;
      }
      zhangPicked.push(zhangFile);
    });
    zhangRenderPicked();
  }

  function zhangRenderPicked() {
    zhangPickList.innerHTML = '';
    zhangPicked.forEach((zhangFile, zhangIndex) => {
      const zhangItem = document.createElement('li');
      zhangItem.className = 'zhang_pick_item';

      const zhangName = document.createElement('span');
      zhangName.textContent = zhangFile.name + '（' + zhangFormatSize(zhangFile.size) + '）';

      const zhangRemove = document.createElement('button');
      zhangRemove.className = 'zhang_pick_remove';
      zhangRemove.type = 'button';
      zhangRemove.textContent = '移除';
      zhangRemove.addEventListener('click', () => {
        zhangPicked.splice(zhangIndex, 1);
        zhangRenderPicked();
      });

      zhangItem.appendChild(zhangName);
      zhangItem.appendChild(zhangRemove);
      zhangPickList.appendChild(zhangItem);
    });
  }

  async function zhangHandleUpload() {
    if (zhangPicked.length === 0) {
      zhangShowResult(false, '请先选择要上传的文件');
      return;
    }

    zhangUploadBtn.disabled = true;
    zhangShowResult(true, '正在解析并上传 ' + zhangPicked.length + ' 个文件……');

    const zhangQueue = zhangPicked.slice();
    for (const zhangFile of zhangQueue) {
      try {
        const zhangBase64 = await zhangReadAsBase64(zhangFile);
        const zhangPayload = {
          zhangFileName: zhangFile.name,
          zhangFileType: zhangFile.name.split('.').pop().toLowerCase(),
          zhangFileBase64: zhangBase64
        };

        console.log('[知识库] 上传文件：', zhangFile.name, '(' + zhangFormatSize(zhangFile.size) + ')');

        const zhangRes = await fetch(ZHANG_UPLOAD_PATH, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(zhangPayload)
        });
        const zhangJson = await zhangRes.json();
        console.log('[知识库] 上传响应：', zhangJson);

        if (zhangJson.code !== 0) {
          zhangShowResult(false, zhangFile.name + ' 上传失败：' + zhangJson.msg);
          continue;
        }

        const zhangData = zhangJson.data;
        zhangShowResult(
          true,
          '「' + zhangData.zhangFileName + '」解析成功，共生成 ' + zhangData.zhangFileChunkCount + ' 个知识分片',
          '文本预览：\n' + zhangData.zhangTextPreview
        );

        zhangPicked = zhangPicked.filter((zhangItem) => zhangItem !== zhangFile);
        zhangRenderPicked();
      } catch (zhangErr) {
        console.error('[知识库] 上传异常：', zhangErr);
        zhangShowResult(false, zhangFile.name + ' 上传异常，请检查后端服务');
      }
    }

    zhangUploadBtn.disabled = false;
    zhangFileInput.value = '';
    zhangLoadFiles();
  }

  function zhangReadAsBase64(zhangFile) {
    return new Promise((zhangResolve, zhangReject) => {
      const zhangReader = new FileReader();
      zhangReader.onload = () => {
        const zhangResult = String(zhangReader.result || '');
        zhangResolve(zhangResult.slice(zhangResult.indexOf(',') + 1));
      };
      zhangReader.onerror = () => zhangReject(zhangReader.error);
      zhangReader.readAsDataURL(zhangFile);
    });
  }

  async function zhangLoadFiles() {
    try {
      const zhangRes = await fetch(ZHANG_FILES_PATH);
      const zhangJson = await zhangRes.json();
      console.log('[知识库] 文件列表：', zhangJson);

      if (zhangJson.code !== 0) {
        zhangFileList.innerHTML = '<p class="zhang_list_tip zhang_list_error">' + zhangJson.msg + '</p>';
        return;
      }

      const zhangList = zhangJson.data.zhangList || [];
      zhangFileTotal.textContent = zhangList.length + ' 个';

      if (zhangList.length === 0) {
        zhangFileList.innerHTML = '<p class="zhang_list_tip">还没有文件，先上传一个吧</p>';
        return;
      }

      zhangFileList.innerHTML = '';
      zhangList.forEach((zhangItem) => zhangFileList.appendChild(zhangCreateFileCard(zhangItem)));
    } catch (zhangErr) {
      console.error('[知识库] 列表请求失败：', zhangErr);
      zhangFileList.innerHTML = '<p class="zhang_list_tip zhang_list_error">请求后端接口失败，请确认服务已启动</p>';
    }
  }

  function zhangCreateFileCard(zhangItem) {
    const zhangCard = document.createElement('div');
    zhangCard.className = 'zhang_file_card';

    const zhangType = document.createElement('span');
    zhangType.className = 'zhang_file_type';
    zhangType.textContent = zhangItem.zhangFileType;

    const zhangName = document.createElement('span');
    zhangName.className = 'zhang_file_name';
    zhangName.textContent = zhangItem.zhangFileName;

    const zhangMeta = document.createElement('div');
    zhangMeta.className = 'zhang_file_meta';
    zhangMeta.appendChild(zhangMetaSpan('大小：' + zhangFormatSize(zhangItem.zhangFileSize)));
    zhangMeta.appendChild(zhangMetaSpan('分片：' + zhangItem.zhangFileChunkCount + ' 个'));
    zhangMeta.appendChild(zhangMetaSpan(zhangFormatTime(zhangItem.zhangFileUploadTime)));

    const zhangRemove = document.createElement('button');
    zhangRemove.className = 'zhang_file_remove';
    zhangRemove.type = 'button';
    zhangRemove.textContent = '删除';
    zhangRemove.addEventListener('click', async () => {
      if (!window.confirm('确定删除「' + zhangItem.zhangFileName + '」及其全部分片吗？')) return;
      try {
        const zhangRes = await fetch(ZHANG_FILES_PATH + '/' + zhangItem.zhangFileId, { method: 'DELETE' });
        const zhangJson = await zhangRes.json();
        console.log('[知识库] 删除响应：', zhangJson);
        if (zhangJson.code === 0) {
          zhangLoadFiles();
        } else {
          zhangShowResult(false, '删除失败：' + zhangJson.msg);
        }
      } catch (zhangErr) {
        console.error('[知识库] 删除异常：', zhangErr);
      }
    });

    zhangCard.appendChild(zhangType);
    zhangCard.appendChild(zhangName);
    zhangCard.appendChild(zhangMeta);
    zhangCard.appendChild(zhangRemove);
    return zhangCard;
  }

  function zhangMetaSpan(zhangText) {
    const zhangEl = document.createElement('span');
    zhangEl.textContent = zhangText;
    return zhangEl;
  }

  function zhangShowResult(zhangOk, zhangMessage, zhangPreview) {
    zhangResultBox.hidden = false;
    zhangResultBox.className = 'zhang_result_box' + (zhangOk ? '' : ' zhang_result_error');
    zhangResultBox.innerHTML = '';

    const zhangTitle = document.createElement('span');
    zhangTitle.className = 'zhang_result_title';
    zhangTitle.textContent = zhangMessage;
    zhangResultBox.appendChild(zhangTitle);

    if (zhangPreview) {
      const zhangPre = document.createElement('p');
      zhangPre.className = 'zhang_result_preview';
      zhangPre.textContent = zhangPreview;
      zhangResultBox.appendChild(zhangPre);
    }
  }

  function zhangFormatSize(zhangBytes) {
    if (!zhangBytes) return '0 B';
    if (zhangBytes < 1024) return zhangBytes + ' B';
    if (zhangBytes < 1024 * 1024) return (zhangBytes / 1024).toFixed(1) + ' KB';
    return (zhangBytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  function zhangFormatTime(zhangTime) {
    if (!zhangTime) return '—';
    const zhangDate = new Date(zhangTime);
    if (Number.isNaN(zhangDate.getTime())) return String(zhangTime);
    const zhangPad = (zhangNum) => String(zhangNum).padStart(2, '0');
    return zhangDate.getFullYear() + '-' + zhangPad(zhangDate.getMonth() + 1) + '-' + zhangPad(zhangDate.getDate()) +
      ' ' + zhangPad(zhangDate.getHours()) + ':' + zhangPad(zhangDate.getMinutes());
  }
})();
