# 数据库记录（Supabase / PostgreSQL）

> 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash

## 一、数据库基本信息

| 项目 | 值 |
| --- | --- |
| 数据库产品 | Supabase（底层 PostgreSQL） |
| 项目名称 | zhanglongen 新闻列表 |
| Project Ref | jhtoftpilswtinvfuicd |
| 项目 URL | https://jhtoftpilswtinvfuicd.supabase.co |
| REST 接口 | https://jhtoftpilswtinvfuicd.supabase.co/rest/v1 |
| Schema | public |
| 数据表 | zhang_news |
| 数据量 | 20 条模拟数据，覆盖 6 个新闻分类 |

后端连接方式：`backend/.env` 中的 `SUPABASE_URL` 与 `SUPABASE_PUBLISHABLE_KEY` 供 Node.js 后端读取，
后端通过 PostgREST（`/rest/v1/zhang_news`）访问数据；前端不直接持有任何密钥。

> 迁移名称：`zhang_news_supabase_init`（已通过 Supabase MCP 执行）。
> 以下 SQL 可直接在 Supabase SQL Editor 中执行，即可在全新项目上完整重建该库。

## 二、建表语句

```sql
create table if not exists public.zhang_news (
  zhang_news_id uuid primary key default gen_random_uuid(),
  zhang_news_title text not null,
  zhang_news_summary text not null,
  zhang_news_content text not null,
  zhang_news_category text not null,
  zhang_news_source text not null,
  zhang_news_author text not null,
  zhang_news_publish_time timestamptz not null default now(),
  zhang_news_view_count integer not null default 0,
  zhang_news_is_top boolean not null default false
);

comment on table public.zhang_news is '张珑恩 24002060418 新闻列表数据表（Supabase PostgreSQL）';

create index if not exists zhang_news_publish_time_idx on public.zhang_news (zhang_news_publish_time desc);
create index if not exists zhang_news_category_idx on public.zhang_news (zhang_news_category);
```

## 三、行级安全策略（RLS）与授权

```sql
alter table public.zhang_news enable row level security;

drop policy if exists zhang_news_select_all on public.zhang_news;
create policy zhang_news_select_all on public.zhang_news
  for select to anon, authenticated using (true);

grant select on public.zhang_news to anon, authenticated;
```

说明：后端使用 publishable key 读取数据，RLS 仅开放 `select`，插入/更新/删除不对匿名角色开放。

## 四、测试数据（20 条）

