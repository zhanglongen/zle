/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 * LLM 调用服务：统一封装硅基流动 SiliconFlow 接口，聊天页与知识库问答共用
 */
const https = require('https');

const ZHANG_API_URL = 'https://api.siliconflow.cn/v1/chat/completions';
const ZHANG_MODEL = 'deepseek-ai/DeepSeek-V4-Flash';

/**
 * 调用一次 LLM
 * @param {Array<{role:string, content:string}>} zhangMessages 消息数组
 * @returns {Promise<{ok:boolean, code:number, msg:string, zhangReply?:string, zhangUsage?:object, zhangRaw?:object}>}
 */
async function zhangCallLlm(zhangMessages) {
  const zhangApiKey = process.env.SILICONFLOW_API_KEY;
  if (!zhangApiKey) {
    return { ok: false, code: 4003, msg: '服务端未配置 SILICONFLOW_API_KEY' };
  }

  const zhangPayload = JSON.stringify({
    model: ZHANG_MODEL,
    messages: zhangMessages,
    temperature: 0.3,
    max_tokens: 2048
  });

  const zhangUrl = new URL(ZHANG_API_URL);
  const zhangOptions = {
    hostname: zhangUrl.hostname,
    path: zhangUrl.pathname,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + zhangApiKey,
      'Content-Length': Buffer.byteLength(zhangPayload)
    },
    timeout: 60000
  };

  console.log('[LLM 请求] model =', ZHANG_MODEL);
  console.log('[LLM 请求] messages =', JSON.stringify(zhangMessages));

  let zhangResult;
  try {
    zhangResult = await new Promise((zhangResolve, zhangReject) => {
      const zhangLlmReq = https.request(zhangOptions, (zhangLlmRes) => {
        let zhangData = '';
        zhangLlmRes.on('data', (zhangChunk) => { zhangData += zhangChunk; });
        zhangLlmRes.on('end', () => {
          zhangResolve({ status: zhangLlmRes.statusCode, body: zhangData });
        });
      });
      zhangLlmReq.on('timeout', () => zhangLlmReq.destroy(new Error('timeout')));
      zhangLlmReq.on('error', zhangReject);
      zhangLlmReq.write(zhangPayload);
      zhangLlmReq.end();
    });
  } catch (zhangErr) {
    console.error('[LLM 请求] 网络异常：', zhangErr.message);
    return { ok: false, code: 5001, msg: '调用 LLM 失败：' + zhangErr.message };
  }

  console.log('[LLM 响应] status =', zhangResult.status);

  let zhangJson;
  try {
    zhangJson = JSON.parse(zhangResult.body);
  } catch (zhangErr) {
    console.error('[LLM 响应] 非 JSON 内容：', zhangResult.body.slice(0, 300));
    return { ok: false, code: 5002, msg: '上游返回格式异常' };
  }

  console.log('[LLM 响应] body =', JSON.stringify(zhangJson));

  if (zhangResult.status !== 200) {
    const zhangErrMsg = zhangJson.error && zhangJson.error.message ? zhangJson.error.message : '上游返回错误';
    return { ok: false, code: 5003, msg: '上游错误：' + zhangErrMsg, zhangRaw: zhangJson };
  }

  const zhangContent = zhangJson &&
    zhangJson.choices &&
    zhangJson.choices[0] &&
    zhangJson.choices[0].message &&
    zhangJson.choices[0].message.content;

  if (typeof zhangContent !== 'string') {
    return { ok: false, code: 5004, msg: '无法解析 assistant 返回内容', zhangRaw: zhangJson };
  }

  return {
    ok: true,
    code: 0,
    msg: '请求成功',
    zhangReply: zhangContent,
    zhangUsage: zhangJson.usage || null
  };
}

module.exports = { zhangCallLlm, ZHANG_MODEL };
