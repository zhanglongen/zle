# 开发提示词记录

> 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash

> 记录规则：每次向 AI 发出开发指令后追加，格式为 `时间 | 提示词全文 | 大模型名称`。

---

## 2026-11-09 13:40 | DeepSeek-V4.1-Flash

在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 8418
  并以 express.static 托管 frontend/ 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 cnpm i 包名；失败或超时则使用 npm i 包名
- 数据库：MySQL （用户名root、密码：133053）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、
  DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；
  .env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 zhang_ 开头
- 每个文件头部包含注释块：
  姓名：zhanglongen | 学号：24002060418 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- zhang_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/zhang_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/zhang_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败
## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log /
  console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外

---

## 2026-11-09 13:55 | DeepSeek-V4.1-Flash

好的，执行吧

---

## 2026-11-09 14:05 | DeepSeek-V4.1-Flash

（二） 初始化项目。
提示词参考：
请初始化本项目：
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名张珑恩、学号24002060418、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。

---

## 2026-11-09 14:10 | DeepSeek-V4.1-Flash

（三）运行和查看项目。
创建运行后台的bat文件，在根目录下。
（四）测试数据库链接
创建database.html页面，输入用户名，密码，链接数据库，成功和错误都有提示。

---

## 2026-11-09 14:38 | DeepSeek-V4.1-Flash

（四）测试数据库链接
创建database.html页面，输入用户名，密码，链接数据库，成功和错误都有提示。默认用户名root，密码root

---

## 2026-11-09 14:55 | DeepSeek-V4.1-Flash

为什么链接失败（五）完成科技新闻列表页面，新闻的数据存在数据库表里。网页显示后端接口链接和数据内容。
（六）完成图文列表页面的显示，图片可用网络图片或自己创造。一个新的数据库表。

---

## 2026-11-09 15:05 | DeepSeek-V4.1-Flash

那就改成133053

---

## 2026-11-12 15:30 | DeepSeek-V4.1-Flash

完成一个chat.html，内容是调用llm的借口完成聊天功能，发送的提示词和接收到的数据都在控制台输出Api-key：sk-****（密钥已脱敏，原始值见 backend/.env，禁止提交到代码仓库）
curl --request POST \
  --url https://api.siliconflow.cn/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Hello, please introduce yourself."}
    ]
  }'

---

## 2026-11-12 16:20 | DeepSeek-V4.1-Flash

完成知识库上传页面，和知识库客服页面，构建两个要上传的文件，要求如下，知识库管理（RAG）：基于本地文件（如 PDF/TXT）上传、解析，构建专属自动客服或问答系统，包括知识库文件上传模块。发送给llm和从llm获得的信息在控制台输出。

---

## 2026-11-16 13:40 | DeepSeek-V4.1-Flash

在根目录下创建一个启动项目的批处理文件，项目运行端口号改成8110后加我的学号

---

## 2026-11-16 13:52 | DeepSeek-V4.1-Flash

加0418


---

## 2026-11-16 14:10 | DeepSeek-V4.1-Flash

完成商业评论等上传和llm进行评价功能上传的是一个excel文件，里面有若干商业评论，格式自拟，上传商业评论后llm会对每一条评论进行判断：好评，中评，差评，讲结果返回，前段以饼状图的形式显示，并显示有价值的精选的评论，在根目录下生成三个excel模拟数据，每个20条评论，可以下载excel模板，llm返回的是json，格式确定好

---

## 2026-11-16 15:20 | DeepSeek-V4.1-Flash

curl --request POST --url https://api.siliconflow.cn/v1/audio/transcriptions -H "Authorization: Bearer YOUR_API_KEY" -F "file=@path/to/your/audio.mp3" -F "model=FunAudioLLM/SenseVoiceSmall" 添加一个语音识别的 这是api

---

## 2026-11-19 10:30 | DeepSeek-V4.1-Flash

curl --request POST --url https://api.siliconflow.cn/v1/chat/completions -H "Content-Type: application/json" -H "Authorization: Bearer YOUR_API_KEY" -d '{"model":"deepseek-ai/DeepSeek-V4-Flash","messages":[{"role":"system","content":"You are a helpful assistant."},{"role":"user","content":"Hello, please introduce yourself."}]}' 在添加一个识别图像的，api给你 另外刚才语音的要做成现场录音之后上传，叫做语音识别

---

## 2026-11-19 14:30 | DeepSeek-V4.1-Flash

完成登录注册页面，页面中有动画，有项目名称，登录注册通过数据库和后台接口完成。满足下列条件：具备登录、注册两个页面及对应接口；表单含基本控件与校验；登录状态可保持（session 或 token 均可）；高阶功能（如"密码加密存储"与"图形验证码"等）至少实现 1 项。扣分：缺登录页或注册页任一项扣 1 分；表单无任何自定义 CSS 扣 1 分；登录状态无法保持扣 1 分；密码加密存储与图形验证码等高阶功能均未实现扣 1 分（实现任一即不扣）扣完为止

---

## 2026-11-23 14:05 | DeepSeek-V4.1-Flash

安装mcp：claude mcp add --scope project --transport http supabase "`https://mcp.supabase.com/mcp?project_ref=jhtoftpilswtinvfuicd&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching%2Cfeedback%2Cnotebooks`"安装skill：npx skills add supabase/agent-skills

---

## 2026-11-23 15:10 | DeepSeek-V4.1-Flash

完成一个新闻列表的设计与实现，后台和数据库使用supabase，cdn下载到本地，表里有20条有意义的模拟数据。数据库信息在根目录的database.md文件中记录

---

## 2026-11-26 15:40 | DeepSeek-V4.1-Flash

完成一个基于supabase的ai聊天功能，llm api调用写在edge function里面，我的api-key是curl --request POST \
  --url `https://api.siliconflow.cn/v1/chat/completions` \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Hello, please introduce yourself."}
    ]
  }'

---

## 2026-11-26 16:30 | DeepSeek-V4.1-Flash

`e:\高级网页设计\zhanglongen\个人简历-袁磊-市场版.docx`根据word文件，完成简历的html版的设计，页面美观，符合典型简历的要求，有canvas背景动画

---

## 2026-11-26 14:41 | DeepSeek-V4.1-Flash

/plan 重新规划一个项目首页，用来展示静态的html，如果该系统使用了后台接口，则不出现在改首页上，会给它创建一个介绍的html页面，其中包括该页面的截图和说明，形式美观

---

## 2026-11-26 15:20 | DeepSeek-V4.1-Flash

三块都做（后台管理：admin 壳页 + 新闻管理 + 用户管理）

---

## 2026-12-07 | DeepSeek-V4.1-Flash

那你帮我做一下这个报告（LLM应用设计-项目报告，按课程模板生成 docx）

---

## 2026-12-07 | GLM-5.3-Flash

帮我把这个项目报告和代码上传到 https://github.com/zhanglongen/zle （作为新分支 portfolio 推送，推送前对提示词日志中的 API Key 做了脱敏，并排除了他人简历 docx）

