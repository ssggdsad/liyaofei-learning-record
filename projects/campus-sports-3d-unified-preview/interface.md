# 跃动校园 · 接口文档

当前实现：Spring `127.0.0.1:8786`（隔离 QA：8787）；Swagger UI：`/swagger-ui/index.html`，OpenAPI：`/v3/api-docs`。完整版 `127.0.0.1:8325` 同源代理业务接口，并提供 `/api/ai/*`。以下为结构示例及合成数据，不冒充一次实际测试响应。

Spring 统一响应如 `{"code":200,"message":"操作成功","data":{...}}`；创建为 201；失败例如 `{"code":403,"message":"你没有操作权限","data":null}`。`code` 等于 HTTP 状态。JSON 请求指定 `Content-Type: application/json`。受保护接口带 `Authorization: Bearer <本机登录令牌>`，JWT、角色、启用状态和认证版本由服务器验证；401 为未登录或会话失效，403 为没有管理权限。只展示 `data` 的表格见下。

## 响应类型与参数示例

```json
{
  "venue": {"id":"track","name":"示例田径场","category":"跑步","image":"images/track.svg","location":"校园示意区","open":true,"description":"练习场地。","facilities":["跑道"],"rules":["按标线行进"],"slots":[{"id":"morning","label":"早间","start":"08:00","end":"09:00","capacity":8}]},
  "activity": {"id":"sample-training","venueId":"track","title":"跑步训练","category":"跑步","image":"images/running.svg","location":"田径场入口","scheduledDate":"2026-12-03","dayOffset":2,"startTime":"18:00","endTime":"19:00","capacity":12,"enrolled":1,"status":"open","description":"分组热身、低强度练习。","rules":["提前到场"]},
  "user": {"id":123,"username":"sample_user","displayName":"课程示例","studentId":"","role":"STUDENT","enabled":true,"preferredSports":["跑步"],"notifications":false,"createdAt":"2026-12-01T12:30:00"},
  "booking": {"id":"00000000-0000-4000-8000-000000000000","userId":123,"venueId":"track","venueName":"示例田径场","date":"2026-12-03","slotId":"morning","start":"08:00","end":"09:00","status":"confirmed","createdAt":"2026-12-01T04:30:00Z","cancelledAt":null}
}
```

`Venue`、`Activity`、`User`、`Booking` 对应上面各对象；`venueFields` 是 venue 去掉 `id/image/slots`，`activityFields` 是 activity 去掉 `id/image/dayOffset/enrolled`。`Page<T>` 示例 `{"items":[T],"total":8,"page":1,"size":6}`，`total` 是 SQL 按同条件统计的匹配总数。`page` 从 1 开始，最大 10000，`size` 1–50，默认 6。中文搜索参数请 URL 编码。

## Spring 业务 API

