/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理控制器：概览、用户管理、新闻增删改查
 */
const zhangAdminModel = require('../models/zhang_admin_model');
const zhangNewsModel = require('../models/zhang_news_model');

const ZHANG_UUID_REG = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* ---------- 概览 ---------- */
async function zhangGetOverview(zhangReq, zhangRes) {
  const zhangUserStats = await zhangAdminModel.zhangGetUserStats();
  const zhangNewsResult = await zhangNewsModel.zhangFindNewsAdminList({ page: 1, pageSize: 1 });

  zhangRes.json({
    code: 0,
    msg: 'ok',
    data: {
      zhangUserTotal: zhangUserStats.zhangTotal,
      zhangUserDisabled: zhangUserStats.zhangDisabled,
      zhangAdminCount: zhangUserStats.zhangAdmins,
      zhangNewsTotal: zhangNewsResult.zhangTotal
    }
  });
}

/* ---------- 用户管理 ---------- */
async function zhangGetUsers(zhangReq, zhangRes) {
  const zhangResult = await zhangAdminModel.zhangFindUsers({
    page: zhangReq.query.page,
    pageSize: zhangReq.query.pageSize,
    keyword: zhangReq.query.keyword
  });

  zhangRes.json({
    code: 0,
    msg: 'ok',
    data: {
      zhangList: zhangResult.zhangRows,
      zhangTotal: zhangResult.zhangTotal,
      zhangPage: zhangResult.zhangPage,
      zhangPageSize: zhangResult.zhangPageSize
    }
  });
}

async function zhangUpdateUserStatus(zhangReq, zhangRes) {
  const zhangUserId = Number(zhangReq.params.zhangUserId);
  const zhangStatus = Number((zhangReq.body || {}).zhangStatus);

  if (!Number.isInteger(zhangUserId) || zhangUserId <= 0) {
    zhangRes.json({ code: 4001, msg: '用户 id 不合法', data: null });
    return;
  }
  if (zhangStatus !== 0 && zhangStatus !== 1) {
    zhangRes.json({ code: 4002, msg: '状态只能是 0（禁用）或 1（启用）', data: null });
    return;
  }

  const zhangTarget = await zhangAdminModel.zhangFindUserById(zhangUserId);
  if (!zhangTarget) {
    zhangRes.json({ code: 4004, msg: '用户不存在', data: null });
    return;
  }
  if (Number(zhangTarget.zhang_role) === 9) {
    zhangRes.json({ code: 4005, msg: '不能修改管理员账号的状态', data: null });
    return;
  }

  await zhangAdminModel.zhangUpdateUserStatus(zhangUserId, zhangStatus);
  console.log('[后台] 用户状态变更：', zhangTarget.zhang_username, '->', zhangStatus);

  zhangRes.json({
    code: 0,
    msg: zhangStatus === 1 ? '已启用该用户' : '已禁用该用户',
    data: { zhangUserId: zhangUserId, zhangStatus: zhangStatus }
  });
}

/* ---------- 新闻管理 ---------- */
async function zhangGetNews(zhangReq, zhangRes) {
  const zhangResult = await zhangNewsModel.zhangFindNewsAdminList({
    page: zhangReq.query.page,
    pageSize: zhangReq.query.pageSize,
    keyword: zhangReq.query.keyword
  });

  zhangRes.json({
    code: 0,
    msg: 'ok',
    data: {
      zhangList: zhangResult.zhangRows,
      zhangTotal: zhangResult.zhangTotal,
      zhangPage: zhangResult.zhangPage,
      zhangPageSize: zhangResult.zhangPageSize
    }
  });
}

async function zhangGetNewsDetail(zhangReq, zhangRes) {
  const zhangId = zhangReq.params.zhangNewsId;
  if (!ZHANG_UUID_REG.test(zhangId)) {
    zhangRes.json({ code: 4001, msg: '新闻 id 不合法', data: null });
    return;
  }

  const zhangNews = await zhangNewsModel.zhangFindNewsById(zhangId);
  if (!zhangNews) {
    zhangRes.json({ code: 4004, msg: '新闻不存在', data: null });
    return;
  }
  zhangRes.json({ code: 0, msg: 'ok', data: { zhangNews } });
}

/**
 * 校验并整理新闻请求体
 * @returns {{ zhangError: string|null, zhangNews: Object }}
 */
