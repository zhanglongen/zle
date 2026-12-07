/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 * LLM 聊天控制器：校验消息后交给统一 LLM 服务，API Key 从 .env 读取
 */
const zhangLlmService = require('../services/zhang_llm_service');

/**
 * 发起一次 LLM 请求（多轮上下文由前端维护 messages 数组）
 */
async function zhangChat(zhangReq, zhangRes) {
  const zhangMessages = zhangReq.body.zhangMessages;

  if (!Array.isArray(zhangMessages) || zhangMessages.length === 0) {
    zhangRes.json({ code: 4001, msg: 'messages 数组不能为空', data: null });
    return;
  }

  for (const zhangMsg of zhangMessages) {
    if (!zhangMsg || typeof zhangMsg.role !== 'string' || typeof zhangMsg.content !== 'string') {
      zhangRes.json({ code: 4002, msg: 'messages 每项需包含 role 和 content 字段', data: null });
      return;
    }
  }

  const zhangResult = await zhangLlmService.zhangCallLlm(zhangMessages);

  if (!zhangResult.ok) {
    zhangRes.json({ code: zhangResult.code, msg: zhangResult.msg, data: zhangResult.zhangRaw || null });
    return;
  }

  zhangRes.json({
    code: 0,
    msg: '请求成功',
    data: {
      zhangModel: zhangLlmService.ZHANG_MODEL,
      zhangReply: zhangResult.zhangReply,
      zhangUsage: zhangResult.zhangUsage
    }
  });
}

module.exports = { zhangChat };
