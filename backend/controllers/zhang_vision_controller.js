/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 * 图像识别控制器
 */
const zhangVisionService = require('../services/zhang_vision_service');

async function zhangHandleAnalyze(zhangReq, zhangRes) {
  const { zhangBase64, zhangMime, zhangQuestion } = zhangReq.body || {};
  const zhangResult = await zhangVisionService.zhangAnalyze({
    zhangBase64: zhangBase64,
    zhangMime: zhangMime,
    zhangQuestion: zhangQuestion
  });

  if (!zhangResult.ok) {
    zhangRes.json({ code: zhangResult.code, msg: zhangResult.msg, data: zhangResult.zhangRaw || null });
    return;
  }

  zhangRes.json({
    code: 0,
    msg: '识别成功',
    data: {
      zhangModel: zhangVisionService.ZHANG_VISION_MODEL,
      zhangReply: zhangResult.zhangReply,
      zhangUsage: zhangResult.zhangUsage,
      zhangRaw: zhangResult.zhangRaw
    }
  });
}

module.exports = { zhangHandleAnalyze };
