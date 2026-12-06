# NKUStudy 小程序文档索引

本页说明仓库里每份文档是做什么的、该在什么时候读。任务状态只有一个出处：[`COLLABORATION_PLAN.md`](./COLLABORATION_PLAN.md)。

标记说明：**现行**＝仍然有效的契约或说明；**记录**＝某个时间点的事实与证据，之后不会回写；**材料**＝源文件、夹具或许可原文。

## 先读这几份

| 文档 | 类型 | 用途 |
|---|---|---|
| [`../README.md`](../README.md) | 现行 | 项目说明、当前源码状态、本地运行与质量检查 |
| [`../AGENTS.md`](../AGENTS.md) | 现行 | 开发安全基线：分支、提交、删除、编码与交接规则 |
| [`API.md`](./API.md) | 现行 | 公开 API 契约摘要：端点、字段、认证与安全边界 |
| [`COLLABORATION_PLAN.md`](./COLLABORATION_PLAN.md) | 现行 | 协作事实、状态与完成定义，按时间倒序追加（见下方“怎么读”） |
| [`DATA_MAPPING.md`](./DATA_MAPPING.md) | 现行 | 网站数据到小程序页面的映射，白名单转换在 `services/public-api.js` |
| [`ACCEPTANCE.md`](./ACCEPTANCE.md) | 现行 | 发布验收清单 |

### 怎么读 `COLLABORATION_PLAN.md`

文件很长（约 330KB），不要从头通读：

1. 开头的引用块是各条线的**最新基准**，每条一两句话，看这里就够了。
2. 「零、当前交接快照与同步机制」按时间**从新到旧**排列，每轮工作追加一节：负责人反馈、改动、结果、未验证项、提交记录。
3. 再往后是 2026-08 的原始两周计划和之后的逐轮记录，只在追查某次改动的来龙去脉时才查。

## 功能交接记录

| 文档 | 类型 | 用途 |
|---|---|---|
| [`GUIDE_ASSISTANT_HANDOFF.md`](./GUIDE_ASSISTANT_HANDOFF.md) | 现行 | 指南针 AI：联调、后端集成、人工验收 |
| [`GUIDE_ASSISTANT_FIXES_2026-11-02.md`](./GUIDE_ASSISTANT_FIXES_2026-11-02.md) | 记录 | 指南针 AI 反馈修复与验收 |
| [`GUIDE_ASSISTANT_AUDIT_2026-11-03.md`](./GUIDE_ASSISTANT_AUDIT_2026-11-03.md) | 记录 | 指南针 AI 与飞书学习助手对照审计及同日修复 |
| [`LEARNING_COMPASS_RELEASE_HANDOFF.md`](./LEARNING_COMPASS_RELEASE_HANDOFF.md) | 记录 | 学习指南针客户端发布交接（2026-08-25） |
| [`LEARNING_COMPASS_PRODUCTION_ACCEPTANCE_HANDOFF.md`](./LEARNING_COMPASS_PRODUCTION_ACCEPTANCE_HANDOFF.md) | 记录 | 生产 AI 与指南的最终验收条件 |
| [`COMMUNITY_SUPPORT_HANDOFF.md`](./COMMUNITY_SUPPORT_HANDOFF.md) | 记录 | 鲜花、硬币与个人等级的正式接口接线 |
| [`COMMUNITY_SUPPORT_BASELINE_HANDOFF.md`](./COMMUNITY_SUPPORT_BASELINE_HANDOFF.md) | 记录 | 全社区历史基数初始化的后台交接 |
| [`AVATAR_UPLOAD_BACKEND_HANDOFF.md`](./AVATAR_UPLOAD_BACKEND_HANDOFF.md) | 记录 | 用户头像上传的后端接线与验收 |
| [`SYK_API_HANDOFF.md`](./SYK_API_HANDOFF.md) | 记录 | 搜索与指南生产 API 的历史缺口（2026-08-16），当前事实以 `API.md` 为准 |
| [`mp-wechat-login.md`](./mp-wechat-login.md) | 记录 | 小程序微信登录接入说明（给前端组） |
| [`mp-visit-reporting.md`](./mp-visit-reporting.md) | 现行 | 小程序访问统计上报规格 |
| [`MP_HTML_SOURCE.md`](./MP_HTML_SOURCE.md) | 现行 | 手册图文阅读组件（mp-html）的来源与许可 |
| [`UI_MOTION.md`](./UI_MOTION.md) | 记录 | 轻动效的参考与取舍 |
| [`CHANGELOG_2026-10-02.md`](./CHANGELOG_2026-10-02.md) | 记录 | 2026-10-02 校园体验更新记录 |
| [`BETA_RELEASE_ANNOUNCEMENT.md`](./BETA_RELEASE_ANNOUNCEMENT.md) | 记录 | 内测群公告草稿（1.1.0 时期） |
| [`REMOTE_MAIN_REVIEW_HANDOFF_2026-08-16.md`](./REMOTE_MAIN_REVIEW_HANDOFF_2026-08-16.md) | 记录 | 一次性远端 `main` 差异审查 |

校园地图的来源与维护在 [`miniprogram/packages/campus-map/features/campus-map/SOURCE.md`](../miniprogram/packages/campus-map/features/campus-map/SOURCE.md)；津南三维网页的接入、部署与许可见 [`web/campus-map/`](../web/campus-map/)（先看其中的 `README.md`）。

