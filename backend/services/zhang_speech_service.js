/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 * 语音识别服务：SiliconFlow FunAudioLLM/SenseVoiceSmall
 * 上游接口：POST https://api.siliconflow.cn/v1/audio/transcriptions（multipart/form-data）
 */
const https = require('https');

const ZHANG_SPEECH_URL = 'https://api.siliconflow.cn/v1/audio/transcriptions';
const ZHANG_SPEECH_MODEL = 'FunAudioLLM/SenseVoiceSmall';

/**
 * 构造 multipart/form-data 请求体（Node 内置，无需额外依赖）
 */
function zhangBuildMultipart(zhangFields, zhangFile) {
  const zhangBoundary = '----ZhangSpeechBoundary' + Date.now() + 'Rand' + Math.random().toString(36).slice(2, 8);
  const zhangParts = [];

  zhangFields.forEach(([zhangName, zhangValue]) => {
    zhangParts.push(
      Buffer.from('--' + zhangBoundary + '\r\n' +
        'Content-Disposition: form-data; name="' + zhangName + '"\r\n\r\n' +
        zhangValue + '\r\n')
    );
  });

  if (zhangFile) {
    zhangParts.push(
      Buffer.from('--' + zhangBoundary + '\r\n' +
        'Content-Disposition: form-data; name="file"; filename="' + zhangFile.originalname + '"\r\n' +
        'Content-Type: ' + (zhangFile.mimetype || 'application/octet-stream') + '\r\n\r\n')
    );
    zhangParts.push(zhangFile.buffer);
    zhangParts.push(Buffer.from('\r\n'));
  }

  zhangParts.push(Buffer.from('--' + zhangBoundary + '--\r\n'));

  return { zhangBoundary, zhangBody: Buffer.concat(zhangParts) };
}

/**
 * 调用语音识别
 * @param {{originalname:string, mimetype:string, buffer:Buffer, size:number}} zhangFile
 * @returns {Promise<{ok:boolean, code:number, msg:string, zhangText?:string, zhangRaw?:object}>}
 */
async function zhangTranscribe(zhangFile) {
  const zhangApiKey = process.env.SILICONFLOW_API_KEY;
  if (!zhangApiKey) {
    return { ok: false, code: 4003, msg: '服务端未配置 SILICONFLOW_API_KEY' };
  }
  if (!zhangFile || !zhangFile.buffer) {
    return { ok: false, code: 4001, msg: '缺少音频文件' };
  }
  if (zhangFile.size > 25 * 1024 * 1024) {
    return { ok: false, code: 4002, msg: '音频文件不得超过 25MB' };
  }

  const zhangExt = (zhangFile.originalname || '').toLowerCase().split('.').pop() || 'bin';
  const zhangAllow = ['mp3', 'wav', 'm4a', 'ogg', 'flac', 'webm', 'amr', 'aac'];
  if (zhangAllow.indexOf(zhangExt) === -1) {
    return { ok: false, code: 4004, msg: '仅支持 ' + zhangAllow.join('/') + ' 格式' };
  }

  const { zhangBoundary, zhangBody } = zhangBuildMultipart(
    [['model', ZHANG_SPEECH_MODEL]],
    zhangFile
  );

  const zhangUrl = new URL(ZHANG_SPEECH_URL);
  const zhangOptions = {
    hostname: zhangUrl.hostname,
    path: zhangUrl.pathname,
    method: 'POST',
    headers: {
      'Content-Type': 'multipart/form-data; boundary=' + zhangBoundary,
      Authorization: 'Bearer ' + zhangApiKey,
      'Content-Length': zhangBody.length
    },
    timeout: 120000
  };

  console.log('[语音识别] model =', ZHANG_SPEECH_MODEL,
    '| file =', zhangFile.originalname,
    '| size =', (zhangFile.size / 1024).toFixed(1) + ' KB',
    '| mime =', zhangFile.mimetype);

  let zhangResult;
  try {
    zhangResult = await new Promise((zhangResolve, zhangReject) => {
      const zhangReq = https.request(zhangOptions, (zhangRes) => {
        let zhangData = '';
        zhangRes.on('data', (zhangChunk) => { zhangData += zhangChunk; });
        zhangRes.on('end', () => {
          zhangResolve({ status: zhangRes.statusCode, body: zhangData });
        });
      });
      zhangReq.on('timeout', () => zhangReq.destroy(new Error('timeout')));
      zhangReq.on('error', zhangReject);
      zhangReq.write(zhangBody);
      zhangReq.end();
    });
  } catch (zhangErr) {
    console.error('[语音识别] 网络异常：', zhangErr.message);
    return { ok: false, code: 5001, msg: '调用上游失败：' + zhangErr.message };
  }

  console.log('[语音识别] 上游 status =', zhangResult.status);
  console.log('[语音识别] 上游 body =', zhangResult.body);

  let zhangJson;
  try {
    zhangJson = JSON.parse(zhangResult.body);
  } catch (zhangErr) {
    return { ok: false, code: 5002, msg: '上游返回非 JSON' };
  }

  if (zhangResult.status !== 200) {
    const zhangErrMsg = zhangJson.error && zhangJson.error.message ? zhangJson.error.message : '上游错误';
    return { ok: false, code: 5003, msg: '上游错误：' + zhangErrMsg, zhangRaw: zhangJson };
  }

  const zhangText = zhangJson.text || '';
  if (!zhangText) {
    return { ok: false, code: 5004, msg: '未识别到文本内容', zhangRaw: zhangJson };
  }

  return {
    ok: true,
    code: 0,
    msg: '识别成功',
    zhangText: zhangText,
    zhangRaw: zhangJson
  };
}

module.exports = { zhangTranscribe, ZHANG_SPEECH_MODEL };
