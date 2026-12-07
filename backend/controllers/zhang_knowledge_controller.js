/**
 * 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 * 知识库控制器：文件上传解析（TXT / PDF）、分片入库、关键词检索 + LLM 问答
 */
const fs = require('fs');
const path = require('path');
const zhangKnowledgeModel = require('../models/zhang_knowledge_model');
const zhangLlmService = require('../services/zhang_llm_service');

const ZHANG_UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const ZHANG_MAX_BASE64 = 20 * 1024 * 1024;

/** 获取知识库文件列表 */
async function zhangGetFiles(zhangReq, zhangRes) {
  try {
    const zhangRows = await zhangKnowledgeModel.zhangFindFiles();
    const zhangList = zhangRows.map((zhangRow) => ({
      zhangFileId: zhangRow.zhang_file_id,
      zhangFileName: zhangRow.zhang_file_name,
      zhangFileType: zhangRow.zhang_file_type,
      zhangFileSize: zhangRow.zhang_file_size,
      zhangFileChunkCount: zhangRow.zhang_file_chunk_count,
      zhangFileStatus: zhangRow.zhang_file_status,
      zhangFileUploadTime: zhangRow.zhang_file_upload_time
    }));
    zhangRes.json({ code: 0, msg: '获取知识库文件成功', data: { zhangTotal: zhangList.length, zhangList: zhangList } });
  } catch (zhangErr) {
    console.error('[知识库] 查询文件失败：', zhangErr);
    zhangRes.json({ code: 5001, msg: '知识库文件查询失败', data: null });
  }
}

