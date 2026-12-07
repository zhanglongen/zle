# 接口文档

> 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash

> 记录规则：每次创建或修改接口后追加，格式为
> `接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间`

---

## 2026-11-09 13:57

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无

示例请求：

```
GET http://localhost:8528/api/health
```

- 响应格式：

```json
{
  "code": 0,
  "msg": "服务正常",
  "data": {
    "zhangService": "ok",
    "zhangDatabase": "ok",
    "zhangTime": "2026-11-09T05:57:13.140Z"
  }
}
```

数据库不可用时的响应：

```json
{
  "code": 5001,
  "msg": "数据库连接失败",
  "data": { "zhangService": "ok", "zhangDatabase": "error" }
}
```

- 修改时间：2026-11-09 13:57

---

## 2026-11-09 14:10

- 接口路径：`/api/database/test`
- HTTP 方法：`POST`
- 请求参数：JSON Body

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `zhangUser` | string | 是 | MySQL 用户名 |
| `zhangPassword` | string | 否 | MySQL 密码 |

示例请求：

```json
{
  "zhangUser": "root",
  "zhangPassword": "your_password"
}
```

- 响应格式（连接成功）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "zhangHost": "localhost",
    "zhangUser": "root",
    "zhangVersion": "8.0.29",
    "zhangDatabaseCount": 9,
    "zhangDatabases": ["information_schema", "mysql", "zhang_webapp"]
  }
}
```

- 响应格式（用户名或密码错误）：

```json
{
  "code": 4002,
  "msg": "用户名或密码错误，无法连接数据库",
  "data": { "zhangHost": "localhost", "zhangUser": "root", "zhangErrorCode": "ER_ACCESS_DENIED_ERROR" }
}
```

- 响应格式（用户名为空）：

```json
{ "code": 4001, "msg": "用户名不能为空", "data": null }
```

- 说明：主机地址取自 `backend/.env` 的 `DB_HOST`，页面不传入主机；连接使用后立即关闭。
- 修改时间：2026-11-09 14:10

---

## 2026-11-09 14:55

- 接口路径：`/api/news/list`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取新闻列表成功",
  "data": {
    "zhangTotal": 8,
    "zhangList": [
      {
        "zhangNewsId": 1,
        "zhangNewsTitle": "国产开源多模态大模型发布，推理成本下降六成",
        "zhangNewsSummary": "新一代开源多模态模型在视觉理解与长文本推理上同步提升……",
        "zhangNewsContent": "该模型由国内团队开源发布，支持图像、文本、音频三种输入……",
        "zhangNewsCategory": "人工智能",
        "zhangNewsSource": "科技日报",
        "zhangNewsAuthor": "陈思远",
        "zhangNewsPublishTime": "2026-11-08T01:30:00.000Z",
        "zhangNewsViewCount": 4821
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{ "code": 5001, "msg": "新闻列表查询失败", "data": null }
```

- 说明：数据来自 `zhang_news` 表，按发布时间倒序返回全部记录。
- 修改时间：2026-11-09 14:55

---

## 2026-11-09 14:55

