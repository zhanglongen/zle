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
| 后端 | Node.js + Express，RESTful + MVC，端口 `8418` |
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

浏览器访问 <http://localhost:8418/>。

## 页面清单

| 页面 | 说明 |
| --- | --- |
| `index.html` | 首页，含项目信息、页面导航与 canvas 粒子背景动画 |
| `database.html` | 数据库连接测试，输入用户名与密码验证 MySQL 连接 |