## 学习指南针建设期（2026-08）的计划与报告

这一组是学习指南针从内容盘点到上线的过程记录，互相引用较多；现状以 `API.md` 和 `COLLABORATION_PLAN.md` 为准。

| 文档 | 用途 |
|---|---|
| [`LEARNING_COMPASS_IMPLEMENTATION_PLAN.md`](./LEARNING_COMPASS_IMPLEMENTATION_PLAN.md) | 内容盘点、接口设计与实施计划 |
| [`LEARNING_COMPASS_KNOWLEDGE_BASE_HANDOFF.md`](./LEARNING_COMPASS_KNOWLEDGE_BASE_HANDOFF.md) | 知识库方案交接 |
| [`LEARNING_COMPASS_API_REQUIREMENTS.md`](./LEARNING_COMPASS_API_REQUIREMENTS.md) | 新增接口需求（后端交接版草案） |
| [`LEARNING_COMPASS_UI_CONTENT_CONTRACT.md`](./LEARNING_COMPASS_UI_CONTENT_CONTRACT.md) | 第一阶段界面内容约定 |
| [`LEARNING_COMPASS_SOURCE_MATERIAL_PREPARATION_CHECKLIST.md`](./LEARNING_COMPASS_SOURCE_MATERIAL_PREPARATION_CHECKLIST.md) | 源材料准备清单 |
| [`LEARNING_COMPASS_FIVE_CATEGORY_CONTENT_AUDIT.md`](./LEARNING_COMPASS_FIVE_CATEGORY_CONTENT_AUDIT.md) | 五分类内容覆盖审计 |
| [`LEARNING_COMPASS_STAGE1_PRODUCT_REVIEW.md`](./LEARNING_COMPASS_STAGE1_PRODUCT_REVIEW.md) | 阶段一产品审核 |
| [`LEARNING_COMPASS_STAGE2_LOCAL_KB_REPORT.md`](./LEARNING_COMPASS_STAGE2_LOCAL_KB_REPORT.md) | 阶段二本地知识库报告 |
| [`LEARNING_COMPASS_LOCAL_PUBLISH_AI_EVAL_REPORT.md`](./LEARNING_COMPASS_LOCAL_PUBLISH_AI_EVAL_REPORT.md) | 本地发布与 AI 最小闭环验收报告 |
| [`学习指南针缺失材料联网检索报告.md`](./学习指南针缺失材料联网检索报告.md) | 缺失材料的联网检索结果 |
| [`2025级本科学生手册Markdown分类审查报告.md`](./2025级本科学生手册Markdown分类审查报告.md) | 学生手册 Markdown 的章节归类 |
| [`2025级本科学生手册七份Word文档分类审查报告.md`](./2025级本科学生手册七份Word文档分类审查报告.md) | 七份 Word 文档的归类与待核验问题 |
| [`2026-2027第一学期选课通知与学生手册冲突审查报告.md`](./2026-2027第一学期选课通知与学生手册冲突审查报告.md) | 选课通知与学生手册的冲突审查 |

### 提示词（11 份，历史）

文件名以 `_PROMPT.md` 结尾的文档，是当时交给新的 AI 聊天框分阶段执行用的提示词：内容沉淀、本地知识库、材料审查、学生手册分类、缺失材料检索、冲突审查、本地发布与 AI 评测，以及三个页面的视觉设计提示词。任务早已执行完，留作过程记录。

## 数据、夹具与许可

| 路径 | 类型 | 说明 |
|---|---|---|
| [`guide-assistant/evaluation-cases.json`](./guide-assistant/evaluation-cases.json) | 材料 | 指南针 AI 评测集，`test/guide-assistant-integration.test.js` 会读取 |
| [`guide-assistant/knowledge-manifest.json`](./guide-assistant/knowledge-manifest.json) | 材料 | 知识来源清单，同上 |
| [`assets/`](./assets/) | 材料 | 带日期的模拟器截图；`community-support/prompt.md` 记录花币插画的生成说明（宣传片视频 2026-12-06 已移出仓库） |
| [`licenses/`](./licenses/) | 材料 | NKUwiki 与 MiniSearch 的许可原文（NKUwiki 内容许可按上游原文保留，文中的 `LICENSE` 链接指上游仓库） |

## `docs/` 之外

| 路径 | 类型 | 说明 |
|---|---|---|
| [`../Documents/`](../Documents/) | 材料 | 学习指南针源材料清单、内容草稿、学生手册电子化版与材料审查报告。审查报告里的本地路径指原作者机器上的 PDF，仓库里没有这些文件 |
| [`../reports/`](../reports/) | 记录 | 下载链接检查结果（2026-09-27），由 `scripts/audit-download-links.mjs` 生成 |
| [`../design/`](../design/) | 材料 | 设计稿与轮播图生成记录；`mini-program-ui/` 是未采用的 HTML 视觉稿，仅作参考 |
| [`../图片和附件/`](../图片和附件/) | 材料 | 指南针 AI 2026-08-23 的设计确认截图 |
| [`../AI-UI-UX-Design-Collaboration-Constitution-Public.md`](../AI-UI-UX-Design-Collaboration-Constitution-Public.md) | 记录 | AI 协作式 UI/UX 设计宪法，被指南针界面内容约定引用 |
