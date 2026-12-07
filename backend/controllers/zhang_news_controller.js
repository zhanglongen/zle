/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 科技新闻控制器（数据来源：Supabase PostgreSQL 表 zhang_news）
 */
const zhangNewsModel = require('../models/zhang_news_model');

/**
 * 获取科技新闻列表（支持分类、关键词、分页）
 */
async function zhangGetNewsList(zhangReq, zhangRes) {
  try {
    zhangRes.set('Cache-Control', 'no-store');

    const zhangResult = await zhangNewsModel.zhangFindNewsList({
      category: zhangReq.query.category,
      keyword: zhangReq.query.keyword,
      page: zhangReq.query.page,
      pageSize: zhangReq.query.pageSize
    });
    const zhangCategories = await zhangNewsModel.zhangFindNewsCategories();

    const zhangList = zhangResult.zhangRows.map((zhangRow) => ({
      zhangNewsId: zhangRow.zhang_news_id,
      zhangNewsTitle: zhangRow.zhang_news_title,
      zhangNewsSummary: zhangRow.zhang_news_summary,
      zhangNewsContent: zhangRow.zhang_news_content,
      zhangNewsCategory: zhangRow.zhang_news_category,
      zhangNewsSource: zhangRow.zhang_news_source,
      zhangNewsAuthor: zhangRow.zhang_news_author,
      zhangNewsPublishTime: zhangRow.zhang_news_publish_time,
      zhangNewsViewCount: zhangRow.zhang_news_view_count,
      zhangNewsIsTop: zhangRow.zhang_news_is_top
    }));

    zhangRes.json({
      code: 0,
      msg: '获取新闻列表成功',
      data: {
        zhangTotal: zhangResult.zhangTotal,
        zhangPage: zhangResult.zhangPage,
        zhangPageSize: zhangResult.zhangPageSize,
        zhangTotalPage: Math.max(1, Math.ceil(zhangResult.zhangTotal / zhangResult.zhangPageSize)),
        zhangCategories: zhangCategories,
        zhangList: zhangList
      }
    });
  } catch (zhangErr) {
    console.error('[新闻列表] 查询失败：', zhangErr);
    zhangRes.json({ code: 5001, msg: '新闻列表查询失败：' + zhangErr.message, data: null });
  }
}

module.exports = { zhangGetNewsList };
