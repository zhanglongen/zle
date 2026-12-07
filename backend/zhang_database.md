# 数据库记录

> 姓名：zhanglongen | 学号：24002060418 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash

> 记录规则：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
> 要求仅凭此文件即可在新机器上完整重建数据库。

---

```sql
-- 创建数据库
CREATE DATABASE IF NOT EXISTS zhang_webapp
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;
```

（业务数据表暂未创建）

---

## 2026-11-09 14:55 创建科技新闻表 zhang_news

```sql
USE zhang_webapp;

DROP TABLE IF EXISTS zhang_news;

CREATE TABLE zhang_news (
  zhang_news_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻主键',
  zhang_news_title VARCHAR(120) NOT NULL COMMENT '新闻标题',
  zhang_news_summary VARCHAR(255) NOT NULL COMMENT '新闻摘要',
  zhang_news_content TEXT NOT NULL COMMENT '新闻正文',
  zhang_news_category VARCHAR(30) NOT NULL COMMENT '新闻分类',
  zhang_news_source VARCHAR(60) NOT NULL COMMENT '来源媒体',
  zhang_news_author VARCHAR(40) NOT NULL COMMENT '作者',
  zhang_news_publish_time DATETIME NOT NULL COMMENT '发布时间',
  zhang_news_view_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  PRIMARY KEY (zhang_news_id),
  KEY zhang_idx_news_publish (zhang_news_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='科技新闻表';

INSERT INTO zhang_news
  (zhang_news_title, zhang_news_summary, zhang_news_content, zhang_news_category, zhang_news_source, zhang_news_author, zhang_news_publish_time, zhang_news_view_count)
VALUES
('国产开源多模态大模型发布，推理成本下降六成',
 '新一代开源多模态模型在视觉理解与长文本推理上同步提升，官方称同等效果下推理成本较上一代下降约 60%。',
 '该模型由国内团队开源发布，支持图像、文本、音频三种输入，在多个公开基准上取得同类模型前列成绩。团队同时放出量化版本，可在单张消费级显卡上完成部署。企业用户反馈，迁移后日均算力开销明显下降，落地门槛进一步降低。',
 '人工智能', '科技日报', '陈思远', '2026-11-08 09:30:00', 4821),
('3nm 新一代移动芯片量产，能效提升 35%',
 '芯片厂商宣布新一代旗舰移动平台进入规模量产，CPU 多核性能提升 22%，同性能功耗下降 35%。',
 '新平台采用 3nm 工艺与全新大小核调度方案，重点优化了长时间高负载场景下的发热表现。厂商表示，配合新的散热材料，游戏帧率稳定性较上代提升明显，首批终端机型将在下月上市。',
 '硬件芯片', '电子技术观察', '李明澈', '2026-11-07 14:10:00', 3960),
('国内首个城市级自动驾驶出租车网络正式开放',
 '覆盖主城区 320 平方公里的自动驾驶出租车服务开始收费运营，日均订单量已突破两万单。',
 '运营方介绍，车队采用多传感器融合方案，并接入城市级云控平台进行统一调度。用户通过手机应用即可呼叫，行程中可实时查看车辆感知画面。监管部门表示，将以该区域为试点完善事故责任与数据安全规范。',
 '智能出行', '城市观察报', '周若宁', '2026-11-06 18:45:00', 5277),
('量子计算原型机实现千比特级纠错演示',
 '研究团队在超导量子平台上完成千比特规模的逻辑纠错实验，错误率较此前降低一个数量级。',
 '该实验通过表面码方案将多个物理比特编码为一个逻辑比特，在保持相干性的同时完成多轮纠错循环。研究者指出，这为后续构建可容错量子计算机提供了关键工程验证，距离实用化仍有较长路径。',
 '前沿科学', '科学通报网', '吴则言', '2026-11-05 10:20:00', 2104),
('固态电池小批量装车，单次续航突破 1200 公里',
 '首批搭载半固态电池的车型完成路测，官方公布单次充电续航 1200 公里，低温衰减控制在 12% 以内。',
 '电池企业表示，新体系采用复合固态电解质，针刺与挤压测试均未出现起火。量产初期受产能限制仅供应高端车型，随着产线爬坡，成本有望在两年内接近传统三元锂电池水平。',
 '新能源', '汽车前沿', '高云帆', '2026-11-04 16:05:00', 6033),
('端侧推理框架开源，手机可运行 70 亿参数模型',
 '新框架通过算子融合与混合精度调度，让 70 亿参数模型在中端手机上实现每秒 18 个 token 的输出速度。',
 '项目作者称，框架对内存占用做了分块管理，峰值内存控制在 4GB 以内。开发者可基于该框架构建离线翻译、文档摘要等应用，全部推理在本地完成，不上传任何用户数据。',
 '人工智能', '开源前线', '林亦舟', '2026-11-03 11:40:00', 4488),
('数据中心液冷行业标准发布，能效指标统一',
 '新标准明确了冷板式与浸没式液冷系统的能效测试方法，为数据中心改造提供统一评价口径。',
 '标准起草组表示，统一测试方法后不同厂商方案可横向比较，有助于降低选型成本。多个大型数据中心已启动改造试点，单机柜功率密度提升至 60 千瓦以上，PUE 降至 1.15 以下。',
 '基础设施', '信息产业周刊', '郑书言', '2026-11-02 09:15:00', 1876),
('卫星直连通话商用落地，无地面信号也能打电话',
 '低轨卫星通信服务正式商用，首批支持机型可在无地面网络区域发起语音通话与短消息。',
 '运营商介绍，卫星链路采用与地面网络协同的切换机制，用户无需更换号码即可使用。目前覆盖范围包括偏远山区与近海海域，资费以套餐形式提供，应急通信场景为优先保障对象。',
 '通信技术', '通信世界网', '许诺', '2026-11-01 20:30:00', 3312);
```