| 方法和路径 | 请求参数或请求体 | 权限；`data` 示例或类型 |
|---|---|---|
| `GET /api/config` | 无 | 公开；`{"mode":"server","date":"2026-12-01","zone":"Asia/Shanghai","scope":"本机课程数据，不是学校服务"}` |
| `POST /api/auth/register` | `{"username":"sample_user","displayName":"课程示例","password":"<临时课程密码>","studentId":"","email":"example@example.test"}`；学号与邮箱可省略 | 公开，201；`User`，只注册普通用户，不返回哈希 |
| `POST /api/auth/login` | `{"username":"sample_user","password":"<本机课程密码>"}` | 公开；`{"accessToken":"<令牌占位符>","tokenType":"Bearer","expiresIn":7200,"user":User}` |
| `GET /api/me` | 无 | 本人；`User` 加 `email`（未填是空串） |
| `PUT /api/me` | `{"displayName":"课程示例","studentId":"","preferredSports":["篮球"],"notifications":false,"email":"example@example.test"}`；省略邮箱不修改，空串清除 | 本人；更新后的 `User` 加 `email` |
| `PUT /api/me/password` | `{"currentPassword":"<原密码>","newPassword":"<新密码>"}` | 本人；`null`，旧 JWT 失效 |
| `GET /api/venues` | 可选 `q=篮球&category=篮球&open=true`；搜索场馆名/地点 | 公开；`[Venue]`，保留原数组格式及 Redis 缓存 |
| `GET /api/venues/{id}` | 场馆 ID，例如 `track` | 公开；`Venue`，移除后 404 |
| `POST /api/venues` | `{"id":"qa-venue","capacity":8,"venue":venueFields}`；建立默认时段 | 管理员，201；`Venue` |
| `PUT /api/venues/{id}` | URL 的 `id` 与 `venueFields` | 管理员；`Venue` |
| `DELETE /api/venues/{id}` | `id` | 管理员；`null`；有关联的未结束预约/活动时可能 409 |
| `POST /api/venues/{id}/image` | `multipart/form-data` 的 `file`；真实 PNG/JPEG，≤4 MiB，边长≤2000 px | 管理员；`Venue`，图片为本机 `/media/venues/…` |
| `GET /api/admin/venues/page` | 可选 `q/category/open/page/size`，如 `?q=篮球&page=1&size=6` | 管理员；`Page<Venue>` |
| `GET /api/admin/users` | 可选 `q`（用户名/昵称，最多 48 字）、`enabled=true/false` | 管理员；`[User]`，旧版数组接口 |
| `GET /api/admin/users/page` | 同上，另有 `page/size` | 管理员；`Page<User>`，不含邮箱与哈希 |
| `GET /api/admin/users/{id}` | 数字 `id` | 管理员；`User`，不含邮箱与哈希 |
| `POST /api/admin/users` | 同 `/api/auth/register` | 管理员，201；`User`，只能建普通用户 |
| `PUT /api/admin/users/{id}` | `{"displayName":"修改后的昵称","studentId":"","enabled":false}` | 管理员；`User`，不能编辑管理员账号 |
| `DELETE /api/admin/users/{id}` | 数字 `id` | 管理员；`null`，逻辑移除并停用 |
| `GET /api/activities` | 无 | 公开；`[Activity]`，不含归档活动 |
| `GET /api/activities/{activity}` | 活动 ID，例如 `morning-run` | 公开；`Activity`，页面从 URL `id` 决定请求 |
| `GET /api/me/activities` | 无 | 本人；`{"joined":["sample-training"],"favorites":[]}` |
| `PUT /api/activities/{activity}/favorite` | `{"enabled":true}` 或 false | 本人；`{"joined":[],"favorites":["sample-training"]}` |
| `PUT /api/activities/{activity}/signup` | `{"enabled":true}` 报名，false 取消 | 本人；`{"joined":["sample-training"],"favorites":[]}`；新报名满员或已开始时 409 |
| `GET /api/admin/activities` | 可选 `q`（标题/地点，≤64 字）、`category`、`status=open/closed`、`page/size` | 管理员；`Page<Activity>` |
| `POST /api/admin/activities` | `{"id":"sample-training","activity":activityFields}`；新增须有 `venueId/category/description/rules/scheduledDate` | 管理员，201；`Activity`，封面按类别从本地选择 |
| `PUT /api/admin/activities/{activity}` | `activityFields`；旧请求仍可交标题、地点、名额、状态和开始/结束时间（日期可选） | 管理员；`Activity` |
| `DELETE /api/admin/activities/{id}` | 活动 `id` | 管理员；`null`，保留报名/收藏。未结束且已有账号报名则 409 |
| `GET /api/availability` | 无；含当天的七天 | 公开；`[{"venueId":"track","slotId":"morning","date":"2026-12-03","reserved":1}]`，聚合数据 |
| `POST /api/bookings` | `{"venueId":"track","date":"2026-12-03","slotId":"morning"}`；日期用当天至后 6 天 | 本人，201；`Booking`；再次检查冲突与名额 |
| `GET /api/bookings` | 可选 `status=confirmed/cancelled` | 本人；`[Booking]`，不信任用户指定的查询身份 |
| `GET /api/bookings/{orderId}` | 预约 UUID | 本人或管理员；`Booking`；无访问权时 404 |
| `PATCH /api/bookings/{orderId}/cancel` | 预约 UUID，无请求体 | 本人或管理员；`Booking`，`status:"cancelled"`，取消未开始预约 |
| `GET /api/admin/bookings` | 可选 `userId/venueId/date/status` | 管理员；`[Booking]`；保留原订单管理，不计入本次新增的三类 CRUD 实体 |
| `GET /api/admin/stats/overview` | 无 | 管理员；`{"venues":4,"activities":8,"users":3,"confirmed":2,"cancelled":1,"bookings":3}`，实际数值来自数据库 |

