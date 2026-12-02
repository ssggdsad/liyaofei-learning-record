# 跃动校园 · 工程约定

- 根目录保留现有站点，`frontend/index.html` 作为 LLM 课程入口；`backend/src` 是原 Spring 代码，`backend/ai` 是 Node.js + Express 中间层。新增界面为原生 HTML/CSS/JS，不引新 CDN 或删除本地 Three.js。
- 先追加 `wy_prompt.md`，保留历史和真实网页入口。`yuanlei_prompt.md` 只为指导书补记；接口和数据库变化追加到 `backend/yuan_interface.md`、`backend/yuan_database.md`。
- 私有配置只在本机/进程环境；不提交 `.env`、依赖目录、运行数据、日志、密钥或令牌。不要打印它们。不要用 `express.static` 托管项目根目录。
- 预约从通过 JWT 验证的本人 Spring 接口读取，不向模型传送 JWT、账号信息或查询结果，不代用户做写操作。资料管理依照后端管理员角色。验证使用 QA 库及合成数据，不清空原数据库。
- 保留原有启动与导航。报告仅使用实际运行证据，Git 整理及发布由用户另行决定。

## 三级项目代码命名与布局

- 新增课程代码优先使用 `liyaofei` / `Liyaofei` 前缀；新增表使用 `liyaofei_`。CSS 统一业务页入口 `css/liyaofei.css`，原有各模块 CSS 保持加载顺序。不要重命名旧表、已有页面路径、序列化字段或第三方符号来凑命名。
- 根目录是自行实现的原生 HTML 业务页面；`css` 放样式，`js/pages` 放页面交互，`js/atlas` 放 Three.js 场馆，`images`、`assets` 放本地资源，`mock` 只供离线演示及首次样例初始化。后端 `backend/src` 与 `backend/ai` 分工不变。
- 文件头记录姓名、学号与本次整理/修改日期，不倒填创建日期。不修改外部库或压缩资源，只在文件格式允许的位置添加注释。后端参数校验、鉴权、统一响应和 Spring 事务沿用原方式。
- 接口与数据库总入口为根目录 `interface.md`、`database.md`；根文档标注实际测试和原有《Web架构技术》材料的历史用途。SQL 变更放 `backend/src/main/resources/db`，不清库、不重写历史记录。