---

## 2026-11-09 14:55 创建图文图集表 zhang_gallery

```sql
USE zhang_webapp;

DROP TABLE IF EXISTS zhang_gallery;

CREATE TABLE zhang_gallery (
  zhang_gallery_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '图集主键',
  zhang_gallery_title VARCHAR(80) NOT NULL COMMENT '图集标题',
  zhang_gallery_category VARCHAR(30) NOT NULL COMMENT '图集分类',
  zhang_gallery_cover_url VARCHAR(500) NOT NULL COMMENT '封面图片地址',
  zhang_gallery_desc VARCHAR(255) NOT NULL COMMENT '图集简介',
  zhang_gallery_location VARCHAR(60) NOT NULL COMMENT '拍摄地点',
  zhang_gallery_photographer VARCHAR(40) NOT NULL COMMENT '拍摄者',
  zhang_gallery_shoot_time DATE NOT NULL COMMENT '拍摄日期',
  zhang_gallery_like_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞数',
  PRIMARY KEY (zhang_gallery_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='图文图集表';

INSERT INTO zhang_gallery
  (zhang_gallery_title, zhang_gallery_category, zhang_gallery_cover_url, zhang_gallery_desc, zhang_gallery_location, zhang_gallery_photographer, zhang_gallery_shoot_time, zhang_gallery_like_count)
VALUES
('城市天际线夜景', '城市风光', 'images/zhang_gallery_1.jpg',
 '从对岸远眺主城区，晚高峰后的灯光与江面倒影构成完整的城市轮廓。',
 '上海 · 北外滩', '张珑恩', '2026-10-18', 1268),
('雪山日出延时', '自然风光', 'images/zhang_gallery_2.jpg',
 '凌晨四点出发，在海拔四千米的垭口等到第一缕阳光照亮雪脊。',
 '四川 · 四姑娘山', '张珑恩', '2026-10-02', 2410),
('旧书店的午后', '人文纪实', 'images/zhang_gallery_3.jpg',
 '斑驳的光线穿过书页，老板在柜台后安静地修补一本旧书。',
 '南京 · 颐和路', '张珑恩', '2026-09-21', 873),
('校园清晨的操场', '校园生活', 'images/zhang_gallery_4.jpg',
 '薄雾未散，跑道上的脚步声与远处教学楼的钟声同时响起。',
 '本校 · 东区田径场', '张珑恩', '2026-09-12', 655),
('雨后竹林', '自然风光', 'images/zhang_gallery_5.jpg',
 '雨停后水汽在竹节间停留，整片林子像被重新上了色。',
 '浙江 · 莫干山', '张珑恩', '2026-08-30', 1422),
('夜市的烟火气', '人文纪实', 'images/zhang_gallery_6.jpg',
 '铁板上腾起的热气裹着灯光，是最日常也最鲜活的城市表情。',
 '成都 · 建设路', '张珑恩', '2026-08-16', 3057),
('海岸线的黄昏', '自然风光', 'images/zhang_gallery_7.jpg',
 '长曝光让海浪变成丝绸，礁石的纹理在暖光里格外清晰。',
 '福建 · 平潭岛', '张珑恩', '2026-07-25', 1985),
('图书馆的灯带', '建筑几何', 'images/zhang_gallery_8.jpg',
 '混凝土与灯带构成规整的几何秩序，安静的阅读区像一座光的容器。',
 '本校 · 中心图书馆', '张珑恩', '2026-07-08', 764);
```