用户名为 3–24 位英数/下划线；密码 10–48 字符且 ≤72 字节，BCrypt 哈希；邮箱可选、只校验格式，不发送邮件。活动和场馆 ID 为 2–42 位小写英数/连字符，首位为英数。所有日期按北京时间。400 = 参数错误，409 = 关联业务或唯一性冲突，413 = 上传超限。预约“已结束”是前端按日期和时段判断，数据库只存 `confirmed/cancelled`。旧公开场馆和管理用户数组接口最多 200 条，后台页面用另设的分页接口。

前端实际调用例：`js/server.js` 拉活动、场馆目录、占用、本人信息及预约；`js/pages/venues.js` 请求服务端场馆搜索；两详情页按 URL 独立请求详情；`js/pages/account.js` 请求登录及注册；`js/pages/manage.js` 调后台分页和统计。

## Express AI API

保留兼容格式 `{"code":0,"msg":"OK","data":…}`；错误用 HTTP 失败状态、非零 `code` 和可读 `msg`。除状态端点外需登录；会话和图片只对本人。图片和用户主动输入的对话可能发送给 ValeClouds；不向模型传 JWT、密码或私人预约明细。

| 方法和路径 | 请求参数 | `data` 示例 |
|---|---|---|
| `GET /api/ai/status` | 无，公开 | `{"service":"campus-motion-ai","modelConfigured":true,"models":["gpt-6-luna","gpt-6.1-terra"],"visionModels":["gpt-6-luna","gpt-6.1-terra"],"imageLimit":4194304,"qa":false,"courseMode":false}`，不返回配置值 |
| `GET /api/ai/sessions` | 无 | `[{"id":"<会话 UUID>","title":"新对话","updatedAt":"<时间>"}]` |
| `POST /api/ai/sessions` | `{}` | 201，`{"id":"<会话 UUID>","title":"新对话"}` |
| `GET /api/ai/sessions/{id}` | 会话 `id` | `{"id":"<会话 UUID>","title":"新对话","messages":[]}`；消息有角色、正文、时间、引用和 `hasImage`，不含图片字节 |
| `GET /api/ai/sessions/{id}/images/{seq}` | 会话 `id`、消息序号 `seq` | PNG/JPEG 二进制，`no-store`，非 JSON；非本人 404 |
| `PATCH /api/ai/sessions/{id}` | `{"title":"场馆攻略"}`；1–80 字 | `{"id":"<会话 UUID>","title":"场馆攻略"}` |
| `DELETE /api/ai/sessions/{id}` | 会话 `id` | `null`，删除本人指定会话及所属附件 |
| `POST /api/ai/chat`（聊天） | `{"question":"解释什么是前端和后端","mode":"chat","model":"gpt-6-luna","sessionId":"<会话 UUID>"}`；带图时用 multipart，单张 PNG/JPEG ≤4 MiB，文件字段 `image` | `{"mode":"chat","answer":"<模型生成正文>","refs":[],"model":"gpt-6-luna","knowledge":"not_requested","elapsedMs":3000,"imageUsed":null}`；实际有引用时 `mode:"rag"`，`refs` 含 `n/file/part/page`；`imageUsed` 可为 `upload/history/null` |
| `POST /api/ai/chat`（预约） | `{"mode":"bookings","question":"查我的预约"}`；不传用户 ID、模型或附件 | `{"mode":"bookings","rows":[],"count":0,"calendar":"Asia/Shanghai","answer":"<本人查询说明>"}`；不调用模型，不写聊天表 |
| `GET /api/ai/library` | 无 | `[{"id":"<资料 UUID>","name":"训练指南.txt","kind":"txt","bytes":94,"chunks":1,"createdAt":"<时间>"}]` |
| `POST /api/ai/library` | 管理员；multipart 字段 `file`，TXT/PDF ≤5 MiB | 201，`{"id":"<资料 UUID>","name":"训练指南.txt","kind":"txt","bytes":94,"chunks":1}` |
| `DELETE /api/ai/library/{id}` | 管理员；上传资料 `id` | `null`，不删除内置资料 |

助手解析、历史、图片次数限制与仅 QA 可用的课程取证参数见 [原助手接口说明](backend/yuan_interface.md)。Spring API 以当前运行时 Swagger 为准；旧 Web 课程报告及其快照不因本轮而改写。
