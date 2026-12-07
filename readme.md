# 个人网页作品集

> 姓名：张珑恩 · 学号：24002060418

## 项目简介

本项目为《高级网页设计》课程作业，采用原生前端 + Node.js 全栈技术实现，包含前端页面与后端 RESTful 接口。

- 项目名称：个人网页作品集
- 项目类别：自选
- 姓名：张珑恩
- 学号：24002060418

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML、CSS、JavaScript（无第三方库、无框架、无 CDN） |
| 后端 | Node.js + Express，RESTful + MVC，端口 `8528`（8110 + 学号后四位） |
| 数据库 | MySQL（utf8mb4） |

## 目录结构

```
.
├── AGENTS.md                 # 项目开发规则
├── README.md                 # 项目说明
├── zhang_prompt.md           # 开发提示词记录
├── zhang_start.bat           # Windows 一键启动后端
├── backend/
│   ├── app.js                # 服务入口
│   ├── .env                  # 数据库凭据（不提交）
│   ├── config/zhang_db.js    # 数据库连接池
│   ├── routes/               # 路由层
│   ├── controllers/          # 控制器层
│   ├── zhang_interface.md    # 接口文档
│   └── zhang_database.md     # 数据库 SQL 记录
└── frontend/
    ├── index.html            # 首页（页面导航）
    ├── database.html         # 数据库连接测试
    ├── css/zhang_main.css
    ├── css/zhang_database.css
    ├── js/zhang_canvas.js    # canvas 背景动画
    ├── js/zhang_main.js
    ├── js/zhang_database.js
    ├── fonts/                # iconfont 图标（如有）
    └── images/
```

## 运行方式

Windows 下直接双击根目录的 `zhang_start.bat`，会自动安装缺失依赖并启动服务。

也可手动执行：

```bash
cd backend
npm i
node app.js
```

浏览器访问 <http://localhost:8528/>。

## 页面清单

| 页面 | 说明 |
| --- | --- |
| `index.html` | 首页，含项目信息、页面导航与 canvas 粒子背景动画 |
| `database.html` | 数据库连接测试，输入用户名与密码验证 MySQL 连接 |
| `news.html` | 科技新闻列表，数据来自 `zhang_news` 表，页面显示接口地址与内容 |
| `gallery.html` | 图文列表，数据来自 `zhang_gallery` 表，封面图为本地生成图片 |
| `chat.html` | AI 聊天，调用硅基流动 DeepSeek-V4-Flash，多轮对话、控制台输出日志 |
| `knowledge.html` | 知识库上传管理，解析 TXT / PDF 并切分为知识分片 |
| `service.html` | 知识库客服，检索分片后调用 LLM 回答，展示引用来源 |
| `review.html` | 商业评论分析，上传 Excel 后由 LLM 逐条判好评/中评/差评，canvas 饼图 + 精选评论 |
| `speech.html` | 语音识别，现场录音或上传音频，调用 SenseVoiceSmall 转写文本 |
| `vision.html` | 图像识别，上传/拖拽/粘贴图片，多模态 LLM（Qwen3-VL-8B）识别描述内容 |
| `login.html` | 登录页，图形验证码，密码加密校验，token 保持登录状态 |
| `register.html` | 注册页，密码 sha256+salt 加密存储，图形验证码 |

根目录提供三份 20 条评论的模拟数据：`zhang_review_1_餐厅评论.xlsx`、`zhang_review_2_酒店评论.xlsx`、`zhang_review_3_网店评论.xlsx`，也可在页面上下载 Excel 模板。

