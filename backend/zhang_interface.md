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