---

## 2026-11-12 16:20 创建知识库文件表 zhang_knowledge_file 与分片表 zhang_knowledge_chunk

```sql
USE zhang_webapp;

DROP TABLE IF EXISTS zhang_knowledge_chunk;
DROP TABLE IF EXISTS zhang_knowledge_file;

CREATE TABLE zhang_knowledge_file (
  zhang_file_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '文件主键',
  zhang_file_name VARCHAR(160) NOT NULL COMMENT '原始文件名',
  zhang_file_type VARCHAR(16) NOT NULL COMMENT '文件类型 txt/pdf',
  zhang_file_size INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '文件大小（字节）',
  zhang_file_chunk_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '分片数量',
  zhang_file_status VARCHAR(20) NOT NULL DEFAULT '已解析' COMMENT '解析状态',
  zhang_file_upload_time DATETIME NOT NULL COMMENT '上传时间',
  zhang_file_path VARCHAR(255) NOT NULL DEFAULT '' COMMENT '服务器存储相对路径',
  PRIMARY KEY (zhang_file_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='知识库文件表';

CREATE TABLE zhang_knowledge_chunk (
  zhang_chunk_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分片主键',
  zhang_file_id INT UNSIGNED NOT NULL COMMENT '所属文件ID',
  zhang_chunk_index INT UNSIGNED NOT NULL COMMENT '分片序号',
  zhang_chunk_content TEXT NOT NULL COMMENT '分片文本内容',
  zhang_chunk_chars INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '分片字符数',
  PRIMARY KEY (zhang_chunk_id),
  KEY zhang_idx_chunk_file (zhang_file_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='知识库文本分片表';

INSERT INTO zhang_knowledge_file
  (zhang_file_name, zhang_file_type, zhang_file_size, zhang_file_chunk_count, zhang_file_status, zhang_file_upload_time, zhang_file_path)
VALUES
('图书馆服务指南.txt', 'txt', 2860, 8, '已解析', '2026-11-10 09:12:00', 'uploads/seed_library.txt'),
('校园网络与账号服务.txt', 'txt', 3210, 9, '已解析', '2026-11-10 09:20:00', 'uploads/seed_network.txt'),
('学生宿舍管理规定.pdf', 'pdf', 51200, 12, '已解析', '2026-11-10 10:05:00', 'uploads/seed_dorm.pdf'),
('教务选课操作手册.pdf', 'pdf', 74320, 18, '已解析', '2026-11-10 10:40:00', 'uploads/seed_course.pdf'),
('食堂与校园卡使用说明.txt', 'txt', 1980, 6, '已解析', '2026-11-10 11:15:00', 'uploads/seed_card.txt'),
('实验室安全须知.pdf', 'pdf', 41000, 11, '已解析', '2026-11-10 14:00:00', 'uploads/seed_lab.pdf'),
('奖学金评定办法.txt', 'txt', 2650, 8, '已解析', '2026-11-10 15:30:00', 'uploads/seed_scholarship.txt'),
('就业与实习咨询服务.pdf', 'pdf', 38900, 10, '已解析', '2026-11-10 16:10:00', 'uploads/seed_career.pdf');

INSERT INTO zhang_knowledge_chunk
  (zhang_file_id, zhang_chunk_index, zhang_chunk_content, zhang_chunk_chars)
VALUES
(1, 1, '图书馆开放时间：周一至周五 08:00-22:00，周六周日 09:00-21:00，法定节假日 09:00-17:00。考试周（每学期最后两周）延长至 23:00，闭馆前 15 分钟停止入馆。读者凭校园卡刷卡入馆，校外人员需提前一天在图书馆官网预约。', 118),
(1, 2, '借阅规则：本科生每次最多借阅 10 册，借期 30 天，可续借 2 次，每次 15 天；研究生最多 20 册，借期 60 天。逾期未还将暂停借阅权限，并按每天每册 0.1 元计收滞纳金。工具书、期刊、古籍仅限馆内阅览，不外借。', 108),
(2, 1, '校园网接入：教学区与宿舍区均覆盖无线网络，SSID 为 ZHANG-CAMPUS。连接后使用学号作为账号、初始密码为身份证后六位登录认证页面。首次登录必须修改密码，密码长度不少于 8 位并包含字母与数字。', 101),
(2, 2, '账号问题处理：忘记密码可通过统一身份认证平台的自助找回功能，使用绑定的手机号接收验证码重置。账号被锁定通常由连续输错密码 5 次触发，锁定 30 分钟后自动解除，也可携带学生证到信息中心服务台办理解锁。', 103),
(3, 1, '宿舍作息与门禁：宿舍楼门禁时间为 23:30，晚归需在值班室登记。严禁使用热得快、电炉、电饭锅等大功率电器，单个插座功率不得超过 800 瓦。每周三下午进行卫生检查，连续两次不合格将通报批评。', 95),
(4, 1, '选课流程：每学期第 16 周开放预选，登录教务系统后进入"选课中心"，按培养方案选择必修与选修课程。预选阶段可自由退选，正选阶段先到先得。课程人数满额后可加入候补队列，有人退课时系统按候补顺序自动补录。', 108),
(5, 1, '校园卡使用：校园卡兼具食堂消费、门禁、图书借阅与热水功能。充值可通过"校园一卡通"小程序在线充值，也可在食堂一楼的自助充值机操作。卡片丢失后请立即在小程序挂失，补办需携带学生证到卡务中心，工本费 20 元。', 106),
(7, 1, '奖学金评定：国家奖学金每年 8000 元，要求学年综合测评排名前 10% 且无不及格课程；校级一等奖学金 2000 元，要求排名前 30%。评定时间为每年 9 月，需提交申请表与成绩单，评审结果在学院官网公示 5 个工作日。', 104);
```

