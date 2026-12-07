/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 图像识别服务：硅基流动 chat/completions 多模态（messages 的 content 传 image_url）
 * 模型：Qwen/Qwen2.5-VL-7B-Instruct
 */
const https = require('https');

const ZHANG_VISION_URL = 'https://api.siliconflow.cn/v1/chat/completions';
const ZHANG_VISION_MODEL = 'Qwen/Qwen3-VL-8B-Instruct';

/**
 * 图像识别
 * @param {{zhangBase64:string, zhangMime:string, zhangQuestion:string}} zhangParams
 * @returns {Promise<{ok:boolean, code:number, msg:string, zhangReply?:string, zhangUsage?:object, zhangRaw?:object}>}
 */
async function zhangAnalyze(zhangParams) {
  const zhangApiKey = process.env.SILICONFLOW_API_KEY;
  if (!zhangApiKey) {
    return { ok: false, code: 4003, msg: '服务端未配置 SILICONFLOW_API_KEY' };
  }
  const zhangB64 = String(zhangParams.zhangBase64 || '').trim();
  if (!zhangB64) {
    return { ok: false, code: 4001, msg: '缺少图片数据' };
  }
  if (zhangB64.length > 8 * 1024 * 1024) {
    return { ok: false, code: 4002, msg: '图片过大（base64 超过 8MB）' };
  }

  const zhangMime = String(zhangParams.zhangMime || 'image/jpeg');
  const zhangDataUrl = 'data:' + zhangMime + ';base64,' + zhangB64;
  const zhangQuestion = String(zhangParams.zhangQuestion || '请描述这张图片的主要内容，包括物体、场景、颜色、文字等关键信息。').slice(0, 400);

  const zhangMessages = [
    { role: 'system', content: '你是严谨的图像内容分析助手，用简洁、准确的中文作答。' },
    {
      role: 'user',
      content: [
        { type: 'image_url', image_url: { url: zhangDataUrl } },
        { type: 'text', text: zhangQuestion }
      ]
    }
  ];

  const zhangPayload = JSON.stringify({
    model: ZHANG_VISION_MODEL,
    messages: zhangMessages,
    temperature: 0.2,
    max_tokens: 1024
  });

  const zhangUrl = new URL(ZHANG_VISION_URL);
  const zhangOptions = {
    hostname: zhangUrl.hostname,
    path: zhangUrl.pathname,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + zhangApiKey,
      'Content-Length': Buffer.byteLength(zhangPayload)
    },
    timeout: 90000
  };

  console.log('[图像识别] model =', ZHANG_VISION_MODEL,
    '| mime =', zhangMime,
    '| base64 长度 =', (zhangB64.length / 1024).toFixed(1) + ' KB',
    '| question =', zhangQuestion.slice(0, 60));
  console.log('[图像识别] 发送给大模型的数据 =');
  console.log(JSON.stringify(zhangMessages, null, 2));

  let zhangResult;
  try {
    zhangResult = await new Promise((zhangResolve, zhangReject) => {
      const zhangReq = https.request(zhangOptions, (zhangRes) => {
        let zhangData = '';
        zhangRes.on('data', (zhangChunk) => { zhangData += zhangChunk; });
        zhangRes.on('end', () => zhangResolve({ status: zhangRes.statusCode, body: zhangData }));
      });
      zhangReq.on('timeout', () => zhangReq.destroy(new Error('timeout')));
      zhangReq.on('error', zhangReject);
      zhangReq.write(zhangPayload);
      zhangReq.end();
    });
  } catch (zhangErr) {
    console.error('[图像识别] 网络异常：', zhangErr.message);
    return { ok: false, code: 5001, msg: '调用上游失败：' + zhangErr.message };
  }

  console.log('[图像识别] 上游 status =', zhangResult.status);
  console.log('[图像识别] 从大模型获得的数据（原始 body）=');
  console.log(zhangResult.body);

  let zhangJson;
  try { zhangJson = JSON.parse(zhangResult.body); }
  catch (zhangErr) {
    return { ok: false, code: 5002, msg: '上游返回非 JSON' };
  }

  if (zhangResult.status !== 200) {
    const zhangErrMsg = zhangJson.error && zhangJson.error.message ? zhangJson.error.message : '上游错误';
    return { ok: false, code: 5003, msg: '上游错误：' + zhangErrMsg, zhangRaw: zhangJson };
  }

  const zhangContent = zhangJson && zhangJson.choices && zhangJson.choices[0] &&
    zhangJson.choices[0].message && zhangJson.choices[0].message.content;

  if (typeof zhangContent !== 'string') {
    return { ok: false, code: 5004, msg: '无法解析 assistant 返回内容', zhangRaw: zhangJson };
  }

  return {
    ok: true,
    code: 0,
    msg: '识别成功',
    zhangReply: zhangContent,
    zhangUsage: zhangJson.usage || null,
    zhangRaw: zhangJson
  };
}

module.exports = { zhangAnalyze, ZHANG_VISION_MODEL };