- 接口路径：`/api/gallery/list`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取图集列表成功",
  "data": {
    "zhangTotal": 8,
    "zhangList": [
      {
        "zhangGalleryId": 1,
        "zhangGalleryTitle": "城市天际线夜景",
        "zhangGalleryCategory": "城市风光",
        "zhangGalleryCoverUrl": "images/zhang_gallery_1.jpg",
        "zhangGalleryDesc": "从对岸远眺主城区，晚高峰后的灯光与江面倒影构成完整的城市轮廓。",
        "zhangGalleryLocation": "上海 · 北外滩",
        "zhangGalleryPhotographer": "张珑恩",
        "zhangGalleryShootTime": "2026-10-18T00:00:00.000Z",
        "zhangGalleryLikeCount": 1268
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{ "code": 5001, "msg": "图集列表查询失败", "data": null }
```

- 说明：数据来自 `zhang_gallery` 表，按拍摄日期倒序返回；封面图为本地生成的图片，路径相对 `frontend/`。
- 修改时间：2026-11-09 14:55

---

## 2026-11-12 15:30

- 接口路径：`/api/chat/send`
- HTTP 方法：`POST`
- 请求参数：JSON Body

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `zhangMessages` | Array | 是 | 多轮对话消息数组，每项含 `role`（system/user/assistant）和 `content`（字符串） |

示例请求：

```json
{
  "zhangMessages": [
    { "role": "system", "content": "你是一个友好的中文助手" },
    { "role": "user", "content": "用一句话介绍你自己" }
  ]
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "zhangModel": "deepseek-ai/DeepSeek-V4-Flash",
    "zhangReply": "你好！我是一个友好又乐于助人的中文助手……",
    "zhangUsage": { "prompt_tokens": 24, "completion_tokens": 31, "total_tokens": 55 }
  }
}
```

- 响应格式（失败示例）：

```json
{ "code": 5003, "msg": "上游错误：Invalid API key", "data": {...} }
```

- 说明：本接口为**代理接口**，后端读取 `.env` 中 `SILICONFLOW_API_KEY` 后转发到 `https://api.siliconflow.cn/v1/chat/completions`；前端**禁止**直接持有 API Key。模型固定为 `deepseek-ai/DeepSeek-V4-Flash`。
- 修改时间：2026-11-12 15:30

---

## 2026-11-12 16:20

- 接口路径：`/api/knowledge/files`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取知识库文件成功",
  "data": {
    "zhangTotal": 8,
    "zhangList": [
      {
        "zhangFileId": 1,
        "zhangFileName": "图书馆服务指南.txt",
        "zhangFileType": "txt",
        "zhangFileSize": 2860,
        "zhangFileChunkCount": 8,
        "zhangFileStatus": "已解析",
        "zhangFileUploadTime": "2026-11-10T01:12:00.000Z"
      }
    ]
  }
}
```

- 修改时间：2026-11-12 16:20

---

## 2026-11-12 16:20

- 接口路径：`/api/knowledge/upload`
- HTTP 方法：`POST`
- 请求参数：JSON Body

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `zhangFileName` | string | 是 | 原始文件名，如 `图书馆服务指南.txt` |
| `zhangFileType` | string | 是 | `txt` 或 `pdf` |
| `zhangFileBase64` | string | 是 | 文件内容的 Base64 字符串（不含 dataURL 前缀） |

示例请求（内容省略）：

```json
{
  "zhangFileName": "图书馆服务指南.txt",
  "zhangFileType": "txt",
  "zhangFileBase64": "5Zu+5Lmm6aaG5pyN5Yqh..."
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "文件解析成功，已切分为 3 个知识分片",
  "data": {
    "zhangFileId": 9,
    "zhangFileName": "图书馆服务指南.txt",
    "zhangFileType": "txt",
    "zhangFileSize": 2860,
    "zhangFileChunkCount": 3,
    "zhangTextPreview": "图书馆服务指南 一、开放时间 周一至周五：08:00 - 22:00……",
    "zhangChunksPreview": ["图书馆服务指南\n\n一、开放时间……"]
  }
}
```

- 响应格式（失败）：`{"code":4004,"msg":"仅支持 TXT 与 PDF 文件","data":null}`、`{"code":4003,"msg":"文件过大，请上传 10MB 以内的文件","data":null}`
- 说明：TXT 直接按 UTF-8 解码；PDF 使用 `pdf-parse` 抽取文字。文本按 400 字切分、相邻重叠 60 字，写入 `zhang_knowledge_chunk`；原文件保存在 `backend/uploads/`。
- 修改时间：2026-11-12 16:20

---

## 2026-11-12 16:20

- 接口路径：`/api/knowledge/files/:zhangFileId`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `zhangFileId`，示例 `/api/knowledge/files/9`
- 响应格式：`{"code":0,"msg":"删除成功","data":{"zhangFileId":9}}`
- 说明：同时删除该文件的全部知识分片。
- 修改时间：2026-11-12 16:20

---

## 2026-11-12 16:20

- 接口路径：`/api/knowledge/ask`
- HTTP 方法：`POST`
- 请求参数：JSON Body

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `zhangQuestion` | string | 是 | 用户问题 |
| `zhangFileIds` | number[] | 否 | 限定检索的文件 ID，空数组表示全部 |

示例请求：

```json
{ "zhangQuestion": "图书馆周一开放时间是什么时候？", "zhangFileIds": [] }
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "回答成功",
  "data": {
    "zhangModel": "deepseek-ai/DeepSeek-V4-Flash",
    "zhangReply": "根据知识库内容，图书馆周一开放时间为 08:00 - 22:00。",
    "zhangUsage": { "prompt_tokens": 268, "completion_tokens": 26, "total_tokens": 294 },
    "zhangSources": [
      {
        "zhangChunkId": 2,
        "zhangFileName": "图书馆服务指南.txt",
        "zhangChunkIndex": 1,
        "zhangScore": 7,
        "zhangContent": "图书馆开放时间：周一至周五 08:00-22:00……"
      }
    ]
  }
}
```

- 响应格式（失败）：`{"code":4007,"msg":"知识库还没有可用内容，请先上传文件","data":null}`
- 说明：检索采用中文二元字组重合度打分（无需向量库），取前 3 个分片拼入 system 提示词后调用 LLM；后端控制台打印问题、命中分片 ID、发给 LLM 的 messages 与 LLM 原始响应。
- 修改时间：2026-11-12 16:20



---

## 商业评论分析

### GET /api/review/template
- 说明：下载商业评论 Excel 模板（表头：评论编号、评论内容、评论用户、评分、评论时间）
- 请求参数：无
- 响应：xlsx 文件流（Content-Disposition: attachment; filename="zhang_review_template.xlsx"）

### GET /api/review/sample/:zhangSampleId
- 说明：下载根目录下的模拟数据，1=餐厅评论，2=酒店评论，3=网店评论（各 20 条）
- 请求示例：`GET /api/review/sample/1`
- 响应：xlsx 文件流
- 错误示例：`{ "code": 404, "msg": "模拟数据不存在", "data": null }`

### POST /api/review/analyze
- 说明：解析上传的 Excel，逐条调用 LLM 判断情感（每批 8 条），结果写入 zhang_review_result 表
- 请求参数（JSON）：
```json
{
  "zhangFileName": "zhang_review_1_餐厅评论.xlsx",
  "zhangFileBase64": "UEsDBBQABgAI..."
}
```
- 响应格式（成功）：
```json
{
  "code": 0,
  "msg": "评论分析完成",
  "data": {
    "zhangFileName": "zhang_review_1_餐厅评论.xlsx",
    "zhangModel": "deepseek-ai/DeepSeek-V4-Flash",
    "zhangTotal": 20,
    "zhangCount": { "好评": 9, "中评": 5, "差评": 6 },
    "zhangPie": [
      { "zhangName": "好评", "zhangValue": 9, "zhangPercent": 45 },
      { "zhangName": "中评", "zhangValue": 5, "zhangPercent": 25 },
      { "zhangName": "差评", "zhangValue": 6, "zhangPercent": 30 }
    ],
    "zhangFeatured": [
      {
        "zhangIndex": 1,
        "zhangContent": "这家店的红烧肉入口即化，服务员态度也特别好，下次还来！",
        "zhangUser": "陈先生",
        "zhangSentiment": "好评",
        "zhangScore": 9,
        "zhangReason": "肯定菜品口味与服务",
        "zhangFeatured": true
      }
    ],
    "zhangResults": [ "…同 zhangFeatured 结构，含全部评论…" ]
  }
}
```
- 错误码：4001 缺文件名 / 4002 缺文件内容 / 4003 文件过大 / 4004 非 Excel / 4005 未读到评论 / 5002 Excel 解析失败 / 5006 LLM 返回非 JSON
- 修改时间：2026-11-16 14:10

---

## 语音识别

### POST /api/speech/transcribe
- 说明：上传音频文件，后端转发至 SiliconFlow `https://api.siliconflow.cn/v1/audio/transcriptions`，模型 `FunAudioLLM/SenseVoiceSmall`
- 请求格式：`multipart/form-data`，字段 `file` = 音频文件（mp3/wav/m4a/ogg/flac/webm/amr/aac，≤25MB）
- 请求示例：
```
curl -X POST http://localhost:8528/api/speech/transcribe -F "file=@test.wav;type=audio/wav"
```
- 响应示例（成功）：
```json
{
  "code": 0,
  "msg": "识别成功",
  "data": {
    "zhangFileName": "zhang_tts_test.wav",
    "zhangModel": "FunAudioLLM/SenseVoiceSmall",
    "zhangText": "你好，这是语音识别功能的测试。今天天气不错。",
    "zhangRaw": {
      "text": "你好，这是语音识别功能的测试。今天天气不错。",
      "language": "Chinese",
      "usage": { "type": "duration", "seconds": 6 }
    }
  }
}
```
- 错误码：4001 缺文件 / 4002 超过 25MB / 4003 未配置 SILICONFLOW_API_KEY / 4004 格式不支持 / 5001 网络异常 / 5002 上游非 JSON / 5003 上游错误 / 5004 未识别到文本（如静音音频）
- 修改时间：2026-11-16 15:20

