/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 * 商业评论控制器：Excel 模板下载、上传解析、逐条 LLM 情感判断（好评/中评/差评）
 */
const XLSX = require('xlsx');
const path = require('path');
const zhangReviewModel = require('../models/zhang_review_model');
const zhangLlmService = require('../services/zhang_llm_service');

const ZHANG_MAX_BASE64 = 20 * 1024 * 1024;
const ZHANG_MAX_REVIEWS = 60;
const ZHANG_BATCH_SIZE = 8;

/** LLM 固定返回的 JSON 结构说明 */
const ZHANG_SYSTEM_PROMPT =
  '你是商业评论情感分析专家。请对用户给出的每一条商业评论判断情感倾向，' +
  '只能取"好评""中评""差评"三者之一，并给出 1-10 的评分（10 最正面）、不超过 40 字的判断理由，' +
  '以及是否值得作为精选评论展示（zhangFeatured：内容具体、有信息量或有代表性时为 true，否则 false）。\n' +
  '必须只输出如下结构的 JSON，不要输出任何解释文字，不要使用 Markdown 代码块：\n' +
  '{"zhangResults":[{"zhangIndex":1,"zhangSentiment":"好评","zhangScore":9,"zhangReason":"肯定菜品口味与服务","zhangFeatured":true}]}';

/** 下载 Excel 模板 */
function zhangDownloadTemplate(zhangReq, zhangRes) {
  const zhangHeader = ['评论编号', '评论内容', '评论用户', '评分', '评论时间'];
  const zhangSample = [
    ['R001', '这家店的红烧肉入口即化，服务员态度特别好，下次还来！', '陈先生', 5, '2026-10-02 12:20'],
    ['R002', '菜品味道一般，价格偏贵，性价比不高。', '李女士', 3, '2026-10-03 18:40']
  ];
  const zhangSheet = XLSX.utils.aoa_to_sheet([zhangHeader].concat(zhangSample));
  zhangSheet['!cols'] = [{ wch: 10 }, { wch: 60 }, { wch: 12 }, { wch: 8 }, { wch: 18 }];
  const zhangBook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(zhangBook, zhangSheet, '商业评论');
  const zhangBuffer = XLSX.write(zhangBook, { type: 'buffer', bookType: 'xlsx' });

  zhangRes.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  zhangRes.setHeader('Content-Disposition', 'attachment; filename="zhang_review_template.xlsx"');
  zhangRes.send(zhangBuffer);
  console.log('[评论分析] 已下发 Excel 模板');
}

/** 下载根目录下的三份模拟数据（1/2/3 对应餐厅、酒店、网店） */
function zhangDownloadSample(zhangReq, zhangRes) {
  const zhangMap = {
    1: 'zhang_review_1_餐厅评论.xlsx',
    2: 'zhang_review_2_酒店评论.xlsx',
    3: 'zhang_review_3_网店评论.xlsx'
  };
  const zhangName = zhangMap[zhangReq.params.zhangSampleId];
  if (!zhangName) {
    zhangRes.status(404).json({ code: 404, msg: '模拟数据不存在', data: null });
    return;
  }
  const zhangFile = path.join(__dirname, '..', '..', zhangName);
  zhangRes.download(zhangFile, zhangName, (zhangErr) => {
    if (zhangErr) {
      console.error('[评论分析] 模拟数据下载失败：', zhangErr.message);
    }
  });
}