function zhangBuildNewsPayload(zhangBody) {
  const zhangSource = zhangBody || {};
  const zhangText = {
    zhang_news_title: String(zhangSource.zhangNewsTitle || '').trim(),
    zhang_news_summary: String(zhangSource.zhangNewsSummary || '').trim(),
    zhang_news_content: String(zhangSource.zhangNewsContent || '').trim(),
    zhang_news_category: String(zhangSource.zhangNewsCategory || '').trim(),
    zhang_news_source: String(zhangSource.zhangNewsSource || '').trim(),
    zhang_news_author: String(zhangSource.zhangNewsAuthor || '').trim()
  };

  const zhangRequired = [
    ['zhang_news_title', '标题'],
    ['zhang_news_summary', '摘要'],
    ['zhang_news_content', '正文'],
    ['zhang_news_category', '分类'],
    ['zhang_news_source', '来源'],
    ['zhang_news_author', '作者']
  ];
  for (let i = 0; i < zhangRequired.length; i++) {
    if (!zhangText[zhangRequired[i][0]]) {
      return { zhangError: zhangRequired[i][1] + '不能为空', zhangNews: null };
    }
  }

  const zhangPublishTime = zhangSource.zhangNewsPublishTime
    ? new Date(zhangSource.zhangNewsPublishTime)
    : new Date();
  if (Number.isNaN(zhangPublishTime.getTime())) {
    return { zhangError: '发布时间格式不合法', zhangNews: null };
  }

  zhangText.zhang_news_publish_time = zhangPublishTime.toISOString();
  zhangText.zhang_news_is_top = Boolean(zhangSource.zhangNewsIsTop);
  zhangText.zhang_news_view_count = Math.max(0, Number(zhangSource.zhangNewsViewCount) || 0);

  return { zhangError: null, zhangNews: zhangText };
}

async function zhangCreateNews(zhangReq, zhangRes) {
  const zhangBuilt = zhangBuildNewsPayload(zhangReq.body);
  if (zhangBuilt.zhangError) {
    zhangRes.json({ code: 4002, msg: zhangBuilt.zhangError, data: null });
    return;
  }

  const zhangNews = await zhangNewsModel.zhangCreateNews(zhangBuilt.zhangNews);
  console.log('[后台] 新增新闻：', zhangNews && zhangNews.zhang_news_title);
  zhangRes.json({ code: 0, msg: '新增成功', data: { zhangNews } });
}

async function zhangUpdateNews(zhangReq, zhangRes) {
  const zhangId = zhangReq.params.zhangNewsId;
  if (!ZHANG_UUID_REG.test(zhangId)) {
    zhangRes.json({ code: 4001, msg: '新闻 id 不合法', data: null });
    return;
  }

  const zhangBuilt = zhangBuildNewsPayload(zhangReq.body);
  if (zhangBuilt.zhangError) {
    zhangRes.json({ code: 4002, msg: zhangBuilt.zhangError, data: null });
    return;
  }

  const zhangNews = await zhangNewsModel.zhangUpdateNews(zhangId, zhangBuilt.zhangNews);
  if (!zhangNews) {
    zhangRes.json({ code: 4004, msg: '新闻不存在', data: null });
    return;
  }
  console.log('[后台] 更新新闻：', zhangNews.zhang_news_title);
  zhangRes.json({ code: 0, msg: '保存成功', data: { zhangNews } });
}

async function zhangDeleteNews(zhangReq, zhangRes) {
  const zhangId = zhangReq.params.zhangNewsId;
  if (!ZHANG_UUID_REG.test(zhangId)) {
    zhangRes.json({ code: 4001, msg: '新闻 id 不合法', data: null });
    return;
  }

  const zhangNews = await zhangNewsModel.zhangFindNewsById(zhangId);
  if (!zhangNews) {
    zhangRes.json({ code: 4004, msg: '新闻不存在', data: null });
    return;
  }

  await zhangNewsModel.zhangDeleteNews(zhangId);
  console.log('[后台] 删除新闻：', zhangNews.zhang_news_title);
  zhangRes.json({ code: 0, msg: '已删除', data: { zhangNewsId: zhangId } });
}

module.exports = {
  zhangGetOverview,
  zhangGetUsers,
  zhangUpdateUserStatus,
  zhangGetNews,
  zhangGetNewsDetail,
  zhangCreateNews,
  zhangUpdateNews,
  zhangDeleteNews
};