---

## 图像识别

### POST /api/vision/analyze
- 说明：上传图片（base64），转发至 SiliconFlow `https://api.siliconflow.cn/v1/chat/completions`，多模态模型 `Qwen/Qwen3-VL-8B-Instruct`，messages 的 user.content 为 `[{type:"image_url", image_url:{url:"data:...;base64,..."}}, {type:"text", text:"问题"}]`
- 请求格式（JSON）：
```json
{
  "zhangBase64": "/9j/4AAQSkZJRg...",
  "zhangMime": "image/jpeg",
  "zhangQuestion": "这张图片是什么？简要描述。"
}
```
- 响应示例（成功）：
```json
{
  "code": 0,
  "msg": "识别成功",
  "data": {
    "zhangModel": "Qwen/Qwen3-VL-8B-Instruct",
    "zhangReply": "这是一张城市夜景照片，展现了灯火通明的现代化高楼群倒映在平静水面中的景象……",
    "zhangUsage": { "prompt_tokens": 3856, "completion_tokens": 78, "total_tokens": 3934 },
    "zhangRaw": { /* 上游原始 JSON */ }
  }
}
```
- 错误码：4001 缺图片 / 4002 图片过大 / 4003 未配置 API Key / 5001 网络异常 / 5002 上游非 JSON / 5003 上游错误 / 5004 无法解析返回
- 修改时间：2026-11-19 10:30

