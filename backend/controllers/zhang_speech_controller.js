/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 * 语音识别控制器
 */
const zhangSpeechService = require('../services/zhang_speech_service');

async function zhangHandleTranscribe(zhangReq, zhangRes) {
  if (!zhangReq.file) {
    zhangRes.json({ code: 4001, msg: '请上传音频文件（file 字段）', data: null });
    return;
  }

  const zhangResult = await zhangSpeechService.zhangTranscribe(zhangReq.file);
  if (!zhangResult.ok) {
    zhangRes.json({ code: zhangResult.code, msg: zhangResult.msg, data: zhangResult.zhangRaw || null });
    return;
  }

  zhangRes.json({
    code: 0,
    msg: '识别成功',
    data: {
      zhangFileName: zhangReq.file.originalname,
      zhangModel: zhangSpeechService.ZHANG_SPEECH_MODEL,
      zhangText: zhangResult.zhangText,
      zhangRaw: zhangResult.zhangRaw
    }
  });
}

module.exports = { zhangHandleTranscribe };
