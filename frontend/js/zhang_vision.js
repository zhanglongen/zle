/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 图像识别页脚本：图片选择（点击/拖拽/粘贴） → base64 → POST /api/vision/analyze
 */
(function zhangInitVision() {
  const ZHANG_PATH = '/api/vision/analyze';
  const zhangDropArea = document.getElementById('zhangDropArea');
  const zhangFileInput = document.getElementById('zhangFileInput');
  const zhangPreview = document.getElementById('zhangPreview');
  const zhangClearBtn = document.getElementById('zhangClearBtn');
  const zhangQuestion = document.getElementById('zhangQuestion');
  const zhangMeta = document.getElementById('zhangMeta');
  const zhangAnalyzeBtn = document.getElementById('zhangAnalyzeBtn');
  const zhangResultMsg = document.getElementById('zhangResultMsg');
  const zhangResultSection = document.getElementById('zhangResultSection');
  const zhangReplyText = document.getElementById('zhangReplyText');
  const zhangRawJson = document.getElementById('zhangRawJson');

  let zhangPicked = null; // { blob, mime, base64 }

  console.log('[图像识别] 页面已就绪，接口 = ' + ZHANG_PATH);

  // 事件：点选
  zhangFileInput.addEventListener('change', () => zhangHandleFiles(zhangFileInput.files));
  // 拖拽
  zhangDropArea.addEventListener('dragover', (e) => { e.preventDefault(); zhangDropArea.classList.add('zhang_drag_over'); });
  zhangDropArea.addEventListener('dragleave', () => zhangDropArea.classList.remove('zhang_drag_over'));
  zhangDropArea.addEventListener('drop', (e) => {
    e.preventDefault();
    zhangDropArea.classList.remove('zhang_drag_over');
    zhangHandleFiles(e.dataTransfer.files);
  });
  // 粘贴图片
  window.addEventListener('paste', (e) => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') === 0) {
        const blob = items[i].getAsFile();
        zhangHandleBlob(blob);
        break;
      }
    }
  });
  zhangClearBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    zhangReset();
  });
  zhangAnalyzeBtn.addEventListener('click', zhangAnalyze);

  /* ---------- 图片处理 ---------- */
  function zhangHandleFiles(files) {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.type.indexOf('image/') !== 0) {
      zhangShowMsg(false, '请选择图片文件');
      return;
    }
    zhangHandleBlob(file);
  }

  function zhangHandleBlob(blob) {
    if (!blob) return;
    console.log('[图像识别] 收到图片：', blob.name || '(粘贴)', blob.type, blob.size + ' bytes');

    // 超过 4MB 自动缩放（多模态模型对分辨率敏感，压缩体积提升响应速度）
    if (blob.size > 4 * 1024 * 1024) {
      zhangShowMsg(true, '图片较大（' + (blob.size / 1024).toFixed(1) + ' KB），自动缩放后再识别……');
      zhangCompress(blob, 1600, 0.85).then(zhangCompressed => {
        zhangLoadPreview(zhangCompressed.blob, blob.type, zhangCompressed.base64, '(缩放后)');
      }).catch(err => {
        console.warn('[图像识别] 压缩失败，使用原图：', err.message);
        zhangLoadPreview(blob, blob.type, null, '');
      });
    } else {
      zhangLoadPreview(blob, blob.type, null, '');
    }
  }

  function zhangLoadPreview(blob, mime, base64Cached, tag) {
    zhangPreview.src = URL.createObjectURL(blob);
    zhangPreview.hidden = false;
    zhangClearBtn.hidden = false;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = base64Cached || dataUrl.slice(dataUrl.indexOf(',') + 1);
      zhangPicked = { blob, mime, base64 };
      zhangMeta.hidden = false;
      zhangMeta.textContent = '图片：' + (blob.name || '粘贴的图片') + ' · ' +
        mime + ' · ' + (base64.length / 1024).toFixed(1) + ' KB base64' + tag;
      console.log('[图像识别] 准备识别，base64 长度 =', (base64.length / 1024).toFixed(1) + ' KB');
    };
    reader.readAsDataURL(blob);
  }

  function zhangReset() {
    zhangPicked = null;
    zhangPreview.hidden = true;
    zhangPreview.removeAttribute('src');
    zhangClearBtn.hidden = true;
    zhangFileInput.value = '';
    zhangMeta.hidden = true;
    zhangResultSection.hidden = true;
    zhangResultMsg.hidden = true;
  }

  /** canvas 等比缩放 */
  function zhangCompress(blob, maxSize, quality) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        let w = img.width, h = img.height;
        const scale = Math.min(1, maxSize / Math.max(w, h));
        w = Math.round(w * scale); h = Math.round(h * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob((outBlob) => {
          if (!outBlob) { reject(new Error('canvas toBlob 失败')); return; }
          const reader = new FileReader();
          reader.onload = () => {
            const dataUrl = String(reader.result || '');
            resolve({ blob: outBlob, base64: dataUrl.slice(dataUrl.indexOf(',') + 1) });
          };
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(outBlob);
        }, 'image/jpeg', quality);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('图片加载失败')); };
      img.src = url;
    });
  }

  /* ---------- 识别 ---------- */
  async function zhangAnalyze() {
    if (!zhangPicked) { zhangShowMsg(false, '请先选择图片'); return; }
    const question = zhangQuestion.value.trim();

    zhangAnalyzeBtn.disabled = true;
    zhangShowMsg(true, '正在调用多模态模型识别图片，请稍候……');

    const payload = {
      zhangBase64: zhangPicked.base64,
      zhangMime: zhangPicked.mime,
      zhangQuestion: question
    };
    console.log('[图像识别] 发送给后端：', {
      zhangMime: payload.zhangMime,
      zhangQuestion: payload.zhangQuestion,
      zhangBase64Len: payload.zhangBase64.length
    });

    try {
      const res = await fetch(ZHANG_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();

      console.log('[图像识别] 后端返回：', json);

      if (json.code !== 0) {
        console.error('[图像识别] 识别失败：', json);
        zhangShowMsg(false, '识别失败：' + json.msg + '（code=' + json.code + '）');
        return;
      }

      console.group('[图像识别] 上游原始 JSON');
      console.log(json.data.zhangRaw);
      console.log('LLM 回答：', json.data.zhangReply);
      console.groupEnd();

      zhangShowMsg(true, '识别完成，结果已输出到下方与控制台');
      zhangResultSection.hidden = false;
      zhangReplyText.textContent = json.data.zhangReply || '（无内容）';
      zhangRawJson.textContent = JSON.stringify(json.data.zhangRaw, null, 2);
    } catch (err) {
      console.error('[图像识别] 请求异常：', err);
      zhangShowMsg(false, '请求异常，请确认后端服务已在 8528 端口启动。');
    } finally {
      zhangAnalyzeBtn.disabled = false;
    }
  }

  function zhangShowMsg(ok, text) {
    zhangResultMsg.hidden = false;
    zhangResultMsg.className = 'zhang_result_box' + (ok ? '' : ' zhang_result_error');
    zhangResultMsg.textContent = text;
  }
})();