---

## 认证（登录/注册）

### GET /api/auth/captcha
- 说明：获取图形验证码（SVG）与 token，5 分钟过期
- 响应：
```json
{ "code": 0, "msg": "ok",
  "data": { "zhangCaptchaToken": "3c14...",
            "zhangCaptchaImage": "data:image/svg+xml;base64,..." } }
```

### POST /api/auth/register
- 说明：注册新用户（密码 sha256+salt 加密存储，图形验证码校验）
- 请求 JSON：
```json
{ "zhangUsername": "alice", "zhangNickname": "爱丽丝", "zhangEmail": "a@b.com",
  "zhangPassword": "123456", "zhangCaptchaToken": "...", "zhangCaptchaCode": "ABCD" }
```
- 响应：`{ "code": 0, "msg": "注册成功，请登录", "data": { "zhangUserId": 9 } }`
- 错误码：4001 用户名非法 / 4002 密码过短 / 4003 邮箱非法 / 4004 验证码错 / 4005 用户已存在

### POST /api/auth/login
- 说明：登录成功返回 token（24h 有效）与用户信息
- 请求：同上（只需 username / password / captchaToken / captchaCode）
- 响应：
```json
{ "code": 0, "msg": "登录成功",
  "data": { "zhangToken": "2942193b...",
            "zhangUser": { "zhangUserId": 1, "zhangUsername": "admin",
                            "zhangNickname": "张珑恩(演示)", "zhangEmail": "admin@demo.com" } } }
```
- 错误码：4001 缺参数 / 4004 验证码错 / 4006 用户名或密码错 / 4007 账号禁用

### GET /api/auth/me
- 说明：校验 token 有效性（Header `Authorization: Bearer <token>`）
- 成功 200，失败 `{ "code": 401, "msg": "登录已过期" }`

### POST /api/auth/logout
- 说明：使 token 失效（服务端删除记录）
- 请求：Header Authorization 或 body `{ "zhangToken": "..." }`
- 响应：`{ "code": 0, "msg": "已登出" }`

- 演示账号：admin/admin123, alice/123456, bob/bob888, carol/carol!, david/david2024, emma/emma@qq, frank/frank777, grace/grace2024
- 修改时间：2026-11-19 14:30

---

## 2026-11-23 15:10 新闻列表接口改造（数据源切换为 Supabase）

