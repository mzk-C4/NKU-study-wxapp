<div align="center">

# 🎓 NKUStudy 微信小程序

**以选课参考与课程资料为核心的南开学生共建平台**

把分散的课程信息、同学评价、学习资料和校内办事指南，整理成一个随时可查的小程序。📚

💜 允公允能，日新月异 · 查课程、看评价、找资料，少一点信息差。

[![微信小程序](https://img.shields.io/badge/平台-微信小程序-07C160?style=flat-square)](#-快速开始)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?style=flat-square&logo=node.js&logoColor=white)](./package.json)
[![API](https://img.shields.io/badge/API-nkustudy.top-5B2C6F?style=flat-square)](https://nkustudy.top)
[![CI](https://github.com/mzk-C4/NKU-study-wxapp/actions/workflows/ci.yml/badge.svg)](https://github.com/mzk-C4/NKU-study-wxapp/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/License-MIT-8A6D3B?style=flat-square)](./LICENSE)

[🌐 访问上游网站](https://nkustudy.top) · [🧩 网站与 API 仓库](https://github.com/shview/NKU-study-resources) · [🎬 观看宣传片](#-宣传片) · [📖 API 契约](./docs/API.md) · [✅ 验收清单](./docs/ACCEPTANCE.md) · [🤝 协作计划](./docs/COLLABORATION_PLAN.md)

</div>

> [!IMPORTANT]
> NKUStudy 是学生共建的非官方项目。课程安排、考试与成绩、学籍、转专业等重要事项，请始终以南开大学及相关部门发布的最新文件为准。

## 👋 一句话认识我们

NKUStudy 希望解决一个很朴素的问题：**同学真正需要的信息，不该散落在多个网页、群聊和文件夹里。**

这个仓库提供原生微信小程序客户端，围绕“查课程、看评价、找资料、读指南”构建统一体验。生产课程、教师、资料、评价和指南由 NKUStudy 网站服务维护；小程序只读取公开业务接口，不复制第二套生产内容，也不提供后台管理能力。

上游网站是 [NKUStudy.top](https://nkustudy.top)，其网站与公共 API 源码在 [shview/NKU-study-resources](https://github.com/shview/NKU-study-resources)；当前仓库是微信小程序客户端。

## 🎬 宣传片

<div align="center">
  <a href="./docs/assets/video/nkustudy-promo-v2.mp4">
    <img src="./docs/assets/video/nkustudy-promo-v2-poster.jpg" alt="NKUStudy 宣传片封面：选课参考与课程资料平台" width="720" />
  </a>
  <br />
  <a href="./docs/assets/video/nkustudy-promo-v2.mp4">▶ 观看完整宣传片（60 秒，含配乐）</a>
</div>

视频画面拍摄于 2026 年 10 月，课程与资料数量等展示数据会变化，请以上游网站的实时内容为准。

## 🆕 当前源码更新 · 2026-12-04

- **资料下载适配校园网限制**：课程资料下载先经 `/api/v1/resources/download-url` 换取下载地址，再打开文件。网站开启下载限制后，换到的是 10 分钟内有效的签名链接，仅校园网出口可下载；网站目前是关闭模式，不拦截任何网络，体验与原来一致。开发者工具、真机与体验版仍待验证。
- **公告在网站后台配置**：首页「公告」读取网站后台「内容管理 → 小程序公告」，与网站公告是两份独立内容；正文支持 Markdown 和配图（图片独占一行，点击查看大图并可保存）。勾选「弹出提示」的最新一条会自动弹出一次，按公告记住已读；断网时显示 7 天内最近一次拿到的内容。
- **地图与 AI 问答按需下载**：校园地图（含图标、主楼配图与本地搜索库，约 450KB）和指南针 AI 问答（约 130KB）位于分包 `miniprogram/packages/`，不计入主包 2MB 上限。连 Wi‑Fi 进入「指南」Tab 时自动预下载；其他网络首次进入需等待分包下载。拆分前的分享链接仍可打开，会自动转到分包页面。
- **指南针 AI 联调**：网站后端已于 2026-11-03 部署，客户端已在微信开发者工具中完成登录、追问、引用及证据不足场景验证；真实手机验收、体验版上传与正式发布仍待完成。审计修复与证据见 [协作记录](./docs/COLLABORATION_PLAN.md)。
### 2026-11-17
- **指南图文阅读**：生存手册可在小程序内按章阅读图文；C++ 笔记提供章节目录和原文入口。富文本阅读组件及来源说明见 [组件来源](./docs/MP_HTML_SOURCE.md)，章节内容以网站实际收录为准。
- **指南首页与阅读排版**：精简指南入口说明、统一卡片对齐，并缩小飞书文档目录和正文的字号；保留南开主题与原有页面结构。
- **指南针 AI 联调**：网站后端已于 2026-11-03 部署，客户端已在微信开发者工具中完成登录、追问、引用及证据不足场景验证；真实手机验收、体验版上传与正式发布仍待完成。审计修复与证据见 [协作记录](./docs/COLLABORATION_PLAN.md)。

以下保留此前源码更新记录：

- **上传包体检查**：发布配置排除无运行引用的设计旧稿，启动图和HiNKU界面使用轻量副本，原图保留。`npm run check:package-size`检查本地源码预算与误引用排除项，已纳入默认检查；实际编译包大小以微信开发者工具为准。

- **社区花币与鲜花**：首页展示全社区累计和登录用户的个人贡献；资料或指南原件成功下载后按服务端规则记花，评价通过审核后由服务端计币。历史资料与公开评价已计入社区基数，不补记个人；真实下载与审核联调仍待验收。
- **指南针 AI 开发接线**：问答入口、最多 10 轮、来源卡片、登录恢复与本机账号隔离已接入源码；仅开发环境可显式开启模拟。此项为 2026-10-24 的阶段记录，最新后端与验收状态见上方。
- **南开风格入场动画**：首页冷启动显示约 1.8 秒的标识与流光，可跳过；返回首页或从分享直达其他页面不会重播。

- **中文字体层级**：宋体用于主标题和文章标题，楷体用于校训、引导语与鸣谢；正文、按钮、搜索框和数据继续使用系统无衬线字体。集中配置见 `miniprogram/styles/typography.wxss`，使用设备已有字体并保留回退，不加载远程字体；各手机实际字形待真机核对。

- **津南三维校园（入口已启用）**：指南针的“校园地图”先进入选择页：腾讯地图由 cure 学长提供，支持二维平面与导航；2D / 3D 校园地图由绅右同学提供，支持津南建筑导览和视角切换。模型、搜索、常用/最近和二维降级沿用交付包；正式网页已由维护方部署，源码入口已对开发版、体验版和正式版统一启用；手机上的旧包需要更新，仍需真机打开与分享验收后安排发布。[接入与本地预览](./web/campus-map/INTEGRATION.md) · [静态部署交接](./web/campus-map/DEPLOYMENT.md)。

- **手动浅色 / 深色**：「我的 → 外观设置」切换，偏好仅存本机、默认浅色，不自动跟随系统；同步已注册页面、导航与 Tab，外部网页、原生弹窗、PDF 阅读器和地图底图保留各自显示方式。
- **资料库与课评列表**：卡片标签、资料数量、评分和评价样本数分层展示，页面统一浅粉紫底色；浏览量与评价标签汇总只在服务端提供合规公开数据时显示，不补造统计。
- **资料入口恢复**：补齐资料详情路由，课程与资料 ID 正确编码；打开失败有明确重试提示，继续沿用原下载与文档阅读流程。
- **地图更好找、更好读**：八里台 42 处、津南 34 处，融合 NKUwiki 的 MiniSearch 本地搜索，支持中文部分名称、错字/漏字容错与组合词；名称直接命中优先，支持校区/分类/常用/最近筛选。保留图文详情、底图重载、导航与 cure 学长项目组鸣谢；例如可搜“图书官”“图书 自习”。
- **NKUStudy × HiNKU**：首页六张轮播依次为资料、评价、指南、HiNKU、社区花币、飞书内测群；指南页也可进入 HiNKU。社区花币轮播与下方插画卡区分全社区累计和「我的」个人贡献。
- **首页更紧凑**：品牌与站点统计同排，搜索下方展示公告，再接轮播。

> [!NOTE]
> README 描述当前仓库源码，不表示微信线上版本已经更新。GitHub 推送、开发版上传、微信审核与正式发布是不同步骤；本次 Git 交付不包含微信上传或发布。保留现有原生页面，不启用另行制作的 HTML 新视觉稿。

## ✨ 你可以用它做什么

| 场景 | 能力 | 说明 |
|---|---|---|
| 🏠 首页速览 | 校园风格轮播、公告、最近更新、站点运行状态 | 公告在网站后台单独配置（与网站公告不同），支持 Markdown 配图；勾选「弹出提示」的最新一条自动弹出一次 |
| 🤝 合作友链 | 首页第四张轮播、指南页校园服务入口 | 打开 HiNKU 正式版首页，再选择课表、班车、校园卡余额、电费等服务；不直达具体功能页 |
| 🔎 一站式搜索 | 四类搜索、可展开课程筛选、本机搜索历史 | 无课程筛选时本地检索同一快照；历史最多 10 条 |
| 📚 课程查询 | 学期、课程组、标签、考核方式筛选 | 查看课程详情、教师安排、资料和评价 |
| ⭐ 课程收藏 | 收藏与取消收藏 | 登录后通过服务器同步，不影响匿名浏览 |
| 🗺️ 校园地图 | 原生腾讯地图与独立津南 2D / 3D 校园地图入口 | 原生地图有 76 个点位、搜索、常用/最近和导航；三维网页已部署，旧微信安装包须更新后才能使用新入口 |
| 🌸 社区花币 | 全社区鲜花/硬币与登录用户个人贡献 | 下载成功记花、评价审核通过计币；数字由网站服务端提供，个人等级按有效贡献计算 |
| 💬 评价社区 | 课程/教师搜索、评价分组、登录后投稿、本人审核状态 | 不提供匿名投稿；身份与发布权限仍由服务端校验 |
| 🧭 学习指南针 | 四个展示主题、学校制度分类、章节导航、学院 variant、学生 PDF | 区分官方文件与学生经验，不把客户端主题当成 API 分类 |
| 📄 资料阅读 | 资料详情、下载进度、文档打开、重试与链接失效反馈 | 支持 PDF、DOC/DOCX、XLS/XLSX、PPT/PPTX；其他格式或预览失败提供转发/浏览器出口 |
| 👤 个人中心 | 微信登录、昵称、头像选择与保存、手机号验证入口、收藏、评价、反馈 | Token 仅保存在微信本地；联网、主体配置和实际权限需分别验收 |

📝 **写到一半也不怕丢**：评价按课程保存草稿，反馈支持普通表单与纠错预填分别保存。草稿按账号隔离，仅存本机；超过 7 天不再恢复，并在后续保存时清理。自动保存不代表自动投稿，仍需点击提交。

校园体验第一轮记录见 [💜 2026-10-02 修改日志](./docs/CHANGELOG_2026-10-02.md)；之后的地图、资料入口与合作公告更新，以 [当前协作与验收记录](./docs/COLLABORATION_PLAN.md) 为准。

校园地图数据与分类图标来源于 NKUwiki，搜索适配其独立 wiki-map 包。当前上游地点尚未提供拼音/首字母别名；已支持可选 aliases 同步，不自动生成别名。贡献者、内容许可及同步方法见 [地图来源说明](./miniprogram/packages/campus-map/features/campus-map/SOURCE.md)。

## 📱 界面预览

以下是 **2026-10-08 微信开发者工具实测截图**，不是浏览器设计稿。展示合作轮播、原生地图和扩大后的图文公告；10 月 9 日首页统计与公告位置又作了紧凑调整，所以轮播截图顶部间距不代表最终布局。数据、访问量和服务内容会变化，截图不作为实时统计。

<table>
  <tr>
    <td align="center" width="33%">
      <strong>🤝 HiNKU 合作轮播</strong><br />
      <sub>第四页 · 原页面与统一校园风格</sub>
    </td>
    <td align="center" width="33%">
      <strong>🗺️ 原生校园地图</strong><br />
      <sub>分类图标、图文详情与导航</sub>
    </td>
    <td align="center" width="33%">
      <strong>📣 合作图文公告</strong><br />
      <sub>联合主视觉、服务说明与滚动正文</sub>
    </td>
  </tr>
  <tr>
    <td align="center"><img src="./docs/assets/hinku-20261008/carousel-320.jpg" alt="10 月 8 日 HiNKU 第四张轮播实测" width="240" /></td>
    <td align="center"><img src="./docs/assets/campus-map-20261008/detail-390.jpg" alt="10 月 8 日主楼图文详情与导航实测" width="240" /></td>
    <td align="center"><img src="./docs/assets/hinku-20261008/announcement-expanded-top-320.jpg" alt="10 月 8 日扩大后的合作公告实测" width="240" /></td>
  </tr>
</table>

<div align="center">
  <sub>轮播中的校园服务插画是概念画；真实服务由 HiNKU 提供。模拟器截图不能替代手机端跳转和二维码识别验收。✨</sub>
</div>

## 📚 选课与资料怎么用

1. **查课程**：首页搜索课程或教师；也可进入「资料」Tab，按修读阶段、课程类别、标签与考核方式筛选。
2. **看参考**：进入课程概览，查看教师、课程说明和评价；同学经验只作参考，开课与选课安排以学校通知为准。
3. **找文件**：课程资料列表 → 资料详情 → 下载并打开。网络失败可重试；无法预览、其他格式或超大文件可按提示转发文件或复制链接到浏览器。
4. **留线索**：课程收藏登录后同步；搜索历史、地图常用/最近和表单草稿仅存在当前设备，不等同于云端收藏。

资料投稿仍前往 [网站参与页](https://nkustudy.top/participate/)；问题反馈在小程序「我的 → 意见反馈」提交。请勿为测试向生产提交空白或无意义内容。

## 🤝 学习资料 × 校园服务

NKUStudy 负责课程资料、选课参考、评价与学习指南；HiNKU 提供课表、班车、校园卡余额、电费、学校公告与场地预约等校园服务。当前入口统一打开对方正式版首页，再由同学选择所需服务，不承诺功能页直达或双方账号互通。

首页第六张轮播及公告中保留飞书内测群原始二维码。点击查看完整原图并保存后，到所属组织的飞书扫一扫从相册识别；仅限组织内部成员，不宣称微信扫码即可入群。

## 🧭 学习指南针

学习指南针不是简单的文章列表，而是一套面向学生任务的内容体系：

- **四个展示主题**：新生入学、学海无涯、在校生活、学长焚决；学校制度仍使用原有五个正式 API 分类，数量以线上目录为准。
- **学院 variant**：转专业等场景按学院按需加载，校级规则和学院要求分开展示，不跨学院复用正文。
- **结构化正文**：支持章节、列表、表格、引用、来源卡片和章节导航。
- **可信原件**：生产来源只接受 `resources.nkustudy.top/guide-sources/` 下的公开文件。
- **就地纠错**：指南页可以提交带指南、章节和来源上下文的反馈，不必离开当前页面。
- **指南搜索**：查找学校指南与学生 PDF 简介，支持分类、类型筛选和近义词匹配。

指南针 AI 支持最多 10 轮、来源卡片、手动登录恢复和按账号隔离的本机会话；仅 develop 环境可显式启用模拟。网站后端已部署并完成微信开发者工具中的实际问答链路验证，手机上的显示与交互仍待验收。分工及证据见[协作记录](./docs/COLLABORATION_PLAN.md)，模拟方法及后端集成见[AI交接](./docs/GUIDE_ASSISTANT_HANDOFF.md)。

## 🏗️ 项目架构

```text
微信小程序客户端
├─ 页面与组件：miniprogram/pages + miniprogram/components
├─ 通用公开 API：miniprogram/services/public-api.js
├─ 学习指南针 API：miniprogram/features/learning-compass/api.js
├─ 登录会话：微信本地存储中的 Bearer Token
└─ 资源打开器：downloadFile → openDocument
       │
       ├─ https://nkustudy.top/api/v1
       │    ├─ 课程 / 搜索 / 评价 / 收藏
       │    └─ 指南 / 学院 variant
       │
       └─ https://resources.nkustudy.top
            └─ 课程资源与指南原件
```

### 数据边界

- 内容管理继续由网站后台负责，小程序不会调用 `/admin-api/*`。
- 课程 ID、评价分组键、指南 ID 和 variant ID 均使用服务器稳定标识。
- 小程序不保存服务器密码、微信 AppSecret、OpenID、R2 密钥、模型密钥或管理 Cookie。
- 动态下载地址必须是 HTTPS，且主机严格匹配允许的资源域名。
- 网络、权限和服务错误会映射为用户可恢复的页面状态，不直接暴露 provider、内部路径、Token 或堆栈。

## 🚀 快速开始

### 环境要求

- [Node.js](https://nodejs.org/) `>= 18`
- npm
- 微信开发者工具
- 已获得仓库代码和合法的小程序开发权限

运行与常规测试无需地图 Key、CloudBase 或 `sharp`。地图分类图标已随源码提供；只有手动重新生成图标时，才需开发机提供 `sharp`，方法见 [地图来源与维护](./miniprogram/packages/campus-map/features/campus-map/SOURCE.md)。

### 本地运行

```powershell
git clone https://github.com/mzk-C4/NKU-study-wxapp.git
cd NKU-study-wxapp
npm ci
npm test
npm run devtools:open
```

仓库已经包含 `project.config.json`，小程序根目录为 `miniprogram/`。`devtools:open` 会调用微信开发者工具 CLI 打开当前项目；首次使用时仍需要在开发者工具中完成登录与授权。

### API profile

| 微信环境 | 默认 profile | API 地址 |
|---|---|---|
| develop | production | `https://nkustudy.top/api/v1` |
| trial | production（强制） | `https://nkustudy.top/api/v1` |
| release | production（强制） | `https://nkustudy.top/api/v1` |

只有 `develop` 环境可以显式切换到固定的本地 reference 服务：

```javascript
wx.setStorageSync('nkustudy_api_profile', 'reference')
```

切换后重新编译。验收生产环境前请移除这个键：

```javascript
wx.removeStorageSync('nkustudy_api_profile')
```

客户端不接受任意 URL、IP 或协议覆盖，体验版和正式版也不会读取 reference 配置。

## 🧪 质量检查

2026-10-24 本地 `npm test` 通过，静态门禁为 **29 页面 / 5 Tab**；WXML 检查 **38 文件 / 0 错误**。独立三维地图工程 `npm run build` 通过。AI 自动化使用模拟服务和本地夹具，不代表真实模型、网站部署或真机验收通过。

2026-12-04 拆出地图与指南针 AI 分包、公告改为读取网站后台配置之后，本地 `npm test` 407/407 通过，静态门禁为 **主包 30 页面（含 4 个旧路径转发页）/ 2 分包 4 页面 / 5 Tab**；WXML 检查 **43 文件 / 0 错误**；按源码文件统计主包约 **1708KB**（上限 2048KB，另有约 276KB 已无引用的图片待确认后删除），分包约 452KB 与 133KB。这是磁盘源码口径，开发者工具的包体口径、分包加载和公告配图显示仍待真机验收。

| 命令 | 用途 |
|---|---|
| `npm test` | 契约、页面状态、搜索/指南、内容、学习指南针与静态门禁 |
| `npm run check:miniprogram` | 页面与分包注册、组件引用、JS 语法、相对 require 可解析、分包引用边界、接口所有权和秘密模式检查 |
| `python scripts/check-wxml.py miniprogram` | 扫描 WXML 结构与常见模板错误 |
| `npm run release:check` | 在完整本地检查后执行只读生产 `/home` 预检 |
| `npm run devtools:preview` | 生成微信开发者工具预览 |
| `npm run devtools:upload` | 通过发布检查后调用开发者工具上传 |

自动化通过仍不能替代微信开发者工具、真机、小屏、大字体、体验版和真实生产登录验收。发布前请逐项完成 [`docs/ACCEPTANCE.md`](./docs/ACCEPTANCE.md)。

## 🌐 微信合法域名

| 类型 | HTTPS 域名 | 用途 |
|---|---|---|
| request | `https://nkustudy.top` | 公开 API、反馈与匿名站点统计 |
| downloadFile | `https://resources.nkustudy.top` | 课程资料和指南原件 |
| uploadFile | `https://nkustudy.top` | 本人头像图片上传；需后台配置及隐私指引 |

网站参与页与 NKUCS.ICU 的 `web-view` 另需对应业务域名配置；不能用 request 或 downloadFile 合法域名代替。HiNKU 入口是跨小程序跳转，不是本项目的生产 API。

`project.config.json` 保持 `urlCheck: true`。开发者工具遇到 404 或网络错误时，客户端不会静默回退到旧服务或伪造本地生产数据。

## 📂 目录结构

```text
NKU-study-wxapp/
├─ miniprogram/              # 原生微信小程序客户端
│  ├─ components/            # 复用组件
│  ├─ features/              # 学习指南针等领域模块
│  ├─ lib/                   # 主包使用的本地搜索库（Fuse.js）
│  ├─ packages/              # 分包（按需下载，不计入主包）：campus-map、guide-assistant
│  ├─ pages/                 # 主包页面与 Tab（含 4 个指向分包的旧路径转发页）
│  ├─ services/              # 通用公开 API adapter
│  └─ utils/                 # 请求、会话、Markdown、搜索等工具
├─ web/campus-map/           # 独立津南三维网页，不进入小程序运行包
├─ integrations/             # 指南针 AI 参考模块；生产服务在网站仓库
├─ docs/                     # 契约、验收、交接和协作记录
│  ├─ assets/                # 已标注日期的真实模拟器截图
│  └─ licenses/              # 第三方许可原文
├─ scripts/                  # 静态检查、预检、开发者工具与地图手动同步
├─ test/                     # Node.js 自动化测试
├─ design/                   # 设计材料
├─ project.config.json       # 微信开发者工具项目配置
└─ package.json              # 本地命令与质量门禁
```

## 🤝 参与共建

欢迎提交课程体验、界面改进、可访问性、测试、文档和指南内容方面的贡献。建议流程：

1. 先阅读 [`AGENTS.md`](./AGENTS.md)、[`docs/API.md`](./docs/API.md) 与 [`docs/COLLABORATION_PLAN.md`](./docs/COLLABORATION_PLAN.md)。
2. 从最新 `main` 创建目标单一的功能分支。
3. 保留加载、空数据、错误、重试和无权限状态，不恢复旧接口或本地假数据。
4. 为行为变化补充测试，并运行 `npm test` 与 WXML 检查。
5. 提交 PR，说明改动范围、验证证据、尚未执行的人工检查和潜在风险。

当前页面鸣谢：**马兆坤、南开指南针、Shview、洪修睿、丁宇鑫、K、cure（nkuwiki合作方）、王绅右**。谢谢每一位提交资料、评价、反馈和代码的同学。💜

## 🗺️ 当前边界

为了让功能描述保持诚实，以下能力不会由客户端自行补造：

- 微信登录与手机号验证是不同流程；客户端已有验证入口，实际可用性和发布权限以主体配置与服务端响应为准。
- 不开放管理接口，也不在仓库保存生产凭据。
- 资料投稿仅打开网站参与页完成；意见反馈保留小程序原生表单，可提交问题与建议并查看处理回复。不提供小程序原生资料上传或投稿表单。
- 不调用资源举报、独立资源详情或旧课程评价接口。
- 指南针 AI 的网站后端已部署；开发者工具验证不能代替手机验收，也不代表小程序体验版或正式版已发布。
- 学生整理内容只作参考，重要事项必须回到最新官方文件确认。

## 📚 延伸文档

- [`docs/API.md`](./docs/API.md)：正式公开 API、字段、认证和安全边界
- [`docs/DATA_MAPPING.md`](./docs/DATA_MAPPING.md)：服务器 DTO 与客户端展示映射
- [`docs/ACCEPTANCE.md`](./docs/ACCEPTANCE.md)：当前阶段发布验收清单
- [`docs/LEARNING_COMPASS_RELEASE_HANDOFF.md`](./docs/LEARNING_COMPASS_RELEASE_HANDOFF.md)：学习指南针客户端发布交接
- [`docs/LEARNING_COMPASS_PRODUCTION_ACCEPTANCE_HANDOFF.md`](./docs/LEARNING_COMPASS_PRODUCTION_ACCEPTANCE_HANDOFF.md)：生产 AI 与指南最终验收条件
- [`docs/GUIDE_ASSISTANT_HANDOFF.md`](./docs/GUIDE_ASSISTANT_HANDOFF.md)：指南针 AI 联调、后端集成与人工验收
- [`docs/COMMUNITY_SUPPORT_HANDOFF.md`](./docs/COMMUNITY_SUPPORT_HANDOFF.md)：社区花币契约及待验收项
- [`web/campus-map/INTEGRATION.md`](./web/campus-map/INTEGRATION.md)：津南三维网页与小程序接入
- [`docs/COLLABORATION_PLAN.md`](./docs/COLLABORATION_PLAN.md)：协作事实、状态与完成定义

## 📜 开源许可

本项目原创代码使用 [MIT License](./LICENSE)。校园地图数据与分类图标保留 NKUwiki 的 [CC BY-NC-SA 4.0 内容许可](./docs/licenses/NKUwiki-LICENSE-CONTENT.md)，上游主题代码使用 [MIT](./docs/licenses/NKUwiki-LICENSE.txt)；来源、适配说明及版本见 [SOURCE.md](./miniprogram/features/campus-map/SOURCE.md)。仓库的 MIT 声明不替代第三方内容、图片或标识各自的许可。

<div align="center">

**愿每一次选课、查资料和找规则，都少一点信息差。🌱**

</div>
