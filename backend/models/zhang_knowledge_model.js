/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 * 知识库数据访问层：知识库文件表与文本分片表
 */
const zhangPool = require('../config/zhang_db');

/** 查询全部知识库文件 */
async function zhangFindFiles() {
  const [zhangRows] = await zhangPool.query(
    'SELECT zhang_file_id, zhang_file_name, zhang_file_type, zhang_file_size, ' +
      'zhang_file_chunk_count, zhang_file_status, zhang_file_upload_time ' +
      'FROM zhang_knowledge_file ORDER BY zhang_file_upload_time DESC, zhang_file_id DESC'
  );
  return zhangRows;
}

/** 新增知识库文件记录，返回自增主键 */
async function zhangInsertFile(zhangFile) {
  const [zhangResult] = await zhangPool.query(
    'INSERT INTO zhang_knowledge_file ' +
      '(zhang_file_name, zhang_file_type, zhang_file_size, zhang_file_chunk_count, zhang_file_status, zhang_file_upload_time, zhang_file_path) ' +
      'VALUES (?, ?, ?, ?, ?, NOW(), ?)',
    [
      zhangFile.zhangName,
      zhangFile.zhangType,
      zhangFile.zhangSize,
      zhangFile.zhangChunkCount,
      '已解析',
      zhangFile.zhangPath
    ]
  );
  return zhangResult.insertId;
}

/** 批量写入文本分片 */
async function zhangInsertChunks(zhangFileId, zhangChunks) {
  if (zhangChunks.length === 0) {
    return;
  }
  const zhangValues = zhangChunks.map((zhangText, zhangIndex) => [
    zhangFileId,
    zhangIndex + 1,
    zhangText,
    zhangText.length
  ]);
  await zhangPool.query(
    'INSERT INTO zhang_knowledge_chunk (zhang_file_id, zhang_chunk_index, zhang_chunk_content, zhang_chunk_chars) VALUES ?',
    [zhangValues]
  );
}

/** 删除文件记录及其分片 */
async function zhangDeleteFile(zhangFileId) {
  await zhangPool.query('DELETE FROM zhang_knowledge_chunk WHERE zhang_file_id = ?', [zhangFileId]);
  const [zhangResult] = await zhangPool.query(
    'DELETE FROM zhang_knowledge_file WHERE zhang_file_id = ?',
    [zhangFileId]
  );
  return zhangResult.affectedRows;
}

/**
 * 查询全部（或指定文件的）分片，用于关键词检索
 * @param {number[]} zhangFileIds 为空表示全部文件
 */
async function zhangFindChunks(zhangFileIds) {
  let zhangSql =
    'SELECT c.zhang_chunk_id, c.zhang_file_id, c.zhang_chunk_index, c.zhang_chunk_content, ' +
    'f.zhang_file_name ' +
    'FROM zhang_knowledge_chunk c ' +
    'JOIN zhang_knowledge_file f ON f.zhang_file_id = c.zhang_file_id ';
  const zhangParams = [];

  if (Array.isArray(zhangFileIds) && zhangFileIds.length > 0) {
    zhangSql += 'WHERE c.zhang_file_id IN (?) ';
    zhangParams.push(zhangFileIds);
  }

  zhangSql += 'ORDER BY c.zhang_file_id, c.zhang_chunk_index';
  const [zhangRows] = await zhangPool.query(zhangSql, zhangParams);
  return zhangRows;
}

module.exports = {
  zhangFindFiles,
  zhangInsertFile,
  zhangInsertChunks,
  zhangDeleteFile,
  zhangFindChunks
};
