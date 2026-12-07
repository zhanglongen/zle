/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 * 科技新闻数据访问层（Supabase / PostgreSQL，通过 PostgREST 接口读取）
 */
const zhangSupabaseUrl = String(process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const zhangSupabaseKey = String(process.env.SUPABASE_PUBLISHABLE_KEY || '');

/**
 * 组装 PostgREST 请求头
 */
function zhangBuildHeaders(zhangExtra) {
  return Object.assign(
    {
      apikey: zhangSupabaseKey,
      Authorization: 'Bearer ' + zhangSupabaseKey,
      Accept: 'application/json'
    },
    zhangExtra || {}
  );
}

/**
 * 请求 Supabase REST 接口，返回 { zhangRows, zhangTotal }
 */
async function zhangRequestNews(zhangQuery) {
  if (!zhangSupabaseUrl || !zhangSupabaseKey) {
    throw new Error('缺少 Supabase 配置，请检查 backend/.env 中的 SUPABASE_URL 与 SUPABASE_PUBLISHABLE_KEY');
  }

  const zhangRes = await fetch(zhangSupabaseUrl + '/rest/v1/zhang_news?' + zhangQuery, {
    headers: zhangBuildHeaders({ Prefer: 'count=exact' })
  });

  if (!zhangRes.ok) {
    const zhangText = await zhangRes.text();
    throw new Error('Supabase 返回异常：' + zhangRes.status + ' ' + zhangText);
  }

  const zhangRows = await zhangRes.json();
  const zhangRange = zhangRes.headers.get('content-range') || '';
  const zhangTotal = Number(zhangRange.split('/')[1]) || zhangRows.length;
  return { zhangRows: zhangRows, zhangTotal: zhangTotal };
}

/**
 * 查询新闻列表（置顶优先，其次按发布时间倒序）
 * @param {Object} zhangOptions category 分类 / keyword 关键词 / page 页码 / pageSize 每页条数
 */
async function zhangFindNewsList(zhangOptions) {
  const zhangPage = Math.max(1, Number(zhangOptions.page) || 1);
  const zhangPageSize = Math.min(50, Math.max(1, Number(zhangOptions.pageSize) || 6));
  const zhangOffset = (zhangPage - 1) * zhangPageSize;

  const zhangParams = [
    'select=zhang_news_id,zhang_news_title,zhang_news_summary,zhang_news_content,' +
      'zhang_news_category,zhang_news_source,zhang_news_author,' +
      'zhang_news_publish_time,zhang_news_view_count,zhang_news_is_top',
    'order=zhang_news_is_top.desc,zhang_news_publish_time.desc',
    'limit=' + zhangPageSize,
    'offset=' + zhangOffset
  ];

  const zhangCategory = String(zhangOptions.category || '').trim();
  if (zhangCategory) {
    zhangParams.push('zhang_news_category=eq.' + encodeURIComponent(zhangCategory));
  }

  const zhangKeyword = String(zhangOptions.keyword || '')
    .trim()
    .replace(/[,()*:%]/g, '');
  if (zhangKeyword) {
    const zhangLike = encodeURIComponent('*' + zhangKeyword + '*');
    zhangParams.push(
      'or=(zhang_news_title.ilike.' + zhangLike + ',zhang_news_summary.ilike.' + zhangLike + ')'
    );
  }

  const zhangResult = await zhangRequestNews(zhangParams.join('&'));
  return {
    zhangRows: zhangResult.zhangRows,
    zhangTotal: zhangResult.zhangTotal,
    zhangPage: zhangPage,
    zhangPageSize: zhangPageSize
  };
}

/**
 * 查询所有新闻分类（去重）
 */
async function zhangFindNewsCategories() {
  const zhangResult = await zhangRequestNews(
    'select=zhang_news_category&order=zhang_news_category.asc'
  );
  const zhangSeen = new Set();
  zhangResult.zhangRows.forEach((zhangRow) => {
    if (zhangRow.zhang_news_category) {
      zhangSeen.add(zhangRow.zhang_news_category);
    }
  });
  return Array.from(zhangSeen);
}

/**
 * 管理员：查询新闻列表（含正文，支持关键词与分页）
 */
async function zhangFindNewsAdminList(zhangOptions) {
  const zhangPage = Math.max(1, Number(zhangOptions.page) || 1);
  const zhangPageSize = Math.min(50, Math.max(1, Number(zhangOptions.pageSize) || 10));
  const zhangOffset = (zhangPage - 1) * zhangPageSize;

  const zhangParams = [
    'select=*',
    'order=zhang_news_is_top.desc,zhang_news_publish_time.desc',
    'limit=' + zhangPageSize,
    'offset=' + zhangOffset
  ];

  const zhangKeyword = String(zhangOptions.keyword || '')
    .trim()
    .replace(/[,()*:%]/g, '');
  if (zhangKeyword) {
    const zhangLike = encodeURIComponent('*' + zhangKeyword + '*');
    zhangParams.push(
      'or=(zhang_news_title.ilike.' + zhangLike + ',zhang_news_summary.ilike.' + zhangLike +
        ',zhang_news_category.ilike.' + zhangLike + ')'
    );
  }

  const zhangResult = await zhangRequestNews(zhangParams.join('&'));
  return {
    zhangRows: zhangResult.zhangRows,
    zhangTotal: zhangResult.zhangTotal,
    zhangPage: zhangPage,
    zhangPageSize: zhangPageSize
  };
}

/**
 * 管理员：按 id 查询单条新闻
 */
async function zhangFindNewsById(zhangId) {
  const zhangResult = await zhangRequestNews(
    'select=*&zhang_news_id=eq.' + encodeURIComponent(zhangId) + '&limit=1'
  );
  return zhangResult.zhangRows[0] || null;
}

/**
 * 组装写操作请求头
 */
function zhangBuildWriteHeaders() {
  return zhangBuildHeaders({
    'Content-Type': 'application/json',
    Prefer: 'return=representation'
  });
}

/**
 * 执行写操作（POST / PATCH / DELETE）
 */
async function zhangRequestWrite(zhangMethod, zhangQuery, zhangBody) {
  if (!zhangSupabaseUrl || !zhangSupabaseKey) {
    throw new Error('缺少 Supabase 配置，请检查 backend/.env 中的 SUPABASE_URL 与 SUPABASE_PUBLISHABLE_KEY');
  }

  const zhangOptions = {
    method: zhangMethod,
    headers: zhangBuildWriteHeaders()
  };
  if (zhangBody) {
    zhangOptions.body = JSON.stringify(zhangBody);
  }

  const zhangRes = await fetch(
    zhangSupabaseUrl + '/rest/v1/zhang_news?' + zhangQuery,
    zhangOptions
  );

  if (!zhangRes.ok) {
    const zhangText = await zhangRes.text();
    throw new Error('Supabase 写操作失败：' + zhangRes.status + ' ' + zhangText);
  }

  const zhangText = await zhangRes.text();
  return zhangText ? JSON.parse(zhangText) : [];
}

/**
 * 管理员：新增新闻
 */
async function zhangCreateNews(zhangNews) {
  const zhangRows = await zhangRequestWrite('POST', 'select=*', zhangNews);
  return zhangRows[0] || null;
}

/**
 * 管理员：更新新闻
 */
async function zhangUpdateNews(zhangId, zhangNews) {
  const zhangRows = await zhangRequestWrite(
    'PATCH',
    'zhang_news_id=eq.' + encodeURIComponent(zhangId) + '&select=*',
    zhangNews
  );
  return zhangRows[0] || null;
}

/**
 * 管理员：删除新闻
 */
async function zhangDeleteNews(zhangId) {
  await zhangRequestWrite('DELETE', 'zhang_news_id=eq.' + encodeURIComponent(zhangId));
  return true;
}

module.exports = {
  zhangFindNewsList,
  zhangFindNewsCategories,
  zhangFindNewsAdminList,
  zhangFindNewsById,
  zhangCreateNews,
  zhangUpdateNews,
  zhangDeleteNews
};

