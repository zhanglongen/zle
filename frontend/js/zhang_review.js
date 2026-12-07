/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 * 商业评论分析页脚本：上传 Excel → POST /api/review/analyze → canvas 饼图 + 精选评论
 */
(function zhangInitReview() {
  const ZHANG_ANALYZE_PATH = '/api/review/analyze';
  const ZHANG_COLORS = { 好评: '#3ddc97', 中评: '#ffd166', 差评: '#f0616f' };

  const zhangDropArea = document.getElementById('zhangDropArea');
  const zhangFileInput = document.getElementById('zhangFileInput');
  const zhangPickList = document.getElementById('zhangPickList');
  const zhangAnalyzeBtn = document.getElementById('zhangAnalyzeBtn');
  const zhangResultMsg = document.getElementById('zhangResultMsg');
  const zhangResultSection = document.getElementById('zhangResultSection');
  const zhangReviewTotal = document.getElementById('zhangReviewTotal');
  const zhangPieCanvas = document.getElementById('zhangPieCanvas');

  let zhangPicked = null;

  zhangFileInput.addEventListener('change', () => zhangHandlePick(zhangFileInput.files));
  zhangDropArea.addEventListener('dragover', (zhangEvent) => {
    zhangEvent.preventDefault();
    zhangDropArea.classList.add('zhang_drag_over');
  });
  zhangDropArea.addEventListener('dragleave', () => zhangDropArea.classList.remove('zhang_drag_over'));
  zhangDropArea.addEventListener('drop', (zhangEvent) => {
    zhangEvent.preventDefault();
    zhangDropArea.classList.remove('zhang_drag_over');
    zhangHandlePick(zhangEvent.dataTransfer.files);
  });
  zhangAnalyzeBtn.addEventListener('click', zhangHandleAnalyze);

  console.log('[评论分析] 页面已就绪，分析接口 = ' + ZHANG_ANALYZE_PATH);
  zhangDrawPie([{ zhangName: '好评', zhangValue: 0 }, { zhangName: '中评', zhangValue: 0 }, { zhangName: '差评', zhangValue: 0 }], true);

  function zhangHandlePick(zhangFiles) {
    if (!zhangFiles || zhangFiles.length === 0) return;
    const zhangFile = zhangFiles[0];
    const zhangName = zhangFile.name.toLowerCase();
    if (!zhangName.endsWith('.xlsx') && !zhangName.endsWith('.xls')) {
      zhangShowMsg(false, '仅支持 .xlsx / .xls 文件');
      return;
    }
    if (zhangFile.size > 10 * 1024 * 1024) {
      zhangShowMsg(false, '文件超过 10MB');
      return;
    }
    zhangPicked = zhangFile;
    zhangRenderPick();
  }

  function zhangRenderPick() {
    zhangPickList.innerHTML = '';
    if (!zhangPicked) return;
    const zhangItem = document.createElement('li');
    zhangItem.className = 'zhang_pick_item';

    const zhangName = document.createElement('span');
    zhangName.textContent = zhangPicked.name + '（' + (zhangPicked.size / 1024).toFixed(1) + ' KB）';

    const zhangRemove = document.createElement('button');
    zhangRemove.className = 'zhang_pick_remove';
    zhangRemove.type = 'button';
    zhangRemove.textContent = '移除';
    zhangRemove.addEventListener('click', () => {
      zhangPicked = null;
      zhangFileInput.value = '';
      zhangRenderPick();
    });

    zhangItem.appendChild(zhangName);
    zhangItem.appendChild(zhangRemove);
    zhangPickList.appendChild(zhangItem);
  }

  async function zhangHandleAnalyze() {
    if (!zhangPicked) {
      zhangShowMsg(false, '请先选择一个 Excel 文件');
      return;
    }

    zhangAnalyzeBtn.disabled = true;
    zhangShowMsg(true, '正在解析 Excel 并逐条调用 LLM 判断，请稍候……');

    try {
      const zhangBase64 = await zhangReadBase64(zhangPicked);
      const zhangPayload = { zhangFileName: zhangPicked.name, zhangFileBase64: zhangBase64 };
      console.log('[评论分析] 上传文件：', zhangPicked.name);

      const zhangRes = await fetch(ZHANG_ANALYZE_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zhangPayload)
      });
      const zhangJson = await zhangRes.json();
      console.log('[评论分析] 后端返回：', zhangJson);

      if (zhangJson.code !== 0) {
        console.error('[评论分析] 分析失败：', zhangJson);
        zhangShowMsg(false, '分析失败：' + zhangJson.msg + '（code=' + zhangJson.code + '）');
        return;
      }

      const zhangData = zhangJson.data;
      console.log('[评论分析] 统计结果：', zhangData.zhangCount);
      console.log('[评论分析] 精选评论：', zhangData.zhangFeatured);
      console.log('[评论分析] 逐条结果：', zhangData.zhangResults);

      // 打印每批「发送给大模型」与「大模型返回」的原始数据
      (zhangData.zhangLlmLogs || []).forEach((zhangLog) => {
        console.group('[评论分析] 第 ' + zhangLog.zhangBatchIndex + ' 批 LLM 交互');
        console.log('发送给大模型的数据：', zhangLog.zhangMessages);
        console.log('从大模型获得的数据（原始文本）：', zhangLog.zhangRawReply);
        try {
          console.log('从大模型获得的数据（已解析 JSON）：', JSON.parse(zhangLog.zhangRawReply));
        } catch (zhangParseErr) {
          console.warn('原始返回不是纯 JSON，已由后端容错解析');
        }
        console.log('token 用量：', zhangLog.zhangUsage);
        console.groupEnd();
      });

      zhangShowMsg(true, '「' + zhangData.zhangFileName + '」分析完成，共 ' + zhangData.zhangTotal + ' 条评论');
      zhangReviewTotal.textContent = zhangData.zhangTotal + ' 条';
      zhangRenderResult(zhangData);
    } catch (zhangErr) {
      console.error('[评论分析] 请求异常：', zhangErr);
      zhangShowMsg(false, '请求异常，请确认后端服务已在 8528 端口启动。');
    } finally {
      zhangAnalyzeBtn.disabled = false;
    }
  }

  function zhangRenderResult(zhangData) {
    zhangResultSection.hidden = false;

    document.getElementById('zhangStatTotal').textContent = zhangData.zhangTotal;
    document.getElementById('zhangStatGood').textContent = zhangData.zhangCount['好评'];
    document.getElementById('zhangStatMid').textContent = zhangData.zhangCount['中评'];
    document.getElementById('zhangStatBad').textContent = zhangData.zhangCount['差评'];

    zhangDrawPie(zhangData.zhangPie, false);
    zhangRenderLegend(zhangData.zhangPie);
    zhangRenderFeatured(zhangData.zhangFeatured);
    zhangRenderDetails(zhangData.zhangResults);
  }

  /** canvas 饼图：不依赖任何图表库 */
  function zhangDrawPie(zhangPie, zhangEmpty) {
    const zhangCtx = zhangPieCanvas.getContext('2d');
    const zhangSize = zhangPieCanvas.width;
    const zhangCenter = zhangSize / 2;
    const zhangRadius = zhangSize / 2 - 12;
    const zhangTotal = zhangPie.reduce((zhangSum, zhangItem) => zhangSum + zhangItem.zhangValue, 0);

    zhangCtx.clearRect(0, 0, zhangSize, zhangSize);

    if (zhangTotal === 0) {
      zhangCtx.beginPath();
      zhangCtx.arc(zhangCenter, zhangCenter, zhangRadius, 0, Math.PI * 2);
      zhangCtx.fillStyle = 'rgba(255,255,255,0.06)';
      zhangCtx.fill();
      zhangCtx.strokeStyle = 'rgba(255,255,255,0.18)';
      zhangCtx.lineWidth = 2;
      zhangCtx.stroke();
      zhangCtx.fillStyle = 'rgba(255,255,255,0.5)';
      zhangCtx.font = '14px system-ui, sans-serif';
      zhangCtx.textAlign = 'center';
      zhangCtx.fillText('等待分析', zhangCenter, zhangCenter + 5);
      return;
    }

    let zhangAngle = -Math.PI / 2;
    zhangPie.forEach((zhangItem) => {
      if (zhangItem.zhangValue <= 0) return;
      const zhangSlice = (zhangItem.zhangValue / zhangTotal) * Math.PI * 2;
      zhangCtx.beginPath();
      zhangCtx.moveTo(zhangCenter, zhangCenter);
      zhangCtx.arc(zhangCenter, zhangCenter, zhangRadius, zhangAngle, zhangAngle + zhangSlice);
      zhangCtx.closePath();
      zhangCtx.fillStyle = ZHANG_COLORS[zhangItem.zhangName] || '#7b61ff';
      zhangCtx.fill();
      zhangCtx.strokeStyle = 'rgba(8,14,32,0.85)';
      zhangCtx.lineWidth = 2;
      zhangCtx.stroke();
      zhangAngle += zhangSlice;
    });

    // 中心留白 + 总数
    zhangCtx.beginPath();
    zhangCtx.arc(zhangCenter, zhangCenter, zhangRadius * 0.52, 0, Math.PI * 2);
    zhangCtx.fillStyle = 'rgba(8,14,32,0.92)';
    zhangCtx.fill();

    zhangCtx.fillStyle = '#e8eefc';
    zhangCtx.font = 'bold 26px system-ui, sans-serif';
    zhangCtx.textAlign = 'center';
    zhangCtx.fillText(String(zhangTotal), zhangCenter, zhangCenter - 2);
    zhangCtx.fillStyle = 'rgba(255,255,255,0.55)';
    zhangCtx.font = '12px system-ui, sans-serif';
    zhangCtx.fillText('条评论', zhangCenter, zhangCenter + 20);
  }

  function zhangRenderLegend(zhangPie) {
    const zhangLegend = document.getElementById('zhangLegend');
    zhangLegend.innerHTML = '';
    const zhangTotal = zhangPie.reduce((zhangSum, zhangItem) => zhangSum + zhangItem.zhangValue, 0) || 1;

    zhangPie.forEach((zhangItem) => {
      const zhangLi = document.createElement('li');
      zhangLi.className = 'zhang_legend_item';

      const zhangDot = document.createElement('span');
      zhangDot.className = 'zhang_legend_dot';
      zhangDot.style.background = ZHANG_COLORS[zhangItem.zhangName] || '#7b61ff';

      const zhangName = document.createElement('span');
      zhangName.className = 'zhang_legend_name';
      zhangName.textContent = zhangItem.zhangName;

      const zhangValue = document.createElement('span');
      zhangValue.className = 'zhang_legend_value';
      zhangValue.textContent = zhangItem.zhangValue + ' 条 · ' +
        Math.round((zhangItem.zhangValue / zhangTotal) * 1000) / 10 + '%';

      zhangLi.appendChild(zhangDot);
      zhangLi.appendChild(zhangName);
      zhangLi.appendChild(zhangValue);
      zhangLegend.appendChild(zhangLi);
    });
  }

  function zhangRenderFeatured(zhangFeatured) {
    const zhangList = document.getElementById('zhangFeatureList');
    zhangList.innerHTML = '';

    if (!zhangFeatured || zhangFeatured.length === 0) {
      zhangList.innerHTML = '<p class="zhang_list_tip">本次没有筛选出精选评论</p>';
      return;
    }

    zhangFeatured.forEach((zhangItem) => {
      const zhangCard = document.createElement('div');
      zhangCard.className = 'zhang_feature_card';

      const zhangHead = document.createElement('div');
      zhangHead.className = 'zhang_feature_head';

      const zhangTag = document.createElement('span');
      zhangTag.className = 'zhang_tag zhang_tag_' + zhangItem.zhangSentiment;
      zhangTag.textContent = zhangItem.zhangSentiment;

      const zhangScore = document.createElement('span');
      zhangScore.textContent = '评分 ' + zhangItem.zhangScore + '/10 · ' + zhangItem.zhangUser;

      zhangHead.appendChild(zhangTag);
      zhangHead.appendChild(zhangScore);

      const zhangText = document.createElement('div');
      zhangText.className = 'zhang_feature_text';
      zhangText.textContent = zhangItem.zhangContent;

      const zhangReason = document.createElement('div');
      zhangReason.className = 'zhang_feature_reason';
      zhangReason.textContent = '判断理由：' + (zhangItem.zhangReason || '—');

      zhangCard.appendChild(zhangHead);
      zhangCard.appendChild(zhangText);
      zhangCard.appendChild(zhangReason);
      zhangList.appendChild(zhangCard);
    });
  }

  function zhangRenderDetails(zhangResults) {
    const zhangList = document.getElementById('zhangDetailList');
    zhangList.innerHTML = '';

    zhangResults.forEach((zhangItem) => {
      const zhangRow = document.createElement('div');
      zhangRow.className = 'zhang_detail_item';

      const zhangIndex = document.createElement('span');
      zhangIndex.className = 'zhang_detail_index';
      zhangIndex.textContent = '#' + zhangItem.zhangIndex;

      const zhangTag = document.createElement('span');
      zhangTag.className = 'zhang_tag zhang_tag_' + zhangItem.zhangSentiment;
      zhangTag.textContent = zhangItem.zhangSentiment;

      const zhangContent = document.createElement('span');
      zhangContent.className = 'zhang_detail_content';
      zhangContent.textContent = zhangItem.zhangContent;

      const zhangScore = document.createElement('span');
      zhangScore.className = 'zhang_detail_score';
      zhangScore.textContent = zhangItem.zhangScore + ' 分';

      const zhangReason = document.createElement('span');
      zhangReason.className = 'zhang_detail_reason';
      zhangReason.textContent = zhangItem.zhangReason || '';

      zhangRow.appendChild(zhangIndex);
      zhangRow.appendChild(zhangTag);
      zhangRow.appendChild(zhangContent);
      zhangRow.appendChild(zhangScore);
      zhangRow.appendChild(zhangReason);
      zhangList.appendChild(zhangRow);
    });
  }

  function zhangReadBase64(zhangFile) {
    return new Promise((zhangResolve, zhangReject) => {
      const zhangReader = new FileReader();
      zhangReader.onload = () => {
        const zhangResult = String(zhangReader.result || '');
        zhangResolve(zhangResult.slice(zhangResult.indexOf(',') + 1));
      };
      zhangReader.onerror = () => zhangReject(zhangReader.error);
      zhangReader.readAsDataURL(zhangFile);
    });
  }

  function zhangShowMsg(zhangOk, zhangText) {
    zhangResultMsg.hidden = false;
    zhangResultMsg.className = 'zhang_result_box' + (zhangOk ? '' : ' zhang_result_error');
    zhangResultMsg.textContent = zhangText;
  }
})();