```sql
insert into public.zhang_news
  (zhang_news_title, zhang_news_summary, zhang_news_content, zhang_news_category, zhang_news_source, zhang_news_author, zhang_news_publish_time, zhang_news_view_count, zhang_news_is_top)
values
  ('多模态大模型推理成本一年下降 70%，端侧部署成为新战场', '多家厂商公布的最新评测显示，多模态模型的单位推理成本较去年同期下降约七成，手机与车机端的本地推理开始规模化落地。', '成本下降主要来自模型蒸馏、量化与算子融合三项优化。业内人士判断，未来一年端侧小模型将与云端大模型形成分工：实时交互交给端侧，复杂推理回传云端。', '人工智能', '机器之心', '林深', '2026-11-22 09:30:00+08', 12860, true),
  ('开源智能体框架发布 1.0，工具调用与长期记忆同时就绪', '该框架提供统一的工具注册协议、任务规划器和可插拔记忆后端，开发者用不到百行代码即可搭建一个可用的智能体。', '1.0 版本重点解决了工具调用失败后的重试与降级问题，并内置了对话摘要式的长期记忆压缩策略，降低了长会话的上下文开销。', '人工智能', '开源前线', '陈默', '2026-11-21 14:10:00+08', 8642, false),
  ('RAG 检索增强进入 2.0：混合检索与重排序成为标配', '单一向量检索的召回瓶颈日益明显，关键词检索与向量检索融合的混合方案，配合重排序模型，正在成为知识库应用的默认架构。', '实践数据显示，混合检索可将召回率提升 15% 以上。重排序模型则负责在候选集中精排，兼顾准确率与响应延迟。', '人工智能', '数据智能观察', '周予', '2026-11-20 10:05:00+08', 6231, false),
  ('浏览器原生 View Transitions 全面可用，SPA 转场动画成本骤降', '主流浏览器已全面支持跨文档的视图过渡 API，此前依赖动画库实现的页面转场，如今用几行 CSS 即可完成。', '该特性让单页与多页应用的体验边界进一步模糊。开发者只需为元素声明视图过渡名称，浏览器会自动完成旧快照到新快照的插值动画。', '前端开发', '前端周刊', '苏晓', '2026-11-19 08:40:00+08', 9987, false),
  ('CSS 容器查询使用率过半，响应式设计转向组件级', '最新前端生态调查显示，超过一半的受访项目已经使用容器查询，组件根据自身可用宽度而非视口宽度自适应逐渐成为共识。', '容器查询让组件真正具备可复用性，卡片、侧边栏等模块在不同布局中不再需要额外的媒体查询分支。', '前端开发', '样式实验室', '何以然', '2026-11-18 16:25:00+08', 5412, false),
  ('原生 JavaScript 模块化实践：小型项目不再需要构建工具', '随着浏览器对 ES 模块、导入映射和 CSS 层叠层的支持趋于完善，一部分小型项目开始放弃打包器，直接以原生方式交付。', '去掉构建链后，开发与调试路径更短，首屏资源也可以按需加载。不过作者也提醒，大型项目在依赖管理与兼容性上仍需谨慎评估。', '前端开发', '极客前端', '张弛', '2026-11-17 11:15:00+08', 4378, false),
  ('Node.js 单进程吞吐再创新高，事件循环优化成效显著', '基准测试显示，在典型 JSON 接口场景下，单进程 Node.js 服务的每秒请求数突破十二万，较三年前提升近一倍。', '提升主要来自底层运行时对异步 I/O 调度和垃圾回收的改进。对于 IO 密集型业务，单机可承载的并发量明显增加。', '后端架构', '后端内参', '李维', '2026-11-16 09:00:00+08', 7610, false),
  ('边缘函数与关系型数据库组合方案在中小项目中走红', '把轻量业务逻辑放到离用户更近的边缘节点，同时保留集中式关系型数据库，这种折中架构在电商与内容类项目中快速普及。', '该方案兼顾了首屏延迟与数据一致性，边缘层只做鉴权和缓存，写操作统一回源，避免了分布式事务的复杂度。', '后端架构', '云原生观察', '王戈', '2026-11-15 15:30:00+08', 5893, false),
  ('从单体到模块化单体：微服务退烧后的务实选择', '在拆分成本高于收益之后，越来越多团队选择模块化单体：物理上仍是一个部署单元，逻辑上按领域严格划分模块边界。', '实践者普遍认为，先厘清领域边界、再谈拆分粒度，比一开始就追求服务数量更可靠。模块化单体也为后续按需拆分保留了余地。', '后端架构', '架构师笔记', '赵川', '2026-11-14 10:20:00+08', 9105, false),
  ('API 设计新趋势：REST 与 GraphQL 在网关层融合', '部分团队在网关层同时暴露 REST 与 GraphQL 两套入口，由统一的领域服务承载数据，前端可按场景选择更合适的调用方式。', '这种融合方案解决了单一接口风格难以覆盖所有客户端的痛点，但要求网关具备较强的鉴权、限流和缓存能力。', '后端架构', '接口工坊', '孙可', '2026-11-13 13:45:00+08', 4820, false),
  ('PostgreSQL 18 发布：并行查询与逻辑复制性能双提升', '新版本在并行查询规划、逻辑复制吞吐和真空清理效率上有明显改进，大表分析类查询的耗时平均下降三成。', '对使用托管数据库的开发者而言，升级更多得益于运维侧优化。官方同时提醒，升级前需检查扩展插件对新版本的兼容性。', '数据库', '数据库内核', '郑楠', '2026-11-12 09:20:00+08', 11258, false),
  ('Supabase 推出自托管一键部署，BaaS 方案进入企业视野', '官方发布的自托管方案支持在主流云平台上一条命令完成部署，包含数据库、认证、存储与实时订阅等核心能力。', '对数据合规要求较高的团队而言，自托管意味着可以在保留托管式开发体验的同时，把数据留在自己的基础设施内。', '数据库', '开源数据库周刊', '何川', '2026-11-11 17:05:00+08', 6894, false),
  ('行级安全策略（RLS）成为多租户应用默认实践', '在多租户场景中，把数据隔离规则下沉到数据库层，配合前端直接访问的架构，正在替代部分传统中间层鉴权逻辑。', '行级安全策略可以确保即使接口层出现疏漏，用户也只能读取属于自己的数据。专家建议为每张业务表显式编写策略并配套测试。', '数据库', '数据安全观察', '胡靖', '2026-11-10 08:55:00+08', 5327, false),
  ('时序数据在物联网场景爆发，列式存储选型指南', '设备上报数据的写入量正在超过传统业务数据，列式存储与自动分区的组合成为时序场景的常见选型。', '选型时除关注压缩比，还需评估查询模式、保留周期与冷热分层策略。对于中小规模场景，关系型数据库配合分区表往往足够。', '数据库', '存储前线', '邓越', '2026-11-09 14:40:00+08', 3902, false),
  ('前端密钥泄露事件频发：发布密钥与密钥轮换最佳实践', '多起安全事故的根因，都是把具备高权限的密钥误打进前端产物。业内建议前端只使用可公开的发布密钥，并由行级安全策略兜底。', '密钥轮换应做到常态化，一旦发现泄露立即吊销并重新签发。构建流程中也应加入密钥扫描，避免敏感字符串进入打包结果。', '网络安全', '安全客', '罗晨', '2026-11-08 10:10:00+08', 8734, false),
  ('跨站脚本防护升级：Trusted Types 在主流浏览器默认开启', 'Trusted Types 要求所有写入 DOM 的字符串必须经过可信策略处理，从源头减少注入类漏洞，主流浏览器已默认启用该能力。', '迁移时可通过策略白名单逐步过渡。对于历史项目，先收集未通过的写入点，再逐项改造，是相对稳妥的落地路径。', '网络安全', 'Web 安全周报', '郑一', '2026-11-07 16:50:00+08', 4615, false),
  ('OAuth 2.1 正式定稿，隐式授权模式彻底退出历史', '新规范删除了隐式授权与密码模式，统一要求使用授权码加 PKCE，并对重定向地址的校验提出更严格的要求。', '对普通开发者而言，变化最大的部分是第三方登录的接入方式。旧系统迁移时应优先评估回调地址与令牌存储策略。', '网络安全', '认证技术观察', '吴桐', '2026-11-06 09:35:00+08', 7028, false),
  ('设计系统 3.0：从组件库走向可编程的设计语言', '新一代设计系统不再只交付静态组件，而是以设计令牌、样式变量和代码生成器为核心，让设计规则可以直接进入构建流程。', '设计令牌统一了颜色、间距与字体的表达方式，组件库则负责消费令牌。这样设计变更可以一次生效，减少设计与实现之间的偏差。', '产品设计', '产品设计志', '叶青', '2026-11-05 11:25:00+08', 5480, false),
  ('无障碍访问成为产品验收硬指标，WCAG 3.0 草案更新', '越来越多的产品把无障碍访问写入验收标准，WCAG 3.0 草案也在调整评分模型，从二元合规转向分级评估。', '落地时最常见的改动包括：为图片补充替代文本、保证文本对比度、让交互元素可通过键盘完成操作。', '产品设计', '体验设计周刊', '沈知', '2026-11-03 15:00:00+08', 4112, false),
  ('深色模式设计复盘：对比度与品牌色的平衡之道', '深色模式并非简单反色，纯黑背景搭配高饱和品牌色容易造成视觉疲劳，多数产品最终选择深灰底色与降饱和的强调色。', '复盘建议按层级设定背景明度，并在深色模式下单独校验文本对比度，避免沿用浅色模式的色板直接映射。', '产品设计', '设计随笔', '顾言', '2026-10-31 09:45:00+08', 6325, false);
```

