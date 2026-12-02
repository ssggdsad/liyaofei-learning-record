# 跃动校园 · 数据库文档

路径 A：MySQL 8.0 / InnoDB / `utf8mb4`。项目本机 MySQL 端口 3317；运行库 `campus_motion`，隔离验收库 `campus_motion_qa`。Redis 是场馆目录与详情的缓存，不是预约、账号或模型会话数据库。

## 建表和复原

真实启动顺序：`backend/src/main/resources/db/schema.sql` → `liyaofei-20261201-activity-archive.sql` → `liyaofei-20261201-user-contact.sql`，由 Spring 初始化。运行完整 AI 站点时，Express 继续执行 `backend/ai/sql/001-ai.sql` → `002-chat-image.sql`。新增两个脚本只 `CREATE TABLE IF NOT EXISTS`，没有重命名、复制、清库、退役旧账号或改写已有行；出于兼容性保留旧表名。数据库需有常规的增量 DDL 权限。工具只在 QA 上验证；启用正式本机版时才会把增量表加到其自身库。

[liyaofei.sql](liyaofei.sql) 是用 MySQL 工具从隔离运行库导出的**建表结构**，另配明确标记的人工合成测试数据。不是正式库/QA 用户数据的导出。导入需使用能够建库的本机 MySQL 客户端，在项目自有服务器和新库中执行；例如打开客户端、核对服务器地址后，在 `mysql>` 执行 `source D:/Codex/projects/campus-sports-3d-unified-preview/liyaofei.sql;`。脚本只创建固定名称 `liyaofei_course_restore`，不存在 `DROP`、`TRUNCATE`；如果这个库已存在，先停止导入，不要用 `--force`，可以复制 SQL 后修改开头两行来创建另一个新的独立库。**不要导入到业务库，也不要覆盖既有数据。** 本轮已实际从头导入并核对全部 14 张表及三个关系；保留 `evidence/sql-restore.txt` 供验收。

SQL 合成账号是禁用的不可登录占位行，没有可用密码或哈希对应的明文。合成邮箱使用 `example.test`，预约为已取消的历史示例，样例图为 1 像素测试 PNG，向量为结构测试的全零向量；没有伪造模型输出。平时从空课程库启动，Spring 的 `SampleData` 只按 `sample_data` 标记首次导入 `mock/venues.json` 与 `mock/activities.json`；管理员临时密码仅在本机安全生成。应用用户用注册页面生成，预约用页面或 QA 脚本产生。AI 用 `backend/ai/knowledge/` 的公开内置资料真正切片和向量化，数据库文档中的合成导入行不作为 AI 能力证据。

## 业务表、属性与约束

类型、字段默认值、索引和非空约束以 [导出 SQL](liyaofei.sql) 为准；下表说明字段职责。

| 表 | 主要字段 | 约束或用途 |
|---|---|---|
| `campus_meta` | `meta_key`（PK）、`meta_value` | `sample_data` 版本和 `venue_revision` 缓存版本 |
| `campus_user` | `id`（PK、自增）、`username`、`password_hash`、`display_name`、`student_id`、`account_role`、`enabled`、`deleted`、`auth_version`、`sports`、`notifications`、`created_at` | 用户名唯一；BCrypt 保存密码摘要；STUDENT/ADMIN 后端角色；保留历史；密码变更/停用/逻辑删除使旧令牌失效 |
| `liyaofei_user_contact` | `user_id`（PK、FK）、`email` | 用户 1 对 0/1，可选演示邮箱，只在本人接口读写，不发邮件；为空时解除；管理列表、模型输入和用户登录响应不包含邮箱 |
| `venue` | `id`（PK）、`name`、`category`、`image_path`、`location`、`description`、`facilities` JSON、`rules` JSON、`is_open`、`deleted` | 场馆公开和移除状态分开；按类别及状态有索引 |
| `venue_slot` | `id`（PK、自增）、`venue_id`、`code`、`label`、`start_time`、`end_time`、`capacity` | SQL 校验时间范围和容量；`(venue_id,code)` 唯一，关联场馆 |
| `booking_order` | `id`（UUID PK）、`user_id`、`venue_id`、`slot_code`、`book_date`、`start_time`、`end_time`、`venue_name`、`status`、`active_record`（生成列）、`created_at`、`cancelled_at` | 外键到用户和场馆时段组合；状态 confirmed/cancelled；用生成列与唯一索引限制重复有效预约、用事务/行锁保证名额；保留历史快照 |
| `activity` | `id`（PK）、`venue_id`、`title`、`category`、`image_path`、`location`、`scheduled_date`、`start_time`、`end_time`、`capacity`、`sample_enrolled`、`status`、`description`、`rules` JSON | 关联场馆；演示 seed 的 `sample_enrolled` 与数据库内账号实际报名数分开，新活动从 0 起；状态 open/closed |
| `activity_membership` | `id`（PK、自增）、`user_id`、`activity_id`、`favorite`、`joined` | 用户与活动多对多；`(user_id,activity_id)` 唯一，保存账号报名和收藏 |
| `liyaofei_activity_archive` | `activity_id`（PK、FK）、`archived_at` | 活动 1 对 0/1；逻辑移除后，从公开列表、详情、管理列表和用户当前活动状态隐藏，保留原记录和关联 |

