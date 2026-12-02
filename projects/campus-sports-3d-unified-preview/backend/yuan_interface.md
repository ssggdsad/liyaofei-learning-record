# LLM 应用接口记录 · 跃动校园

追加：2026-11-26。与原 Spring 业务接口分开维护。Express 仅监听本机，默认 `http://127.0.0.1:8325`。前端与 Express 同源；Express 转发原 `/api/*` 与 `/media/venues/*` 至既有 Spring 本机端口，不开放通配 CORS。只有列明的网页、静态资源目录及 `wy_prompt.md` 对浏览器可读，私有文件不能通过站点访问。

## AI 接口

成功统一响应 `{ "code": 0, "msg": "OK", "data": ... }`，失败返回 HTTP 错误码与 `{ "code": 非零整数, "msg": "可读说明", "data": null }`。除状态端点外需现有 JWT 登录，Express 将令牌交给本机 Spring `/api/me` 验证，不自行信任用户 ID。请勿记录或提交令牌。

| 方法、路径 | 请求及响应数据 | 权限 |
|---|---|---|
| GET `/api/ai/status` | 服务名、是否配置密钥（仅布尔值）、文字模型、已验证可用于图片的 `visionModels`、`imageLimit`、QA/取证开关 | 公开本机，不访问模型 |
| GET `/api/ai/sessions` | 当前账号的会话列表：`id/title/updatedAt` | 本人 |
| POST `/api/ai/sessions` | `{}` 创建，201 返回 `id/title` | 本人 |
| GET `/api/ai/sessions/:id` | `id/title/messages`；每条含角色、正文、模型、引用与 `hasImage`，不包含图片字节 | 本人 |
| GET `/api/ai/sessions/:id/images/:seq` | 完整会话 ID 与消息序号；返回 `image/png` 或 `image/jpeg`，`Cache-Control: no-store` | 同会话本人，未认证 401、无权 404 |
| PATCH `/api/ai/sessions/:id` | `{ "title": "场馆问题" }`，最多 80 字 | 本人 |
| DELETE `/api/ai/sessions/:id` | 删除会话，消息及附件通过外键级联；data 为 null | 本人 |
| POST `/api/ai/chat` | JSON 文本或 `multipart/form-data`；`question`（1–1200 字符，含图可省略）、`mode`（`chat` 或 `bookings`，兼容旧 `project`）、白名单 `model`；AI 对话须有 `sessionId` | 已登录，会话仅本人 |
| GET `/api/ai/library` | `id/name/kind/bytes/chunks/createdAt`；只给资料索引信息 | 已登录 |
| POST `/api/ai/library` | `multipart/form-data`，单个字段 `file`；201 返回资料索引信息 | 管理员 |
| DELETE `/api/ai/library/:id` | 只可删除上传资料，级联删除向量片段；data 为 null | 管理员 |

AI 对话示例（会话 ID 来自创建接口）：

```json
{ "question": "怎么预约西区篮球场？", "mode": "chat", "model": "gpt-6-luna", "sessionId": "00000000-0000-4000-8000-000000000000" }
```

模型调用返回 {answer,model,elapsedMs,refs,knowledge,imageUsed}。只有回复实际标注本轮已检索到的 [n]，才返回相应的 refs（n/file/part/page）及 mode: "rag"；普通聊天或没有引用时 mode: "chat"，不会因知识库未命中或检索出错而跳过模型。knowledge 可为 not_requested、no_match、not_cited、cited 或 unavailable。

图文聊天使用同一 POST 接口，参数放 multipart 表单字段，图片字段名 image，最多一张静态 PNG 或 JPEG、4 MiB、单边 7000 px 且总计 2000 万像素以内。格式由服务端读取文件内容判断。成功后 imageUsed 为 upload；使用同一账号、同一会话近期已有图时为 history，否则为 null。图片字节通过鉴权附件接口取回，不放公开静态目录。服务端用 ValeClouds /v1/chat/completions 的 image_url 内容部分，不向供应商转发用户 JWT。

非流式请求；页面可中断等待，服务端在连接提前关闭时取消模型请求，结果已提交时可查历史。模型输出按受限 Markdown 转为 DOM 文本，不执行 HTML 或脚本。

本人预约：`{ "question": "我明天预约了什么？", "mode": "bookings" }`；部分明确的第一人称问法会从 AI 对话自动分流。Express 只访问 Spring `GET /api/bookings`（按已验证 JWT 查本人），新鲜读取后按北京时间的日期/中文相对日期、预约状态筛选，返回 `mode: "bookings"`、`rows`、`count`、`answer`。不接受 `userId`，不转发到 ValeClouds，不加入聊天历史；查询结果没有用户 ID、订单 ID 或 JWT。不会执行预约写操作。

常见失败：400 参数/文件校验，401 缺少或无效登录，403 跨来源或资料管理权限不足，404 他人/不存在的会话，409 达到会话/资料上限或重复资料，413 上传/体积超限，429 本机限速或服务限流，502 业务后端或模型供应商异常，503 无密钥，504 上游等待超时。浏览器不能收到供应商原始错误体或含凭据的头部。课程取证仅在 QA 显式开启，限制新会话与公开样例；正常接口不返回发给模型的完整提示词。

复测（无需密钥）：`curl.exe -i http://127.0.0.1:8325/api/ai/status` 应正常；`curl.exe -i http://127.0.0.1:8325/api/ai/sessions` 未登录应为 401。登录后可用页面验证，避免把 Authorization 请求头截进提交材料。

2026-11-26 修正：移除了无资料时返回固定 `no_reference` 的短路；增加图片附件接口与 RAG 容错。课程取证仍只限预设公开文字题，预约路径不接收附件。
