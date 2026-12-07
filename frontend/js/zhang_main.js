/**
 * 姓名：张珑恩 | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 * 首页脚本：渲染页面导航卡片 + 检测后端服务状态
 */
(function zhangInitMain() {
  // 已完成的 HTML 页面清单：新建页面后在此追加一条记录
  const zhangPageList = [
    {
      zhangName: '首页',
      zhangPath: 'index.html',
      zhangDesc: '项目入口，汇总所有已完成页面'
    },
    {
      zhangName: '数据库连接测试',
      zhangPath: 'database.html',
      zhangDesc: '输入用户名与密码，测试 MySQL 连接'
    },
    {
      zhangName: '科技新闻列表',
      zhangPath: 'news.html',
      zhangDesc: '读取 Supabase 表 zhang_news，支持搜索、分类筛选与分页'
    },
    {
      zhangName: 'AI 对话助手（Supabase）',
      zhangPath: 'ai_chat.html',
      zhangDesc: 'Supabase Edge Function 调用 DeepSeek-V4-Flash，对话记录存 PostgreSQL'
    },
    {
      zhangName: '个人简历（张珑恩）',
      zhangPath: 'resume.html',
      zhangDesc: '张珑恩 · 前端开发实习 · Canvas 粒子动画简历页'
    },
    {
      zhangName: '图文列表',
      zhangPath: 'gallery.html',
      zhangDesc: '读取 zhang_gallery 表，展示图文卡片'
    },
    {
      zhangName: 'AI 聊天',
      zhangPath: 'chat.html',
      zhangDesc: '调用硅基流动 DeepSeek-V4-Flash 完成多轮对话，控制台输出日志'
    },
    {
      zhangName: '知识库上传',
      zhangPath: 'knowledge.html',
      zhangDesc: '上传 TXT / PDF，解析切分入库，控制台输出解析结果'
    },
    {
      zhangName: '知识库客服',
      zhangPath: 'service.html',
      zhangDesc: '检索知识库分片并调用 LLM 回答，展示引用来源'
    },
    {
      zhangName: '商业评论分析',
      zhangPath: 'review.html',
      zhangDesc: '上传 Excel 评论，LLM 逐条判好评/中评/差评，饼图与精选展示'
    },
    {
      zhangName: '语音识别',
      zhangPath: 'speech.html',
      zhangDesc: '现场录音或上传音频，调用 SenseVoiceSmall 转写文本'
    },
    {
      zhangName: '图像识别',
      zhangPath: 'vision.html',
      zhangDesc: '上传/拖拽/粘贴图片，多模态 LLM 识别描述内容'
    },
    {
      zhangName: '登录',
      zhangPath: 'login.html',
      zhangDesc: '用户名密码登录，图形验证码，token 保持状态'
    },
    {
      zhangName: '注册',
      zhangPath: 'register.html',
      zhangDesc: '注册新账号，密码加密存储 + 图形验证码'
    }
  ];

  const zhangNavGrid = document.getElementById('zhangNavGrid');
  const zhangNavCount = document.getElementById('zhangNavCount');
  const zhangStatusEl = document.getElementById('zhangStatus');

  zhangRenderNav();
  zhangFetchHealth();

  function zhangRenderNav() {
    zhangNavCount.textContent = '共 ' + zhangPageList.length + ' 个页面';

    if (zhangPageList.length === 0) {
      const zhangEmpty = document.createElement('div');
      zhangEmpty.className = 'zhang_nav_empty';
      zhangEmpty.textContent = '暂无页面';
      zhangNavGrid.appendChild(zhangEmpty);
      return;
    }

    zhangPageList.forEach((zhangPage, zhangIndex) => {
      const zhangCard = document.createElement('a');
      zhangCard.className = 'zhang_nav_card';
      zhangCard.href = zhangPage.zhangPath;

      const zhangIndexEl = document.createElement('span');
      zhangIndexEl.className = 'zhang_nav_index';
      zhangIndexEl.textContent = String(zhangIndex + 1).padStart(2, '0');

      const zhangNameEl = document.createElement('h3');
      zhangNameEl.className = 'zhang_nav_name';
      zhangNameEl.textContent = zhangPage.zhangName;

      const zhangPathEl = document.createElement('p');
      zhangPathEl.className = 'zhang_nav_path';
      zhangPathEl.textContent = zhangPage.zhangDesc + ' · ' + zhangPage.zhangPath;

      zhangCard.appendChild(zhangIndexEl);
      zhangCard.appendChild(zhangNameEl);
      zhangCard.appendChild(zhangPathEl);
      zhangNavGrid.appendChild(zhangCard);
    });
  }

  async function zhangFetchHealth() {
    try {
      const zhangRes = await fetch('/api/health');
      const zhangJson = await zhangRes.json();
      console.log('[健康检查] 返回数据：', zhangJson);

      if (zhangJson.code === 0) {
        zhangStatusEl.textContent = '后端服务正常 · 数据库已连接';
        zhangStatusEl.className = 'zhang_footer_status zhang_status_success';
      } else {
        zhangStatusEl.textContent = '后端服务正常 · ' + zhangJson.msg;
        zhangStatusEl.className = 'zhang_footer_status zhang_status_error';
      }
    } catch (zhangErr) {
      console.error('[健康检查] 请求失败：', zhangErr);
      zhangStatusEl.textContent = '后端服务未连接，请查看控制台';
      zhangStatusEl.className = 'zhang_footer_status zhang_status_error';
    }
  }
})();