活动尚未结束且已有真实账号报名时拒绝移除。场馆有未结束的预约、开放活动或未结束且有实际报名的活动时拒绝移除；可关闭预约或处理关联记录后再操作。移除账号只停用并设逻辑删除位，不级联更改预约和报名历史。统计接口直接读 MySQL：场馆、账号、活动分别排除逻辑移除项；预约状态统计包含历史确认和取消记录。“已使用”不是数据库状态，不伪作第三类。管理分页使用 SQL `COUNT` 加稳定顺序的 `LIMIT/OFFSET`，不切前端固定数组。

## AI 表

| 表 | 字段 | 关系或用途 |
|---|---|---|
| `ai_session` | `id`（PK）、`owner_id`、`title`、`summary`、`summarized_through`、`updated_at` | `owner_id` 逻辑关联用户；以经 Spring JWT 验证的账号约束访问 |
| `ai_message` | `seq`（PK、自增）、`session_id`、`role`、`body`、`model`、`refs` JSON、`created_at` | 会话 1 对 N；删除指定本人会话才会级联其消息 |
| `ai_message_image` | `message_seq`（PK、FK）、`mime`、`content` MEDIUMBLOB | 消息 1 对 0/1，删消息级联其图，不是公开静态资源 |
| `ai_document` | `id`（PK）、`name`、`kind`、`digest`、`bytes`、`created_at` | 文本/PDF/内置公开资料；按 SHA-256 摘要去重；不以公开链接存原稿 |
| `ai_chunk` | `id`（PK、自增）、`doc_id`、`ordinal`、`page`、`body`、`embedding` VARBINARY(4096) | 资料 1 对 N、分片顺序唯一；1024 维词特征向量。删除上传资料才删除其片段 |

```mermaid
erDiagram
  campus_user ||--o| liyaofei_user_contact : "可选邮箱"
  campus_user ||--o{ booking_order : "本人预约"
  venue ||--o{ venue_slot : "固定时段"
  venue_slot ||--o{ booking_order : "时段归属"
  venue ||--o{ activity : "组织场馆"
  activity ||--o| liyaofei_activity_archive : "归档记录"
  activity ||--o{ activity_membership : "报名收藏"
  campus_user ||--o{ activity_membership : "账号关联"
  campus_user ||..o{ ai_session : "owner_id 逻辑关联"
  ai_session ||--o{ ai_message : "对话消息"
  ai_message ||--o| ai_message_image : "私有附件"
  ai_document ||--o{ ai_chunk : "资料片段"
```

`campus_meta` 是独立配置表。Redis 用版本化键缓存场馆公开列表/详情，场馆新建、修改、图片变更或移除时版本失效；预约取实时数据库记录，不读 Redis 作为库存。私人预约不入 AI 表，也不交给外部供应商。AI 细节见 [原数据库扩展说明](backend/yuan_database.md)。