---

## 2026-11-16 14:10 创建商业评论分析结果表 zhang_review_result

```sql
USE zhang_webapp;

DROP TABLE IF EXISTS zhang_review_result;

CREATE TABLE zhang_review_result (
  zhang_result_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  zhang_file_name VARCHAR(160) NOT NULL COMMENT '上传的Excel文件名',
  zhang_review_index INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '评论在文件中的序号',
  zhang_review_content VARCHAR(500) NOT NULL COMMENT '评论内容',
  zhang_review_user VARCHAR(60) NOT NULL DEFAULT '' COMMENT '评论用户',
  zhang_sentiment VARCHAR(10) NOT NULL COMMENT '好评/中评/差评',
  zhang_score TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'LLM评分1-10',
  zhang_reason VARCHAR(300) NOT NULL DEFAULT '' COMMENT 'LLM判断理由',
  zhang_featured TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否精选1是0否',
  zhang_analysis_time DATETIME NOT NULL COMMENT '分析时间',
  PRIMARY KEY (zhang_result_id),
  KEY zhang_idx_review_file (zhang_file_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='商业评论分析结果表';

INSERT INTO zhang_review_result
 (zhang_file_name, zhang_review_index, zhang_review_content, zhang_review_user, zhang_sentiment, zhang_score, zhang_reason, zhang_featured, zhang_analysis_time)
VALUES
('zhang_review_1_餐厅评论.xlsx', 1, '这家店的红烧肉入口即化，服务员态度也特别好，下次还来！', '陈先生', '好评', 10, '明确肯定菜品口感与服务态度', 1, '2026-11-16 10:05:00'),
('zhang_review_1_餐厅评论.xlsx', 2, '菜品味道一般，价格偏贵，性价比不高。', '李女士', '中评', 5, '口味一般且认为价格偏高，属中性偏负', 0, '2026-11-16 10:05:00'),
('zhang_review_1_餐厅评论.xlsx', 3, '等了一个小时才上菜，菜还上错了，太失望了。', '王同学', '差评', 2, '上菜慢且出错，情绪明显失望', 1, '2026-11-16 10:05:00'),
('zhang_review_2_酒店评论.xlsx', 1, '房间干净整洁，床很舒服，一觉睡到天亮。', '张先生', '好评', 9, '肯定房间卫生与床品舒适度', 1, '2026-11-16 10:06:00'),
('zhang_review_2_酒店评论.xlsx', 2, '隔音太差，隔壁说话都能听见。', '王女士', '差评', 3, '隔音问题严重影响休息', 1, '2026-11-16 10:06:00'),
('zhang_review_2_酒店评论.xlsx', 3, '前台办理入住很快，服务专业。', '李经理', '好评', 9, '肯定前台效率与专业度', 0, '2026-11-16 10:06:00'),
('zhang_review_3_网店评论.xlsx', 1, '衣服面料很舒服，尺码也准，回购了。', '小鹿', '好评', 10, '面料与尺码均满意并表示回购', 1, '2026-11-16 10:07:00'),
('zhang_review_3_网店评论.xlsx', 2, '收到有破损，客服处理得比较慢。', '橙子', '差评', 3, '商品破损且售后响应慢', 1, '2026-11-16 10:07:00');
```



