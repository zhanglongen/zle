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
GET http://localhost:8418/api/health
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