/** 上传并解析单个文件：txt 直读，pdf 用 pdf-parse 抽取文本 */
async function zhangUploadFile(zhangReq, zhangRes) {
  const { zhangFileName, zhangFileType, zhangFileBase64 } = zhangReq.body || {};

  if (!zhangFileName || typeof zhangFileName !== 'string') {
    zhangRes.json({ code: 4001, msg: '缺少文件名 zhangFileName', data: null });
    return;
  }
  if (!zhangFileBase64 || typeof zhangFileBase64 !== 'string') {
    zhangRes.json({ code: 4002, msg: '缺少文件内容 zhangFileBase64', data: null });
    return;
  }
  if (zhangFileBase64.length > ZHANG_MAX_BASE64) {
    zhangRes.json({ code: 4003, msg: '文件过大，请上传 10MB 以内的文件', data: null });
    return;
  }

  const zhangExt = (zhangFileType || zhangFileName.split('.').pop() || '').toLowerCase();
  if (['txt', 'pdf'].indexOf(zhangExt) === -1) {
    zhangRes.json({ code: 4004, msg: '仅支持 TXT 与 PDF 文件', data: null });
    return;
  }

  const zhangBuffer = Buffer.from(zhangFileBase64, 'base64');
  if (zhangBuffer.length === 0) {
    zhangRes.json({ code: 4005, msg: '文件内容为空', data: null });
    return;
  }

  let zhangText = '';
  try {
    if (zhangExt === 'pdf') {
      const pdfParse = require('pdf-parse');
      const zhangPdf = await pdfParse(zhangBuffer);
      zhangText = zhangPdf.text || '';
    } else {
      zhangText = zhangBuffer.toString('utf8');
    }
  } catch (zhangErr) {
    console.error('[知识库] 文件解析失败：', zhangErr);
    zhangRes.json({ code: 5002, msg: '文件解析失败：' + zhangErr.message, data: null });
    return;
  }

  const zhangChunks = zhangSplitText(zhangText);
  if (zhangChunks.length === 0) {
    zhangRes.json({ code: 4006, msg: '未能从文件中提取到有效文字内容', data: null });
    return;
  }

  try {
    if (!fs.existsSync(ZHANG_UPLOAD_DIR)) {
      fs.mkdirSync(ZHANG_UPLOAD_DIR, { recursive: true });
    }
    const zhangSaveName = Date.now() + '_' + zhangFileName.replace(/[\\/:*?"<>|]/g, '_');
    const zhangSavePath = path.join(ZHANG_UPLOAD_DIR, zhangSaveName);
    fs.writeFileSync(zhangSavePath, zhangBuffer);

    const zhangFileId = await zhangKnowledgeModel.zhangInsertFile({
      zhangName: zhangFileName,
      zhangType: zhangExt,
      zhangSize: zhangBuffer.length,
      zhangChunkCount: zhangChunks.length,
      zhangPath: 'uploads/' + zhangSaveName
    });
    await zhangKnowledgeModel.zhangInsertChunks(zhangFileId, zhangChunks);

    console.log('[知识库] 上传成功：', zhangFileName, '分片数 =', zhangChunks.length);

    zhangRes.json({
      code: 0,
      msg: '文件解析成功，已切分为 ' + zhangChunks.length + ' 个知识分片',
      data: {
        zhangFileId: zhangFileId,
        zhangFileName: zhangFileName,
        zhangFileType: zhangExt,
        zhangFileSize: zhangBuffer.length,
        zhangFileChunkCount: zhangChunks.length,
        zhangTextPreview: zhangText.slice(0, 300),
        zhangChunksPreview: zhangChunks.slice(0, 3)
      }
    });
  } catch (zhangErr) {
    console.error('[知识库] 入库失败：', zhangErr);
    zhangRes.json({ code: 5003, msg: '知识库入库失败：' + zhangErr.message, data: null });
  }
}

/** 删除知识库文件（含分片与磁盘文件） */
async function zhangRemoveFile(zhangReq, zhangRes) {
  const zhangFileId = Number(zhangReq.params.zhangFileId);
  if (!Number.isInteger(zhangFileId) || zhangFileId <= 0) {
    zhangRes.json({ code: 4001, msg: '文件 ID 不合法', data: null });
    return;
  }

  try {
    const zhangAffected = await zhangKnowledgeModel.zhangDeleteFile(zhangFileId);
    if (zhangAffected === 0) {
      zhangRes.json({ code: 4004, msg: '文件不存在或已删除', data: null });
      return;
    }
    console.log('[知识库] 已删除文件 ID =', zhangFileId);
    zhangRes.json({ code: 0, msg: '删除成功', data: { zhangFileId: zhangFileId } });
  } catch (zhangErr) {
    console.error('[知识库] 删除失败：', zhangErr);
    zhangRes.json({ code: 5004, msg: '删除失败', data: null });
  }
}

/** 客服问答：关键词检索 top3 分片 + LLM 生成回答 */
async function zhangAsk(zhangReq, zhangRes) {
  const zhangQuestion = (zhangReq.body && zhangReq.body.zhangQuestion ? zhangReq.body.zhangQuestion : '').trim();
  const zhangFileIds = zhangReq.body && Array.isArray(zhangReq.body.zhangFileIds) ? zhangReq.body.zhangFileIds : [];

  if (!zhangQuestion) {
    zhangRes.json({ code: 4001, msg: '请输入问题', data: null });
    return;
  }

  try {
    const zhangChunks = await zhangKnowledgeModel.zhangFindChunks(zhangFileIds);
    if (zhangChunks.length === 0) {
      zhangRes.json({ code: 4007, msg: '知识库还没有可用内容，请先上传文件', data: null });
      return;
    }

    const zhangTop = zhangRankChunks(zhangQuestion, zhangChunks).slice(0, 3);
    const zhangContext = zhangTop
      .map((zhangItem, zhangIndex) => '【片段' + (zhangIndex + 1) + '】' + zhangItem.zhangContent)
      .join('\n\n');

    const zhangMessages = [
      {
        role: 'system',
        content:
          '你是知识库客服助手。请严格依据下面提供的知识库片段回答用户问题，' +
          '不要编造片段之外的信息；如果片段中没有答案，请直接说明"知识库中未找到相关内容"。\n\n' +
          '知识库片段：\n' + zhangContext
      },
      { role: 'user', content: zhangQuestion }
    ];

    console.log('[知识库问答] 用户问题 =', zhangQuestion);
    console.log('[知识库问答] 命中的分片 ID =', zhangTop.map((zhangItem) => zhangItem.zhangChunkId));

    const zhangLlm = await zhangLlmService.zhangCallLlm(zhangMessages);
    if (!zhangLlm.ok) {
      zhangRes.json({ code: zhangLlm.code, msg: zhangLlm.msg, data: zhangLlm.zhangRaw || null });
      return;
    }

    zhangRes.json({
      code: 0,
      msg: '回答成功',
      data: {
        zhangModel: zhangLlmService.ZHANG_MODEL,
        zhangReply: zhangLlm.zhangReply,
        zhangUsage: zhangLlm.zhangUsage,
        zhangSources: zhangTop.map((zhangItem) => ({
          zhangChunkId: zhangItem.zhangChunkId,
          zhangFileName: zhangItem.zhangFileName,
          zhangChunkIndex: zhangItem.zhangIndex,
          zhangScore: zhangItem.zhangScore,
          zhangContent: zhangItem.zhangContent
        }))
      }
    });
  } catch (zhangErr) {
    console.error('[知识库] 问答失败：', zhangErr);
    zhangRes.json({ code: 5005, msg: '知识库问答失败', data: null });
  }
}

/** 按 400 字切分，相邻分片重叠 60 字 */
function zhangSplitText(zhangText) {
  const zhangClean = String(zhangText || '').replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (!zhangClean) return [];

  const zhangSize = 400;
  const zhangOverlap = 60;
  const zhangChunks = [];
  let zhangStart = 0;
  while (zhangStart < zhangClean.length) {
    const zhangPiece = zhangClean.slice(zhangStart, zhangStart + zhangSize).trim();
    if (zhangPiece) zhangChunks.push(zhangPiece);
    if (zhangStart + zhangSize >= zhangClean.length) break;
    zhangStart += zhangSize - zhangOverlap;
  }
  return zhangChunks;
}

/** 中文按二元字组打分，返回按相关度倒序的分片 */
function zhangRankChunks(zhangQuestion, zhangChunks) {
  const zhangQueryGrams = zhangToGrams(zhangQuestion);
  return zhangChunks
    .map((zhangRow) => {
      const zhangContent = zhangRow.zhang_chunk_content || '';
      const zhangGrams = zhangToGrams(zhangContent);
      let zhangScore = 0;
      zhangQueryGrams.forEach((zhangGram) => {
        if (zhangGrams.has(zhangGram)) zhangScore += 1;
      });
      return {
        zhangChunkId: zhangRow.zhang_chunk_id,
        zhangIndex: zhangRow.zhang_chunk_index,
        zhangFileName: zhangRow.zhang_file_name,
        zhangContent: zhangContent,
        zhangScore: zhangScore
      };
    })
    .sort((zhangA, zhangB) => zhangB.zhangScore - zhangA.zhangScore);
}

/** 生成二元字组集合（去掉标点与空白） */
function zhangToGrams(zhangText) {
  const zhangPure = String(zhangText || '').replace(/[\s\p{P}\p{S}]/gu, '').toLowerCase();
  const zhangSet = new Set();
  for (let zhangI = 0; zhangI < zhangPure.length - 1; zhangI += 1) {
    zhangSet.add(zhangPure.slice(zhangI, zhangI + 2));
  }
  if (zhangPure.length === 1) zhangSet.add(zhangPure);
  return zhangSet;
}

module.exports = { zhangGetFiles, zhangUploadFile, zhangRemoveFile, zhangAsk };