## 五、校验语句

```sql
-- 数据总量与分类数（预期：20 / 6）
select count(*) as total,
       count(distinct zhang_news_category) as categories,
       min(zhang_news_publish_time) as earliest,
       max(zhang_news_publish_time) as latest
from public.zhang_news;

-- 置顶新闻（预期：1 条）
select zhang_news_title, zhang_news_publish_time
from public.zhang_news
where zhang_news_is_top = true;
```

执行结果：`total = 20`，`categories = 6`，`earliest = 2026-10-31 01:45:00+00`，`latest = 2026-11-22 01:30:00+00`。

---

## 六、AI 聊天相关表（2026-11-26）

> 用于 Supabase Edge Function `zhang-ai-chat`：会话、消息持久化，以及服务端 API Key 配置。
> 三张表均开启 RLS 且不开放任何策略，浏览器无法直接读写；Edge Function 使用 `service_role` 访问。

```sql
-- 会话表
create table if not exists public.zhang_ai_chat_session (
  zhang_session_id uuid primary key default gen_random_uuid(),
  zhang_title text not null default '新的对话',
  zhang_create_time timestamptz not null default now(),
  zhang_update_time timestamptz not null default now()
);

-- 消息表
create table if not exists public.zhang_ai_chat_message (
  zhang_message_id uuid primary key default gen_random_uuid(),
  zhang_session_id uuid not null references public.zhang_ai_chat_session(zhang_session_id) on delete cascade,
  zhang_role text not null check (zhang_role in ('user','assistant','system')),
  zhang_content text not null,
  zhang_create_time timestamptz not null default now()
);

create index if not exists zhang_ai_chat_message_session_idx
  on public.zhang_ai_chat_message (zhang_session_id, zhang_create_time);

-- 服务端配置表（仅 service_role 可读）
create table if not exists public.zhang_ai_setting (
  zhang_setting_key text primary key,
  zhang_setting_value text not null,
  zhang_update_time timestamptz not null default now()
);

alter table public.zhang_ai_chat_session enable row level security;
alter table public.zhang_ai_chat_message enable row level security;
alter table public.zhang_ai_setting enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on public.zhang_ai_chat_session to service_role;
grant select, insert, update, delete on public.zhang_ai_chat_message to service_role;
grant select on public.zhang_ai_setting to service_role;

-- API Key 不写入本文档，请在新环境执行以下语句并替换为真实密钥：
insert into public.zhang_ai_setting (zhang_setting_key, zhang_setting_value)
values ('SILICONFLOW_API_KEY', 'YOUR_SILICONFLOW_API_KEY')
on conflict (zhang_setting_key) do update
  set zhang_setting_value = excluded.zhang_setting_value,
      zhang_update_time = now();
```

说明：
- Edge Function 优先读取环境变量 `SILICONFLOW_API_KEY`；未配置时回退读取 `zhang_ai_setting` 表中同名键。
- 会话与消息当前共 2 条会话、若干条消息（测试用），可随时清空：

```sql
truncate table public.zhang_ai_chat_message, public.zhang_ai_chat_session cascade;
```
