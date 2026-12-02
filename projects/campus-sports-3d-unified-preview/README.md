# 跃动校园 · 校园运动预约

李垚飞（24001010723）｜《高级网页设计 I》三级项目，路径 A：真实后端 + 真实数据库。校园场馆和 3D 导览均为课程示意；活动、容量、预约和统计来自本机课程数据库，不是校方服务。

## 运行模式

| 入口 | 模式 | 数据和能力 |
|---|---|---|
| `start-ai.bat` | 完整本机版，默认 `http://127.0.0.1:8325/index.html` | Express 使用本机配置接入 ValeClouds，并同源转发 Spring；包含 3D、真实注册和预约、管理及图表、AI 图文对话及知识库 |
| `start-local.bat` | Spring 本机版，`http://127.0.0.1:8786/index.html` | 启 MySQL、Redis 和 Spring，网页与业务接口同源；不调用 AI 模型 |
| `start-preview.bat` | 纯前端预览，默认 `http://127.0.0.1:8785/index.html` | 使用本地 JSON + 浏览器存储，明确标注离线演示；无真实账号、数据库、鉴权后台及模型请求 |

“完整本机版”只表示连接真实的本机后端，不是公网部署。**不要用离线管理演示作为后台鉴权和数据库验收材料。**

## 安装与启动

1. Windows 准备 JDK 17、Maven（可用 IntelliJ 的 Maven）、MySQL Server 8.0、`Ubuntu-20.04` WSL 和 Redis。Redis 尚未为本项目配置时，在根目录执行 `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Prepare-Redis.ps1`。启动器使用独立的本机 3317/MySQL 和 6387/Redis，不使用系统 MySQL 3306。详情见 [Spring 配置](backend/src/main/resources/application.yml)。离线预览仅需 Python 3。
2. 改过源码的第一次启动，在根目录运行 `.\start-local.bat -Rebuild`。它按顺序创建缺失表并把前端打包进 JAR，再打开首页。运行数据默认在项目外的 `D:\Codex\work\<项目目录名>\runtime`；其他电脑没有 D 盘时，用 `-RuntimePath` 指向项目以外的专用目录。
3. 使用助手时准备 Node.js 24 或更高版本。首次解压干净源码包先运行 `npm ci --prefix backend/ai`，再双击 `start-ai.bat`。已有本机安全配置可沿用；新环境只在进程环境或本机安全凭据中配置 ValeClouds API Key，**不要**写进源码、截图或提示词历史。模型服务需联网；页面资源不依赖 CDN。未配置模型时网页仍可打开，调用会明确提示不可用。
4. 「我的」可登录、注册。管理员登录后从「我的 → 课程管理台」进入，或打开 `admin.html`。管理员初始账号名 `campus_admin`。在本机执行 `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-Local.ps1 -CopyAdminPassword` 可把管理员凭据复制到剪贴板，粘贴登录后清空，不要分享。
5. 测试使用 `-TestServer` 的 8787 / `campus_motion_qa`。正式本机库 `campus_motion` 使用 Redis 逻辑库 0；QA 使用 Redis 逻辑库 1、独立 JWT 签名和媒体目录。不要把真实账号或运行数据放入作业包。

首页 → 活动或场馆 → 对应详情；场馆详情 → 选日期、选时段 → 核对 → 我的预约。活动报名、收藏、个人设置仍可使用；助手只读查本人预约，不替用户新增、取消或修改。

## 技术与目录

- HTML5/CSS3/原生 JavaScript、Fetch、Flex/Grid；本地 Three.js 实现 Canvas 场馆、视角控制和标签投影；本地 SVG 图标及插画。业务页共用 `css/liyaofei.css`。
- `js/pages/` 放页面交互，`js/atlas/` 放 3D，`css/`、`assets/`、`images/` 放资源。`mock/` 用于离线预览及空库样例。
- `backend/src/`：Spring Boot、Spring Security JWT、MyBatis-Plus、MySQL、Redis、Swagger；`backend/ai/`：Express、ValeClouds、本地会话与检索；`scripts/`、`tests/`：启动与验收。
- [接口文档](interface.md) · [数据库文档](database.md) · [20 项自查](course-checklist.md) · [提示词原始记录](wy_prompt.md) · [工程规则](AGENTS.md)。旧 Web 架构技术报告和 LLM 单项报告都不是本三级项目报告。
- 课程源码 ZIP 不含依赖、运行数据、日志或环境凭据。ZIP 内置知识资料使用英文文件名，助手仍按原中文标题引用；源码目录中的原资料没有移动。
- 本项目位于 `https://github.com/ssggdsad/liyaofei-learning-record` 的 `projects/campus-sports-3d-unified-preview/` 目录；历史 Gitee 仓库亦曾保存旧版。实际发布状态以远程分支和可访问性检查为准，见自查第 17 项。

## 复测

`npm test` 跑项目 Node 单测；`npm --prefix backend/ai test` 跑助手测试；Spring 单测随 Maven 构建执行。启动 `.\start-local.bat -TestServer -Rebuild -NoBrowser`，在 QA 的 `/swagger-ui/index.html` 调用接口。`scripts/Test-Local.ps1` 可复跑原 Swagger 或浏览器验收（`-Browser`）。新增 `tests/liyaofei-guide-http.mjs` 和 `tests/liyaofei-guide-browser.mjs` 需要私下注入 `MOTION_QA_ADMIN`，后者还需 Playwright、浏览器路径和 `MOTION_EVIDENCE_DIR`。不要共享密钥、JWT 或授权面板截图。
