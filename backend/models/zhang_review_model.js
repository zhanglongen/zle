/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 * 商业评论分析结果数据访问层
 */
const zhangPool = require('../config/zhang_db');

/** 批量写入分析结果 */
async function zhangInsertResults(zhangRows) {
  if (zhangRows.length === 0) return 0;
  const zhangValues = zhangRows.map((zhangRow) => [
    zhangRow.zhangFileName,
    zhangRow.zhangIndex,
    zhangRow.zhangContent,
    zhangRow.zhangUser,
    zhangRow.zhangSentiment,
    zhangRow.zhangScore,
    zhangRow.zhangReason,
    zhangRow.zhangFeatured ? 1 : 0,
    new Date()
  ]);
  const [zhangResult] = await zhangPool.query(
    'INSERT INTO zhang_review_result ' +
      '(zhang_file_name, zhang_review_index, zhang_review_content, zhang_review_user, ' +
      'zhang_sentiment, zhang_score, zhang_reason, zhang_featured, zhang_analysis_time) VALUES ?',
    [zhangValues]
  );
  return zhangResult.affectedRows;
}

module.exports = { zhangInsertResults };