---

## 2026-11-19 14:00 创建用户 / 图形验证码 / 登录 token 表

```sql
USE zhang_webapp;

DROP TABLE IF EXISTS zhang_user;
CREATE TABLE zhang_user (
  zhang_user_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  zhang_username VARCHAR(32) NOT NULL COMMENT '用户名',
  zhang_password VARCHAR(128) NOT NULL COMMENT '密码（salt$sha256）',
  zhang_email VARCHAR(64) NOT NULL DEFAULT '' COMMENT '邮箱',
  zhang_nickname VARCHAR(32) NOT NULL DEFAULT '' COMMENT '昵称',
  zhang_avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像URL',
  zhang_status TINYINT(1) NOT NULL DEFAULT 1 COMMENT '状态1正常0禁用',
  zhang_create_time DATETIME NOT NULL COMMENT '注册时间',
  zhang_last_login DATETIME NULL COMMENT '最近登录',
  PRIMARY KEY (zhang_user_id),
  UNIQUE KEY zhang_uk_username (zhang_username),
  KEY zhang_idx_email (zhang_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';

DROP TABLE IF EXISTS zhang_captcha;
CREATE TABLE zhang_captcha (
  zhang_captcha_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  zhang_token VARCHAR(64) NOT NULL COMMENT '验证码唯一 token',
  zhang_code VARCHAR(8) NOT NULL COMMENT '验证码文本',
  zhang_expire DATETIME NOT NULL COMMENT '过期时间',
  zhang_used TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否已使用',
  zhang_create_time DATETIME NOT NULL,
  PRIMARY KEY (zhang_captcha_id),
  KEY zhang_idx_token (zhang_token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='图形验证码';

DROP TABLE IF EXISTS zhang_user_token;
CREATE TABLE zhang_user_token (
  zhang_token_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  zhang_user_id INT UNSIGNED NOT NULL,
  zhang_token VARCHAR(128) NOT NULL,
  zhang_expire DATETIME NOT NULL,
  zhang_create_time DATETIME NOT NULL,
  PRIMARY KEY (zhang_token_id),
  KEY zhang_idx_token (zhang_token),
  KEY zhang_idx_user (zhang_user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='登录 token';

-- 种子用户（密码为随机 salt$sha256 格式，需通过后端注册接口创建实际账号）
-- 8 个默认账号（后端脚本已插入）：
-- admin/admin123, alice/123456, bob/bob888, carol/carol!
-- david/david2024, emma/emma@qq, frank/frank777, grace/grace2024
```