- 接口路径：`/api/news/list`
- HTTP 方法：`GET`
- 数据来源：Supabase（PostgreSQL）表 `public.zhang_news`，后端通过 PostgREST 读取，不使用 MySQL
- 请求参数（query，均可选）：

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| page | number | 1 | 页码，从 1 开始 |
| pageSize | number | 6 | 每页条数，1~50 |
| category | string | 空 | 分类精确匹配，如 `数据库` |
| keyword | string | 空 | 标题或摘要模糊搜索，如 `Supabase` |

- 请求示例：`GET /api/news/list?page=1&pageSize=6&category=数据库`
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取新闻列表成功",
  "data": {
    "zhangTotal": 20,
    "zhangPage": 1,
    "zhangPageSize": 6,
    "zhangTotalPage": 4,
    "zhangCategories": ["产品设计", "人工智能", "前端开发", "后端架构", "数据库", "网络安全"],
    "zhangList": [
      {
        "zhangNewsId": "b3f1...-uuid",
        "zhangNewsTitle": "多模态大模型推理成本一年下降 70%，端侧部署成为新战场",
        "zhangNewsSummary": "多家厂商公布的最新评测显示……",
        "zhangNewsContent": "成本下降主要来自模型蒸馏、量化与算子融合三项优化……",
        "zhangNewsCategory": "人工智能",
        "zhangNewsSource": "机器之心",
        "zhangNewsAuthor": "林深",
        "zhangNewsPublishTime": "2026-11-22T01:30:00+00:00",
        "zhangNewsViewCount": 12860,
        "zhangNewsIsTop": true
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{ "code": 5001, "msg": "新闻列表查询失败：缺少 Supabase 配置……", "data": null }
```

- 排序规则：`zhang_news_is_top` 降序优先，其次 `zhang_news_publish_time` 降序
- 依赖配置：`backend/.env` 中的 `SUPABASE_URL`、`SUPABASE_PUBLISHABLE_KEY`
- 修改时间：2026-11-23 15:10

---

## 2026-11-26 15:40 Supabase Edge Function：AI 聊天

- 函数名称：`zhang-ai-chat`
- 部署方式：Supabase Edge Function（Deno），`verify_jwt = false`
- 完整地址：`https://jhtoftpilswtinvfuicd.supabase.co/functions/v1/zhang-ai-chat`
- 前端页面：`frontend/ai_chat.html`
- 说明：LLM（SiliconFlow `deepseek-ai/DeepSeek-V4-Flash`）在函数内部调用，API Key 只存在服务端，
  优先读环境变量 `SILICONFLOW_API_KEY`，未配置时回退读取表 `zhang_ai_setting`；
  对话内容写入 `zhang_ai_chat_session` / `zhang_ai_chat_message`（PostgreSQL）。

### POST /functions/v1/zhang-ai-chat（发送消息）

- 请求头：`Content-Type: application/json`（函数已处理 CORS，允许任意来源）
- 请求体：

```json
{ "zhangMessage": "用一句话介绍你自己", "zhangSessionId": "可选，缺省时自动创建新会话" }
```

- 响应（成功）：

```json
{
  "code": 0,
  "msg": "聊天成功",
  "data": {
    "zhangSessionId": "0e56ac62-5bac-45d5-956a-4476624fe343",
    "zhangReply": "你好！我是张珑恩个人网页作品集的 AI 助手……",
    "zhangModel": "deepseek-ai/DeepSeek-V4-Flash"
  }
}
```

- 错误码：4001 消息为空 / 5002 未配置 API Key / 5000 服务端异常（含 LLM 报错信息）

### GET /functions/v1/zhang-ai-chat?sessionId=xxx（读取历史）

- 响应：

```json
{
  "code": 0,
  "msg": "获取聊天记录成功",
  "data": {
    "zhangSessionId": "0e56ac62-...",
    "zhangMessages": [
      { "zhang_message_id": "...", "zhang_role": "user", "zhang_content": "你好", "zhang_create_time": "2026-11-26T05:55:12+00:00" },
      { "zhang_message_id": "...", "zhang_role": "assistant", "zhang_content": "你好！……", "zhang_create_time": "2026-11-26T05:55:15+00:00" }
    ]
  }
}
```

- 修改时间：2026-11-26 15:40

---

## 2026-11-26 15:20 后台管理接口（/api/admin/*）

- 前端页面：`frontend/admin.html`
- 鉴权：所有接口需请求头 `Authorization: Bearer <zhangToken>`，且该用户 `zhang_role = 9`（管理员）
- 未登录 / 过期：`{ "code": 401, "msg": "未登录", "data": null }`
- 非管理员：`{ "code": 403, "msg": "无管理员权限", "data": null }`
- 修改时间：2026-11-26 15:20

### GET /api/admin/overview（概览统计）

- 请求参数：无
- 响应：

```json
{ "code": 0, "msg": "ok", "data": { "zhangUserTotal": 10, "zhangUserDisabled": 0, "zhangAdminCount": 1, "zhangNewsTotal": 20 } }
```

### GET /api/admin/users（用户列表）

- 请求参数：`page`（默认 1）、`pageSize`（默认 10，最大 50）、`keyword`（匹配用户名/昵称/邮箱）
- 示例：`GET /api/admin/users?page=1&pageSize=3&keyword=ali`
- 响应：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "zhangList": [
      { "zhang_user_id": 2, "zhang_username": "alice", "zhang_nickname": "Alice", "zhang_email": "alice@demo.com", "zhang_status": 1, "zhang_role": 1, "zhang_create_time": "2026-11-19T06:39:33.000Z", "zhang_last_login": null }
    ],
    "zhangTotal": 10,
    "zhangPage": 1,
    "zhangPageSize": 3
  }
}
```

### PATCH /api/admin/users/:zhangUserId/status（启用 / 禁用用户）

- 请求体：

```json
{ "zhangStatus": 0 }
```

- 响应：

```json
{ "code": 0, "msg": "已禁用该用户", "data": { "zhangUserId": 2, "zhangStatus": 0 } }
```

- 错误码：4001 id 不合法 / 4002 状态非法 / 4004 用户不存在 / 4005 不能修改管理员账号

### GET /api/admin/news（新闻列表，含正文）

- 请求参数：`page`、`pageSize`、`keyword`（匹配标题/摘要/分类）
- 示例：`GET /api/admin/news?page=1&pageSize=10&keyword=数据库`
- 响应：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "zhangList": [
      {
        "zhang_news_id": "0716c30c-c1d0-4000-8f00-04b55c5e5258",
        "zhang_news_title": "多模态大模型推理成本一年下降 70%，端侧部署成为新战场",
        "zhang_news_summary": "……",
        "zhang_news_content": "……",
        "zhang_news_category": "人工智能",
        "zhang_news_source": "机器之心",
        "zhang_news_author": "林深",
        "zhang_news_publish_time": "2026-11-22T01:30:00+00:00",
        "zhang_news_view_count": 12860,
        "zhang_news_is_top": true
      }
    ],
    "zhangTotal": 20,
    "zhangPage": 1,
    "zhangPageSize": 10
  }
}
```

### GET /api/admin/news/:zhangNewsId（新闻详情）

- 响应：`{ "code": 0, "msg": "ok", "data": { "zhangNews": { "zhang_news_id": "uuid", "……": "全部字段" } } }`
- 错误码：4001 id 不合法 / 4004 新闻不存在

### POST /api/admin/news（新增新闻）

- 请求体：

```json
{
  "zhangNewsTitle": "示例标题",
  "zhangNewsSummary": "示例摘要",
  "zhangNewsContent": "示例正文",
  "zhangNewsCategory": "前端开发",
  "zhangNewsSource": "本地联调",
  "zhangNewsAuthor": "张珑恩",
  "zhangNewsPublishTime": "2026-11-26 15:30:00",
  "zhangNewsViewCount": 0,
  "zhangNewsIsTop": false
}
```

- 响应：`{ "code": 0, "msg": "新增成功", "data": { "zhangNews": { "zhang_news_id": "uuid", "……": "入库后的完整字段" } } }`
- 错误码：4002 必填项缺失 / 发布时间格式错误

### PUT /api/admin/news/:zhangNewsId（编辑新闻）

- 请求体：同新增
- 响应：`{ "code": 0, "msg": "保存成功", "data": { "zhangNews": { "……": "更新后的字段" } } }`
- 错误码：4001 / 4002 / 4004

### DELETE /api/admin/news/:zhangNewsId（删除新闻）

- 响应：`{ "code": 0, "msg": "已删除", "data": { "zhangNewsId": "uuid" } }`
- 错误码：4001 / 4004

> 写操作由后端持有 publishable key 调用 Supabase PostgREST；对应写策略与安全说明见 `zhang_database.md` 的「后台管理：用户角色字段 + 新闻写权限」一节。