/** 上传 Excel 并逐条分析 */
async function zhangAnalyze(zhangReq, zhangRes) {
  const { zhangFileName, zhangFileBase64 } = zhangReq.body || {};

  if (!zhangFileName || typeof zhangFileName !== 'string') {
    zhangRes.json({ code: 4001, msg: '缺少文件名 zhangFileName', data: null });
    return;
  }
  if (!zhangFileBase64 || typeof zhangFileBase64 !== 'string') {
    zhangRes.json({ code: 4002, msg: '缺少文件内容 zhangFileBase64', data: null });
    return;
  }
  if (zhangFileBase64.length > ZHANG_MAX_BASE64) {
    zhangRes.json({ code: 4003, msg: '文件过大，请上传 10MB 以内的 Excel', data: null });
    return;
  }

  const zhangLower = zhangFileName.toLowerCase();
  if (!zhangLower.endsWith('.xlsx') && !zhangLower.endsWith('.xls')) {
    zhangRes.json({ code: 4004, msg: '仅支持 .xlsx / .xls 文件', data: null });
    return;
  }

  let zhangReviews = [];
  try {
    const zhangBook = XLSX.read(Buffer.from(zhangFileBase64, 'base64'), { type: 'buffer' });
    const zhangSheetName = zhangBook.SheetNames[0];
    const zhangRows = XLSX.utils.sheet_to_json(zhangBook.Sheets[zhangSheetName], { defval: '' });

    zhangReviews = zhangRows
      .map((zhangRow, zhangIndex) => ({
        zhangIndex: zhangIndex + 1,
        zhangContent: String(zhangRow['评论内容'] || zhangRow['内容'] || '').trim(),
        zhangUser: String(zhangRow['评论用户'] || zhangRow['用户'] || '匿名').trim() || '匿名'
      }))
      .filter((zhangItem) => zhangItem.zhangContent.length > 0);
  } catch (zhangErr) {
    console.error('[评论分析] Excel 解析失败：', zhangErr.message);
    zhangRes.json({ code: 5002, msg: 'Excel 解析失败：' + zhangErr.message, data: null });
    return;
  }

  if (zhangReviews.length === 0) {
    zhangRes.json({ code: 4005, msg: '未在表格中读到评论，请确认存在「评论内容」列', data: null });
    return;
  }

  if (zhangReviews.length > ZHANG_MAX_REVIEWS) {
    zhangReviews = zhangReviews.slice(0, ZHANG_MAX_REVIEWS);
  }

  console.log('[评论分析] 文件 =', zhangFileName, '有效评论 =', zhangReviews.length, '条');

  const zhangResults = [];
  const zhangLlmLogs = [];
  let zhangBatchIndex = 0;
  for (let zhangStart = 0; zhangStart < zhangReviews.length; zhangStart += ZHANG_BATCH_SIZE) {
    zhangBatchIndex += 1;
    const zhangBatch = zhangReviews.slice(zhangStart, zhangStart + ZHANG_BATCH_SIZE);
    const zhangListText = zhangBatch
      .map((zhangItem) => zhangItem.zhangIndex + '. ' + zhangItem.zhangContent)
      .join('\n');

    const zhangMessages = [
      { role: 'system', content: ZHANG_SYSTEM_PROMPT },
      { role: 'user', content: '评论列表（行首数字为 zhangIndex）：\n' + zhangListText }
    ];

    console.log('[评论分析] 第 ' + zhangBatchIndex + ' 批：发送给大模型的数据 =');
    console.log(JSON.stringify(zhangMessages, null, 2));

    const zhangLlm = await zhangLlmService.zhangCallLlm(zhangMessages);
    if (!zhangLlm.ok) {
      zhangRes.json({ code: zhangLlm.code, msg: zhangLlm.msg, data: null });
      return;
    }

    console.log('[评论分析] 第 ' + zhangBatchIndex + ' 批：大模型返回的数据 =');
    console.log(zhangLlm.zhangReply);

    zhangLlmLogs.push({
      zhangBatchIndex: zhangBatchIndex,
      zhangMessages: zhangMessages,
      zhangRawReply: zhangLlm.zhangReply,
      zhangUsage: zhangLlm.zhangUsage
    });

    const zhangParsed = zhangParseJson(zhangLlm.zhangReply);
    if (!zhangParsed) {
      console.error('[评论分析] LLM 返回无法解析为 JSON：', zhangLlm.zhangReply.slice(0, 300));
      zhangRes.json({ code: 5006, msg: 'LLM 返回内容不是合法 JSON，请重试', data: null });
      return;
    }

    const zhangBatchResults = zhangParsed.zhangResults || [];
    zhangBatch.forEach((zhangItem) => {
      const zhangMatch = zhangBatchResults.find((zhangR) => Number(zhangR.zhangIndex) === zhangItem.zhangIndex) || {};
      const zhangSentiment = ['好评', '中评', '差评'].indexOf(zhangMatch.zhangSentiment) >= 0
        ? zhangMatch.zhangSentiment
        : '中评';
      const zhangScore = Math.min(10, Math.max(1, Number(zhangMatch.zhangScore) || 5));
      zhangResults.push({
        zhangIndex: zhangItem.zhangIndex,
        zhangContent: zhangItem.zhangContent,
        zhangUser: zhangItem.zhangUser,
        zhangSentiment: zhangSentiment,
        zhangScore: zhangScore,
        zhangReason: String(zhangMatch.zhangReason || '').slice(0, 200),
        zhangFeatured: Boolean(zhangMatch.zhangFeatured)
      });
    });
  }

  zhangResults.sort((zhangA, zhangB) => zhangA.zhangIndex - zhangB.zhangIndex);

  try {
    await zhangReviewModel.zhangInsertResults(
      zhangResults.map((zhangItem) => ({
        zhangFileName: zhangFileName,
        zhangIndex: zhangItem.zhangIndex,
        zhangContent: zhangItem.zhangContent,
        zhangUser: zhangItem.zhangUser,
        zhangSentiment: zhangItem.zhangSentiment,
        zhangScore: zhangItem.zhangScore,
        zhangReason: zhangItem.zhangReason,
        zhangFeatured: zhangItem.zhangFeatured
      }))
    );
  } catch (zhangErr) {
    console.error('[评论分析] 结果入库失败：', zhangErr.message);
  }

  const zhangCount = { 好评: 0, 中评: 0, 差评: 0 };
  zhangResults.forEach((zhangItem) => {
    zhangCount[zhangItem.zhangSentiment] += 1;
  });

  const zhangPie = ['好评', '中评', '差评'].map((zhangName) => ({
    zhangName: zhangName,
    zhangValue: zhangCount[zhangName],
    zhangPercent: Math.round((zhangCount[zhangName] / zhangResults.length) * 1000) / 10
  }));

  const zhangFeatured = zhangResults.filter((zhangItem) => zhangItem.zhangFeatured).slice(0, 6);
  const zhangFallback = zhangResults
    .slice()
    .sort((zhangA, zhangB) => zhangB.zhangScore - zhangA.zhangScore)
    .slice(0, 3);
  const zhangFeaturedFinal = zhangFeatured.length > 0 ? zhangFeatured : zhangFallback;

  console.log('[评论分析] 统计结果 =', JSON.stringify(zhangCount));

  zhangRes.json({
    code: 0,
    msg: '评论分析完成',
    data: {
      zhangFileName: zhangFileName,
      zhangModel: zhangLlmService.ZHANG_MODEL,
      zhangTotal: zhangResults.length,
      zhangCount: zhangCount,
      zhangPie: zhangPie,
      zhangFeatured: zhangFeaturedFinal,
      zhangResults: zhangResults,
      zhangLlmLogs: zhangLlmLogs
    }
  });
}

/** 从 LLM 文本中提取 JSON（兼容 ```json 包裹） */
function zhangParseJson(zhangText) {
  const zhangRaw = String(zhangText || '');
  const zhangStart = zhangRaw.indexOf('{');
  const zhangEnd = zhangRaw.lastIndexOf('}');
  if (zhangStart === -1 || zhangEnd === -1 || zhangEnd <= zhangStart) return null;
  try {
    return JSON.parse(zhangRaw.slice(zhangStart, zhangEnd + 1));
  } catch (zhangErr) {
    return null;
  }
}

module.exports = { zhangDownloadTemplate, zhangDownloadSample, zhangAnalyze };
