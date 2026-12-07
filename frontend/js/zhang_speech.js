/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 * 语音识别页：录音 + 上传 + 转写展示
 */
(function zhangInitSpeech() {
  const ZHANG_PATH = '/api/speech/transcribe';
  const zhangRecordBtn = document.getElementById('zhangRecordBtn');
  const zhangRecordIcon = document.getElementById('zhangRecordIcon');
  const zhangRecordText = document.getElementById('zhangRecordText');
  const zhangRecordTime = document.getElementById('zhangRecordTime');
  const zhangAudioPreview = document.getElementById('zhangAudioPreview');
  const zhangFileInput = document.getElementById('zhangFileInput');
  const zhangDropArea = document.getElementById('zhangDropArea');
  const zhangFileInfo = document.getElementById('zhangFileInfo');
  const zhangTranscribeBtn = document.getElementById('zhangTranscribeBtn');
  const zhangResultMsg = document.getElementById('zhangResultMsg');
  const zhangTransResult = document.getElementById('zhangTransResult');
  const zhangTransText = document.getElementById('zhangTransText');
  const zhangTransRaw = document.getElementById('zhangTransRaw');

  let zhangPickedFile = null;
  let zhangRecorder = null;
  let zhangChunks = [];
  let zhangStartTime = 0;
  let zhangTimer = null;
  let zhangRecorderBlob = null;

  console.log('[语音识别] 页面已就绪，接口 = ' + ZHANG_PATH);

  zhangRecordBtn.addEventListener('click', zhangToggleRecord);
  zhangFileInput.addEventListener('change', () => zhangHandlePick(zhangFileInput.files));
  zhangDropArea.addEventListener('dragover', (e) => { e.preventDefault(); zhangDropArea.classList.add('zhang_drag_over'); });
  zhangDropArea.addEventListener('dragleave', () => zhangDropArea.classList.remove('zhang_drag_over'));
  zhangDropArea.addEventListener('drop', (e) => {
    e.preventDefault();
    zhangDropArea.classList.remove('zhang_drag_over');
    zhangHandlePick(e.dataTransfer.files);
  });
  zhangTranscribeBtn.addEventListener('click', zhangTranscribe);

  /* ---------- 录音 ---------- */
  async function zhangToggleRecord() {
    if (!zhangRecorder) {
      try {
        const zhangStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        zhangRecorder = new MediaRecorder(zhangStream);
        zhangChunks = [];
        zhangRecorder.ondataavailable = (e) => { if (e.data.size > 0) zhangChunks.push(e.data); };
        zhangRecorder.onstop = () => {
          zhangRecorderBlob = new Blob(zhangChunks, { type: zhangChunks[0].type || 'audio/webm' });
          zhangStream.getTracks().forEach((t) => t.stop());
          zhangShowAudioPreview(zhangRecorderBlob, '录音_' + Date.now() + '.webm');
        };
        zhangRecorder.start();
        zhangStartTime = Date.now();
        zhangTimer = setInterval(zhangUpdateRecordTime, 250);
        zhangRecordBtn.classList.add('zhang_recording');
        zhangRecordIcon.textContent = '■';
        zhangRecordText.textContent = '停止录音';
        console.log('[语音识别] 开始录音');
      } catch (err) {
        console.error('[语音识别] 无法访问麦克风：', err);
        zhangShowMsg(false, '无法访问麦克风：' + err.message + '（请使用 HTTPS 或 localhost）');
      }
    } else {
      zhangRecorder.stop();
      if (zhangTimer) { clearInterval(zhangTimer); zhangTimer = null; }
      zhangRecordBtn.classList.remove('zhang_recording');
      zhangRecordIcon.textContent = '●';
      zhangRecordText.textContent = '开始录音';
      console.log('[语音识别] 停止录音，时长 ≈', zhangRecordTime.textContent);
    }
  }

  function zhangUpdateRecordTime() {
    const zhangSec = Math.floor((Date.now() - zhangStartTime) / 1000);
    const zhangMm = String(Math.floor(zhangSec / 60)).padStart(2, '0');
    const zhangSs = String(zhangSec % 60).padStart(2, '0');
    zhangRecordTime.textContent = zhangMm + ':' + zhangSs;
  }

  function zhangShowAudioPreview(zhangBlob, zhangName) {
    zhangPickedFile = new File([zhangBlob], zhangName, { type: zhangBlob.type });
    zhangAudioPreview.src = URL.createObjectURL(zhangBlob);
    zhangAudioPreview.hidden = false;
    zhangFileInfo.hidden = false;
    zhangFileInfo.innerHTML = '已准备：<b>' + zhangPickedFile.name + '</b>（' +
      (zhangPickedFile.size / 1024).toFixed(1) + ' KB，可直接播放试听）';
  }

  /* ---------- 文件选择 ---------- */
  function zhangHandlePick(zhangFiles) {
    if (!zhangFiles || zhangFiles.length === 0) return;
    const zhangFile = zhangFiles[0];
    if (zhangFile.size > 30 * 1024 * 1024) { zhangShowMsg(false, '文件超过 30MB'); return; }
    zhangPickedFile = zhangFile;
    zhangAudioPreview.src = URL.createObjectURL(zhangFile);
    zhangAudioPreview.hidden = false;
    zhangFileInfo.hidden = false;
    zhangFileInfo.innerHTML = '已选择：<b>' + zhangFile.name + '</b>（' +
      (zhangFile.size / 1024).toFixed(1) + ' KB · ' + (zhangFile.type || '未知类型') + '）';
  }

  /* ---------- 识别 ---------- */
  async function zhangTranscribe() {
    if (!zhangPickedFile) { zhangShowMsg(false, '请先录音或选择音频文件'); return; }

    zhangTranscribeBtn.disabled = true;
    zhangShowMsg(true, '正在上传并调用 SenseVoiceSmall，通常需要数秒……');
    console.log('[语音识别] 上传文件 =', zhangPickedFile.name, '大小 =',
      (zhangPickedFile.size / 1024).toFixed(1) + ' KB');

    const zhangForm = new FormData();
    zhangForm.append('file', zhangPickedFile);

    try {
      const zhangRes = await fetch(ZHANG_PATH, { method: 'POST', body: zhangForm });
      const zhangJson = await zhangRes.json();

      console.log('[语音识别] 发送给后端：multipart/form-data（含 file 字段）');
      console.log('[语音识别] 后端返回：', zhangJson);

      if (zhangJson.code !== 0) {
        console.error('[语音识别] 识别失败：', zhangJson);
        zhangShowMsg(false, '识别失败：' + zhangJson.msg + '（code=' + zhangJson.code + '）');
        return;
      }

      console.group('[语音识别] 上游原始 JSON');
      console.log(zhangJson.data.zhangRaw);
      console.groupEnd();

      zhangShowMsg(true, '识别完成，已输出到下方与控制台');
      zhangTransResult.hidden = false;
      zhangTransText.textContent = zhangJson.data.zhangText || '（未识别到文本）';
      zhangTransRaw.textContent = JSON.stringify(zhangJson.data.zhangRaw, null, 2);

      console.log('[语音识别] 识别文本：', zhangJson.data.zhangText);
    } catch (err) {
      console.error('[语音识别] 请求异常：', err);
      zhangShowMsg(false, '请求异常，请确认后端服务已在 8528 端口启动。');
    } finally {
      zhangTranscribeBtn.disabled = false;
    }
  }

  function zhangShowMsg(ok, text) {
    zhangResultMsg.hidden = false;
    zhangResultMsg.className = 'zhang_result_box' + (ok ? '' : ' zhang_result_error');
    zhangResultMsg.textContent = text;
  }
})();
