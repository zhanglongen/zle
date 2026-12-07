/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 图集控制器
 */
const zhangGalleryModel = require('../models/zhang_gallery_model');

/**
 * 获取图文图集列表
 */
async function zhangGetGalleryList(zhangReq, zhangRes) {
  try {
    const zhangRows = await zhangGalleryModel.zhangFindGalleryList();

    const zhangList = zhangRows.map((zhangRow) => ({
      zhangGalleryId: zhangRow.zhang_gallery_id,
      zhangGalleryTitle: zhangRow.zhang_gallery_title,
      zhangGalleryCategory: zhangRow.zhang_gallery_category,
      zhangGalleryCoverUrl: zhangRow.zhang_gallery_cover_url,
      zhangGalleryDesc: zhangRow.zhang_gallery_desc,
      zhangGalleryLocation: zhangRow.zhang_gallery_location,
      zhangGalleryPhotographer: zhangRow.zhang_gallery_photographer,
      zhangGalleryShootTime: zhangRow.zhang_gallery_shoot_time,
      zhangGalleryLikeCount: zhangRow.zhang_gallery_like_count
    }));

    zhangRes.json({ code: 0, msg: '获取图集列表成功', data: { zhangTotal: zhangList.length, zhangList: zhangList } });
  } catch (zhangErr) {
    console.error('[图集列表] 查询失败：', zhangErr);
    zhangRes.json({ code: 5001, msg: '图集列表查询失败', data: null });
  }
}

module.exports = { zhangGetGalleryList };