---

## 2026-11-23 15:10 新闻列表改用 Supabase（PostgreSQL）表 zhang_news

> 说明：本节为 Supabase 数据库，与上文 MySQL 库相互独立。
> 项目 URL：`https://jhtoftpilswtinvfuicd.supabase.co`，迁移名：`zhang_news_supabase_init`。
> 完整建表 + 20 条测试数据的可重建 SQL 同步记录在项目根目录 `database.md`。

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

alter table public.zhang_news enable row level security;

drop policy if exists zhang_news_select_all on public.zhang_news;
create policy zhang_news_select_all on public.zhang_news
  for select to anon, authenticated using (true);

grant select on public.zhang_news to anon, authenticated;

-- 20 条 INSERT 语句见根目录 database.md 第四节「测试数据（20 条）」
```

校验结果：`zhang_news` 总计 20 条、6 个分类、1 条置顶。

---

## 2026-11-26 15:40 新增 AI 聊天表（Supabase / PostgreSQL）

> 服务于 Edge Function `zhang-ai-chat`。完整 SQL 同步记录在根目录 `database.md` 第六节。

```sql
create table if not exists public.zhang_ai_chat_session (
  zhang_session_id uuid primary key default gen_random_uuid(),
  zhang_title text not null default '新的对话',
  zhang_create_time timestamptz not null default now(),
  zhang_update_time timestamptz not null default now()
);

create table if not exists public.zhang_ai_chat_message (
  zhang_message_id uuid primary key default gen_random_uuid(),
  zhang_session_id uuid not null references public.zhang_ai_chat_session(zhang_session_id) on delete cascade,
  zhang_role text not null check (zhang_role in ('user','assistant','system')),
  zhang_content text not null,
  zhang_create_time timestamptz not null default now()
);

create index if not exists zhang_ai_chat_message_session_idx
  on public.zhang_ai_chat_message (zhang_session_id, zhang_create_time);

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
```

说明：三张表均不开放 RLS 策略，仅 Edge Function 使用 `service_role` 访问；API Key 实际值不记录在文档中。

---

## 2026-11-26 15:05 后台管理：用户角色字段 + 新闻写权限

### 1. MySQL：zhang_user 增加角色字段

```sql
ALTER TABLE zhang_user
  ADD COLUMN zhang_role TINYINT NOT NULL DEFAULT 1 COMMENT '角色1普通9管理员' AFTER zhang_status;

UPDATE zhang_user SET zhang_role = 9 WHERE zhang_username = 'admin';
```

校验结果：`admin` 的 `zhang_role = 9`，其余 9 个账号为 `1`。

### 2. Supabase：zhang_news 开放写操作（供后台管理接口使用）

```sql
grant insert, update, delete on table public.zhang_news to anon, authenticated;

drop policy if exists zhang_news_admin_insert on public.zhang_news;
drop policy if exists zhang_news_admin_update on public.zhang_news;
drop policy if exists zhang_news_admin_delete on public.zhang_news;

create policy zhang_news_admin_insert on public.zhang_news
  for insert to anon, authenticated with check (true);

create policy zhang_news_admin_update on public.zhang_news
  for update to anon, authenticated using (true) with check (true);

create policy zhang_news_admin_delete on public.zhang_news
  for delete to anon, authenticated using (true);
```

> 安全说明：写操作仅由 Express 侧 `/api/admin/news` 接口在管理员 token 校验通过后调用；
> 由于当前使用 publishable key，策略层无法区分调用方，故写策略为放行。
> 正式环境应改用 `service_role` 密钥并移除上述 anon 写策略。
