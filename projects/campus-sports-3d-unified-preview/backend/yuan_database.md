# LLM 应用数据库记录 · 跃动校园

追加：2026-11-26。数据库为原项目本机 MySQL 8.0，字符集 `utf8mb4`。本机默认端口 3317；运行库 `campus_motion`，QA 库 `campus_motion_qa`。原建表脚本 `backend/src/main/resources/db/schema.sql` 负责账号、场馆、时段、预约、活动、报名及初始元数据；既有启动脚本初始化，不清库。会话、向量和图片表由 `backend/ai/sql/001-ai.sql` 与 `backend/ai/sql/002-chat-image.sql` 控制，Express 启动自动按顺序执行 `CREATE TABLE IF NOT EXISTS`，不会修改或覆盖已有业务数据。

| 表 | 主字段 | 关系及用途 |
|---|---|---|
| `ai_session` | `id CHAR(36)`, `owner_id BIGINT`, `title VARCHAR(80)`, `summary TEXT`, `summarized_through BIGINT`, `updated_at` | `owner_id` 逻辑关联原 `campus_user.id`；来源是已验证 JWT 的本机身份；按 `owner_id` 过滤并建立索引 |
| `ai_message` | `seq BIGINT` 自增、`session_id`、`role`、`body`、`model`、`refs JSON`、`created_at` | 会话 一对多；FK 级联删除消息。消息对和更新摘要使用同一事务 |
| `ai_message_image` | `message_seq BIGINT UNSIGNED`，`mime ENUM`，`content MEDIUMBLOB` | 消息到附件 1∶0/1，使用同一事务保存；外键级联删除。按会话与登录账号同时鉴权，不是公开资源 |
| `ai_document` | `id`、`name`、`kind`、`digest CHAR(64)`、`bytes`、`created_at` | SHA-256 正文摘要唯一，避免重复入库；原始文件不保存、不提供公开下载 |
| `ai_chunk` | `id`、`doc_id`、`ordinal`、`page`、`body`、`embedding VARBINARY(4096)` | 文档 一对多；FK 级联删除片段；文档内分片序号唯一，保留 PDF 页码 |

关系：`campus_user → ai_session → ai_message → ai_message_image`（首段为逻辑约束）；`ai_document → ai_chunk`。原有预约走 `campus_user → booking_order ← venue_slot ← venue`，不由 Node 执行查询或修改。Redis 仍按原应用缓存场馆，不用于缓存“我的预约”。

## RAG 和上下文

TXT 用 UTF-8 解码；PDF.js 提取文字层。限制 5 MB、最多 40 页、18,000 提取字符、40 片段；窗口最多 580 码点，70 码点重叠。中文 2/3 字 n-gram 和英文词进行带符号的特征哈希、对数词频加权、L2 归一化，写入 1024 维 float32 向量（每项 4 字节，little-endian）；项目相关提问按需用同一算法检索，按余弦相似度取 Top 4 有关片段；没有适用资料也会调用所选模型。不是外部 embedding 模型，也不是仅关键词查找；对同义改写识别有限。仅列出模型回答实际标注的本轮候选来源，记录资料名、片段号及可用页码。

聊天历史最多 60 轮完整落库，可回看。对模型上下文使用字符数代理预算：近期最多 8 条、约 2400 字符（单条截断上限 680 字），预算之外的早期原文抽取问题与答复首句，限制约 600 字存入 `summary`，用 `summarized_through` 记进度，并把摘要带到后续请求；不声称按供应商 tokenizer 精确计量。私人预约查询不进入这里的任何表。

每条用户消息至多 1 张图片，每会话至多 12 张。图片不参加向量化或摘要；仅从近期保留的消息中读取最近一张作为图像上下文，新图优先。会话详情仅标注是否有图，二进制从本人鉴权接口获取。

## 复原

先按根目录 [README.md](../README.md) 准备原业务环境，再运行 `start-ai.bat`自动建追加表和导入版本内置公开资料。手动 DBA 场景也可在正确的原数据库先应用原建表脚本，再依次运行 `backend/ai/sql/001-ai.sql`、`backend/ai/sql/002-chat-image.sql`，由 Node 导入预置资料。不应用到系统 MySQL/其他作业数据库，不导入用户真实记录。用 `SHOW TABLES LIKE 'ai_%';`、`SHOW CREATE TABLE ai_chunk;` 验证，不必公开数据或密码。
