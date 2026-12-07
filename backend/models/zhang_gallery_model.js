/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 图集数据访问层
 */
const zhangPool = require('../config/zhang_db');

/**
 * 查询图集列表（按拍摄日期倒序）
 */
async function zhangFindGalleryList() {
  const [zhangRows] = await zhangPool.query(
    'SELECT zhang_gallery_id, zhang_gallery_title, zhang_gallery_category, ' +
      'zhang_gallery_cover_url, zhang_gallery_desc, zhang_gallery_location, ' +
      'zhang_gallery_photographer, zhang_gallery_shoot_time, zhang_gallery_like_count ' +
      'FROM zhang_gallery ORDER BY zhang_gallery_shoot_time DESC'
  );
  return zhangRows;
}

module.exports = { zhangFindGalleryList };
