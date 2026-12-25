# NKUStudy 微信小程序协作与任务分工

> 原两周计划周期：2026-08-17 至 2026-08-30；最新 AI 任务分工见下方 2026-10-23 专节。
>
> 最新源码交付基准：2026-11-17（详见下方“main 源码交付”；微信上传与手机验收分别记录）。
>
> 状态基准：2026-10-24（当前小程序、独立三维网页、社区花币、指南针 AI 开发接线与入场动画已以源码提交 8b5c27a 推送 GitHub main，远端 SHA 一致，CI 40066373324 completed/success。此次 Git 同步不代表微信开发版上传、审核或正式发布；三维地图完整真机分享、花币真实账号事件、AI 网站后端/模型/知识审核仍按下方记录验收。）
>
> 当前任务与跨聊天交接的唯一状态 owner：本文件
>
> 全社区基数当前状态：2026-10-24（维护方已完成r3迁移；独立GET/home确认991花／1477币、revision1、功能开启。后台回执确认个人量保持不变；真实下载/审核及真机联调仍待正常使用验收。）
>
> 花币接线补充基准：2026-10-24（维护方回交正式 v1，客户端已适配；独立公网只读检查与模拟器真实公共/本人统计读取通过，0／0显示Lv.1。真实下载记账、评价审核计币与真机验收待完成；没有上传或发布。）
>
> 入场动画补充基准：2026-10-24（在现有首页1.8秒原生流光动画中加入用户提供的南开风格NKUStudy图标，浅/深视觉已检查，保留跳过与一次性冷启动门禁；本轮相关22项测试通过，先前全量349项为历史证据。真机短时播放/跳过仍待验收。未上传、发布、提交或推送。）
>
> 主题任务补充基准：2026-10-12（已实现全局手动浅色/深色及「我的 → 外观设置」，并纳入本次 Git 交付。此前主题回合 327 项测试的历史证据保留，本次完整工作区为 328/328；模拟器验收范围及边界见下，Git 交付不代表微信上传或真机验收。）
>
> 列表任务补充基准：2026-10-12（资料库/课评调整及统一浅粉紫底色已纳入本次 Git 交付，原 99 项专项证据保留，本次全量与 CI 均通过。底部原图标及写评价按钮保留；浏览量与评价标签只预留真实数据条件展示，不将 Git/CI 交付等同于本轮原生模拟器、真机或微信上传验收。）
>
> 下载链接补充基准：2026-12-04（课程资料下载改为先经 `/resources/download-url` 换取 10 分钟有效的临时链接；已随公告与分包改动一起提交到本地分支 `feat/mp-announcements-subpackages`（未推送），当前全量 407 项本地测试通过；主站已于当晚上线该接口（关闭模式，不拦截），小程序侧对主站的适配已用已提交的代码在电脑上核对通过；开发者工具、真机、体验版仍未验证，网站侧的下载限制尚未生效。详见下方 2026-12-04 专节。）
>
> 包体补充基准：2026-12-04（已把校园地图、指南针 AI 问答拆成两个分包，主包源码由 2282KB 降到 1708KB，此前另删除无引用图片约 430KB；真机调试的 4M 上限只在本机私有配置里。已提交到本地分支 `feat/mp-announcements-subpackages`（未推送），本地 407 项测试通过；开发者工具包体口径、真机分包加载与上传仍未验证。网站侧 Worker 已挂到 `resources.nkustudy.top`，当前为观测模式。详见下方 2026-12-04 分包专节。）
>
> 公告补充基准：2026-12-04（小程序公告改为读取网站后台「内容管理 → 小程序公告」保存的内容，接口 `GET /api/v1/mp/announcements`；网站侧已提交到网站仓库分支 `staging/ui-seo`（`f432490`）、尚未部署，小程序侧已接入并提交到本地分支 `feat/mp-announcements-subpackages`（未推送）。主站上线该接口之前，小程序新版本不显示公告。HiNKU 公告要用的两张图已按原字节上传并校验。详见下方 2026-12-04 公告专节。）
>
> 体验版补充基准：2026-12-05（主站已上线 `/mp/announcements`；开发版本 `2.4.3` 已从本地分支 `feat/mp-announcements-subpackages` 上传，包含首页公告修复——首页数据返回时不再清空小程序公告，修复已提交为 `a578d33`，分支已按负责人授权推送。负责人反馈：公众平台已提交，真机上公告、下载、头像正常。详见下方 2026-12-05 一节。）
>
> 校园网提示补充基准：2026-12-05（晚）（被校园网限制拦截时的弹窗改为标题与正文都取网站后台的配置，新增网络检测页，开发版本 `2.4.4` 已按负责人授权提交、推送并上传；验证由负责人进行。详见下方「被校园网限制拦截时的弹窗与网络检测页」一节。）
>
> 指南详情与登录确认修复基准：2026-12-06（整理仓库时发现两处线上缺陷：`app.json` 有两个 `subPackages` 键，指南详情页从 `2.4.3` 起没有注册；网页登录确认页取错了会话模块，打开即报错。两处已在分支 `feat/mp-announcements-subpackages` 修复（随包版本 `2.4.5`）；开发版本已于 2026-12-06 上午上传，并经 PR #60 合回 `main`。线上版本要等负责人把 `2.4.5` 设为体验版、提交审核并发布之后才不再带这两处缺陷（2026-12-09 在公众平台核对：`2.4.5` 已于 2026-12-06 14:15 发布）。文档索引见 [`docs/README.md`](./README.md)。详见下方 2026-12-06 一节。）
>
> 写评价课程名解码修复基准：2026-12-09（负责人 12-08 报告部分课程在写评价页显示成 URL 编码（如「网球初级」）。原因是写评价页没有解码页面参数；已修复，搜索页的关键词参数一并处理，随包版本升为 `2.4.6`。已按负责人授权提交（`1b0cf20`）并推送分支，开发版本 `2.4.6` 已上传。12-09 上午收尾：负责人回复「已验收」（当时 `2.4.6` 已设为体验版）；修复经 PR #61 合回 `main`（squash 合并提交 `c7fefe8`，CI 通过）；开发版本 `2.4.6` 已在公众平台提交审核（10:49，审核中）。审核通过后还要由负责人发布，线上版本才会从 `2.4.5` 变成 `2.4.6`。开发者工具里的人工检查没有做。详见下方 2026-12-09 一节。）
>
> 主页协作者名单基准：2026-12-10（负责人的要求：「小程序主页底部有小程序开发者名单，改成在网页端可以外部改而不是硬编码」。名单原来写死在 `pages/home/index.js`，现改为读网站后台保存的名单（`GET /mp/collaborators`）。负责人 12-10 晚授权「网站侧发主站」「名单原样存入」「小程序侧提交推送」，三件都已完成：网站侧已发到主站（网站仓库第九次发版 `c3d5d95`），主站后台已存入与小程序现在显示的一致的名单（8 位）；小程序侧的改动已提交并推送分支 `feat/mp-announcements-subpackages`；12-11 凌晨按授权把随包版本升为 `2.4.7` 并上传了开发版本 `2.4.7`，**没有设为体验版、没有提交审核**，分支上的改动也还没有合回 `main`（PR 未建）。发布条件已满足（主站接口已上线、名单已保存）。本地 476 项测试通过，未在开发者工具、真机验证。详见下方 2026-12-10 一节。）
>
> 12-25 基准：负责人 2026-12-25 授权小程序的提交、推送、上传、设体验版。两件事已分成两个提交，放在新分支 `feat/review-edit-delete-site-login`（从 `fix/course-setdata-logout-pull-refresh` 的 `e1fba62` 拉出）并推送：`4c94173`（「我的评价」可以修改、删除）、`2820fe8`（测试站的微信扫码登录）、`38eb287`（随包版本号 2.4.9）。`npm run release:check` 通过（520/520，生产首页只读预检通过）；**开发版本 `2.4.9` 已用开发者工具命令行上传**。**没有建 PR、没有合并、没有提交审核；体验版还没有设**（公众平台登录过期，等负责人）。主站的「修改删除」已于 12-25 01:13 上线。下面两条 12-24 的基准里「工作区改动、未提交」的说法以这一条为准。详见下方 2026-12-25 一节。）
>
> 测试站微信扫码登录基准：2026-12-24（负责人要求测试站也能微信登录。小程序这边：扫测试站的二维码（`scene` 是 `s=stg&t=<登录码>`）时，「网页登录确认」页替测试站登录、在那边验证手机号、在那边确认；主站的流程不变。网站那边已提交 `75fea8f` 并在测试站配好（能出二维码）。**小程序的改动在工作区：没有提交、推送、上传、发布**；发布前还要负责人在小程序后台把 `https://new.nkustudy.top` 加进 request 合法域名。没有在微信开发者工具、真机验证。详见下方 2026-12-24「测试站的微信扫码登录」一节。）
>
> 评价修改/删除基准：2026-12-24（「我的评价」页可以修改、删除自己的评价：没登录时显示登录入口、每页 20 条可「加载更多」、每行有「修改」「删除」；写评价页加「修改模式」，带入原来的评分和内容，课程和老师只读。接口是网站仓库分支 `feat/rss-subscriptions` 的提交 `3e7f831`、`07b618c`（`GET /me/reviews/{reviewId}`、`PUT` 与 `DELETE /reviews/{reviewId}`），**只在测试站，主站要等下一次发版**。**小程序仓库的改动还在工作区：没有暂存、提交、推送、上传**，这几步要负责人明确授权。本地 `npm test` 513/513（contract 44、pages 192、search-guide 127、content 58、learning-compass 92），静态检查通过；**没有在微信开发者工具、真机、体验版验证**，也没有和测试站的接口真实联调。详见下方 2026-12-24 一节。）
>
> 四项修复基准：2026-12-14（课程页不再把两遍全量课程放进 `setData`；注销账号区分「已注销」与「账号已停用、部分资料仍在清理中」，并在清登录态之前清掉本机的评价/反馈草稿和指南助手对话历史；首页、资料、评价、问题反馈四页开启下拉刷新；选头像与手机号补上隐私授权的兜底提示。**2026-12-16 负责人授权上传 git（「小程序源码上传git」）：已提交并推送到分支 `fix/course-setdata-logout-pull-refresh`**；**2026-12-19 负责人对「建 PR、上传体验版、提审」回复「上传」：随包版本升为 `2.4.8`，开发版本已用开发者工具命令行上传**；没有设为体验版、没有提交审核、没有建 PR，这几步仍由负责人决定。本地 `npm test` 492/492（2026-12-14、2026-12-16 各复跑一次，结果相同）；**没有在微信开发者工具、真机、体验版验证**；隐私失败时 `errMsg` 的实际文案本机没有核对（服务端排队响应的形态已对照网站服务端核对）。详见下方 2026-12-19、2026-12-14 两节。）
>
> 当前小程序公开契约摘要：[`docs/API.md`](./API.md)
>
> 搜索与指南生产 API 历史缺口交接：[`docs/SYK_API_HANDOFF.md`](./SYK_API_HANDOFF.md)（新版正式契约已回交，当前事实以生产 owner 最新 API 文档和本文件为准）
>
> 项目仓库：[mzk-C4/NKU-study-wxapp](https://github.com/mzk-C4/NKU-study-wxapp)
>
> 页面参考：`design/mini-program-ui/index.html`

## 零、当前交接快照与同步机制

### 2026-12-25（上午）体验版、测试站二维码、PR #63 合并；提交审核没做成

- 体验版（PASS）：负责人告知「体验版已设置」。经浏览器代理在后台标签页里核对：开发版本 `2.4.9` 标着「体验版」，线上版本仍是 `2.4.7`，没有在审的版本。
- 测试站（PASS）：网站仓库执行 `python staging/nkstaging.py wechat-login --apply --env-version=trial`，测试站的二维码改成打开体验版（`WXACODE_ENV_VERSION=trial`）；登录框实测 15 项通过。
- **与 `main` 合并**：本分支是从 `fix/course-setdata-logout-pull-refresh` 拉的，而 `main` 在 12-16 被直接加了两个提交（Lottie 动效、内测群换为用户交流群，见下面 12-16 两节）；两边都改了 `README.md`、`docs/COLLABORATION_PLAN.md`、`miniprogram/pages/profile/index.js`、`package.json`。先 `git merge origin/main` 进本分支（`355e480`）：`README.md` 与 `pages/profile/index.js` 自动合并；两处冲突手工解决——`docs/COLLABORATION_PLAN.md` 两边插入的小节按时间从新到旧排在一起，`package.json` 的 `test:pages` 清单取并集（本分支的 `write-review-edit`、`my-reviews` 两个测试文件 + `main` 的 `lottie-player`），各行的换行保持原样。没有改源码。
- 合并后的检查（PASS）：`npm test` 525/525（contract 46、pages 201、search-guide 128、content 58、learning-compass 92）；`npm run release:check` 通过——静态检查（主包 30 个页面、3 个分包共 5 个页面、5 个 Tab），主包源码 1479.5 KiB / 2048 KiB，总计 2179.6 KiB，对生产 `/api/v1/home` 的只读预检通过。
- **PR #63**（`feat/review-edit-delete-site-login` → `main`）：CI「test」通过后 squash 合并，合并提交 `ca2f882`（2026-12-25 08:22）。`main` 与本分支顶端内容完全相同（`git diff --stat` 为空）。本地 `main` 已更新到 `ca2f882`；工作区仍在功能分支上，没有切换。PR 说明里写明了：这次合并带进去的还有 12-16 的四项修复（`78488a5`，此前只在修复分支上）。
- **版本对应关系（要紧）**：开发版本 `2.4.9`（体验版）是合并 `main` **之前**打的包，内容是本分支的两项功能加四项修复，**不含** 12-16 的 Lottie 动效和用户交流群两处。合并后 `main` 比 2.4.9 多这两处。要发包含它们的新版本，需要真机验收后另传一版（2.4.10）。
- **提交审核（BLOCKED，没有做成）**：在公众平台「版本管理」点 2.4.9 的「提交审核」后有三步提示框（审核规则须知、审核期间的安全测试提醒、地理位置接口说明——前几版都照例确认）。这次用页面脚本点击时出了岔子：页面里有很多藏着没显示的对话框，脚本只看元素尺寸，把它们当成可见的，点在了隐藏的对话框上；改成真实鼠标点击时，负责人的 Edge 已经关闭，浏览器代理连不上。**没有误提交**：页面「审核版本」一栏仍是「你暂无提交审核的版本或者版本已发布上线」。待办：负责人自己点一遍（版本管理 → 开发版本 2.4.9 → 提交审核，三个提示框逐个勾选、继续，再填版本描述），或重新打开 Edge（保持公众平台登录）后由维护方来点。
- 没有验证的（SKIP）：真机上的体验版（扫测试站二维码 → 确认登录 → 验证手机号；登录后修改、删除一条评价）。
- 下一步：① 提交审核；② 审核通过后在公众平台点「发布」；③ 真机验收；④ Lottie 动效和用户交流群要不要随下一版发（需要真机验收后另传一版）。

### 2026-12-25（自动继续时）复核与模拟器实测

- 复核（PASS）：分支 `feat/review-edit-delete-site-login` 本地与远端一致（`c6b99e6`）；随包版本 2.4.9；开发版本 2.4.9 凌晨已上传（见下一节）。**设体验版仍 BLOCKED**：`mp.weixin.qq.com` 在负责人的浏览器里仍是登录页。
- **开发者工具自动化起不来的原因查明**：`--auto-port 9420` 的 9420 落在 Windows 保留的端口段里（`netsh interface ipv4 show excludedportrange protocol=tcp`：9369–9468 等，Hyper-V/WSL 预留），命令回「auto」成功但端口永远监听不上。改用 `--auto-port 9500`（段外）立刻可用；以后用 9500 或别的段外端口。
- **这个版本的开发者工具（Stable v2.01.2510290）页面级调用不返回**：`page.data()`、`page.$$`、`page.$`、`mini.screenshot` 一直不回（`miniprogram-automator` 0.13.0 已是最新）。应用级的 `reLaunch` / `navigateTo` / `navigateBack` / `evaluate` / `systemInfo` 正常。检查脚本因此改用 `mini.evaluate` 在逻辑层读 `getCurrentPages()` 的 `data`，用 `createSelectorQuery` 数元素（标签选择器不被支持，只认 id 和 class）。
- **模拟器实测（只读，10 PASS / 2 SKIP / 0 FAIL）**。脚本在网站仓库的 `work/staging/mp-sim-check.cjs`（不在 git 里；先在小程序仓库执行 `node scripts/wechat-devtools.js auto --project . --auto-port 9500`）：
  - PASS：扫测试站的登录码——「网页登录确认」页认出站点代码 `stg`（站点名「NKUStudy 测试站」），画出 `.site-tag` 和两个 `.btn`；没有点「验证手机号」「确认登录」；测试站那边登录码仍是「等待确认」。不认识的站点代码（`s=nope`）留在页面上说明、不去登录。「我的评价」未登录时打开不报错、有「去微信登录」入口、不显示评价行。
  - SKIP：① 替测试站登录（`POST /auth/wechat`）——模拟器的请求带 `Origin: https://servicewechat.com`，被服务器对 `/api/v1` 的来源检查拒绝（403 `CROSS_SITE_REQUEST_REJECTED`）；同一规则在主站上，所以模拟器里也登录不了主站。真机的请求不带来源头（主站近 6 天被这条规则拒绝的请求是 0 条）；留给真机验收。② 登录后的「我的评价」列表、修改和删除按钮、写评价页的修改模式——要先登录主站，无人值守时没有做。
- 测完执行了 `close --project .` 再 `open --project .`：自动化端口（监听在所有网卡上）已关闭，项目窗口按原样重新打开。
- 没有改任何源码；`npm test`、`release:check` 的结果仍是下一节记录的那次（520/520）。
- 下一步不变：负责人登录公众平台后把 2.4.9 设为体验版 → 网站仓库执行 `python staging/nkstaging.py wechat-login --apply --env-version=trial` → 真机扫测试站二维码走一遍（12-24 一节的最省事验收）。

### 2026-12-25 提交、推送、上传 2.4.9（负责人授权）；设体验版还没做成

- 负责人 2026-12-25：「授权小程序的提交、推送、上传（两件事的改动在同一个工作区），以及提交到哪个分支。授权，你看哪个合适即可」「小程序你可以进行测试，设为体验版，网页已登录」「GitHub 本机有代理可用」。
- 分支：从 `fix/course-setdata-logout-pull-refresh`（`e1fba62`，2.4.8 就是从它上传的）拉出新分支 `feat/review-edit-delete-site-login`——不往名字是旧修复的那个分支上叠新功能。
- 提交：两件事拆成两个提交（只动 Git 的暂存区、不动工作区的文件；四个两件事都改到的文件按段切开）。`4c94173` feat(reviews)，13 个文件；`2820fe8` feat(web-login)，13 个文件；`38eb287` 版本号 2.4.8 → 2.4.9（`miniprogram/pages/profile/index.js` 一处、`test/page-state.test.js` 六处断言；只换数字，行尾没变）。第一个提交单独导出来跑 `npm test` 是 513/513，和当初只做完评价那一件事时一样；完整的树 520/520。
- 测试（PASS）：`npm run release:check` 通过——520/520（contract 46、pages 196、search-guide 128、content 58、learning-compass 92）、`check:miniprogram`（主包源码 1251.7 KiB / 2048 KiB，总计 1951.7 KiB）、对生产 `/api/v1/home` 的只读预检。
- 上传（PASS）：开发者工具命令行（`WECHAT_DEVTOOLS_HOME` 指向 `D:/Program Files/微信web开发者工具`），开发版本 `2.4.9`：总计 1,785,012 字节，主包 1,179,225、campus-map 390,201、guide-assistant 121,004、pages/guide-detail 94,582（开发者工具口径）。GitHub 推送走本机代理（`git -c http.proxy=http://127.0.0.1:7890 push …`）。
- **设体验版（BLOCKED）**：只能在公众平台的网页上点；经浏览器代理在后台标签页里打开 `mp.weixin.qq.com` 是登录页（登录已过期），标签页已关。等负责人登录后：版本管理 → 开发版本 `2.4.9` → 「选为体验版」（负责人自己点，或告诉维护方来点）。在那之前测试站的二维码先保持打开正式版。
- **开发者工具里的自动化（BLOCKED，原因没查明）**：`cli auto --project . --auto-port 9420`（加不加 `--trust-project`、先关项目窗口再开，都试过）回「auto」成功，但 9420 端口始终没有监听，`miniprogram-automator` 连不上。所以模拟器里的只读检查没做成；项目窗口已按原样重新打开。
- 未验证（SKIP）：开发者工具里逐页的人工验收、真机、体验版；测试站扫码的完整流程（等体验版设好）。
- Git 与发布：三个提交已推送到 `feat/review-edit-delete-site-login`。**没有建 PR、没有合并、没有提交审核。** 旧分支 `fix/course-setdata-logout-pull-refresh` 没有动。
- 文档影响：本文件（基准行和这一节）；`docs/API.md` 里两处「未提交」改成了现状。
- 下一步：① 负责人把 `2.4.9` 设为体验版；② 网站仓库的 work 目录执行 `python staging/nkstaging.py wechat-login --apply --env-version=trial`，让测试站的二维码打开体验版；③ 真机扫测试站的二维码走一遍（上面 12-24 一节的最省事验收）。

### 2026-12-24 测试站的微信扫码登录（工作区改动，未提交、未推送、未上传、未发布）

- 负责人请求（2026-12-24）：测试站的网页账号没法做微信手机号授权，要求在测试站加上微信登录的接口和二维码，以后会邀请其他人来测试站测试。
- 现状（核对过代码）：扫码登录两边都是齐的、主站在用。测试站用不了是因为：测试站没有小程序凭据、扫码登录被关着；二维码里只有登录码，而小程序不管体验版还是正式版都只连主站，确认到不了测试站；小程序后台的合法域名里也没有测试站。
- 做法：网站的二维码在测试站带上站点代码（`s=stg&t=<登录码>`）；小程序这边认得它。网站那边的记录在网站仓库（提交 `75fea8f`，`docs/STAGING.md`「账号」一节）。
- 改动：
  - `miniprogram/config.js`：`WEB_LOGIN_SITES`（现在只有 `stg` → `https://new.nkustudy.top/api/v1`）和 `parseWebLoginScene()`。`apiBaseUrl` 和各环境的规则没有变——小程序自己仍然只连主站。
  - `miniprogram/utils/request.js`：请求可以带 `baseUrl` 和 `token`（替别的站点发请求时用）。这种请求不读、不清本机的登录态。
  - `miniprogram/services/public-api.js`：`webLoginSite(siteCode)` 返回针对那个站点的 `login / me / verifyPhone / confirm`；不认识的站点代码给 `null`。
  - `miniprogram/pages/login-confirm/index.{js,wxml,wxss}`：扫到带站点的二维码时，页面写明登录的是哪个站点；用微信登录换那个站点的令牌（只在页面内存里）；那边没验证手机号时出「验证手机号」按钮（`open-type="getPhoneNumber"`，code 交给那个站点），验证后「确认登录」才可以点；确认发给那个站点。本版本不认识的站点代码、读不出登录码的二维码各有提示。主站的二维码（`scene` 只有登录码）走原来的流程，逻辑没有变。
- 测试（PASS）：`npm test` 520/520（contract 46、pages 196、search-guide 128、content 58、learning-compass 92；连同「我的评价」的改动）；`check:miniprogram` 通过（主包源码 1251.7 KiB / 2048 KiB）。这一部分新增：确认页 4 项、scene 解析 1 项、请求 1 项、接口契约 1 项。
- 未验证（SKIP）：微信开发者工具、真机、体验版。特别是：微信是否把 `scene` 原样交给页面只能真机确认（代码里留了保险——万一 `&` 被当成参数分隔符、登录码落在 `t` 上，也认得）；`open-type="getPhoneNumber"` 在这个页面上的实际表现；测试站的域名不在合法域名里时，体验版和正式版会直接调不通。
- 需要负责人做（发布前）：① 微信公众平台 → 开发管理 → 开发设置 → 服务器域名，把 `https://new.nkustudy.top` 加进 **request 合法域名**；② 授权提交、推送、上传；③ 测试站的二维码默认打开正式版的小程序，所以要等这版小程序发布后才能用；想先在体验版试，在网站仓库的 work 目录执行 `python staging/nkstaging.py wechat-login --apply --env-version=trial`（扫码的人要是体验成员）。
- Git 与发布：和「我的评价」的改动在同一个工作区（分支 `fix/course-setdata-logout-pull-refresh`），**没有暂存、提交、推送、建 PR、合并、上传**。随包版本号仍是 `2.4.8`（上传时再升）。
- 文档影响：`README.md`（功能表一行、合法域名表一行）、`docs/API.md`（一段说明和合法域名）、本文件（基准行和这一节）。
- 最省事的验收（真机，体验版或正式版）：网页打开 `https://new.nkustudy.top/` → 登录 → 「微信扫码」→ 微信扫 → 小程序打开「网页登录确认」，顶部写着「NKUStudy 测试站」→ 第一次会出现「验证手机号」→ 授权后点「确认登录NKUStudy 测试站」→ 显示「已确认」→ 回到网页自动登录，进入「我的」；已验证过的再扫一次可以直接确认。登录进去的是微信身份，和之前在测试站用昵称密码注册的账号不是同一个。

### 2026-12-24 「我的评价」可以修改、删除（工作区改动，未提交、未推送、未上传）

- 负责人请求（2026-12-23）：「加一个功能是用户可以看自己的历史评价（网页已有，小程序没有），并可以修改/删除自己的评价」。核对下来小程序原本就有「我的评价」页（从「我的」页顶部第三个统计按钮进入，`pages/my-reviews`，已在 `app.json` 注册），只是只能看：没登录时和「还没有评价」长得一样、一次取 100 条不分页、不能改也不能删。
- 改动：
  - `miniprogram/services/public-api.js`：新增 `getMyReview(reviewId)`、`updateMyReview(reviewId, { rating, body, tags? })`、`deleteMyReview(reviewId)`，都要登录（`auth: 'required'`）。
  - `miniprogram/pages/my-reviews/index.{js,wxml,wxss}`：没登录时显示登录入口、不发请求；每页 20 条、「加载更多」，接页时去重；每行显示评分、提交与修改日期、状态和「修改」「删除」；被管理员隐藏的「修改」置灰并写明可以删；删除先弹确认框（写明课程、无法恢复），删掉后这一行和计数跟着变，后面还有没读出来的页时重读一遍；登录失效回到登录入口；过期的响应不落地、换了账号会重读；连点两下「删除」只发一个请求。顺手修掉一个旧问题：没登录时下拉刷新会因为没有可等待的结果而报错。
  - `miniprogram/pages/write-review/index.{js,wxml,wxss}`：新增「修改模式」（页面参数 `review_id`）：标题栏写「修改评价」，按编号读出自己那一条，带入评分和内容；课程、老师只读，不出「更换」和草稿栏，也不用本机草稿；保存只发评分和内容，成功后提示「已保存」或「已保存，等待审核」再返回上一页；登录失效回到登录块；评价已经不在或被隐藏时在页面上说明原因。
  - 测试：新增 `test/my-reviews.test.js`（12 项）、`test/write-review-edit.test.js`（8 项），已登记进 `package.json` 的 `test:pages`（不登记的话默认门禁不会跑）；`test/public-api-contract.test.js` 加 1 项。页面源码里不用「服务器」这个词（仓库已有的用词规则，测试会查）。
- 测试（PASS）：`npm test` 全部通过——513/513（contract 44、pages 192、search-guide 127、content 58、learning-compass 92）；`check:miniprogram` 通过（主包 30 个页面、3 个分包共 5 个页面、5 个 Tab；主包源码 1244.3 KiB / 2048 KiB，总计 1944.3 KiB）。没有跑 `release:check`（它会访问生产的 `/api/v1/home`；上传前再跑）。
- 未验证（SKIP）：微信开发者工具、真机、体验版；和测试站接口的真实联调（网站一侧已在测试站 `staging-20261224-07b618c`，接口由网站仓库里真实起服务器的集成用例验证过）。
- 换行：这个仓库各文件的换行不统一（`core.autocrlf=false`；索引里多数是 LF，少数 CRLF 或混合）。一开始我把改过的文件都写成了 CRLF，`services/public-api.js` 因此整份都算改动；后来按行恢复成各自原来的样子，现在只剩真实改动（9 个文件，295 行新增、23 行删除），新建的两个测试文件用 LF。
- Git 与发布：改动留在分支 `fix/course-setdata-logout-pull-refresh` 的工作区，**没有暂存、提交、推送、建 PR、合并、上传**。随包版本号仍是 `2.4.8`（上传时再升）。需要负责人决定：提交到哪个分支（留在这个分支还是另开一个）、是否推送、是否上传开发版本、设体验版、提交审核。
- 发布顺序：网站的三个接口要先上主站，小程序的新版本再发布；顺序反了，小程序里修改、删除会提示「接口不存在。」。
- 文档影响：`docs/API.md` 补了三条路由和一段说明；本文件补了基准行和这一节。
- 最省事的验收（微信开发者工具，接口地址指向测试站；需要一个在测试站验证过手机号的账号）：① 不登录进「我的评价」→ 看到登录入口，下拉刷新不报错；② 登录后 → 每条评价显示评分、状态、日期和「修改」「删除」；超过 20 条时底部有「加载更多」；③ 点「修改」→ 标题是「修改评价」，评分和内容是原来的，老师不能改 → 改完点「保存修改」→ 提示后返回，列表里是新的内容和「修改于」日期；④ 点「取消」→ 回到列表，没有变化；⑤ 点「删除」→ 确认框里写着课程名和「删除后无法恢复」→ 确定 → 这一行消失、计数减一；点取消则不变。

### 2026-12-19 开发版本 2.4.8 已上传（没有设为体验版，没有提交审核，没有建 PR）

- 负责人 2026-12-19 对「分支建不建 PR、上传体验版、提审」回复「上传」。按这个理解只上传开发版本；设为体验版、提交审核、建 PR 和合并都没有做。
- 随包版本号 2.4.7 → 2.4.8（`miniprogram/pages/profile/index.js` 一处，`test/page-state.test.js` 六处断言；只换版本号，行尾没变）。
- `npm run release:check` 通过：全量测试、静态检查（主包 30 个页面、3 个分包共 5 个页面、5 个 Tab；主包源码 1229.9 KiB / 2048 KiB，总计 1929.9 KiB）、对生产 `/api/v1/home` 的只读预检。
- 上传：开发者工具命令行（这台电脑的开发者工具装在 `D:/Program Files/微信web开发者工具`，仓库的封装脚本不认这个路径，要用 `WECHAT_DEVTOOLS_HOME` 指定）。第一次上传回「需要重新登录」（登录态过期），负责人扫码重新登录后成功。开发版本 `2.4.8`：总计 1,767,074 字节，主包 1,161,287、campus-map 390,201、guide-assistant 121,004、pages/guide-detail 94,582（开发者工具口径）。
- 没有验证的（SKIP）：微信开发者工具里的验收步骤（见下方 2026-12-14 一节的「最省事的验收」）、真机、体验版。上传成功只说明微信接收了这个包，不等于这四项修复在微信里跑过。
- 提交：版本号和这份记录提交在分支 `fix/course-setdata-logout-pull-refresh` 并推送（以 12-16 的 `78488a5` 为起点）。没有建 PR。

### 2026-12-16 晚：Lottie 动效接入（源码纳入 main，微信未上传）

- 负责人要求「从 GitHub 找一些小程序动效插件并接入小程序」。经选型确认接入 **lottie-miniprogram**（GitHub: jdf2e/lottie-miniprogram，MIT），应用场景确认四处：state-view 加载/空状态、操作成功反馈、卡片/列表入场、个人中心点缀。
- 引擎按仓库既有 vendor 方式落盘 `miniprogram/lib/lottie/index.js`（npm 包 `lottie-miniprogram@1.0.12` 官方构建产物，209,506 字节）+ `LOTTIE_LICENSE`；不走 npm 构建，与 `lib/fuse.js` 同一模式。新增通用组件 `components/lottie-player`（canvas type="2d" 封装，size 单位 rpx，按 DPR 放大画布；Lottie 初始化失败时触发 `error` 事件由调用方降级）。
- 内置 4 个本仓库手写轻量动画（`assets/lottie/{loading,success,empty,sparkle}.js`，均 <4KB、无表达式，以 CommonJS 导出；小程序运行时不能直接 `require('.json')`，且必须用字面量静态 `require` 让编译器收集依赖）：**state-view** 加载态用 Lottie 转圈替代原 CSS spinner（失败回退 spinner，骨架屏不动）、空状态加浮动盒子动效（失败回退纯文本）；**课程概览收藏成功**在打勾动画播放期间替换心形按钮，至少展示 900ms 后恢复心形（失败立即恢复，取消收藏仍走 toast）；**course-card** 列表入场沿用 `motion.wxss` 的 `nk-content-in` 240ms（含 prefers-reduced-motion 降级）；**个人中心**登录后昵称旁加小星星点缀（失败自动隐藏）。`lottie-player` 只在课程概览、我的两个页面局部注册，不放进全局组件。
- 模拟器排查与复测（2026-12-16 22:20–23:10）：直接放在页面上的 `lottie-player` 可正常初始化；但二级嵌套在 `state-view` 内时 `createSelectorQuery` 始终匹配不到 canvas，已改为 `state-view` 自己直接持有 loading/empty canvas。收藏动效最初用绝对定位覆盖层，实际被定位到页面顶部，已改为正常文档流中的“打勾替换心形”布局；模拟器的 `complete` 会过早触发，因此增加至少 900ms 留屏。最终通过微信开发者工具 `2.02.2611301 RC` 模拟器与 `miniprogram-automator@0.13.0` 实测：加载转圈、空状态盒子、收藏成功打勾、个人中心星星均实际绘制，组件实例 `_ani` 创建成功，控制台无 Lottie error；收藏完成事件后自动恢复。收藏与个人中心用本地页面数据模拟展示，未调用收藏接口、未修改生产数据。
- 体积影响：主包 1463.2 KiB / 2048 KiB（较 2026-12-16 白天基线 1239.3 KiB 约 +224 KiB，主要是引擎 205KB），仍在预算内。
- PASS：`npm test` 全绿（exit 0，41/163/127/58/92 五组 fail 均为 0，共 481 项），`check:miniprogram` 通过（30 页面/3 分包 5 页面/5 Tab）；`test/lottie-player.test.js`（5 项）挂入 `test:pages`，并覆盖静态 require、禁止二级嵌套 canvas、收藏至少 900ms 留屏与禁止绝对定位覆盖层。
- Git 同步：与用户交流群改动一并纳入小程序仓库 `main`。本轮重新运行 `npm test`，五组共 481 项通过，静态检查和主包源码预算通过。
- 未完成：真机验收（包括真实登录后的收藏接口操作、iOS/Android 帧率与多实例边界）仍未做；新增动效未上传微信开发版。
- 选型说明：animate.css WXSS 移植与「两个都接」方案经负责人确认未采用；卡片入场复用现有 `nk-content-in` 而非新增动画库。

### 2026-12-16 飞书内测群换为用户交流群（源码纳入 main）

- 负责人提供新群「NK study 用户交流群」的入群截图（南开大学飞书组织、二维码永久有效、仅限组织内部成员），要求替代原有内测群。
- 客户端改动：页面 `pages/beta-group` 重命名为 `pages/user-group`（标题「NK study 用户交流群」），文案从「内测同学圈/内测群」改为「用户交流群」，入群须知保留飞书群与组织限制说明；二维码换为新截图 `assets/home/user-group.png`（224,315 字节，SHA-256 `761acc9c…c1ae72f`，按原字节使用不重绘），删除旧 `beta-group.jpg`；首页第六张轮播卡与 aria-label 同步更名。`app.json`、README 与 `home-carousel`/`home-community` 测试断言同步更新，字节固定断言改为新文件哈希。
- 体积影响：主包当前 1239.3 KiB / 2048 KiB（分包后），比旧图约 +9KB，无压力。
- PASS：`npm test` 全绿（92/… 分组全过），`check:miniprogram` 通过（30 页面/3 分包 5 页面/5 Tab）。
- Git 同步：改动已提交并推送到小程序仓库 `main`。体验版上传与真机验收未做；网站后台若已有公告引用旧内测群二维码图（对象存储 `content/mp-announcements/20261204-fd8583843205.jpg`），需要另行在后台更新公告或上传新图。

### 2026-12-14 四项修复：课程页 setData、注销账号、下拉刷新、隐私授权兜底（2026-12-16 已提交并推送到分支 `fix/course-setdata-logout-pull-refresh`，未建 PR）

- 负责人请求（2026-12-14）：授权修改仓库做下面四项修复。分支、暂存、提交、推送和 PR 都由负责人自己处理，本轮只改工作区里的文件，改动保持未提交状态。
- 2026-12-16 负责人：「小程序源码上传git」。已从当时的 `feat/mp-announcements-subpackages` 新建分支 `fix/course-setdata-logout-pull-refresh`，提交并推送；建 PR、合并、上传体验版、提交审核仍由负责人决定。
- **① 课程页不再把两遍全量课程塞进 setData**（`miniprogram/pages/courses/index.js`，模板没有改）
  - 原状：`loadCourses` 先 `setData({ allCourses, … })`，紧接着 `applyFilters` 又 `setData({ filteredCourses, courses, … })`，两次各带一遍全量；模板只渲染 `courses`。
  - 改动：`allCourses`、`filteredCourses` 从页面数据里拿掉，改放在页面实例上（`this._allCourses`、`this._filteredCourses`，与本页原有的 `_filterViewportWidth` 同一种做法），逻辑层照常读。`courses` 只带 `course-card` 实际读取的 10 个字段：`id`、`name`、`term`、`assessment`、`tags`、`group`、`category_name`、`resource_count`、`review_count`、`view_count`（可选的 `view_count` 缺失时不写入，不把 `undefined` 交给 `setData`）。简介、正文、教师、评分等字段不再进入渲染层。「显示更多课程」仍是整包重设 `courses`，没有改成按路径追加。
- **② 注销账号**（`miniprogram/pages/profile/index.js`、`miniprogram/services/public-api.js`）
  - 原状：只要请求成功就提示「已注销」。负责人说明：服务端在「账号已停用、资料清理还在进行」时返回的是排队状态（`pending: true`、`deleted: false`，HTTP 202）。映射函数原本已经带出 `note`，丢掉的是 `pending`（与「两个都丢了」的描述略有出入）。**这个响应形态来自负责人的描述，本机没有核对网站仓库的契约或实现。**
  - `utils/request.js` 把所有 2xx 且 `code === 0` 的响应都当作成功，202 不会被当成失败（已加回归测试）。
  - 改动：`deleteMyAccount()` 的返回值补上 `pending`。「我的」页区分两种结果：真正删除完成仍提示「已注销」；排队时改为弹窗，标题「账号已停用，部分资料仍在清理中」，正文显示服务端的 `note`（其中有「请勿重复提交」），服务端没给 `note` 时显示「部分资料仍在清理中，请勿重复提交。」。
  - 注销成功后（两种结果同样处理），在清除登录状态之前先取出用户编号，清掉两个按用户编号存的本机数据：评价/反馈草稿（`nkustudy_form_drafts_v1_user_<编号>`，键名取自 `utils/form-draft.js`）和指南助手对话历史（`nkustudy_guide_assistant_v2:user-<编号>`）。**不清**浏览记录、学习信息、搜索历史、地图收藏（它们本来就不按账号存）；其他账号的草稿与历史、游客草稿（`…_guest`）、开发模拟会话（`…:mock`）都不动；注销失败或取消确认时什么都不清。
  - 指南助手的键名规则在分包里（`packages/guide-assistant/features/guide-assistant/storage.js`），主包不能 `require` 分包文件，所以「我的」页按同一规则自己拼键名。`test/profile-account.test.js` 里有测试同时加载两边的模块核对键名一致，哪一边改了规则都会报错。
  - `services/auth.js` 里还有一个同样转调 `publicApi.deleteMyAccount()` 的 `deleteAccount`，全仓库没有任何地方引用它，没有动。
- **③ 下拉刷新**（`pages/home`、`pages/courses`、`pages/reviews-tab`、`pages/feedback` 的 `index.json`）
  - 原状：四个页面的 js 都写了 `onPullDownRefresh`，页面 json 没开 `enablePullDownRefresh`，所以永远不会触发。
  - 改动：四个 json 加上 `"enablePullDownRefresh": true`，js 没有改。四个处理函数都是 `加载函数().finally(() => wx.stopPullDownRefresh())`，加载函数内部自己捕获异常，首页那句同步调用的 `getVisitStats()` 也不会同步抛错，所以加载成功或失败都会停止刷新。
  - 新增一条全仓检查：js 里调用了 `stopPullDownRefresh` 的页面，json 必须开启下拉刷新（现有的 8 个页面都满足）。
- **④ 隐私授权的兜底**（`miniprogram/pages/profile/index.js`，模板没有改）
  - 选头像：`chooseavatar` 事件只带 `avatarUrl`，拿不到 `errCode`。原来拿不到图片路径就直接 `return`；现在提示「未选择头像。若无法选择，请先同意隐私保护指引后重试」，只有事件里明确写了取消（`errMsg` 含 `cancel`）才不提示，不按系统错误处理。
  - 手机号：没有 `code` 时按 `errMsg` 分支——含 `privacy` 的提示「请先同意隐私保护指引后再验证手机号」，其余保留「未获取到授权，请重试」。
  - 头像按钮没有另加失败事件：官方类型定义（`wechat-miniprogram/api-typings` 的 `lib.wx.event.d.ts`）里按钮的 `error` 事件只对 `open-type=launchApp` 有效，`open-type="chooseAvatar"` 只有 `bindchooseavatar` 一个回调，兜底提示就放在这个回调里。
- 测试（新增 16 项，写法与现有测试一致）：
  - `test/courses-multiselect.test.js` 新增 1 项：用记录每次写入键名的假 `setData`，断言 `allCourses`、`filteredCourses` 不再经过 `setData`、也不在页面数据里；`courses` 的每张卡片只有那 10 个字段；整个过程 `setData` 的总量小于一份全量课程（改动前仅前两项就是两份全量）。原有测试没有改动。
  - `test/public-api-contract.test.js` 新增 1 项、`test/request-auth.test.js` 新增 1 项：映射带出 `pending` 与 `note`；HTTP 202 经真实请求层被当作成功，不清登录态。
  - 新增 `test/profile-account.test.js`（8 项，已并入 `test:pages`）：注销完成、排队、排队但没有 `note`、失败、取消确认五种流程；本机清理的键、范围和先后顺序；手机号的隐私分支。
  - 新增 `test/pull-down-refresh.test.js`（5 项，已并入 `test:pages`）：四个页面的 json 开关；加载期间不停止、加载结束（成功或失败）停止一次；全仓一致性检查。
  - `test/profile-avatar.test.js`：原来「拿不到图片路径时静默返回、不出现任何提示」的那条用例，改为断言新的提示。这是本轮有意改变的行为。
  - 另外做了一次变异检查（脚本放在仓库外：逐个临时把修复改回去、跑对应测试、再按字节恢复并校验）：9 处变异全部被新测试抓住。
- 验证（PASS，均为本地）：改动前 `npm test` 476/476；改动后 `npm test` 492/492（contract 43、pages 172、search-guide 127、content 58、learning-compass 92），退出码 0。`check:miniprogram` 通过（主包 30 个页面，3 个分包共 5 个页面，5 个 Tab；主包源码 1226.4 → 1229.9 KiB / 2048 KiB）。
- `git diff --check`：退出码 2，标记 18 行「trailing whitespace」，全部只是行尾的 `\r`。`pages/courses/index.json` 整份是 CRLF，`package.json` 和 `test/public-api-contract.test.js` 本来就是混合换行；被改动的行保留了原有的 CRLF，没有改成 LF。加上 `cr-at-eol` 再查（`git -c core.whitespace=blank-at-eol,blank-at-eof,space-before-tab,cr-at-eol diff --check`）退出码 0，只查其余 LF 文件时默认规则也是 0；逐字节核对没有真正的行尾空格。其余改动文件保持 LF，没有引入混合换行或 BOM。
- 未运行（SKIP）：微信开发者工具、真机、体验版、生产环境。`python scripts/check-wxml.py` 没有跑，因为本轮没有改 WXML。
- 本机没有核对的一件事：隐私相关失败时 `errMsg` 的实际文案。开放文档的正文是前端渲染的，静态方式取不到，只查到官方类型定义确认 `getPhoneNumber` 的回调带 `errMsg`，所以按「含 `privacy`」匹配，需要在开发者工具或真机确认。
  - 服务端排队响应的形态已于 2026-12-14 对照网站服务端的 `server/account-deletion-service.mjs` 核对：排队时返回 `deleted: false`、`pending: true` 并带 `note`（含「请勿重复提交」），路由回 HTTP 202；删除完成是 `deleted: true`、HTTP 200。和小程序这里的读法一致。
- 网站侧同日的相关改动（对小程序的影响已核对）：网站的 `/api/v1` 写请求开始核对浏览器来源，并要求带请求体的写请求用 `application/json`（头像上传除外）。小程序的请求层（`utils/request.js`）一直发 `application/json`、不带 `Origin` / `Sec-Fetch-Site`，不受影响。以后如果新增「不带 content-type 且带请求体」的 POST，会被网站回 415。
- 文档影响：`docs/API.md` 补了一段——`POST /me/delete-account` 的两种结果（200 已删除 / 202 排队中）。路由和成功响应本身没有变化，只是客户端开始读取 `pending`。README 里的测试数字是 2026-12-06 的快照，没有动。
- 需要负责人决定：
  - `git diff --check` 对 CRLF 行的提示：保持现状，或统一这三个文件的换行，或加 `.gitattributes` / 本地 `core.whitespace=cr-at-eol`。
  - 手机号失败里如果 `errMsg` 是「隐私指引里没有声明这个接口」这一类开发者配置问题（例如 `api scope is not declared in the privacy agreement`），现在同样提示「请先同意隐私保护指引」，用户照做也解决不了；要不要单独给「请联系维护者」一类的提示。
  - 排队状态下同样清掉了本机草稿、指南助手历史和登录态（与「已注销」同样处理）。如果希望排队时保留，需要改。
  - 首页下拉时会先进入加载态（原有的处理函数调用的是非静默的 `loadHome()`，内容会短暂隐藏），以前因为从不触发所以看不到；要不要改成静默刷新。
  - 评价 Tab（`pages/reviews-tab`）也有同样的写法：`allGroups`、`filteredGroups` 放在页面数据里。不在本次范围，没有动。
  - 随包版本原是 2.4.7，2026-12-19 上传开发版本时升为 2.4.8；PR、合并由负责人处理（提交和推送已于 2026-12-16 完成）。
- 还差：微信开发者工具和真机验收（步骤见下）；PR、合并、设为体验版、提交审核由负责人决定（2026-12-19：已按负责人的决定上传开发版本 `2.4.8`，见上面一节）。提交和推送已在 2026-12-16 完成（分支 `fix/course-setdata-logout-pull-refresh`，以 `main` 为起点，另带一个只改协作记录的提交）。
- 最省事的验收（微信开发者工具）：
  - 课程页：「资料」Tab 进入，列表正常；改一个类别或标签、「显示更多课程」、点进任意课程都正常。在「调试器 → AppData」里看当前页面的数据：没有 `allCourses`、`filteredCourses`，`courses` 的每一项只有卡片用到的那几个字段。
  - 下拉刷新：首页、资料、评价、问题反馈四页各下拉一次，出现刷新动画并在加载结束后收起。把调试器的网络设成离线再下拉，动画也要收起，并显示错误提示。
  - 隐私兜底：需要一个没有同意过隐私保护指引的环境（清除小程序的授权数据，或换一台没授权的手机）。登录后点手机号的「去验证」，在隐私弹窗里选拒绝，预期提示「请先同意隐私保护指引后再验证手机号」；再点头像，在弹窗里选拒绝，预期提示「未选择头像。若无法选择，请先同意隐私保护指引后重试」；同意指引后两者都恢复正常。拒绝时顺便看 Console 里事件的 `errMsg`，确认文案里确实含 `privacy`。
  - 注销：会真实注销一个账号，请用测试账号。先在「意见反馈」留一份不提交的草稿、在指南助手里问一句，再「我的 → 注销账号 → 确认注销」，预期提示「已注销」并回到未登录；之后该账号的草稿和对话历史不再出现，浏览记录、学习信息、搜索历史、地图收藏还在。排队的弹窗只有服务端真的返回排队状态时才会出现。

### 2026-12-11 下午：PR #62 已合并进 main（squash，合并提交 `8cdf9a0`）

- 负责人 2026-12-11 下午对「PR #62 还没合并，等你在 GitHub 上点」回复「允许你点」。
- 合并前读回：open、没有冲突、不要求评审、CI「All checks have passed」（1 successful）；仓库只开放 squash 合并。
- 用负责人已登录的浏览器执行：先点「Squash and merge」，读回确认框（只有「Confirm squash and merge」「Cancel」，没有勾选项），再点「Confirm squash and merge」。
- 合并后读回：PR 状态 merged；GitHub 接口确认 `merged_at` 2026-12-11T05:56:47Z（北京时间 13:56），合并提交 `8cdf9a0`，PR 的 head 是 `68beb3d`。`origin/main` 现在是 `8cdf9a0`，标题「主页底部的协作者名单改为读网站后台；随包版本 2.4.7 (#62)」。
- 说明：GitHub 自动生成的合并说明正文里列了这个分支相对 `main` 的一长串旧提交（因为 `main` 之前只收 squash 合并）。合并进去的内容就是 `main` 与分支之间的差异，即本轮的改动（协作者名单改为读接口、随包版本 2.4.7、文档）。
- 分支 `feat/mp-announcements-subpackages` 还在，没有删除（删分支不在这次授权里）。分支与 `main` 之后会再次分叉（`main` 多了一个 squash 提交），下次建 PR 前照例先把 `origin/main` 合进分支。
- 还差：审核通过后在公众平台点「发布」；发布后在真机上看主页底部的名单与网站后台是否一致。

### 2026-12-11 中午：开发版本 2.4.7 已提交审核（审核中）

- 负责人 2026-12-11 中午回复「微信已登录」后，接着做上一节没做完的两步。
- **体验版**：打开「版本管理」时 `2.4.7` 的开发版本卡片上已经显示「体验版」——负责人已经设过，这一步不需要再做。
- **提交审核（已办）**：2026-12-11 12:24:47 提交。用 `work/staging/mp-wx-submit-review-247.py prepare` → `final`（复用 12-09 的流程，只换版本号与描述文件）。
  - 表单里的版本描述：「主页底部的「协作者」名单改为从网站后台读取，名单内容与之前一致；以后更新名单不再需要发版」。
  - 「测试账号：无需登录账号即可使用」「仅在企业微信中运行：否」「采集用户隐私」三项是平台记住的上次提交时的选择，没有改动。
  - 提交前照例有三个提示框（审核规则须知、审核期间平台会对服务端做安全测试、地理位置接口提示），都已逐个确认。
- **读回**（另开一个标签页进入「版本管理」确认）：线上版本 `2.4.6`（2026-12-09 11:06:22 发布）；审核版本 `2.4.7`「审核中」，提交审核时间 2026-12-11 12:24:47，平台说明预计 1–7 天。
- 小插曲：提交成功后页面显示「已提交审核 / 确定」，脚本点「确定」时页面正好在跳转，那一次求值超时；没有重复提交——重新打开「版本管理」读回，只有这一条审核记录。
- PR #62：open、可合并、CI 通过，等负责人合并。PR 的分支上后来多了一个只改文档的提交（上一节的协作记录），CI 会重跑。
- 还差：负责人合并 PR #62；审核通过后在公众平台点「发布」；发布后在真机上看主页底部的名单与网站后台是否一致。

### 2026-12-11 上午：PR #62 已建（未合并）；设体验版与提交审核等公众平台重新登录

- 负责人 2026-12-11 上午对「设为体验版、提交审核、建 PR」三件事回复「给予授权」。
- **建 PR（已办）**：
  - 建之前先把 `origin/main`（`c7fefe8`，PR #61 的 squash 合并）合进分支，合并提交 `f1b911f`。三个文件有冲突：`miniprogram/pages/profile/index.js` 与 `test/page-state.test.js` 只是随包版本号一处不同（分支 `2.4.7`、`main` `2.4.6`），`docs/COLLABORATION_PLAN.md` 是记录的新旧之别，都按分支版本解决。
  - 合并后的树与合并前的分支 HEAD（`3015b55`，即已上传 2.4.7 的那个提交）完全一致（`git diff --cached 3015b55` 为空），源码没有变；`git merge-tree --write-tree origin/main HEAD` 不再有冲突。分支已推送。
  - PR #62：`main...feat/mp-announcements-subpackages`，标题「主页底部的协作者名单改为读网站后台；随包版本 2.4.7」，用负责人已登录的浏览器创建；创建后读回：open、没有冲突、CI「All checks have passed」。**没有合并**（合并不在这次授权里），等负责人在 GitHub 上合并。
- **设体验版、提交审核（BLOCKED，没做）**：打开 `https://mp.weixin.qq.com/` 是扫码登录页，公众平台的登录已过期。脚本开的后台标签页已经关闭，没有做任何操作。等负责人在浏览器里登录公众平台后继续；到时把 `work/staging/mp-wx-submit-review.py` 里的版本号与描述文件换成 2.4.7 再跑。
- 验证：这一轮没有改小程序源码，没有重跑 `npm test`；依据是合并后的树与已通过 476/476 的 `3015b55` 完全一致。
- 还差：负责人合并 PR #62；公众平台重新登录后设体验版、提交审核；审核通过后点「发布」；在真机（体验版）上看主页底部的名单。

### 2026-12-10 主页底部的协作者名单改为读网站后台（小程序侧已提交并推送、未上传；网站侧已发主站，名单已存入）

- 负责人请求（2026-12-10）：「小程序主页底部有小程序开发者名单，改成在网页端可以外部改而不是硬编码」。
- 原状：主页最底部的「协作者」区块（标题、一句「感谢共同参与建设」和 8 行名字、身份、账号）是 `pages/home/index.js` 的 `data.collaborators` 里写死的，改一个人就要发一版小程序。
- 改动（已按负责人授权提交并推送分支 `feat/mp-announcements-subpackages`；随包版本 `2.4.7`，开发版本已上传，未提交审核）：
  - `miniprogram/services/public-api.js`：`getMpCollaborators()` 读 `GET /mp/collaborators`；`mapMpCollaborators()` 只保留 `id`、`name`、`identity`、`account`，名称为空的项不显示；reference 环境返回空名单、不联网。
  - 新增 `miniprogram/features/home-collaborators.js`：把接口数据整理成首页那一块要显示的样子（`title` 留空用「协作者」、`subtitle` 留空不占位、最多 50 位、缺 id 时按顺序补），请求失败时退回本机缓存（`nkustudy_mp_collaborators_v1`），从不抛错；接口返回空名单时清掉缓存。
  - `miniprogram/pages/home/index.js`：去掉写死的名单；`onLoad`、回到首页、下拉刷新时单独请求名单，拿不到不影响首页其他内容，页面卸载后不再写入。
  - `miniprogram/pages/home/index.wxml`：区块改为有名单才显示（`wx:if="{{collaborators.length}}"`），标题和说明取接口数据。
  - 测试：新增 `test/home-collaborators.test.js` 7 项（接口适配、请求失败原样抛错、reference 环境不联网、整理与兜底、缓存与退回、首页加载与并发去重）；`test/home-carousel.test.js`、`test/search-page.test.js` 里原先断言写死名单的用例改为「名单不写在小程序代码里」；`package.json` 的 `test:pages` 加上新测试文件（字节级补丁，行尾没有变）。
  - `docs/API.md`：登记 `/mp/collaborators` 与发布顺序（同样是字节级补丁）。
- 验证（PASS）：
  - 本地：`npm test` 476/476（原 469 项加新增 7 项）；`npm run release:check` 通过（静态检查、主包源码 1226.4 KiB / 2048 KiB、对生产 `/api/v1/home` 的只读预检）。
  - 对测试站：用小程序自己的接口适配与加载代码（`services/public-api.js`、`features/home-collaborators.js`）读测试站的 `GET /api/v1/mp/collaborators`，读到网站后台保存的 8 位名单，字段、标题、说明与本页原先写死的一致；模拟请求失败时退回刚写入的缓存。
  - 网站侧（测试站 `staging-20261210-810d6d2`）：用独立临时配置的无头浏览器在后台走了一遍「填名单 → 保存 → 公开接口读到 → 没有名称的行被拦住 → 重新加载 → 清空 → 存入现有名单」，19 项通过。
- 未验证（SKIP）：开发者工具、真机、体验版——小程序运行时只连生产域名，测试站上线不了；要等主站上线接口后再在体验版上看。
- 与网站侧的关系：网站仓库功能分支 `cc55d9a`、`810d6d2`——数据模型、后台接口 `GET/POST /admin-api/mp-collaborators`、公开接口 `GET /api/v1/mp/collaborators`，后台入口在「内容管理 → 小程序公告」页签下方的「主页底部的协作者名单」（每行一位「名称 | 身份 | 账号」，保存不重建网站，约 1 分钟生效）。全量测试 1078/1078、类型检查 0 错误。**已发到主站**：网站仓库第九次发版 `c3d5d95`（发版分支上全量测试 1024/1024），12-10 21:56 切换。
- 主站上线后的核对：先用小程序自己的读取代码读主站的接口，得到空名单（预期）；名单存入后再读，得到 8 位，标题、说明与本页原先写死的一致。
- 发布顺序（已按此执行）：① 主站上线网站侧；② 把名单存进主站后台——负责人授权「原样」，由维护方经后台接口存入，内容取测试站上已核对过的那份名单（`work/staging/mp-collaborators-seed.py`，名单不经聊天、不落本地文件）；③ 小程序侧提交并推送。小程序新版本还没有上传——**上传前主站必须已有名单**，否则新版本主页底部没有「协作者」这一块（旧版本不受影响）。
- 上传（2026-12-11 凌晨，负责人授权「上传」）：随包版本号 2.4.6 → 2.4.7（`miniprogram/pages/profile/index.js` 与 `test/page-state.test.js` 的断言，字节级补丁、行尾没变）；`npm run release:check` 通过（476/476、静态检查、主包源码 1226.4 KiB / 2048 KiB、对生产 `/api/v1/home` 的只读预检）；用开发者工具命令行上传开发版本 `2.4.7`：总计 1,765,637 字节，主包 1,159,850、campus-map 390,201、guide-assistant 121,004、pages/guide-detail 94,582（开发者工具口径）。上传的是开发版本，没有设为体验版，也没有提交审核。
- 下一步：把 `2.4.7` 设为体验版，在真机上看主页底部的名单与网站后台是否一致；提交审核并发布（`2.4.6` 的审核状态以公众平台为准）。分支上 `ec878a6` 之后的改动还没有合回 `main`，建 PR、合并、提交审核都要负责人授权。

### 2026-12-09 写评价页把课程名显示成 URL 编码；搜索页同类问题（开发版本 2.4.6 已合回 `main` 并提交审核，等审核通过与发布）

- 负责人请求（2026-12-08）：「小程序端：部分课程在评价页面是 URL 编码导致无法正确识别」，以「网球初级」为例。12-09 授权：「提交」「上传新的开发版本并提交审核」「搜索页一起改」，并问能否直接进主分支。
- 原因：从一门课的评价页点「写评价」时，`pages/course-reviews/index.js` 用 `encodeURIComponent(courseTitle)` 把课程名传给写评价页；`pages/write-review/index.js` 的 `onLoad` 直接使用 `options.course_title`，没有解码。参数到页面时可能仍是编码的（反馈页、指南 AI 问答页、指南目录页都自己做了解码，写评价页漏了）。于是「评价课程」一栏显示 `%E7%BD%91…`，按课程名匹配已有评价老师的比较也不成立。只有不在课程库里的课走这条路（在课程库里的课传的是课程编号），所以是「部分课程」。服务器返回的课程名是原文（已用公开接口核对），网站侧没有问题。这段代码自 `690b9fa`（2026-08-29）起就是这样，不是最近引入的。
- 改动（提交 `1b0cf20`，随包版本升为 `2.4.6`）：
  - `miniprogram/pages/write-review/index.js`：新增 `decodePageOption`，`course_title`、`course_id` 先经它处理——看起来还是编码（含 `%XX`）就解码一次，解不出来或本来没编码的原样使用。
  - `miniprogram/pages/search/index.js`：关键词参数 `q` 同样处理（应用内目前没有带关键词跳到这一页的入口，只有外部链接会带，属于同类隐患；指南搜索页 `features/learning-compass/catalog-page.js` 原本就解码）。
  - `miniprogram/pages/profile/index.js`：随包版本 `2.4.6`；`test/page-state.test.js` 的断言同步。
  - 测试：`test/write-review-entry.test.js` 新增 2 项（编码的课程名被还原、显示为课程名并匹配到已有评价的老师、提交的是原文；已解码或只含百分号的不动）；`test/search-page.test.js` 新增 1 项。
- 验证（PASS，均为本地）：`npm test` 469/469；`npm run release:check` 通过（含对生产 `/api/v1/home` 的只读预检）；`check:miniprogram` 通过，主包源码 1222.6 KiB / 2048 KiB。
- 未验证（SKIP）：开发者工具里的人工检查没有做。验收（PASS，负责人 12-09 上午回复「已验收」，当时 `2.4.6` 已设为体验版）：打开「网球初级」这类不在课程库里的课的评价页 → 点「写评价」→「评价课程」应显示「网球初级」，老师一栏能点到已有评价的老师。
- Git 与发布：
  - 提交前先合并 `origin/main`（`b73f17a`）：只有 `docs/COLLABORATION_PLAN.md` 一处冲突——`main` 上是合并前的记录，分支上是补了 PR #60 合并结果的记录，按分支版本解决。
  - 修复提交 `1b0cf20` 已推送到 `feat/mp-announcements-subpackages`。
  - **不能直接进 `main`**：GitHub 的分支信息显示 `main` 受保护（`protected: true`），需要 PR。负责人 12-09 上午在 Edge 上点「允许」后，用负责人已登录的浏览器创建 PR #61（`main...feat/mp-announcements-subpackages`，相对 `main` 只有本轮的 7 个文件），CI 通过后用 squash 合并进 `main`（合并提交 `c7fefe8`；`main` 上的 CI 也通过）。合并提交的标题是 PR 标题，正文沿用了 GitHub 默认生成的提交列表。
  - 上传（2026-12-09 00:40 前后）：`release:check` 通过后，用开发者工具命令行上传开发版本 `2.4.6`（提交 `1b0cf20`）：总计 1,763,065 字节，主包 1,157,278、campus-map 390,201、guide-assistant 121,004、pages/guide-detail 94,582（开发者工具口径）。上传的是开发版本；之后负责人把它设为体验版做了验收。
  - 提交审核（2026-12-09 10:49:45；公众平台「版本管理」页显示审核版本 `2.4.6`「审核中」，平台说明预计 1–7 天）：表单里的版本描述写的是这两处修复；「测试账号：无需登录账号即可使用」「仅在企业微信中运行：否」「采集用户隐私」三项是平台记住的上次提交时的选择，没有改动。提交前平台有三个提示框：确认提交的不是测试版或 Demo；审核期间平台会对小程序服务端做安全测试（模拟普通用户向后台发请求）；地理位置接口没有在 `app.json` 里声明且账号暂无权限，勾选协议后才能继续，该版本无法使用这些接口。第三项不影响功能：代码里只用到 `wx.openLocation`（校园地图分包的「在地图中打开」），不在受限的定位接口之列，而且这部分代码与线上 `2.4.5` 相同。
  - 自动化提审的两点记录：① 最后一个提示框的「继续提交」是用 `window.open` 打开表单页，脚本触发的点击不算用户手势，新窗口被浏览器拦截，流程会悄悄中断、没有任何提示；改为取页面自己生成的地址在同一个标签页里打开。② 后台标签页隐藏较久后会被浏览器冻结（实测定时器与网络回调都不再执行），表单的提交会停在第一个请求上；整套流程要在一个新开的标签页里一次做完。
- 相关（网站侧）：同一份报告里「网页上已有评价的课在写评价时被提示从下拉列表选择」是网站侧的回归，已于 2026-12-09 发版修复（网站仓库第六次发版 `40c1853`）。负责人另外问到的「小程序提交的新评价没有通知」也在网站侧查清并修好（网站仓库 `a3f38d9`，已于 12-09 上午发到主站，网站第七次发版 `60e26e6`）。
- 下一步：等平台审核；通过后由负责人在公众平台点「发布」（线上版本现在是 `2.4.5`，2026-12-06 14:15 发布）。发布后可以在真机上再看一眼「网球初级」的写评价页。

### 2026-12-06 指南详情页没有注册、网页登录确认页失效；仓库清理与文档整理（开发版本 2.4.5 已上传，未提交审核）

- 负责人请求：整理各 GitHub 仓库的文档与说明，检查无用或弃用的代码、文件（重点是小程序仓库），允许新的提交与推送。
- 发现一（线上缺陷）：合并 `origin/main`（`dbd2733`，2026-12-05）时 `miniprogram/app.json` 里保留了两个 `subPackages` 键。JSON 解析只认最后一个，`pages/guide-detail` 因此没有注册：指南列表、搜索结果、生存手册章节都跳不到指南详情页，详情页自己的分享路径也打不开。证据：解析后的注册页面列表里没有 `pages/guide-detail/index`；`2.4.4` 的上传记录只有 campus-map、guide-assistant 两个分包。影响范围：从 `2.4.3` 起由本分支上传的版本，以及 GitHub `main`（`f96e80c`，PR #59 的合并结果）。此前没有任何检查能发现，因为静态检查和测试都先做 JSON 解析。
- 发现二（线上缺陷）：`miniprogram/pages/login-confirm/index.js` 从 `services/auth` 取 `authSession`，该模块不导出这个名字，页面 `onLoad` 即抛异常；`ensureLogin` 调用 `loginWechat` 后没有 `saveSession`。网页扫码登录确认自 `714cff2`（2026-09-27）起不可用。同一根因的第三个表现：`services/public-api.js` 的 `mapUser` 与 `utils/auth-session.js` 的 `normalizeUser` 都没有保留 `phone_verified`，「我的」页验证成功后下次刷新又退回「去验证」。网站合规记录（网站仓库 `docs/compliance/S1_IDENTITY_REVIEW.md`）写明小程序要补上这个字段，但小程序仓库里从未落地。
- 改动（随包版本升为 `2.4.5`，提交 `4946237`、`3912f9e`）：
  - `miniprogram/app.json`：合并为一个 `subPackages`（`pages/guide-detail`、`packages/campus-map`、`packages/guide-assistant`），`pages/guide-detail` 加入「指南」Tab 的 Wi-Fi 预下载。
  - `scripts/check-miniprogram.js`：新增三项检查——`app.json` 顶层键不得重复；写死的跳转路径必须是注册过的页面（排除出打包的目录不参与）；分包页面路由不算跨分包的文件引用。把新检查放到修复前的代码上运行，会报出重复键和三处跳到未注册的页面。
  - `miniprogram/pages/login-confirm/index.js`、`index.wxml`：改用 `utils/auth-session`；当页登录后 `saveSession`；手机号验证状态以 `GET /me` 为准，只在网站明确返回未验证时提示（新增 `phoneChecked`）。
  - `miniprogram/services/public-api.js`、`miniprogram/utils/auth-session.js`：用户信息保留 `phone_verified`（只认布尔值，手机号本身仍不落本机）。契约见 `docs/API.md`「微信登录与个人数据」。
  - 测试：`test/subpackages.test.js`（按三个分包更新断言，新增 2 项）、新增 `test/login-confirm.test.js`（6 项，并入 `test:pages`）、`test/auth-session.test.js` 与 `test/public-api-contract.test.js`（补 `phone_verified` 断言）、`test/page-state.test.js`（随包版本 `2.4.5`）。
- 清理（提交 `c87266a`；逐个核对引用后删除，均可从 Git 历史取回）：`miniprogram/assets/home/hinku-preview-release.jpg`（54KB，没有任何引用却一直打进主包）；`scripts/verify-pages.js`（依赖未声明的 `miniprogram-automator`，专项检查的弹窗已在 #50 移除，无法运行）；`project.config.json` 的 `packOptions.ignore` 删掉 8 条指向不存在路径的条目。
- 文档：`README.md` 更新到 2026-12-06（当前源码状态、分包与包体数字、文档入口、修正 `SOURCE.md` 链接）；新增 `docs/README.md` 文档索引；本文件修正两处 `SOURCE.md` 链接，并去掉指向从未入库文件的链接；`docs/API.md` 补 `phone_verified`。
- 结果：`npm test` 469 项全部通过（contract 41、pages 152、search-guide 126、content 58、learning-compass 92）；`check:miniprogram` 通过（主包 30 个页面，3 个分包共 5 个页面；主包源码 1221.4 KiB，`pages/guide-detail` 101.1 KiB，`packages/campus-map` 451.9 KiB，`packages/guide-assistant` 147.0 KiB）；WXML 检查 46 文件 0 错误。
- 未验证（SKIP）：开发者工具、真机、体验版。需要负责人在开发者工具或真机确认：①「指南」Tab 进入任意指南与生存手册章节；② 搜索结果进入指南详情；③「我的」页验证手机号后重新进入仍显示已验证；④ 网页扫码登录确认（需要网站上的登录码）。
- 提交与推送：按负责人授权（“允许新推送”），代码与文档提交到分支 `feat/mp-announcements-subpackages`（`4946237`、`3912f9e`、`c87266a`、`6c849af`）并推送。
- 负责人决定（2026-12-06 上午，原话：“上传新版小程序，pr合并，删，移除”）与执行：
  - **上传**：`release:check` 通过（466 项、静态检查、生产 `/api/v1/home` 只读预检）后，用开发者工具命令行上传开发版本 `2.4.5`（提交 `6c849af`）：总计 1,762,820 字节，主包 1,157,033、campus-map 390,201、guide-assistant 121,004、**pages/guide-detail 94,582**（开发者工具口径）。编译器把指南详情列为第四个包，是它在微信里已经注册的直接证据（`2.4.4` 的回执只有主包和两个分包）。上传的是开发版本，没有设为体验版，也没有提交审核。
  - **删**（`8fbdd70`）：`miniprogram/pages/submit-resource/`、`pages/submission-status/`（共 8 个文件）与 `miniprogram/assets/branding/launch-logo.png`；`packOptions.ignore` 清空。删掉 3 项只针对原生投稿页的测试，另一项改用搜索页；`test/page-state.test.js` 改为断言两个目录已不存在。`docs/API.md`、`docs/mp-visit-reporting.md` 同步（`/mp/submit-resource` 不再上报）。这些文件本来就不在包里，不影响已上传的 `2.4.5`；需要时从 Git 历史取回。
  - **移出**（`d977138`）：`docs/assets/video/nkustudy-promo-v2.mp4`（48MB）与封面图、`web/campus-map/reference/` 里两张无引用的图书馆参考图。原文件先复制到仓库外的 `work/archive/NKU-study-wxapp-20261206/`（逐个核对 SHA-256 相同），再从仓库删除；README 的「宣传片」一节随之去掉。移出不影响 Git 历史里的副本，克隆体积不变。没有动的小件：`reports/`（2MB）、`图片和附件/`（4.6MB，多份文档当作截图引用）、`Documents/材料审查报告.md`（418KB）——都有文档引用，要移的话再说一声。
  - **合回 `main`**：`origin/main` 唯一多出的提交是 PR #59 的压缩合并，内容与分支上的 `dbd2733` 完全相同（两个树逐字节一致），所以先保留分支现状记了一笔合并（`4758261`，树没有变化），再建立 PR #60 合回 `main`（压缩合并，与此前各次相同）。PR #60 的 CI（`test`）通过后，于 2026-12-06 中午合并：`main` 现在是 `ccc9a42`（PR #60，17 个提交、46 个文件），带上两处修复、清理与文档；GitHub 首页的 README 也随之是 12-06 的版本。维护方本地的 `main` 已快进到同一提交；分支 `feat/mp-announcements-subpackages` 保留（与 PR #59 之后相同），上面的提交号仍可查到。
  - 之后的结果：`npm test` 466 项通过（contract 41、pages 149、search-guide 126、content 58、learning-compass 92）；`check:miniprogram` 通过，主包源码仍是 1221.4 KiB，已排除 0 KiB。
- 仍未验证（SKIP）：开发者工具里的人工检查、真机、体验版；把 `2.4.5` 设为体验版、提交审核与发布由负责人决定。本地分支 `feat/syh-course-api`、`feat/syh-ui-v2` 已并入 `origin/main`，可以删除；其余本地分支是否保留由负责人判断。

### 2026-12-05（晚）被校园网限制拦截时的弹窗与网络检测页（开发版本 2.4.4）

- 负责人反馈三个问题（附真机截图）：弹窗下半段的说明是写死的，希望标题和正文都能在网站后台改，以后有新情况也能自己说明；非校园网时点「确定」会反复弹出，只能按返回；希望加一个网络检测页，入口放在「我的」下面，弹窗里再加一个按钮。负责人决定小程序的验证由本人进行。
- 改动（随包版本升为 `2.4.4`）：
  - 弹窗：`utils/resource-download.js` 在 `403 CAMPUS_NETWORK_REQUIRED` 时通过页面的 `options.networkAccess` 取 `GET /network/access`，标题与正文只显示网站配置的 `title` 与 `message`，不再追加写死的说明；检测接口失败时用 403 响应里的正文和默认标题「仅校园网可以下载」。按钮改为「网络检测」（进入检测页）与「取消」，弹窗不再触发重试。
  - 服务：`services/public-api.js` 新增 `getNetworkAccess()`；资料详情页把它交给下载工具。
  - 新页面 `pages/network/index`（已注册，未被排除打包）：显示出口 IP、是否校园网、下载限制是否开启，开启时原样显示后台配置的标题与正文；有「重新检测」「复制结果」，回到本页时自动重新检测。入口是「我的」菜单的第一行和弹窗的「网络检测」按钮。
  - 测试：`test/resource-actions.test.js`（重写被拦截的用例，新增兜底与页面接线两项）、新增 `test/network-page.test.js`（5 项，已并入 `test:content`）、`test/public-api-contract.test.js`（新增 1 项）、`test/page-state.test.js`（随包版本改为 `2.4.4`）。契约见 `docs/API.md`「资源下载」。
- 结果：`npm test` 461 项全部通过（contract 41、pages 146、search-guide 124、content 58、learning-compass 92）；`check:miniprogram` 通过（主包 30 个页面，主包源码 1376.0 KiB）。
- 未验证（SKIP）：开发者工具与真机，由负责人验证。小程序只连主站，主站的下载限制处于关闭状态；被拦截的流程要主站开启限制、并且在校园网之外（或临时把当前出口段移出名单）才会出现。
- 网站侧：提示标题 `title` 是网站 2026-12-05 新增的配置（网站仓库提交 `dba9096`），已部署预览环境并核对往返；主站发版之前，这一项在主站后台看不到，小程序用默认标题。正文（`message`）在主站后台原来就能改。
- 提交与上传：负责人授权（“上传开发版和提交推送 允许”）后，改动已提交并推送到分支 `feat/mp-announcements-subpackages`（`main` 没动，没有建 PR）；开发版本 `2.4.4` 的上传记录见本节末尾。仍未做：真机验收，由负责人进行。
- 上传（2026-12-05 22:38）：`release:check` 通过（461 项、静态检查、生产 `/api/v1/home` 只读预检）后，用开发者工具命令行上传开发版本 `2.4.4`（提交 `045ba0d`）：总计 1,817,483 字节，主包 1,306,278、campus-map 390,201、guide-assistant 121,004（开发者工具口径）。上传的是开发版本，不是体验版，也没有提交审核；在公众平台把它选为体验版后才能在手机上验证。

### 2026-12-05 开发版本 2.4.3 已上传；验证中发现并修复首页公告被清空

- 负责人授权（“可以，进行上传吧，还是需要先验证一下”）。先按 `npm run release:check` 跑完整本地检查与只读生产预检，再用微信开发者工具的模拟器对主站接口做冒烟，然后在开发者工具里上传开发版本 `2.4.3`（上传包总计 1.7MB：主包 1.2MB、campus-map 381.1KB、guide-assistant 118.2KB，均为开发者工具口径）。**版本号的失误**：第一次上传取了 `package.json` 的 `0.1.2`（npm 包版本），与项目版本号不符——项目版本是 `pages/profile/index.js` 的随包版本 `2.4.3`（见 2026-11-24 一节：“不使用 npm 包版本或微信基础库版本”）；随即用同一个代码包按 `2.4.3` 重新上传。公众平台的开发版本列表里可能还留着 `0.1.2` 那一条，可以删除。这是“上传”，不是“设为体验版”或“提交审核”，后两步由负责人在公众平台操作（见本节末尾）。本节取代下一节末尾“开发者工具、真机、体验版上传均未验证”里的开发者工具与上传两项；真机一项以负责人的反馈为准，验收清单没有逐项勾选。
- 冒烟中发现并修复的缺陷（修复已提交为 `a578d33`：原提交 `fdacb4b` 只更正了提交说明里的版本号，内容不变；负责人授权提交与推送，分支已推送）：首页数据（`/home`）返回后会调用 `updateAnnouncement(home.announcement)`，把网站首页公告栏的一段文字当成小程序公告去解析，结果是空值；它比 `/mp/announcements` 晚返回时，已经加载好的小程序公告和弹窗一起消失（两个请求谁后返回是随机的，所以时有时无）。这与 `docs/API.md`“2026-12-04 起小程序不再读取 `/home` 的 `announcement`”不一致，是 2026-10-09 留下的旧代码，`origin/main` 上同样存在。修法：删掉这一行（`miniprogram/pages/home/index.js`），并在 `test/home-community.test.js` 增加回归测试（首页数据晚于公告返回时公告仍在、弹窗不被收起；反过来的次序也照常显示）。
- 验证（开发者工具模拟器、主站真实接口、自动化方式、未登录）：修复前首页公告为空；修复后公告为 1 条（「NKUStudy × HiNKU」，带弹出）且弹窗打开，再取一次首页数据后公告仍在。正常入口直接打开的分包页面（腾讯地图、三维校园、地图选择页、指南针 AI）都能打开，没有脚本报错。
- 旧路径转发页（拆分包前的四个页面路径，只给以前的分享卡片和收藏用）：当作入口页打开时，四个都能转到对应的分包页面。把转发页从首页压栈打开时，在开发者工具自动化模式下得到 `redirectTo:fail timeout`，之后任何跳转（包括跳主包页面、`reLaunch`）都超时——更像自动化模式的路由锁；应用里没有这种入口（正常入口直接打开分包页，`test/subpackages.test.js` 有保证）。曾试过把跳转挪到 `onReady`，没有改变结果，已撤回，转发页代码与提交版本一致。**负责人决定不再跟进**（2026-12-05）：用旧分享卡片打开转发页的情形没有真机确认。
- 给以后写冒烟的两点提醒：这次环境里自动化库的 `page.data` 读到的是空对象，要用 `miniProgram.evaluate` 在小程序运行环境里读 `getCurrentPages()`；`miniProgram.navigateTo` 与 `callWxMethod('navigateTo')` 在目标页正常打开时也可能报 `Uncaught [object Object]` 或超时，要以页面栈为准。
- 结果：`test:contract` 40、`test:pages` 146（新增 1 项）、`test:search-guide` 124、`test:content` 51、`test:learning-compass` 92，合计 453 项全部通过；`check:miniprogram` 通过（主包源码 1367.6KiB）。生产预检 `GET https://nkustudy.top/api/v1/home` 通过。
- 控制台有一条警告未处理：打开指南针 AI 分包页时出现 `Setting data field "answerMode" to undefined is invalid.`（`setData` 传了 `undefined` 字段），不影响功能，不在本次改动范围内。
- 负责人反馈（2026-12-05 晚）：公众平台“已提交”；真机上公告（弹窗与图片）、下载、头像正常。这是负责人的反馈，`docs/ACCEPTANCE.md` 的清单没有逐项勾选，复制与手机号验证没有单独反馈。
- 推送：负责人授权后，分支 `feat/mp-announcements-subpackages` 已推送到 origin（`a578d33` 与其后的文档更正提交）；`main` 没动，没有建 PR。
- 仍未做：合并进 `main`（需要 PR 与负责人授权）；`docs/ACCEPTANCE.md` 的逐项验收。

### 2026-12-05 分支已与 GitHub main 同步（合并 main 的 6 个提交）

- 负责人授权同步（“小程序分支同步再检查一下校园网拦截是否正常，正常进行同步”）。同步前先复查校园网下载限制：在测试站做下载演练 14 项全部通过（临时开启拦截，确认站外与无签名链接被拒、签名链接可下载，然后恢复为关闭模式）。
- 在 `feat/mp-announcements-subpackages`（`b2d24bb`）上合并 `origin/main`（`cd11d58`，mzk-C4 2026-10-30 至 11-24 的 6 个提交），合并后推送同名分支。`main` 没有改动，没有创建 PR，没有上传体验版。上一节里“GitHub main 另有本地没有的 6 个提交”自本节起已处理；下方各节里的“未推送”是当时的记录，自本节起以本节为准。
- 13 个冲突逐个按两边的意图处理，没有机械取一边：
  - 指南针 AI 问答页：`main` 在原位置改了页面，本分支已把整页搬进分包。原位置保留转发页；分包里的页面用 `main` 的最新内容，主包工具的相对路径按搬迁规则加深两级。
  - `features/guide-assistant/response.js`：`main` 新增，git 因目录改名把它放进了分包。主包不能引用分包的 JS，所以留在主包原位置，分包的 controller 改为引用主包路径。
  - Markdown：保留 `main` 的 `allowImages` 开关（默认不渲染图片）；首页公告显式打开，打开后独占一行的 https 图片按本分支的规则成为 `image` 块，http、`data:` 等地址退回成一段说明文字（`main` 的处理）。
  - 首页模板与静态检查脚本：取本分支（公告读取网站后台、分包页面纳入检查；`main` 在首页模板这块只改了一张截图的文件名）。
  - 测试与脚本清单：`test/theme.test.js` 取 `main` 的写法（两边逻辑等价）；`test/home-community.test.js` 的 require 取并集；`package.json` 的 `test:search-guide` 取并集（含 `main` 新增的 cpp-notes、cpp-preview 与本分支的 subpackages）。
  - 文档：`README.md`「当前源码更新」按时间从新到旧（12-04 三条在前，接 11-17 三条与历史记录）；`docs/API.md` 的 `/home` 一行合并两边的描述，其余按行级三方合并；本文件顶部说明取本分支、小节按时间从新到旧。
- 合并后才暴露并已修正的问题：`miniprogram/utils/markdown.js` 行级合并后残留三行（静态检查报 `Illegal continue statement`）已删除；分包 controller 里的 `require('./response')` 路径不存在，改为引用主包的 `features/guide-assistant/response`；4 个测试因页面搬进分包或 `allowImages` 规则而过期，已按新位置、新规则更新（`test/guide-assistant.test.js`、`test/guide-pages.test.js`、`test/markdown.test.js`、`test/home-community.test.js`）。
- 结果：`test:contract` 40、`test:pages` 145、`test:search-guide` 124、`test:content` 51、`test:learning-compass` 92，合计 452 项全部通过（合并前本分支 407 项）；`check:miniprogram` 静态检查通过（主包 29 个页面、2 个分包共 4 个页面；主包源码 1367.4KiB、campus-map 451.9KiB、guide-assistant 147.0KiB）。校园网下载链路（`/resources/download-url` → 资料详情页换取临时链接）在合并后保持接通，相关测试仍在。
- 仍未做：开发者工具、真机、体验版上传均未验证；没有建 PR（`main` 受保护，合并方式由负责人决定）。
### 2026-12-05 分支已推送；GitHub main 另有本地没有的 6 个提交

- 负责人授权推送（“推送两个仓库。进行推送”）。本地分支 `feat/mp-announcements-subpackages`（`939b9b4`，自 `main` 8e2608b 切出，含 2 个提交）已推送到 GitHub 同名新分支并建立跟踪；`main` 没有改动，没有创建 PR，没有上传体验版。下方各节里的“未推送”是当时的记录，自本节起以本节为准。
- 推送前 `git fetch` 时发现：GitHub `main` 已前进到 `cd11d58`，比本地 `main`（8e2608b）多 6 个提交（2026-10-30 至 11-24，作者 mzk-C4：课程与指南体验更新等，94 个文件，+4172/−2149）。本地仓库此前没有获取过这些提交，本分支也不包含它们。
- 合并预估（`git merge-tree`，没有改动工作区）：与 `origin/main` 合并约有 10 个文件冲突——`docs/API.md`、`docs/COLLABORATION_PLAN.md`、`package.json`、`scripts/check-miniprogram.js`、`miniprogram/pages/guide-assistant/index.{js,wxml,wxss}`（本分支已改成转发页，`origin/main` 在原位置继续修改）、`miniprogram/pages/home/index.wxml`、`miniprogram/utils/markdown.js`、`test/home-community.test.js`、`test/theme.test.js`；另有 `miniprogram/features/guide-assistant/response.js` 在 `origin/main` 新增于本分支已移入分包的目录里。其余重叠文件可以自动合并。
- 影响：从本分支构建的体验版不包含 `origin/main` 那 6 个提交的内容；向 `main` 提 PR 之前需要先同步 `origin/main` 并解决上述冲突（指南针 AI 问答页要把 `origin/main` 的改动搬到分包路径下），再跑全量测试。本次没有做同步，等负责人决定由谁做、何时做。
- 本次只补充本节说明，没有修改小程序源码、测试或配置；文档改动不涉及代码，未运行 `npm test`。

### 2026-12-04 主站上线下载链接接口（关闭模式），可以真机测试了

- 主站 `nkustudy.top` 于 2026-12-04 23:33（北京时间）上线 `GET /api/v1/resources/download-url` 与 `GET /api/v1/network/access`，模式为关闭：`download-url` 返回列表里的公开直链并带 `unrestricted: true`，谁都不拦截。网站侧没有配置签名，Worker 仍是观测模式。
- 契约核对（本机，用本分支已提交的 `services/public-api.js` 直接请求主站）：`getDownloadUrl` 得到 `{url: 公开直链, expires_in_seconds: 0, unrestricted: true, available: true}`；路径不属于该课程时抛出 `404 RESOURCE_NOT_FOUND`。主站切换前后 20 个既有接口与页面逐字节相同（网站侧的发布记录、备份位置与回滚方法在它仓库 `docs/DEPLOYMENT.md` 的 2026-12-04 一节）。
- 最省事的真机验收（负责人）：开发者工具切到分支 `feat/mp-announcements-subpackages` →「真机调试」→ 资料库进入任一课程 → 点一份资料的「下载并打开」。预期：直接下载并打开；调试器 Network 里先出现 `/api/v1/resources/download-url`（200，`unrestricted: true`），再出现对 `resources.nkustudy.top` 的下载。首页此时不弹公告（主站还没有 `mp/announcements` 接口，是已知的发布顺序问题，不是故障）。
- 仍未验证：开发者工具编译、真机分包加载与下载、体验版、上传；限制生效后的 403 分支只能等主站开启限制后再测。

### 2026-12-04 提交：公告、分包、下载链接与图片清理（本地分支，未推送）

- 负责人授权提交（“均提交”）。`main` 受保护，本次改动提交到新建的本地分支 `feat/mp-announcements-subpackages`（自 `main` 8e2608b 切出），没有推送、没有上传体验版。下方各节里的“工作区改动、未提交”“没有创建分支、暂存、提交”是当时的记录，自本节起以本节为准。
- 提交内容：(1) 课程资料下载先经 `/resources/download-url` 换取临时链接；(2) 校园地图、指南针 AI 问答拆成两个分包，旧路径留转发页；(3) 小程序公告改为读取网站后台「内容管理 → 小程序公告」，正文支持独占一行的 https 图片；(4) 删除无代码引用的 9 张图片（此前 6 张约 430KB，本次 3 张约 276KB）；相关测试、脚本与文档。
- 图片上传（负责人授权“你上传即可”）：HiNKU 公告的两张图按原字节上传到对象存储 `content/mp-announcements/`，命名与请求头和后台「插入图片」一致（`image/jpeg`、`Cache-Control: public, max-age=604800`）。合作主视觉 `https://resources.nkustudy.top/content/mp-announcements/20261204-717fdb342b75.jpg`（101,271 字节，SHA-256 `f0656032…941781`）；内测群二维码 `https://resources.nkustudy.top/content/mp-announcements/20261204-fd8583843205.jpg`（220,323 字节，SHA-256 `7b58f700…4f2c2`）。服务器上经对象存储接口与公开网址各校验一次，本机再下载比对，三处都与仓库里的原文件逐字节相同。
- 图片删除（负责人授权“传完了删了吧”，在上传校验通过之后）：逐个删除 `miniprogram/assets/home/nkustudy-hinku-cooperation.jpg`、`hinku-preview.png`、`hinku-logo.png`。删除前再次检索，三者只剩文档里的历史记载；`beta-group.jpg` 仍被首页轮播和内测群页使用，保留。需要原图时从本次提交之前的 Git 历史取回。
- PASS：`npm test` 退出码 0（40/132/113/50/72，共 407/407）；`node scripts/check-miniprogram.js` 输出「主包 30 个页面，2 个分包共 4 个页面，5 个 Tab」；`python scripts/check-wxml.py` 43 文件 0 错误。
- 网站侧对应提交：网站仓库分支 `staging/ui-seo` 的 `f432490`（小程序公告后台与公开接口），已部署到预览环境并做了接口级自检（13 项通过：保存带两张图的公告、公开接口读取、用本分支的客户端代码渲染出图片块、草稿不外露、base64 与过期 revision 被拒、恢复原状）；主站还没有这个接口。HiNKU 公告条目本身还没有创建，等负责人在预览后台新建。
- BLOCKED（未验证，与下方各节相同）：微信开发者工具编译、真机、体验版、上传；`scripts/verify-pages.js`、`devtools:*`、`scripts/release-preflight.js`、`scripts/audit-download-links.mjs` 均未运行。

### 2026-12-04 课程资料下载改为先换取临时链接（工作区改动，未提交）

- 背景：网站侧决定把课程资料下载限制为校园网，并采用「本站域名转发」——`resources.nkustudy.top` 前增加 Cloudflare Worker，课程文件必须带网站签发的 10 分钟有效链接；指南原件（`guide-sources/`）与头像不在限制范围内。用户于 2026-12-04 同意该方案，并沿用此前分工：小程序由维护方修改，体验版由负责人上传。
- 契约：新增 `GET /resources/download-url`（见 [`docs/API.md`](./API.md)「资源下载」）。已对照网站仓库 `docs/API.md` 与预览环境 `new.nkustudy.top` 的真实响应：成功 `{code:0,data:{url,expiresInSeconds:600}}`，不在校园网时 `403 {code:"CAMPUS_NETWORK_REQUIRED",message}`。
- 改动文件：`miniprogram/services/public-api.js`（`getDownloadUrl`、`mapDownloadUrl`）；`miniprogram/utils/resource-download.js`（每次下载与重试都先换取链接，403、429 单独提示，复制链接时优先复制临时链接）；`miniprogram/pages/resource-detail/index.js`（详情页传入换取函数）；`test/resource-actions.test.js`、`test/public-api.test.js`（新增 7 项）；`docs/API.md` 与本文件。
- PASS：直接用 `node --test` 跑五个测试组 36/130/108/49/72，共 395/395（此前基线 388）；`node scripts/check-miniprogram.js` 30 页面/5 Tab；`python scripts/check-wxml.py` 39 文件 0 错误。未运行 `npm test` 包装脚本。
- SKIP：`scripts/verify-pages.js` 需要开发者工具的自动化端口（127.0.0.1:9421），本机未开启，连接失败后中断，不计作通过。BLOCKED：开发者工具、真机、体验版、生产环境均未验证；`scripts/release-preflight.js` 与 `scripts/audit-download-links.mjs` 会访问网络，未运行。
- 没有创建分支、暂存、提交、推送或上传。改动留在工作区，等负责人审阅后决定提交方式（`main` 受保护）。
- 最省事的验收：开发者工具打开项目 → 资料库进入任一课程 → 点一份资料的「下载并打开」。网站尚未开启限制时应直接下载并打开，网络面板里先出现 `/api/v1/resources/download-url`；换到手机流量（非校园网）测试时，应看到「仅校园网可以下载」且不发起下载（前提是网站已开启限制）。体验版需在校园网内实测一次下载。
- 依赖与剩余风险：网站侧 Worker 尚未挂到 `resources.nkustudy.top`。小程序在网站开启限制前发布即可；旧版本小程序在限制生效后会下载失败（收到 403 页面），需要引导升级。`scripts/audit-download-links.mjs` 按「不含查询串」筛选地址，今后如需审计临时链接要单独处理。

### 2026-12-04 小程序公告改为网站后台配置（工作区改动，未提交）

- 需求（用户 2026-12-04 确认）：小程序公告不再写死，改由网站后台配置，与网站公告内容相互独立；正文可插图，图片用网址不用 base64。网站侧新增独立模块「内容管理 → 小程序公告」（数据文件 `mp-announcements.json`）和公开接口 `GET /api/v1/mp/announcements`；网站仓库（分支 `staging/ui-seo`）已实现并通过相关测试，但未提交、未部署。
- 客户端改动：`services/public-api.js` 新增 `getMpAnnouncements`；`features/home-announcement.js` 重写为读取远程列表（删除写死的 HiNKU 合作公告、内测群二维码说明，也不再展示 `/home` 的 `announcement` 文本）；`utils/markdown.js` 把「独占一行的 https 图片」解析成 image 块，行内图片和 `data:`、`http` 图片不渲染；首页弹窗改为渲染公告列表（标题、日期、Markdown 正文；图片点击 `wx.previewImage` 可保存；链接指向 `nkucs.icu` 或站内反馈页时直接打开，其余复制）；`app.js` 的非首页提醒改读同一接口并只显示纯文字。契约见 [`docs/API.md`](./API.md)。
- 规则与网站一致：只自动弹最新一条勾选「弹出提示」的公告，按公告 `id` 记已读（`nkustudy_mp_announcement_seen_v1`），改正文不重弹。请求失败（包括主站未部署该接口时的 404）不报错，退回 7 天内最近一次成功的结果（`nkustudy_mp_announcements_v1`，最多 20 条）；没有缓存就不显示公告。
- 测试：重写 `test/home-community.test.js` 中与公告有关的用例，新增 `test/mp-announcements.test.js`（4 项）和 `test/markdown.test.js` 的图片用例；`test/launch-intro.test.js` 两处随接口改名调整。与分包改动合计 407/407。测试过程中拦下两处真实错误：`markdown.js` 新增正则多写一个右括号（会让整包脚本加载失败）、接口适配器对 `popup` 用了非严格判断。
- BLOCKED / 发布顺序：主站 `nkustudy.top` 尚未部署该接口。小程序新版本必须在主站上线之后再发，否则首页不显示任何公告；旧版小程序继续显示写死的 HiNKU 公告，不受影响。开发者工具与真机未验证公告配图、表格在弹窗内的排版。
- 已决定并执行（2026-12-04 晚，详见本文件「2026-12-04 提交」一节）：(1) HiNKU 公告的两张图由维护方按原字节上传到对象存储 `content/mp-announcements/`（负责人授权“你上传即可”）：合作主视觉 `20261204-717fdb342b75.jpg`（101,271 字节）、内测群二维码 `20261204-fd8583843205.jpg`（220,323 字节），网址前缀 `https://resources.nkustudy.top/content/mp-announcements/`；服务器与本机三处校验均与原文件逐字节相同。公告条目本身还没有创建，等网站侧部署到预览环境后在后台新建（可直接粘贴的正文见网站仓库 `docs/TODO.md` 第一部分第 5 条）。(2) 上传校验通过后，按授权“传完了删了吧”逐个删除 `miniprogram/assets/home/nkustudy-hinku-cooperation.jpg`、`hinku-preview.png`、`hinku-logo.png`，共约 276KB；`beta-group.jpg` 仍被轮播与内测群页使用，保留。三张图可从本次提交之前的 Git 历史取回。
- 行为变化（需知悉）：弹窗里不再有「前往 HiNKU」按钮和「看看 HiNKU 界面」展开图，HiNKU 入口保留在首页轮播和指南页；保存二维码改为「点图片 → 右上角菜单保存」。`GET /home` 仍返回 `announcement`，只是小程序不再读取。
- 最省事的验收：主站部署后，网站后台「内容管理 → 小程序公告」新建一条，正文用「插入图片」上传一张图并勾选「弹出提示」，保存；开发者工具重新编译进入首页，应自动弹出该公告且图片可点开；关闭后再进入不弹，只改标题保存仍不弹，新建另一条勾选弹出的才再弹。

### 2026-12-04 拆分包：校园地图与指南针 AI 问答（工作区改动，未提交）

- 用户选择「现在拆」。新增两个分包：`packages/campus-map`（三个地图页面、`features/campus-map`、`features/campus-map-3d`、`lib/minisearch.js`、`assets/campus-map` 共 38 个文件，约 452KB）和 `packages/guide-assistant`（问答页与 `features/guide-assistant` 共 10 个文件，约 133KB）。共 48 个文件按显式清单逐个移动（未用 `git mv`、未暂存），移动前后 SHA-256 逐一比对一致；随后改写 8 个文件里的相对 `require`（目录比原来深两层）和页面路由。清掉 5 个已为空的旧目录（逐个确认无文件后用非递归 `rmdir`）。
- 旧路径兼容：`pages/campus-map/index`、`pages/campus-map-3d/index`、`pages/campus-map-select/index`、`pages/guide-assistant/index` 仍注册为主包页面，但内容换成转发页（`utils/subpackage-redirect.js`）：以前的分享卡片、收藏路径打开后带着原参数 `redirectTo` 到分包页面，页面栈深度不变；转发失败时提示并退回上一页或「指南」Tab。站内入口（`utils/navigation.js`）直接打开分包页面，不经过转发页；新分享出去的路径是分包路径。
- `app.json`：`pages` 保持 30 项（含 4 个转发页），新增 `subPackages` 与 `preloadRule`（连 Wi-Fi 进入「指南」Tab 时预下载两个分包）。`scripts/sync-campus-map.js`、`scripts/campus-map-source.json`、`web/campus-map/scripts/sync-place-ids.mjs` 改为读写分包目录，否则下次同步会把文件写回主包。
- `scripts/check-miniprogram.js` 新增：分包页面四件套齐全、root 不以 `/` 开头且不嵌套、主包页面不放进分包目录、相对 `require` 必须解析到真实文件、主包不得 `require` 或引用分包资源、分包之间不得互相引用；「页面不得直接请求」等规则同样覆盖分包页面。边界检查与 `require` 检查都用临时探针文件验证过会报错（探针已删除）。开发中测试拦下两处真实错误：`require` 少写一层 `../`、把 4 个旧路径从 `pages` 里误删导致转发页未注册。
- 体积（磁盘源码口径，不含 `packOptions.ignore`）：主包 2282.5KB → 1708KB（上限 2048KB，余量约 340KB）；分包 452KB、133KB。开发者工具的统计口径可能不同，以它显示的为准。
- PASS：`npm test` 退出码 0，40/132/113/50/72，共 407/407（基线 395；含上一节的公告用例）；`node scripts/check-miniprogram.js` 输出「主包 30 个页面，2 个分包共 4 个页面，5 个 Tab」；`python scripts/check-wxml.py miniprogram` 43 文件 0 错误。修改过的文本文件逐一和 HEAD 比对换行风格，未引入混合换行（编辑工具会把混合换行的文件统一成一种，已按 HEAD 逐行还原）。
- BLOCKED（未验证）：微信开发者工具编译、真机与体验版的分包下载，以及三项只能在开发者工具或真机确认的行为——`<map>` 标记图标和主楼配图改用分包内路径后能否显示与预览、转发页是否有可见闪动、预下载是否生效。未运行 `devtools:*` 与 `scripts/verify-pages.js`。未创建分支、暂存、提交、推送或上传。
- 文档：README（目录结构、按需下载说明、质量检查数字）、`miniprogram/packages/campus-map/features/campus-map/SOURCE.md`（相对链接与路径）、`web/campus-map/INTEGRATION.md`、`web/campus-map/DEPLOYMENT.md`。`web/campus-map/handoff/wechat-demo` 是独立演示工程，未改。已知遗留（与本次无关，未动）：`web/campus-map/scripts/wechat-smoke.mjs` 早已引用不存在的 `pages/campus-map/index.ts`。
- 最省事的验收：开发者工具「详情 → 基本信息」里主包应低于 2M，并出现两个分包；点「真机调试」应正常出码。真机上从「指南」进入校园地图（首次要等分包下载），搜索「图书官」、切换津南、点开主楼配图、进入 2D/3D 地图并分享一次；再打开一条以前分享出去的地图卡片，应自动进入地图。

### 2026-12-04 真机调试包体超限（仅本机私有配置，未改仓库文件）

- 现象：开发者工具「真机调试」报 `80051`「source size 2522KB exceed max limit 2MB」。本地模拟器不走打包，不受影响。
- 原因：主包没有分包，`miniprogram/` 内 52 张图片共 1851KB，最大的四张是启动图标 250KB、主楼插画 249KB、内测群二维码 215KB、HiNKU 界面图 173KB；代码（JS、WXSS、WXML）约 840KB。10-17 记录的预览包为 1,525,472 字节；`8b5c27a`（10-24）之后的状态记录都是模拟器验证，未见预览、上传或真机记录，超限因此到今天才暴露。
- 处理：新增本机私有配置 `project.private.config.json`（`.gitignore` 第 2 行已忽略），只设 `setting.bigPackageSizeSupport: true`。按官方文档，该项把预览及真机调试时的主包、分包上限调整为 4M，只作用于开发阶段，不改变上传限制。
- BLOCKED（未解决）：上传体验版仍限主包 2M，不享受上述放宽。按官方文档，预览和真机调试默认过滤无依赖文件（`ignoreDevUnusedFiles` 默认 `true`），2522KB 已是过滤后的大小，所以把无引用文件加入 `packOptions.ignore` 不会减小上传包，需要从被引用的内容里减。候选方案，待负责人决定：(a) 把校园地图、指南 AI 问答等非首页模块拆成分包；(b) 把大图原字节放到网站公开资源域名并改为网络图片（启动图标、主楼插画、HiNKU 界面图三张合计约 670KB）；(c) 重新编码没有「原字节」约定的图片。启动图标、HiNKU 两图、内测群二维码与社区插画的早期输出都有上文记录的来源约定，本次未改动任何图片。
- PASS：只读统计（图片体积、像素、透明度与引用次数，全部在内存中完成，未写入仓库）；`git status --short` 仍为原 7 个修改文件；`git check-ignore -v project.private.config.json` 命中 `.gitignore:2`。NOT_RUN：开启后的真机调试本身，需负责人在开发者工具里重试。
- 最省事的验收：开发者工具右上角「详情 → 本地设置」中「预览及真机调试时主包、分包体积上限调整为 4M」一项应为勾选（未自动生效就重新打开项目）；再点「真机调试」应正常生成二维码。
- 网站侧进展（更正上一节「Worker 尚未挂到」）：`resources.nkustudy.top` 已于 2026-12-04 挪到 Worker，当前为观测模式，行为与原先一致，尚未切到强制。

### 2026-12-04 删除无引用图片与真机首轮结果（工作区改动，未提交）

- 用户授权删除无代码引用的图片。逐个删除 6 个文件（未暂存）：`miniprogram/assets/support/community-haitang-banner.jpg`、`community-garden-n.jpg`、`community-emblem.png`、`community-haitang-emblem.png`、`community-garden.jpg`，以及 `miniprogram/assets/campus-map/marker.png`，合计约 430KB。删除前核对：没有代码、测试、脚本或同步清单引用；按内容哈希在仓库内没有其它副本；`git ls-files` 确认均已跟踪。此前记录的「社区插画原始输出保留」自此由本次授权取代。`miniprogram/assets/home/hinku-logo.png` 同样无引用，但上文 2026-10-08 记录它是「用户原始两图原字节保存」之一，且仓库内没有其它副本，暂未删除，等负责人确认。（2026-12-04 晚更新：负责人确认后已连同另两张无引用图片一起删除，见本文件「2026-12-04 提交」一节。）
- PASS：`npm test` 退出码 0（36/130/108/49/72，共 395/395），`check:miniprogram` 通过（30 页面/5 Tab）。未运行 `python scripts/check-wxml.py`（本轮未改 WXML）。
- 体积影响：这些文件在预览、真机调试和上传时本就作为无依赖文件被过滤，删除它们不改变 2522KB 的统计，也不能解除上传 2M 的限制；瘦身仍要按上一节的候选方案处理。
- BLOCKED（真机）：开启 4M 上限后真机调试可以出码。进入资料详情点「下载并打开」，提示「下载失败：没能获取下载链接：接口不存在。」。原因已核实：小程序运行时只请求生产 `https://nkustudy.top`（`config.js` 只有生产与本机 reference 两个地址，没有指向预览环境的开关），而生产 `GET /api/v1/resources/download-url` 返回 404 `{"code":"NOT_FOUND","message":"接口不存在。"}`（2026-12-04 实测），同一请求在预览环境 `new.nkustudy.top` 返回 200。即网站侧的新接口尚未部署到主站，不是小程序缺陷。结论：主站迁移到新版本之前，新版小程序的下载链路无法在真机或体验版上验证；新版小程序不得在主站迁移之前发布。
- 拆分包评估（未执行，待负责人决定）：候选是校园地图（`pages/campus-map`、`pages/campus-map-3d`、`pages/campus-map-select`、`features/campus-map`、`features/campus-map-3d`、`assets/campus-map`，约 373KB；连同只有它在用的 `lib/minisearch.js` 约 450KB）和指南 AI 问答页（`pages/guide-assistant`，约 121KB）。只读依赖分析显示两者都没有被主包代码通过 `require`、组件或资源引用；五个 Tab 页必须留在主包。拆后主包预计约 1950KB。页面路径会变化，旧分享卡片指向的路径需要保留跳转页。
- 新需求（待设计确认）：小程序公告改为由网站后台配置、与网站公告内容相互独立、正文可插入图片且图片用网址引用（不用 base64）。现状：首页公告里的 HiNKU 合作内容写死在 `features/home-announcement.js`；「平台最新公告」读取 `GET /home` 的 `announcement`，与网站首页共用同一个字段，并不独立；`utils/markdown.js` 不支持图片，远程正文也不渲染图片。

### 2026-11-24 「我的」页显示小程序版本（本地）

- 页脚常驻「小程序版本 2.4.3」，不依赖登录、网络或主题。每次显示时优先使用微信正式版运行时返回的版本号；开发版、体验版或读取失败时使用 `pages/profile/index.js` 的随包版本。以后发版若要让开发版、体验版也显示新号，同步更新该常量；不使用 npm 包版本或微信基础库版本。
- `npm test` 433 项通过，含未登录、版本读取和回退验证；静态检查及源码包体检查通过。微信开发者工具项目窗口未打开，未完成原生编译或真机验收。未上传、未发布。

### 2026-11-22 课程概览贡献者与来源（本地）

- 概览下新增「贡献者与来源」卡片。本站贡献者沿用课程详情已有公开署名（491 门公开课中 126 门有署名），未署名显示「暂无公开署名」；不把外部来源作者当作本站贡献者，不改原概览正文或署名。引用行明确标出 GitHub 仓库、飞书文档或指南针手册；已收录的飞书手册标出整理署名，合并同一手册的原文重复入口，继续站内阅读。普通外部来源保持复制链接。
- 全量 `npm test` 432 项通过，WXML 编译通过。开发者工具读回《并行与分布式程序设计》的 `markdown` 署名、GitHub 仓库及《离散数学（计算机学院）》的飞书手册卡片；实际点击后站内加载手册正文，剪贴板调用为 0。源码估算主包 1961.6 KiB、阅读分包 102.0 KiB。未改生产数据、未上传、未发布；真机待验收。

### 2026-11-22 全部课程概览的手册链接统一站内打开（本地）

- 统一修改课程概览的链接处理：NKUStudy 手册地址和已收录的 15 篇手册的飞书 Wiki 地址，都在小程序内打开对应的指南针手册。「飞书原文」类入口在概览中显示为「手册原文（小程序内）」。GitHub、实验纪要、作业文档等普通外链，以及手册阅读页内单独提供的飞书原文入口，保持原行为。没有改写概览正文、作者署名或出处。
- 只读核对公开课程列表 491 条，结合后台的手册引用配置回读 45 个候选详情。43 门课共 64 个手册入口（43 个站点链接、21 个飞书原文链接），均回放到指南目录中的正确手册。微信开发者工具实点计算机学院《离散数学》的「手册原文（小程序内）」，加载计密网手册正文，未触发复制或飞书跳转。
- `npm test` 通过；主包源码估算 1956.1 KiB、指南详情分包 102.0 KiB，不代表微信实际包体。未改生产数据，未上传、发布或验收真机。

### 2026-11-22 软件学院《离散数学》手册链接复核

- 只读回查公开课程详情与对应指南，确认截图中的「学习指南针 · 软件学院篇『离散数学』」指向软件学院手册。微信开发者工具实点课程概览里的该链接，到达原生 `pages/guide-detail/index`「生存手册 · 软件学院」，剪贴板调用为 0，未打开飞书。飞书原文及 GitHub 资料链接的原有复制行为不变。
- 本地源码已有该直跳逻辑，未修改课程文案、业务代码或生产数据。`test/page-state.test.js` 用三个学院的实际《离散数学》引用路径补强回归；课程状态、Markdown、指南 46 项测试通过，WXML 41 份零错误，静态和源码包体检查通过。此次未提交、推送、上传或真机验收；手机旧包需更新后才具备相同行为。

### 2026-11-22 首页最近更新长链接溢出修复（本地）

- 根据真机截图，课程概览中连续的百分号编码URL没有可用断行点，从「最近更新」卡片右侧溢出。仅修改 `pages/home/index.wxss`：限制卡片宽度并使用border-box；简介、标题与分点文字支持长串任意断行，分点flex子项允许收缩，标题/日期可换行。保留完整简介、作者/出处、原始URL和跳转，不改写课程概览或生产数据。
- `test/home-community.test.js`补入长编码URL和分点出处保留用例及布局约束断言。PASS：首页/轮播/主题34项，WXML41文件0错误，静态30页面/5Tab/1分包，主包源码1954.5KiB、阅读分包102.0KiB，目标diff空白检查通过。未运行本轮开发者工具/真机视觉或完整测试，未上传、发布、提交或推送；其他既有改动保留。
- 人工验收：重新编译/预览，打开首页最近更新，检查长链接在卡片内自动换行；小屏、大字体及深色模式确认日期、标题与正文无横向溢出。包体数为源码估算，不代表微信实际编译大小。

### 2026-11-22 课程概览补全生存手册引用

- 对照生产课程库和 6 篇生存手册，按正式课程 UUID 核对了 39 门课程。课程详情接口为 37 门补上手册小节、指南链接及飞书原文，2 门保留原引用。公网逐门核验通过，课程其余字段和搜索索引版本与部署前一致。
- 小程序内打开 NKUStudy 手册链接，兼容带锚点的手册地址，飞书原文可复制。开发者工具从密码与网络空间安全学院《人工智能导论》的新增引用实测到达计密网生存手册。后端专项测试 19 项、小程序专项测试 71 项和包体检查通过。小程序未上传。

### 2026-11-22 课程概览直达手册

- 课程概览的 NKUStudy 手册链接使用现有指南详情页，飞书原文和其他外部 HTTPS 链接可以复制。微信开发者工具从计算机学院《离散数学》实际点击，打开了对应的计密网生存手册。71 项专项测试和包体检查通过，小程序源码未上传。

### 2026-11-22 首页最近更新补全课程标签

- 课程详情、列表和搜索已有公开标签。原首页接口的 `latest_updates` 只返回 ID、标题、简介和更新时间，客户端也没有承接标签。
- 后端已上线 `latest_updates[].tags`，沿用课程详情的公开标签过滤逻辑。即使课程同名，仍按正式课程 UUID 取标签。公网回读逐条核对 8 条更新，标签与详情一致，保留原字段和顺序。《离散数学》（软件学院）返回「软件学院」。
- 小程序首页适配、卡片标签和旧响应回退已完成。微信开发者工具从生产读取首页并确认卡片实际渲染「软件学院」。后端专项测试 18 项、小程序专项测试 69 项和包体检查通过。本轮未上传小程序。
- 首页卡片不在标题末尾重复显示已经作为标签出现的学院或班型。三个学院的《离散数学》用同一展示标题，各保留对应标签和课程 UUID。生产首页接口回放、33 项小程序专项测试和包体检查均通过。

### 2026-11-22 教师搜索卡片展示调整与小程序上传状态

- 生产搜索索引 `tSLtPa52pCSO9wExPxS66cat` 已移除 27 个课表补录教师条目的课表副标题。正式课程卡片继续展示任课关系。公网回读确认陈锐仍出现在软件学院《离散数学》，该课程评分、评价数及正式课程清单与发布前一致。后端专项测试 18 项通过。
- 小程序 2.2.0 上传包以 `81dae95` 为基线，只含课程概览与写评价页的教师显示修复。全量测试、包体和生产 API 预检通过。微信开发者工具回执为 `cancelled / user_denied`，没有成功上传。

### 2026-11-22 软件工程课表课程核对与教师显示修复

- 课表与同学期选课手册共核对 36 个课程候选，12 处复用正式课程 UUID，21 门可新增，3 门等待同一课格的实际安排。大一公共课按班型处理。大二同名课程保留各学院的独立记录。正式录入待后台内容编辑权限。
- 课程概览使用任课教师名单显示教师，写评价页可选择尚无公开评价的教师。微信开发者工具从生产接口打开软件学院《数据结构》，确认刘明铭和杨东宝都进入展示数据且评价数为 0。本轮小程序源码尚未上传。
- 生产教师索引更新为 `pYfYpAc-3hPN-OKNFTEUJZ5S`。已补《线性代数(工科大类)》《高级语言实训2》《前段开发实训》的教师关系，并补《高级语言程序设计2-1》任课教师殷爱茹。软件学院《人工智能导论》等待独立课程记录，两位教师已解除与密码学院同名课的错误关联。公网回读收录 27 位具名教师、31 条任课关系、6 门正式课程关联，涉及课程的学生评分和评价数据一致。生产相关测试 18 项通过。

### 2026-11-22 软件学院教师补录（生产 API 已上线）

- 小程序「教师」搜索收录 26 位教师及 30 条 2026–2027 学年第一学期任课关系，4 门关联正式课程。其余课程显示在教师搜索卡片的任课信息中。
- 公网 `GET /api/v1/search-index` 回读版本为 `CLYSx25i84lQRQJqjdPgO8Wy`，逐项核对教师与课程关系。上线前后 4 门正式课程的学生均分、评价数及评价分组一致。
- 生产候选的后端相关测试 18 项和教师搜索冒烟检查通过。指南快照完整校验在发布前后的服务器副本上均因同一既有校验值不匹配失败。小程序搜索和公开 API 相关本地测试 43 项通过，微信端待人工验收。

### 2026-11-20 指南首页按 Apple HIG 补充分组与层级（本地完成）

- 用户根据指南首页截图要求补充苹果式层次感。参考 Apple HIG Layout 的重要性排序、对齐与相关内容分组（https://developer.apple.com/design/human-interface-guidelines/layout），以现有南开紫和原生微信页面独立实现；没有引入iOS原生框架、模糊玻璃或新素材。
- `pages/guides/index.wxml`：保留品牌与搜索，AI入口提升为紫色主卡；四主题归入“浏览指南”；手册/C++/PDF组合为“学习与成长”，地图/HiNKU组合为“校园服务”。原事件、路由、登录、示例问题及数据全部保持。删除未使用的装饰塔，标题/说明/箭头按统一列对齐。
- `index.wxss`：更清晰的42/34/28/27/22rpx标题与说明层级，组间留白、白色圆角列表和轻分隔线；深色使用既有语义变量，AI深紫底保留高对比浅文字；入口延续短时按压/入场并保留减少动态效果降级。清除该页已无模板引用的旧样式，主包预算降至1952.4KiB。
- 更新既有视觉回归中AI入口的透明底/灰色正文断言，使其对应本轮明确授权的紫色主卡/浅色正文。PASS：指南/AI/主题/C++相关63/63；WXML41份/0错误；静态门禁30页面/5Tab/1分包；源码预算主包1952.4/2048KiB、指南分包102.1KiB；scoped diff空白检查通过。本轮仅模板/样式调整，未重复全量测试，未改公开API。
- iPhone5原生模拟器已检查首屏、滚动后的学习资料组、校园服务组和页尾，入口均可见且未截断；首屏原生截图 `artifacts/guides-hierarchy-native-20261120.jpg`。深色、大字体、真机仍需人工验收。未上传、发布、提交、推送或生产投稿。

### 2026-11-20 首页轮播抖动反馈修复（本地源码）

- 用户反馈首页轮播抽搐。排查发现 `bindchange` 无条件 setData 更新 `currentSlide`，同时将该字段双向回写为 `swiper.current`；循环切换期间可重新发出定位请求，存在原生动画被反复纠正的反馈环。新增动效类未应用到轮播；本轮修复轮播位置 owner，不移除其他页面轻动效。
- 移除 swiper 的 current 受控绑定，让原生组件持有实际位置；currentSlide 仅负责圆点和页码。changeSlide 过滤重复页码、越界和非法事件，保留6秒自动轮播、触摸暂停、公告/入场暂停、手动暂停和各图跳转。
- PASS：首页/社区花币/入场专项33/33；WXML41份/0错误；静态检查30页面/5Tab/1分包；主包源码1961.6KiB，指南分包102.1KiB；scoped diff空白检查通过。新增回归覆盖自动切换、重复事件、循环末尾回首项、手动滑动和非法事件，锁定 swiper 不再受页码反向控制。
- 本轮未重复完整测试；前一动效回合426项是历史证据。已在微信开发者工具查看本地首页轮播，手机长时间自动/手动快速交替及后台恢复仍需实际设备验收。未上传、发布、提交或推送。

### 2026-11-20 原生轻动效试加（本地源码，未发布）

- 用户授权参考 GitHub 为小程序增加动效；参考 TDesign Transition 与微信官方 fade 示例，独立编写 `miniprogram/styles/motion.wxss`，未新增运行时库、图片或素材。课程卡片/按钮按压、前6张评价卡错峰淡入、指南AI卡淡入、个人中心分层入场/昵称弹层、评分及点赞成功图标反馈已接入。主页模板与布局保持，公共样式只提供按需类；原有加载器补充减少动态效果降级。
- 仅模板/样式改动，动画只用 transform/opacity；所有新增动画配有 prefers-reduced-motion 降级，没有新增计时器、滚动监听、循环装饰动画或接口/身份/提交行为变化。来源、体验入口和手机验收说明见 `docs/UI_MOTION.md`。
- PASS：完整 `npm.cmd test` 426/426；WXML 41份/0错误；30页面/5Tab/1分包静态检查通过；主包源码预算1961.4KiB/2048KiB，指南分包102.1KiB（非微信实际编译大小）；scoped diff空白检查通过。保留本轮开始时既有 API/协作文档修改。
- 官方CLI打开成功，iPhone5原生模拟器确认评价页内容与原按钮布局正常。未做帧率录制或真机/大字体/深色/系统减少动态效果验收，不能将静态截图视为完整动效性能证据。没有生产投稿、上传、发布、提交或推送。

### 2026-11-17 main 源码交付

- 本次交付指南针 AI 客户端审计修复、指南图文阅读与 C++ 笔记目录、指南首页与飞书阅读排版、富文本阅读组件及其 MIT 许可、API/来源文档和对应测试。下方“本地完成、未推送”属于各任务当时的历史状态；本节与源码同一提交交付到 GitHub `main`。
- `npm test` 全部通过：36 + 137 + 114 + 45 + 92 = **424/424**；静态检查 30 页面、5 Tab、1 分包，主包源码 1956.1 KiB / 2048 KiB。WXML 41 份零错误；这些是本地源码验证，不代表微信实际编译包或手机验收。
- 本机 `artifacts/` 验收产物、`design/nku-study-v2/` 和 `design/ui-update-20261026/` 设计稿保留在本地，不进入本次 Git 提交。未执行微信开发版上传、审核或正式发布。

### 2026-11-17 指南首页精简对齐与飞书阅读字号（本地完成）

- 用户要求快速精简指南首页并修复错位，同时缩小新接入飞书文档字号。仅修改指南首页模板/样式、飞书目录样式、指南图文阅读模板/样式和对应测试，保留已有未提交的文档接入与分包工作；不改内容数据、鉴权、AI或跳转逻辑。
- 首页缩小顶部标识与标题，去掉顶部重复免责声明（页底保留）；手册、校园服务和PDF各留一行说明。AI/手册/地图/HiNKU/C++/PDF共用56rpx图标列、弹性文字列、28rpx箭头列与相同内边距，统一标题26rpx，入口均保留。
- 小程序内飞书HTML阅读正文16px→13px，em标题随正文同步缩放；阅读主标题44rpx→36rpx。飞书入口页标题42rpx→34rpx、简介27rpx→23rpx、章节目录28rpx→24rpx，并修正原生button宽度和目录文字/箭头弹性布局。学校制度普通正文与外部飞书网页字号未改。
- PASS：指南/主题/C++目录定向测试37/37；WXML41文件0错误；静态30页面/5Tab/1分包；本地源码主包1956.1KiB、阅读分包101.9KiB，各低于2MiB（不等于微信实际编译包大小）；目标diff检查通过。未重复全量测试、未做本轮模拟器/真机视觉验收，未上传、发布、提交或推送。人工验收：编译后看指南入口左右对齐，进入生存手册/C++图文检查字号，切换深色及小屏确认长标题和章节箭头不挤压。

### 2026-11-03 AI 部署与真机验收（后端已上线，真机待验收）

- 最新结果：用户重启实例后，2026-11-03 15:03:46（北京时间）已将 `nkustudy-admin.service` 切换至 `/opt/nkustudy-releases/20261103-ai-audit-fixes`，激活脚本退出 0，实际主进程 cwd 一致。公网首页、health、home、guides 均 200，匿名 AI 为 401/AUTH_REQUIRED；环境文件、运行用户、模型配置与静态站点指向核验未变，未执行数据迁移。
- 重启后补跑 AI 相关回归 **97/97 PASS**（约 6.5 秒），任务限制 `MemoryMax=448M`、`MemorySwapMax=0`、`CPUQuota=50%`、最长 180 秒；8 项候选哈希及旧版本基线一致。未重复生产全站 Astro 检查。原依赖扫描 4 high / 2 moderate，包清单和锁文件与原线上一致，本次未引入依赖变化；依赖升级另行处理，不能记为零告警。
- 微信开发者工具真实链路 PASS：未登录提示 → 微信登录 → 原问题草稿恢复且不自动发送 → 成绩复核回答引用 SRC-003 → “超过三周还可以吗？”正确继承上下文 → 原文打开返回成功；同一对话转问 2027 年转专业截止时间返回 INSUFFICIENT_EVIDENCE、无引用。新话题清空当前消息成功。上述运行于 `platform=devtools`、非视觉预览，不是手机验收。
- 新预览码：`artifacts/ai-device-20261103-preview-after-deploy.png`；验收清单已更新。用户此前表示暂时不方便扫码，iOS/安卓真机仍 PENDING，未上传体验版或正式发布。
- 部署与回滚记录：网站仓库 `artifacts/ai-deploy-20261103/RELEASE_RECEIPT_2026-11-03.md`；本轮 97 项测试与激活日志已从服务器按传输哈希核验保存到开发电脑。服务器证据在 `/var/lib/nkustudy/deploy-evidence/20261103-ai-audit/`，原配置备份在 `/var/lib/nkustudy/deployments/20261103-ai-audit/`。下方为恢复前的历史过程，以上述最新结果为准。

- 用户已授权部署和真机验收，并提供当前 SSH 入口 `root@101.201.175.94`。凭据不写入仓库。实查线上服务为 `nkustudy-admin.service`，代码目录 `/opt/nkustudy-releases/20261026-ai-timeout-4af0056`；模型为微信 AI 网关 GLM-5.2，沿用现有运行配置。
- 发布策略：基于原生产版本创建隔离候选 `/opt/nkustudy-releases/20261103-ai-audit-fixes`，合入本次修复并保留线上已有 25 秒预算、并发门禁、来源身份及年级/学期/时效校验；原版本和 systemd 配置留作回滚。首次尝试中断时尚未切换，重启后的切换结果见上。
- 客户端候选为 `artifacts/ai-device-20261103`（HEAD 7aa9d0b + 9 项 AI 相关覆盖），排除未提交的其他页面变更及秘密文件；本地测试通过，微信预览编译成功，实际包大小 1,844,606 字节。预览码已生成；尚无手机连接或真机通过证据。
- 后端候选、原线上代码快照、合并结果和测试日志在相邻网站仓库 `artifacts/ai-deploy-20261103/`。Windows 上核心回归通过；扩展测试因缺少 TypeScript 和 Windows 目录 fsync 限制失败，须在服务器隔离候选重新验证，不能视为已通过。
- 服务器候选全量测试已完成：738/738 PASS（`/tmp/nkustudy-ai-candidate-tests-final-20261103.log`）。真实 GLM-5.2 两题通过并引用 SRC-003/SRC-004，用时约 4 秒/24 秒；未来年份与多学院条件题拒答且不调用模型。真实模型记录为 `/tmp/nkustudy-ai-model-smoke-20261103.json`。
- 生产内容校验 PASS（461 课程/991 文件）。依赖扫描记录 4 high / 2 moderate，候选未修改依赖。追加全站 `npm run check` 期间 SSH 与公网健康检查持续超时，尚未取得类型检查结果；已发送中止并关闭该 SSH 会话，但停止和服务恢复尚待核实。线上服务指针、静态站点和模型配置尚未切换。已有阿里云配置查询实例返回 `Forbidden.RAM`，不能据此执行云端恢复。
- 用户表示暂时不方便扫码，改为先准备验收入口。预览码为 `artifacts/ai-device-20261103-preview.png`；微信编译 PASS、真机验收 PENDING，不把模拟器当真机。本次隔离预览包运行时已核实 `mock=false`、`preview=false`、`platform=devtools`。
- 恢复前的下一步：通过有权限的 ECS 控制台恢复服务器连接，先停止本次候选目录下的 Astro 检查并核验原服务健康，再激活候选。限定进程的恢复脚本在网站仓库 `artifacts/ai-deploy-20261103/recover-candidate-check.py`，不包含凭据；原生产目录保留。当时未完成上线、体验版上传或正式发布。
- 用户随后确认暂时无法操作控制台，恢复步骤仍受阻。隔离客户端测试为414/414 PASS；操作清单与二维码重建命令见 `artifacts/ai-device-20261103-acceptance.md`。用户主工作区原415项结果与本次隔离包分别记录，不混用。
- 用户要求改为本地 Markdown 交接，不写入飞书。已生成给邵游堃的恢复文档：`D:/NKU platform/NKU-study-resources/artifacts/ai-deploy-20261103/HANDOFF_FOR_SHAO_2026-11-03.md`，包含控制台诊断、限定进程中止、原服务健康检查、回执模板及后续部署/回滚备查。文中 Bash 与 Python 通过静态语法检查，8 项候选文件哈希及本地交接材料路径核对通过；本轮没有执行远程恢复、切换服务或真机验收。13:32（北京时间）公网健康复查仍超时。
- 用户随后完成实例重启并要求重试。14:57（北京时间）实查 SSH、公网与本机 health 均已恢复，原服务 active，仍运行原线上目录；总内存约 1.6 GiB、可用约 1 GiB，当前有 2 GiB swap。本次候选 Astro 检查进程不存在，8 项候选哈希及原版本基线一致；重启后 `/tmp` 的上次验证日志已消失，历史通过证据保留为前次执行记录。下一步仅在内存/CPU/时长限制下补跑相关回归，核实后按已有授权切换后端并检查健康和问答；不在生产机重跑全站类型检查。

### 2026-11-03 指南针 AI 审计缺陷修复（本地完成，未部署）

- 用户随后授权修复审计发现的10类问题。本轮只改小程序与相邻网站仓库的AI owner，保留既有其他工作；未改飞书机器人，未读取Key、调用真实模型、提交/推送或部署。
- 网站`server/guide-assistant-context.mjs`、`guide-assistant-service.mjs`：同主题继承并更新学院/年份条件，区分目标与当前学院，歧义先补充；修复短追问/论文细化、自然回顾、飞书式拒答和JSON解析顺序。未知结构化结果按不可用处理，不显示原始JSON。
- 小程序`features/guide-assistant/{controller,response}.js`、`pages/guide-assistant/index.{js,wxml}`：按独立本机会话ID管理历史，删除当前会话取消在途结果；再生成/编辑正常答案成功后才替换旧末轮，失败和重进保留原文；离线编辑追问保留上下文。回顾中引用旧拒答仍正常显示回顾。
- PASS：最新完整`npm.cmd test` **415/415**，30页面/5Tab静态检查通过，39份WXML零错误，源码预算2006.1/2048KiB（非微信编译包大小）；网站guide/context/provider/公共契约检查通过，Node测试 **33/33**；原审计19个跨模块复现场景均已断言通过。标准测试新增15项，涵盖变体输入、反向校验、十轮再生成、旧记录迁移、账号/迟到保护。
- 两仓`docs/API.md`已同步行为和本机ID/pending.mode说明，HTTP字段未新增。修复映射、测试命令及手机人工验收步骤见[`审计与修复记录`](./GUIDE_ASSISTANT_AUDIT_2026-11-03.md)。当前10类缺陷已通过本地回归；真实GLM答题质量、逐项引用支持度、微信模拟器/真机与发布仍未验收，后续按用户安排。

### 2026-11-03 指南针 AI 对标飞书并行审计（修复前记录）

- 用户明确要求多个子代理同步检测。已由3个子代理分别审计检索、回答边界和会话恢复，主代理独立复跑关键探针，确认10类遗漏：历史学院/年份条件丢失、学院对象误选、短追问/主题误路由、拒答终态误分类、JSON归一化破坏、回顾意图遗漏，以及删除复活、同首问覆盖、再生成失败丢旧答案、离线编辑丢上下文。
- P1优先项为政策适用条件和目标学院错误；其余为P2功能/状态/协议缺陷。结果基于真实原文快照及本地桩，不声称真实模型已输出同样错误。上一轮测试通过不能代替新增场景和真实答题验收。
- 对标本机飞书NKU学习助手公开人设与加载/检索逻辑：加载器1286课程条目、220文档片段（未去重统计），小程序仍18篇/205块，范围差异单列；未擅自扩充指南知识。飞书当前单句检索也不是多轮金标准，可参考其证据边界和成对提交历史约束。
- 本轮PASS：飞书离线42/42，网站相关27/27；另做22组同题检索及19条针对性复现。真实模型对答、飞书外发、真机和发布均未运行。没有业务代码、配置、Key、提交/推送或部署变更，仅新增审计材料和本状态记录。
- 详见 [`GUIDE_ASSISTANT_AUDIT_2026-11-03.md`](./GUIDE_ASSISTANT_AUDIT_2026-11-03.md)。以上为修复前审计证据；10类问题的最新修复状态见上方同日记录，真实模型内容评测仍待完成。

### 2026-11-02 指南针 AI 六类反馈修复（本地代码，未部署）

- 当前任务覆盖推荐追问串题/空召回、回顾上文、历史恢复、已收录知识召回、生成中离页丢问题及回答混拒答六类反馈。没有修改飞书机器人，也没有执行服务端部署、小程序上传、Git暂存/提交/推送。
- 客户端owner：`features/guide-assistant/{controller,response}.js`、`features/learning-compass/api.js`、`pages/guide-assistant/index.{js,wxml}`。发送时保存账号内pending问题与本地ID，恢复时保留已完成历史并要求手动重试；只在成功/业务拒答后计轮次。固定三问已移除，后端未给出原文支持的建议时隐藏；新响应和旧历史均清除混合拒答正文及内部标志。
- 实际服务端owner是相邻网站仓库 `D:/NKU platform/NKU-study-resources/server/`，已本地修复 `guide-assistant-service.mjs`、新增 `guide-assistant-context.mjs`，并调整 `learning-compass-service.mjs` 私有原文投影及 `qwen-provider.mjs` 完成状态校验。未把客户端仓库的 `integrations/` 参考模块冒充生产服务；GLM配置、Key和生产路由未改动。
- 只读生产核对：公开指南列表返回18篇、数据日期2026-08-25，转专业29个学院版本；本地对应205个逐字块。GitHub main的上述三个原有后端owner文件与本地修改前blob一致；Git远端命令连接被重置，因此通过现有GitHub连接器核验相关文件，未声称整仓已同步。
- 契约仅新增可选 `answer_kind` 与 `follow_up_questions`，见`docs/API.md`。校园事实继续要求原文来源；对话回顾和自我介绍由服务端明确区分，不能通过任意模型内容绕过约束。
- PASS：完整小程序 `npm.cmd test` 406/406，静态30页面/5Tab，本地源码2001.7/2048KiB；39份WXML零错误。网站后端guide/provider/public API专项44/44，跨仓adapter→真实检索→原文快照→回顾的进程内测试桩链路通过。未运行真实模型、微信模拟器/真机或生产问答。
- 测试与复现记录见 [`GUIDE_ASSISTANT_FIXES_2026-11-02.md`](./GUIDE_ASSISTANT_FIXES_2026-11-02.md)。本地测试桩、公开数据核对、真实模型和真机验收分开记录；真实模型/真机/线上发布仍待完成。下一步由服务端owner审核网站补丁后按项目流程部署，再进行手机验收。

### 2026-10-30 生存手册入口移至指南（本地完成）

- 用户要求将首页生存手册移到指南页。已移除首页卡片、事件及仅用于该卡片的样式；在指南HiNKU下方、C++笔记上方放置“NKU 计网 软件 人智大类生存手册”，保留学长鸣谢，复用指南已有浅/深主题卡片。原说明页、固定飞书链接及复制打开方式不变。
- 此项覆盖上一节友链接入时“首页保留手册”的位置描述；现在两篇外部文档都从指南访问。首页轮播、公告、社区统计和最近更新未变，无接口变化，未搬运飞书正文。
- PASS：指南/轮播/文档/主题40项，39份WXML零错误，静态30页面/5Tab，源码预算低于2MiB，diff空白检查通过。增加首页无重复入口、指南手册在C++笔记之前及原链接跳转回归；未重复全量测试或原生模拟器/真机验收。
- 未提交、推送、上传或发布。重新编译后确认首页不再显示手册卡，指南可分别打开手册和C++笔记并复制对应原文链接。

### 2026-10-30 指南页新增 C++ 笔记友链（本地完成）

- 用户指定飞书wiki链接`https://nankai.feishu.cn/wiki/Cve2wGjESikMqrkMY7bcEbqgned`。通过已有飞书CLI用户身份只读读取目录及标题，确认原题为“C++ 笔记”；没有修改飞书正文或权限，没有将正文、附件或作者身份搬入客户端。
- 指南首页HiNKU下方、PDF资料上方新增“C++ 笔记”卡片，标注“友链 · 飞书原文 · 编程学习与复习参考”，复用现有浅/深主题样式。点击复用`feishu-document`说明页，复制固定原文链接到浏览器打开，访问权限仍由飞书管理；不承诺游客可读或小程序内嵌浏览。
- 说明页仅通过固定`doc=cpp-notes`选择新入口，其他参数回退原生存手册，不接受任意URL或标题覆盖。原首页生存手册入口、地址和鸣谢保留，未新增路由、依赖、图片或后台接口。
- PASS：轮播/文档/指南/主题专项40/40，39份WXML零错误，静态30页面/5Tab，本地源码预算1995.8/2048KiB（非微信实际包大小），diff空白检查通过。覆盖新入口导航、固定标题/链接、复制失败重试及原手册不受影响；本轮小改动未重复全量测试，未运行模拟器或真机。
- 未提交、推送、上传或发布。验收：重新编译，进入指南，点击HiNKU下方“C++ 笔记”并复制原文，在浏览器按飞书提示打开；同时确认首页原手册仍是原链接。

### 2026-10-30 本轮 main 源码交付

- 交付范围：现有原生小程序的首页、指南针问答与入口、评价列表与投稿、个人中心布局、入场动画、两张轻量运行图片、包体检查脚本及对应测试、README 和本状态文档。下方各节的“本地完成、未推送”是当时任务的历史状态；本节与对应源码同一提交交付。
- `npm test` 全部通过；WXML 39 份零错误；静态检查 30 页面/5 Tab；本地源码预算 1994.2/2048 KiB。未将这些结果视为微信上传或真机验收。
- `artifacts/` 本地验收产物、已决定不落地的 `design/nku-study-v2/` 和 `design/ui-update-20261026/` 示例图稿保留在本机，不纳入本次 Git 提交。PR #58 的独立根目录工程仍不合并；API 契约无变化。

### 2026-10-29 截图反馈修复与评价列表恢复（本地完成）

- 以本节覆盖此前“非首页 UI 补齐”中评价 Tab 的 6 组速览/二级列表方案：用户根据截图要求换回原来的评价。已恢复原“全部课评”列表、20 组分页、课程/教师搜索和原来的“✍ 写评价”胶囊按钮；移除本聊天新增的全部课评二级路由、四个页面文件及共享 controller/list 文件。原评分卡与半星呈现保持。
- “我的”三个入口被裁切的原因是原网格自动列宽与微信原生 button 默认宽度叠加。改为等分 flex，并显式覆盖原生按钮宽度与边距；最近浏览/我的收藏/我的评价均保留直接跳转，统一正文与头卡左右边距、卡片间距及数字文字层级。主题切换按钮也限定等分宽度；登录/头像/本机历史/服务器收藏规则保持不变。
- 评价 Tab 的悬浮按钮显式使用 auto 宽度和紧凑内边距，修复大椭圆遮挡列表；课程详情和本人评价页的圆钮同步限定 112rpx 宽度，避免同类原生样式覆盖。
- 用户补充授权首页“最近更新”仅展示最新 3 条：仅在现有展示转换中按接口最新列表顺序取前 3 条，不足 3 条按实展示，空列表仍不显示该区；首页其他结构和接口不变。
- PASS：`npm.cmd test` 396/396；定向 50/50；WXML 39 份/0 错误；静态门禁 30 页面/5 Tab；源码预算 1994.2/2048 KiB（非微信实际编译大小）；scoped diff 空白检查通过。新增最近更新 3 条/不足 3 条/空值回归。
- 原生模拟器：本轮通过 computer-use 技能查看当前已打开的微信开发者工具，在 iPhone 5 小屏模拟器确认“我的”三个入口均完整显示、评价页恢复“全部课评”和紧凑写评价按钮。个人中心原生截图保存在 `artifacts/profile-fixed-native-20261029.jpg`；不代表登录后的实际收藏数据、深色、大字体和真机通过。开发者工具仍显示原有公共组件选择器警告，本轮未修改该共享组件。
- 未提交、推送、上传微信、发布或向生产提交评价。验收：重新编译后检查个人中心三个入口，评价搜索/分页和写评价登录提示，首页最近更新最多 3 条；手机上补充深色、大字体与登录账号的收藏数量核对。无 API 契约变化。

### 2026-10-29 指南首页 AI 入口精简（本地完成）

- 按用户截图反馈，仅将指南首页的大紫色AI模块缩为透明背景单行入口：小图标、指南针AI、简短说明和「去提问」。移除重复标题、依据标签、首页三条示例及重复底部提示，示例仍在问答页；整行原生按钮沿用 `openAssistant`，不自动发问。样式复用浅/深主题变量，无新增图片或接口变化。
- 修改范围：`pages/guides/index.wxml`、`index.wxss` 与 `test/guide-pages.test.js`。保留已有入口helper及其他并行改动。PASS：指南/AI/主题56项，WXML39文件0错误，静态30页面/5Tab；未做本轮模拟器或真机截图，未提交、推送、上传或发布。人工验收：重新编译，确认搜索下方只有轻量AI入口，点整行正常进入问答，深色无大块亮底。

### 2026-10-29 AI 问答页视觉整理（本地完成，模拟器待登录）

- 仅调整 `miniprogram/pages/guide-assistant/index.wxml`、`index.wxss` 及对应视觉回归断言，保留已有未提交的指南针融合。欢迎区改为左对齐校园手札布局、小标识、宋体标题和简短引导；示例问题合并为轻量列表，标明点击只填入草稿；压缩工具栏与输入栏，统一来源卡片与对话气泡。浅色显式声明页面局部颜色，深色继承现有全局主题，补齐输入、示例和历史抽屉颜色。
- 不改 AI 控制器、认证、会话存储、来源打开及接口契约，不添加图片、依赖或远程字体；不改其他聊天正在调整的评价/个人中心页面。`docs/API.md` 无契约变化。
- PASS：AI 页面/主题定向测试32/32；完整 `npm test` 通过（各组36/136/107/44/73，共396项），WXML检查41文件0错误，静态31页面/5Tab，完整测试结束时本地源码预算1997.8KiB/2048KiB，目标diff空白检查通过。工作区存在并行编辑，数量仅代表本轮测试时快照。
- BLOCKED：微信开发者工具导航/截图返回 `INVALID_LOGIN`，登录状态过期，未获得本轮原生截图；未做真机视觉/键盘验收，未提交、推送、上传或发布。验收：开发者工具重新登录、编译，进入指南针AI，分别检查欢迎/回答/历史记录/断网状态，切换深色并核对输入区与来源原文按钮；小屏和键盘弹起需真机确认。

### 2026-10-29 首页顶部恢复原版（本地完成）

- 用户根据截图明确撤回10月26日的连续紫色masthead方案。仅移除首页新增包裹层，恢复原来的浅色品牌/统计栏、紫色网格搜索区及底部48rpx圆角；深色继续使用现有主题变量。首页WXSS已与当前HEAD原版一致，WXML保留既有HiNKU发布压缩图引用。
- 评价卡、右下写评价悬浮钮、评分校验，以及其他同学的指南针UI和全部未提交改动均保留；没有接口、统计或业务行为变化。10月26日发群示意图仅为历史方案，其首页部分不再代表当前样式，未覆盖旧图。
- PASS：定向首页/轮播/卡片/主题测试35/35，39份WXML零错误，静态检查30页面/5Tab，本地源码预算1989.0KiB/2048KiB，diff空白检查通过。更新首页回归断言以锁定原版分区与公告位置。
- 本轮仅模板/样式局部恢复，未重复完整测试，未运行原生模拟器/真机，未提交、推送或上传发布。验收：开发者工具重新编译，确认首页顶部恢复浅色栏和紫色网格圆角区；切换深色后文字仍可读。

### 2026-10-29 指南针 PR 视觉融合（本地待验收）

- 基于 PR #58 的欢迎、示例提问、轮次提示与来源分层思路，在现有 `miniprogram/pages/guides/` 和 `miniprogram/pages/guide-assistant/` 原生页面中完成本地 UI 融合。指南首页现在有南开紫问答主卡、三个示例问题；示例仅带入草稿，不自动发送。回答页显示轮次、适用范围、时效提醒、引用来源数量及来源发布日期/定位（有数据时）。
- 保留当前 `POST /guide-assistant/answers`、Bearer 登录、10 轮会话、本地记录、develop-only 模拟及来源安全打开器；未引入 PR 根目录工程、`/compass/ask` 或其未校验 web-view。没有 API 契约变化，`docs/API.md` 不变。PR #58 仍待贡献者修正，本地 UI 融合不等于合并 PR。
- PASS：定向测试 48/48；完整 `npm test` 通过，WXML 39 份零错误，静态检查 30 页面/5 Tab；本地源码预算 1988.7 KiB/2048 KiB，`git -c core.whitespace=cr-at-eol diff --check` 通过。未进行微信开发者工具模拟器和真机视觉验收；未提交、推送、上传或发布。

### 2026-10-29 PR #58 指南针 AI 前端审查（暂不合并）

- [PR #58](https://github.com/mzk-C4/NKU-study-wxapp/pull/58) 由 `Coder-YourAdm` 提交，目标为 `main`，head 为 `b090e499d50a833729ac9bb56900c51666b82c2a`。GitHub 的 `test` 检查通过且文本可合并；本轮已提交 [要求修改的审查意见](https://github.com/mzk-C4/NKU-study-wxapp/pull/58#pullrequestreview-5692525277)，状态为 `CHANGES_REQUESTED`，未合并或关闭 PR。
- 阻塞：PR 在仓库根目录另建 `app.json`、`pages/`、`components/`、`utils/`，但实际工程根为 `miniprogram/`，所以现有微信包不会加载这些页面；新 `app.json` 还登记了未随 PR 提供的根目录页面。其 `/compass/ask` 与当前 `/guide-assistant/answers`、Bearer 会话契约不一致；来源 web-view 未验证传入 URL，模拟模式缺少现有 develop-only 隔离。PR 未增加覆盖新文件的测试，现有 CI 成功不能证明该独立根目录工程可运行。
- 下一步：贡献者将页面与组件接入现有 `miniprogram/`，复用当前 API/登录/来源校验与开发模拟规则，补齐相关测试后请求复审。当前主分支未因审查改变；本地未提交的 UI、包体与设计材料保持原样。

### 2026-10-29 非首页 UI 补齐（本地源码，未发布）

- 参考目录：`D:/NKU platform/整理结果/小程序UI改动`；实际开发仓库为 `D:/NKU platform/NKU-study-wxapp`，整理目录中的项目副本未改。保留任务开始时的既有修改；首页所有文件的 SHA-256 与本轮开始时一致，不回滚已有首页状态。
- 课程评价沿用已有左侧评分、教师名、右上日期、正文右侧点赞和悬浮写评价布局；星级改为按原分数裁切填充，3.5 为半星、4.9 为第五颗九成星。样本不足且不展示均分时也不展示有色汇总星；缺失分数保持“未评分”。不推断正文情绪、不修改历史分数、不变更后台审核规则或 API。
- 评价 Tab 默认仅展示 6 组课评，新增“全部课评”二级页（每页 20 组）；主页面搜索仍可查询全部分组并分页，清空搜索恢复 6 组，进入二级页保留查询词。共用 controller 和列表模板，保留原分组详情导航、点赞及投稿登录门禁。
- “我的”顶部最近浏览、收藏、本人评价改为原生按钮直接进入原页面，移除下方三个重复菜单入口；登录、头像、外观和学习信息功能保持。评价 Tab 与“我的评价”采用圆形悬浮写评价入口并预留底部安全区；本人评价页补齐加载、失败及重试展示。
- PASS：最终 `npm.cmd test` 395/395；`python scripts/check-wxml.py miniprogram` 41 份/0 错误；静态检查 31 页面/5 Tab；源码预算 1998.0/2048 KiB（非微信实际编译包大小）；本轮相关文件 scoped diff 空白检查通过。新增回归覆盖半星/小数星、首页列表限制、全列表分页、搜索重置及编码导航。
- BLOCKED：官方 CLI `islogin` 返回 true，但 `open --project` 实际失败，返回 `INVALID_LOGIN / access_token expired`；因此本轮没有原生模拟器/真机视觉验收，不使用离线示意图替代。没有 Git 提交、推送、微信上传、发布或生产写入。
- 下一步：重新登录微信开发者工具后编译，验收“评价 → 全部课评 → 课程评价”搜索和返回，确认半星/小数星、长教师名和点赞；“我的”三个快捷入口各点一次，并检查“我的评价”悬浮入口。浅/深模式和小屏分别确认按钮不遮挡最后一条内容。历史评分与正文不符仍交由后台维护方核查。

### 2026-10-26 首页与课评 UI 修复（本地完成，历史评分待后台核查）

- 输入为用户指定的`整理结果/小程序UI改动`中4张问题截图；截图中的“我的评价”实为课程评价详情的写评价底栏，因此改动对应`pages/course-reviews`，没有改造个人评价记录页。
- 首页品牌、站点统计、标题和搜索纳入连续的南开紫masthead，移除网格与不规则底部圆弧；公告仍在搜索和轮播之间，社区花币、轮播顺序、统计和其余功能不变。沿用原生页面及现有浅/深主题变量，不引入新框架或运行图片。
- 评价卡：左侧数字评分徽标，教师名与小星级居中列、时间右上，点赞改为正文右侧原生button，继续调用原有受保护点赞接口；写评价底栏改为右下112rpx悬浮圆钮并预留底部安全区及滚动空间，原登录门禁和课程导航保持。
- 新评价原本已默认rating=0，不是自动五星；本轮强化主动评分提示、1～5整数校验、可访问原生星级按钮和提交前星级/正文核对文案。历史无效/缺失评分不再夹成0或5，显示“未评分”；有效评分按服务端原值显示，不根据正文情绪猜分或隐藏。
- **未解决的后台项**：截图中“事多分低”却显示五星的历史条目仍需网站维护方核对原始评分与历史导入默认值。不能从截图断定误评分；若原始值缺失，应由后台统一决定不参与聚合或审核隐藏，并同步列表、均分、样本量与公共硬币有效评价数。本轮没有生产审核、改分、隐藏或数据库写入，也没有声称已处理旧数据。
- PASS：完整`npm test`391/391（36契约、133页面、106搜索指南、44内容、72指南针），静态检查29页面/5Tab；35项定向测试、38份WXML零错误；本地源码预算1976.2KiB/2048KiB（非微信实际编译包大小）；scoped diff空白检查通过。既有10月24日压缩修复及未跟踪材料原样保留。
- BLOCKED：开发者工具`open_project_window`返回`APPID_ERROR/需要重新登录`，本轮未继续扫码登录；原生模拟器、真机、小屏和深色主题需用户登录后验收，不把离线浏览器示意图当作原生验收。未提交、推送、上传微信、发布或发送群消息。
- 已生成`design/ui-update-20261026/NKUStudy-UI改动示意-20261026.png`及自包含HTML，按当前WXSS离线排版，中文文字原生渲染；图内课程、评价与数量明确标注示例/未发布。渲染脚本只供设计交付，不进入小程序包；副本及发群说明放回用户输入文件夹。

### 2026-10-24 上传80051包体超限修复（未重新上传）

- 用户上传错误为source size 2496KB exceed max limit 2MB。不是普通网络不可达；前几轮设计参考版本留在miniprogram内且未排除，加上较大的启动图和HiNKU界面PNG，增加了实际代码包。
- project.config.json明确排除5张无运行引用的社区设计旧稿，以及已有发布用JPEG替代的启动PNG和HiNKU界面PNG。源文件保留，没有删除；海棠当前插画、地图照片和内测群二维码原图继续随包使用。
- 新增发布副本：launch-logo-release.jpg（512×512，62240字节，原PNG255949字节）及hinku-preview-release.jpg（621×693，55222字节，原PNG177198字节），图片尺寸不变。已切换两个WXML引用，并更新启动图本地资源断言；PNG与品牌master均保留。
- 新增scripts/check-package-size.js与npm run check:package-size，接入check:miniprogram/完整测试链。按当前packOptions逐文件计算本地源码预算，超过2MiB失败；发现运行代码直接引用已排除图片也失败。这是本地保守统计，不能当作微信实际编译包大小。
- PASS：按本地排除规则为1973.7KiB／2048KiB，排除865.4KiB（含既有旧页面规则）；完整npm test 388/388，静态检查29页面/5 Tab，相关专项30/30，WXML38个零错误。发布JPEG已目视检查，scoped diff通过。
- 未执行微信上传或预览代码推送，不能声称上传成功或给出微信实际重打包数字。开发者工具现有代码质量面板仍显示此前扫描记录，不据此替代新包核验。下一步用户重新编译并上传；若仍报体积错误，以新错误中的实际size继续核对。
- 本轮未提交、推送、部署或修改生产统计。原始图片、二维码与业务功能保持；GitHub不会自动获得本地修复。

### 2026-10-24 GitHub main 同步

- 用户授权继续更新 Git 仓库。读取当前 API、README、状态 owner、改动范围及最近交接后，确认本地 `main...origin/main=0/0`；新增三维网页工程、原生接入、社区花币、指南针 AI 开发接线、入场动画、测试和相关文档与既有工作区状态一致。本次只做仓库交付，不改生产服务或微信发布状态。
- 提交范围：202 个文件，包括 `web/campus-map/` 独立源码及许可、`integrations/guide-assistant/` 服务接线模块、小程序原生页面/资源、API 与交接文档、回归测试；按原工作区变动移除 3 张无代码引用的 v1 品牌源图，保留 v2 图。README 同步当前功能和边界，修正旧的 AI 停用说法与目录结构。排除本机 `artifacts/` 测试截图、操作记录及此前明确停用的 `design/nku-study-v2/`；两目录未删除，也未纳入提交。
- PASS：本地 `npm.cmd test` 退出码 0，静态检查 29 页面/5 Tab；`python scripts/check-wxml.py miniprogram` 为 38 文件/0 错误；独立网页 `npm.cmd run build` 通过（Vite 对 500 KB 以上 chunk 给出体积提示）。项目源码与新接入文件 scoped staged 空白检查通过；导入包的第三方许可原文仍有原有尾空格提示，未改写许可或受保护来源文件。候选项目文件未匹配私钥/常见长令牌模式。
- Git 交付：源码提交 [8b5c27a](https://github.com/mzk-C4/NKU-study-wxapp/commit/8b5c27a267e849bd95618c6584aace9b21af5026) 已推送 `origin/main`，独立 `ls-remote` 核对远端精确 SHA 一致；[CI 40066373324](https://github.com/mzk-C4/NKU-study-wxapp/actions/runs/40066373324) 对应同一 headSha，completed/success。没有修改系统或全局 Git 代理、证书、SSL 校验和分支保护。
- 剩余验收：AI 真实网站路由、模型 Key、知识审核与手机答题；社区花币真实账号下载/评价审核；三维校园手机搜索、返回与跨账号分享。未执行微信上传、审核或发布；正式包不会因 Git 推送自动更新。

### 2026-10-24 入场动画加入南开风格图标

- 用户提供 `assets/branding/nkustudy-avatar-v2-nankai-master.png` 并要求接入入场动画。保持原图不变，生成小程序本地副本 `miniprogram/assets/branding/launch-logo.png`（512×512，255949字节），置于NKUStudy字标上方。
- 图标复用原生淡入/缩放和一次扫光，适配浅/深背景与减少动态效果偏好；图标失败时隐藏图片区域，计时不依赖图片加载。仅使用opacity/transform动画，不增加JS动画循环。原1.8秒时长、首页冷启动一次、跳过/离页清理及并行加载逻辑保持。
- 新图标布局使用240rpx圆角框，同时局部覆盖微信默认跳过按钮宽度，使按钮靠右显示。个人页、花币与后端规则未变，原有branding/v1删除是既有工作区变化，未干预。
- PASS：launch-intro/theme/home-carousel现有测试22/22；静态检查29页面/5 Tab；38个WXML零错误；scoped diff通过。本轮仅局部视觉改动，未重复全量回归。
- PASS 模拟器：临时保持动画可见，分别检查浅/深图标、字标、页脚和跳过按钮位置；预览完成后恢复主题、隐藏动画、恢复TabBar，未持久化测试状态。该静态预览不替代真机1.8秒播放与快速跳过点按验收。
- 没有上传、发布、提交或推送。人工查看方式：重新编译后冷启动进入首页，确认图标淡入/扫光，1.8秒后恢复首页，返回Tab不重播。

### 2026-10-24 全社区基数完成回交（当前状态）

- 用户提供 `COMMUNITY_SUPPORT_BASELINE_RESULT_20261024.md` 并确认“这回好了”。维护方报告生产版本 `20261024-community-baseline-r3`、迁移标识 `community-baseline-20261024-v1`，状态PUBLIC_BASELINE_DEPLOYED_AND_VERIFIED，0/0/revision0已迁为991/1477/revision1。
- PASS 本轮独立无凭据GET/home：HTTP200、no-store，flowers=991、coins=1477、revision=1，enabled/download_reporting/personal_stats均true，接口仍为v1。不修改客户端统计计算，不额外叠加基数。
- 维护方回执报告迁移比较全部个人统计摘要后确认personalStatsUnchanged=true，隔离环境已验证幂等、历史冲正、重启和投影重建；这些是维护方证据，本轮未独立重跑。真实账号下载/审核和手机端验收仍未完成。
- 已同步API、花币接线和基数交接的当前事实；迁移前审计JSON及执行前记录保留为历史。没有重复迁移、生产写入、服务器命令、提交/推送或微信上传。
- PASS 模拟器同步读取首页组件：flowers="991"、coins="1477"，应用界面已读到新公共量。一次等待异步loadHome返回的自动化调用超时，未计作通过；随后同步读取成功。线上生效也有独立HTTP响应支持。

### 2026-10-24 全社区历史基数（执行前交接记录）

- 用户明确要求全社区鲜花从现有资料总量、硬币从现有评价总数开始。仅调整公共起点，个人统计与等级保持真实个人行为口径；该要求取代此前“公共历史全部不计”的产品约定，但尚未改变生产后台。
- PASS 只读核验：2026-10-24 12:17:44北京时间，search-index有991条resource、991个唯一ID、无缺失；review-groups收到并核验925个唯一分组，review_count合计1477、无非法值。925不是评价总数。home公共花币仍0／0、revision0。
- 数据参考快照见 [baseline-audit-20261024.json](./assets/community-support/baseline-audit-20261024.json)。后台执行时须重核权威快照；不能盲目覆盖新计数，不能将资料量描述为历史下载次数。
- 已形成 [后台迁移交接](./COMMUNITY_SUPPORT_BASELINE_HANDOFF.md)：一次性迁移标识、防重复初始化、历史评价按稳定ID去重与审核冲正、并发新增保留、revision推进、个人和注销归属不变、备份与重建兼容。维持v1接口，客户端直接显示服务端含基数总量，不叠加本机常数。
- 客户端规则说明已将“历史不补计”明确限定个人，兼容公共基数迁移；17项贡献测试通过，38个WXML零错误。没有修改统计公式，没有生产写入、迁移、提交/推送或微信上传。
- 现有工作区只有小程序及AI待集成模块，没有可编辑的网站后台运行仓库。已向用户询问后台路径或按此前约定交给后台同学；实际持久化初始化和上线核验尚未完成。下一步由后台执行并回交/home总量与revision，再核验新行为和个人量不变。

### 2026-10-24 海棠南开紫调色（当前配色）

- 用户要求海棠增加紫色调以融入全局南开紫。使用内置image_gen只调整花瓣、花苞和飘落花瓣为淡紫／紫边线，保留海棠花型、细金蕊、暖金N金币、暖纸色背景及两处不同构图。
- 轮播使用 `community-haitang-purple-banner.jpg`（1200×400，99721字节）；独立统计卡使用 `community-haitang-purple-emblem.png`（256×256，82642字节、保留透明度）。`flower.svg` 同步淡紫花瓣与紫色轮廓；旧粉白版保留作参考。完整调色提示词在 [插画来源](./assets/community-support/prompt.md)。
- PASS：首页／轮播／花币相关测试39/39，静态检查29页面/5 Tab，38个WXML零错误，SVG解析及scoped diff通过。原生模拟器已检查第5张轮播与下方统计卡图片成功加载、淡紫海棠、金色N与计数小花的一致性。
- 本轮仅改资源引用、SVG配色与说明文档，未改计数规则、个人贡献或业务接口；没有提交、推送、微信上传或发布。真机视觉待正常使用验收。

### 2026-10-24 海棠意象与轮播／统计卡区分（上一版视觉）

- 用户要求两处避免同图重复，并追加以海棠意象呼应周总理。第5张轮播保留校园建筑、书页与N金币的完整场景，将花枝改为粉白海棠；下方改为简洁统计卡，右侧只放独立透明“海棠＋N金币”徽标，不再铺设横幅背景。
- 原生标题为“社区共建足迹”，文案“海棠寄情 · 同学共建”；紫色鲜花统计块与暖金硬币统计块区分，数字加大，继续明确全社区累计与「我的」个人贡献的区别。统计、等级与轮播顺序未变。
- 使用内置image_gen制作独立徽标并编辑两张海棠插画；运行资源为 `community-haitang-banner.jpg`（1200×400，106542字节）与 `community-haitang-emblem.png`（256×256，77946字节、保留透明度）。`flower.svg` 统一粉白海棠与金色花蕊。提示词及版本说明在 [插画来源](./assets/community-support/prompt.md)。
- PASS：现有首页／轮播／花币专项39/39；38个WXML零错误；SVG XML解析、scoped diff检查通过。模拟器已检查第5张轮播与下方独立统计卡构图区别、海棠与N可辨认、图片成功加载及真实0计数。此前静态检查29页面/5 Tab通过；本次纯视觉调整未重复全量388项回归。
- 本轮未上传、发布、提交或推送，没有生产记账写入。真机视觉仍待用户正常使用验收。以下共用图片的描述为上一版设计记录。

### 2026-10-24 社区花币插画卡片与第5张轮播（上一版布局）

- 用户要求再次调整花币位置、绘制匹配小程序风格的独立图，并明确区分社区与个人。首页计数从紫色标题区移到轮播下方插画卡，标注“全社区累计”，保留仅图标＋数字；提示“个人贡献与等级请到「我的」查看”。个人页及记账逻辑不改。
- 使用内置image_gen生成暖纸色、南开紫、暖金校园书本插画；根据用户追加要求再次编辑，突出金币中央清晰的N及紫色花朵。运行图片为 `miniprogram/assets/support/community-garden-n.jpg`（1200×400，100414字节）；原始输出保留，绘图与编辑完整提示词见 [插画来源](./assets/community-support/prompt.md)。文字及实时统计使用WXML渲染，图片加载失败仍保留说明与计数。
- 轮播现为6张：资料→评价→指南→HiNKU→社区花币→飞书内测群。第5张与下方卡片共用新插画，点击“了解花币规则”打开现有规则弹窗；原内测群二维码移到第6张，HiNKU仍第4张。
- PASS：完整 `npm test` 388/388；静态检查29页面/5 Tab；38个WXML零错误；scoped diff通过。模拟器已检查第5张轮播与下方社区卡的布局、N金币及紫花、真实0计数、原生文字；实际点击新轮播确认规则弹窗打开。没有用模拟数字替代统计，没有生产记账写入。
- 没有提交、推送、微信上传或发布；手机端视觉及点击仍待正常使用验收。以下“紫色标题区”的微调记录为此前历史布局，以本节为准。

### 2026-10-24 首页花币位置微调

- 按用户截图要求，将花/币计数从顶部品牌栏移到紫色主视觉区，与“选课前，先来查一查”同排靠右；仅保留图标和数字，用半透明胶囊适配紫底。品牌栏恢复仅站点运行时间与访问数，减少上部高度。
- 复用原统计组件，新增局部hero外观，不改变计数、规则点击及个人页样式。标题区允许小屏自然换行。
- PASS：首页/轮播/花币相关现有测试39/39；38个WXML零错误；scoped diff无新增空白错误。原生模拟器截图已检查标题、图标计数、搜索框及顶部统计位置正常。完整388项回归沿用此前接口适配证据，本次仅布局调整未重跑全量。
- 未提交、推送、上传微信或发布。

### 2026-10-24 花币正式 v1 接线（当前状态）

- 后台维护方通过 `NKUStudy-community-support-API-LIVE-20261024.md` 回交网站版本 `20261024-community-ui11-r2`，三个能力开关已开启。文档“客户端尚未实现”为旧状态，客户端在10月23日已接线，本轮按正式约定完善。
- 只读公网核验 PASS：health=200/status=ok；home=200，enabled/download_reporting/personal_stats均true，首次flowers/coins/revision为0、no-store；无凭据me/community-support=401/AUTH_REQUIRED。没有读取或输出Token。
- 客户端补齐课程资源条目的course_id，阻止缺少课程上下文的课程事件；学校指南公开来源可上报，客户端内置学生PDF显式不报。登录失效后停止该次上报；切换有效账号只计公共量，401/429不匿名重发。
- 统计关闭/503后清除旧数字与个人卡片，保持revision高水位，关闭前迟到成功不恢复旧统计；首页网络失败显示暂无统计。评价提交只提示审核公开后计币，不依赖旧提案的提交回执；启用前下载及评价不补计，规则与状态文案已更新。
- PASS 完整 `npm test`：388/388（36契约、130页面、106搜索指南、44内容、72指南针），静态检查29页面/5 Tab，38个WXML零错误。专项覆盖401/限流不重发、失效会话、503/迟到响应、合法课程上下文和本地PDF不上报。
- PASS 开发者工具实际运行：登录状态就绪，首页组件从线上读到花0/币0；既有登录账号个人统计请求成功，个人页花0/币0、Lv.1、距下一级各10、两项进度0%。只提取统计与状态验证，未输出身份或凭据；这项本人读取已超出回交文件“成功本人请求尚未验收”的旧状态。
- NOT_RUN：生产下载记账POST、评价投稿/审核/撤回/恢复、同事件生产重放、注销、跨设备与手机端完整流程；后台报告84项隔离测试及138对路由文档为维护方证据，本轮未重跑。没有生产业务写入、服务器操作、提交/推送、微信上传或发布。
- 契约及人工路径已更新到 [API.md](./API.md) 和 [COMMUNITY_SUPPORT_HANDOFF.md](./COMMUNITY_SUPPORT_HANDOFF.md)。下一步：真机正常下载参与统计的课程文件，返回首页与「我的」核对花数；使用真实选课评价确认公开后计币。

### 2026-10-23 鲜花、硬币与本人等级（客户端完成，后台待接入）

- 本节为10月23日历史记录；后台上线及本人统计成功读取的当前状态以上方10月24日专节为准。
- 用户确认只在每个人自己的「我的」页保存并展示个人贡献，不新增公开贡献者主页。首页右上为花／币图标与数字，无中文名称；计数说明位于协作者下方。
- 成功下载挂接鲜花事件，评价以后台审核通过后的有效记录记币。下载失败、复制链接、重复回调不计；下载前捕获登录身份，下载中切号不会归给新账号。感谢弹窗可关闭或本次使用不再提醒，支持入口复用原网站入口，不增加小程序支付。
- 等级规则为 `1 + floor(min(flowers, coins) / 10)`；个人页显示两个累计和两条升级进度。旧账号迟到响应不显示，无个人统计永久缓存。
- 网站后台尚未提供新计数契约。客户端只在首页有效 v1 能力声明后请求新端点；当前显示“—”，不伪造累计、不声称已记账。持久化、跨设备同步、审核事务、防刷及生产部署交给后台同学，详见 [COMMUNITY_SUPPORT_HANDOFF.md](./COMMUNITY_SUPPORT_HANDOFF.md)。
- 自动化：完整 `npm test` 384/384，通过小程序静态检查（29 页面／5 Tab）；38 个 WXML 零错误，贡献专项14项通过。模拟器发现并修复原生 require 不支持省略目录 index 的问题，已增加回归断言。
- 模拟器已检查首页图标、个人统计未接入状态、感谢弹窗和运行时临时样例的深色进度条；样例不是生产数据，不写入存储，检查后已重新编译清除。按钮局部覆盖微信默认宽度，避免关闭按钮偏位。真机下载→阅读→返回感谢、真实后台记账、跨设备和审核联调仍待后台接入后验收。
- 本轮未提交、推送、上传微信版本、发布或修改生产后台；其他聊天的 AI、地图、字体和启动动画改动保留。

### 指南针 AI 开发分工与答题边界审核（最新调整：2026-10-24）

- 用户已确认首期做基于现有指南的学习生活问答，最多10轮、整段返回、明确来源与资料不足处理；暂不增加语音、图片、流式输出、跨设备历史、课程推荐或通用聊天。
- 客户端已恢复入口/路由/请求适配，复用旧对话及来源打开器；增加仅develop显式开启的mock、按账号隔离的30天本机会话、旧请求与账号切换保护。旧版无账号标记记录保留但不迁入。
- 交付`integrations/guide-assistant/service.cjs`作为网站后端待集成模块：已发布指南检索、来源ID回填、条件不足拒答、输入校验、单进程限流、总超时及供应商适配。不启动第二套生产服务，没有修改归档网站快照，也未挂载或部署网站生产接口。

各成员完成任务并提交交付物，经核验后勾选。下列任务按最新飞书文档同步，保留未确认状态；现有代码和材料作为开发基础。

#### 沈弋皓｜后端与模型开发

- [ ] 完成AI服务在现有网站后端的代码集成，接入现有登录鉴权，交付接口说明和请求/响应示例。
- [ ] 接入模型调用，确认供应商参数、返回格式及服务不可用时的处理。
- [ ] 完成已发布指南检索与上下文组织，保留学院、入学年份和学年等适用条件。
- [ ] 完善提示词及资料不足、来源冲突和超出范围时的回答规则，不编造办理要求。
- [ ] 完成引用来源校验和来源信息回填，保证答案能够关联真实可核验的指南。
- [ ] 完成服务端限流、总超时、有限重试及日志脱敏，并验证异常情况。
- [ ] 整理并核验知识清单、来源时效和50道评测题参考答案；配合刘铠嘉、崔世旭审核AI答题边界，按反馈修正检索、提示词与回答规则。
- [ ] 完成后端测试及真实联调，向邵游堃交付后端版本、配置项说明和部署交接包。

#### 洪修睿｜页面呈现与接口接线

- [ ] 完成指南针首页AI入口，确保能够进入问答页面。
- [ ] 完成指南搜索到AI页的跳转，搜索词只带入草稿，不自动发送或混入旧话题。
- [ ] 完成问答页面的输入、发送、等待与整段回答展示，并连接王绅右提供的对话控制逻辑。
- [ ] 完成答案Markdown、适用范围、时效提醒和引用来源卡片的展示。
- [ ] 完成来源原文打开、打开失败提示及安全链接复制。
- [ ] 完成客户端接口适配，与沈弋皓、王绅右联调，并补充页面和接口相关测试。
- [ ] 完成浅色/深色、小屏和大字体页面检查；验收后完成客户端集成、体验版交付及发布流程。

#### 王绅右｜对话状态、登录与可靠性

- [ ] 完成多轮对话历史组织及最多10轮的限制，第11轮引导新开话题。
- [ ] 完成追问、补充条件及新话题逻辑，避免不同话题之间串上下文。
- [ ] 复用现有微信登录，完成未登录和登录过期后的恢复；保留可恢复的问题，由用户主动再次发送。
- [ ] 完成按账号隔离的本机会话与历史记录，检查账号切换及30天保存机制。
- [ ] 完成断网、超时、限流、模型不可用等异常处理和手动重试，失败不增加完成轮次。
- [ ] 完成重复点击、退出页面、迟到响应和迟到登录/401保护，避免重复请求或覆盖新账号状态。
- [ ] 补充对话、登录和会话测试；组织iOS/安卓整体验收、来源抽查及50题实际评测，记录并复测问题。

#### 邵游堃｜服务器配置、部署与运维

- [ ] 检查现有服务器运行环境，核对HTTPS、反向代理、请求体限制和超时配置。
- [ ] 根据沈弋皓的配置说明，在服务端配置模型Key、供应商地址及模型参数。
- [ ] 部署测试环境并配合联调，验收后发布后端，完成健康检查和访问验证。
- [ ] 检查运行日志，准备并验证后端回滚方案，提交部署与回滚记录。

#### 丁宇鑫｜AI辅助材料整理

- [ ] 用AI生成并整理50道评测题及参考答案草稿；交沈弋皓核验知识依据、刘铠嘉和崔世旭审核答题边界后，供王绅右开展实际评测。
- [ ] 用AI整理知识清单草稿，标注来源、适用范围及时间限制，交沈弋皓核验。
- [ ] 用AI整理提示词候选和页面文案，分别交沈弋皓、洪修睿审核。
- [ ] 用AI整理使用说明、演示脚本和评测记录模板，按团队回交结果补齐材料。

#### 刘铠嘉｜内容范围与引用依据

- [ ] 梳理并确认AI可回答、需要补充条件和应拒答的范围，形成边界清单及代表性例题。
- [ ] 核查官方规定与学生经验的区分，检查学院、入学年份、学年和过期通知限制，不允许跨范围套用。
- [ ] 审核答案是否有真实且充分的引用依据，排查伪造来源、无依据补充及过度推断。
- [ ] 检查录取、毕业资格和办理结果等问题，确保AI不替学校作决定或保证结果，缺少条件时明确核实方向。
- [ ] 提交内容边界审核记录和待修正项，交沈弋皓修复后复审，确认问题闭环。

#### 崔世旭｜拒答边界与对抗测试

- [ ] 审核并补充边界测试题，覆盖材料不足、来源冲突、跨学院、过期政策及诱导性提问。
- [ ] 检查应拒答时是否明确拒答，资料不足时是否提出有效补充问题，同时避免对有充分依据的问题过度拒答。
- [ ] 测试越权指令、提示词注入、假引用和隐私套取，确认不会输出内部信息、凭据或编造依据。
- [ ] 检查多轮追问、歧义问题及话题切换，确认历史消息和用户诱导不能绕过答题范围。
- [ ] 记录测试问题、实际回答、依据与审核结论；由沈弋皓修复、王绅右回归后，与刘铠嘉共同复审发布前的边界问题。

- 最新呈现要求：不再列工作量参考或比例，改用按人分组的可勾选任务清单。沈负责后端开发、邵负责服务器部署；洪负责页面与接口接线、王负责对话/登录/会话和可靠性，洪、王的客户端任务衔接方式沿用原安排。同一页面共同修改前先交接。知识审核归沈，来源抽查归王。下方原两周计划中的旧角色分配为历史记录，以本节最新分工为准。
- API Key到位前按模块使用mock联调并准备部署；到位后依次由沈交付后端版本→邵配置Key并部署测试环境→沈/洪/王真实联调→沈核验知识、刘/崔审核答题边界、王组织来源抽查与真机验收→经审核的50题真实评测→边界问题由沈修复、王回归、刘/崔复审通过后，邵发布后端、洪交付小程序、王复测。后端回滚归邵，客户端回退归洪。
- 最新调整：已按用户要求互换丁宇鑫与王绅右的整组任务。王负责对话、登录、会话与整体验收；丁负责AI辅助材料。通过飞书企业通讯录分别唯一匹配刘铠嘉、崔世旭，并在文档中以@成员加入后续答题边界审核。刘侧重内容范围/引用依据，崔侧重拒答边界/对抗与多轮绕过测试，沈技术修复、王回归后由刘/崔复审。
- 飞书同步：[开发分工与审核清单](https://nankai.feishu.cn/wiki/RDgXwqoAEig8fokVhqfcr7Xmnaf) revision 51，7人的标题、任务描述、协作说明及简称均使用已核验的飞书企业@成员；共40项原生复选待办，内容及勾选状态保持不变。当前只更新职责文档，没有修改运行代码或执行部署。
- 交接与人工验收：[GUIDE_ASSISTANT_HANDOFF.md](./GUIDE_ASSISTANT_HANDOFF.md)。知识清单及50题均标为pending审核，实际模型结果为NOT_RUN；材料结构检查不等于知识发布或模型效果通过。
- PASS 本地：完整`npm test`共370/370（36契约、130页面、106搜索指南、27内容、71指南针专项），静态检查29页面/5 Tab；新增测试覆盖开发模拟隔离、真实模式登录前阻断、账号切换/失效、迟到登录/200/401、来源打开、服务端鉴权/输入/检索/引用/限流/并发/总超时/重试。测试日志`artifacts/guide-assistant-full-test.log`。scoped diff按既有CRLF兼容选项检查。
- PASS 开发者工具：AI页WXML编译（codeLength 43287）及WXSS编译；原生模拟器欢迎页、带开发演示标识的mock回答与1/10轮次、mock资料不足追问状态、浅/深显示已检查。截图`artifacts/guide-assistant-welcome.jpg`、`artifacts/guide-assistant-mock-answer.jpg`、`artifacts/guide-assistant-mock-dark.jpg`。模拟器临时mock会话及主题设置已恢复，真实微信登录、来源原件及生产模型未调用。
- 工具限制：编译打开与运行时导航不是同一步；两次在热刷新返回首页后发起的automation_evaluate等待超时，未计为通过。核对当前页面后，通过显式运行时导航及同步触发/单独读取状态完成上述模拟检查，没有据此修改网络重试或生产逻辑。
- NOT_RUN：真实供应商及Key、网站路由挂载与部署、知识清单人工核验、经审核的50题模型效果、iOS/安卓手机与微信上传。没有部署、上传、审核、发布、提交或推送。



### 2026-10-23 首页原生流光入场动画

- 已获用户确认接入范围：只在冷启动直接进入首页时播放约 1.8 秒；不是新增启动路由，不修改微信自身加载画面。返回首页、切换 Tab、暖启动不重播；分享/扫码直达其他页面不会被强制转到首页，之后访问首页也不补播。
- 所有权：`features/launch-intro.js` 持有 App 内存门禁和有界计时器；`app.js` 只在 onLaunch 初始化资格、onHide 取消未消费资格；首页消费一次资格并在跳过、onHide、onUnload 时取消计时器与恢复 Tab。`components/launch-intro/` 用原生 WXML/WXSS 绘制浅/深光晕、扩散细圈、字标扫光、副标题和校训；无视频、网络字体、新依赖或额外请求。遵循动画性能技能，主要动画属性为 transform/opacity，支持减少动态效果媒体查询降级。
- 首页请求照常并行；轮播暂停、公告遮罩暂不渲染，但公告未读状态不丢失，动画结束后正常显示。最终 240ms 淡出，1800ms 定时移除，不依赖 animationend 或网络成功；晚到的 hideTabBar 回调会再次恢复导航。深浅色继承现有手动主题，不另建偏好。
- PASS 本地：新增 8 项回归覆盖资格消费、分享直达、后台取消、时间上限、重复启动、跳过/隐藏/卸载、导航异步竞争、缺失 API、真实 App/Home 生命周期、主题与模板契约。相关专项 37/37；完整 `npm test` **349/349**（36 契约、130 页面、106 搜索指南、27 内容、50 历史指南回归），静态门禁 28 页面/5 Tab；WXML 37 文件/0 错误；scoped diff 空白检查通过（兼容既有 CRLF）。
- PASS 模拟器：冷启动后首页存在 controller、动画最终 introVisible=false；运行时重放已有控制器确认动画可显示；浅色与临时深色组件截图分别见 `artifacts/launch-intro/light-20261023.jpg`、`dark-20261023.jpg`，深色截图仅临时修改页面 themeDark，没有写入用户偏好，不能代替整套深色导航栏验收；已调用 onShow 恢复本机浅色。指南 Tab → 首页后 introVisible=false、introLeaving=false，截图 `returned-home-20261023.jpg`。
- 限制：开发者工具初始化/热刷新与短时动画自动化曾发生 `timeout waiting for automator response`，一次 skip 事件查找返回 `no such element`（短动画已结束），均不计入通过；没有据此修改业务逻辑。跳过清理有本地测试，真实按钮点按、低端机帧率、iOS/Android、大字体、真实冷启动/分享仍待手机验收。原生导航栏仍由现有主题管理，不用网页层伪造系统胶囊或覆盖微信启动屏。
- 人工验收：开发者工具以首页为编译入口重新编译 → 观察自动结束/Tab 恢复；再次编译后立即点“跳过”；切指南再返回应不重播；「我的」切深色后重新编译查看深色；以课程详情为入口编译应直接打开详情。断网时动画仍按时结束，保留原页面错误与重试。
- API、登录、下载、地图和其他业务未改变；保留既有地图、字体、配置与设计目录改动。仅新增测试接入 package.json 的页面测试，不覆盖已有三维地图测试。本轮未提交/推送、上传、审核、发布或修改生产配置。

### 2026-10-21 修复校园导览正式环境入口关闭（最新）

- 用户先反馈旧预览二维码不可用，随后提供正式版截图：页面已是新版地图选择页，但导览按钮显示“暂未开放”。代码根因是 `features/campus-map-3d/config.js` 的 `enabled:false`，仅 develop 环境由 developEnabled 放行；trial/release 直接禁用按钮，尚未发起网页加载。这不是公网地址或模型渲染导致的禁用状态。
- 按用户本次正式版不可用反馈，将统一开关改为 **enabled:true**，开发版/体验版/正式版与环境读取异常时均允许访问固定公开地图。沿用原 HTTPS 地址与地点白名单、重试、返回和分享规则。并未只开放体验版：上一条中断前提出的 trial 方案没有落盘，当前以统一开关为准。
- PASS：新增使用实际配置模块的环境回归，覆盖 develop/trial/release 的选择页入口与 web-view 创建；停用模拟、固定来源、恶意地址、返回/重试/分享回归保留。专项 13/13，完整 `npm.cmd test` **341/341**（36 契约、122 页面、106 搜索指南、27 内容、50 学习指南针），静态 28 页面/5 Tab；选择页 WXML 1/0、scoped diff 通过。日志 `artifacts/campus-map/npm-test-enable-20261021.log`。
- PASS 只读公网：正式 embed 地址 HTTP 200、JS HTTP 200（911306 字节）、CSS HTTP 200（19207 字节），MIME 正确。HTML 仍缺少显式 Cache-Control，因此本轮没有声称严格部署脚本通过；没有修改服务器。
- PASS 开发者工具入口：实际按钮 disabled=false；点击后 route=pages/campus-map-3d/index、available=true、webVisible=true、failed=false、URL 为正式 embed 地址。启动后的首次导航超时，确认窗口运行后再操作通过。此结果只证明入口到 web-view 的加载请求，不等于真机网页已渲染。
- PASS 扫码预览构建：核对项目 AppID 与既定目标一致，create_preview_qrcode success=true，包大小 **1,534,060 字节**；入口 pages/campus-map-select/index，二维码 `artifacts/campus-map/wechat-map-enabled-20261021.png`，回执 `preview-enabled-20261021-receipt.json`。本次包包含地图选择页与字体更新，应扫描这张新码，旧正式包无法被本地开关修改自动更新。
- 用户真机反馈：交付新版预览二维码后，用户于 2026-10-21 确认“这回好了”，记录为手机端校园导览可正常打开；未据此扩大为搜索、返回、双账号分享或 iOS/Android 全部通过。
- 待交付：搜索/返回/分享等完整真机验收仍待确认，微信上传、审核、发布单独安排。**本轮没有 upload、审核或正式发布，也没有 Git 提交/推送**；不把源码启用、预览成功或用户已有正式版截图写成新版已发布。README、INTEGRATION、DEPLOYMENT 与本状态 owner 已同步。

### 2026-10-20 中文字体设计（历史记录）

- 字体 owner：新增 `miniprogram/styles/typography.wxss`，由 `app.wxss` 导入。定义 UI / Song / Kai 三套系统字体栈和可复用类；标题使用宋体家族、600 字重与 1.5 行高；引导语、校训与鸣谢使用楷体家族、常规字重与 1.75 行高，细笔画文案提升到 26–28rpx。按钮、输入框及标题内数量明确使用功能字体。
- 应用：首页主标题/校训/协作者、指南针标题/引导语/PDF 入口标题、课程资料与课评列表页标题、个人页名称、指南目录/文章标题、关于页标题/引用、地图选择页标题/引导/署名。正文、长列表、评分、导航栏与 Tab 栏保留原有排版；没有改 JS、交互路由、外部地图网页或生产 API。
- 兼容：仅引用系统字体名称，不捆绑系统字体、不新增字体请求或阻塞首屏加载。楷体/宋体在设备不可用时回退到现有中文无衬线/通用字体，声明字体名不保证每台手机有该字体。名称参考 [Apple 系统字体目录](https://developer.apple.com/fonts/system-fonts/) 与 [Microsoft 字体目录](https://learn.microsoft.com/typography/font-list)。跨 iOS/Android 的固定字形或远程字体交付不属于本轮已验收结果。
- PASS：完整 `npm.cmd test` **340/340**，静态 28 页面/5 Tab，WXML 36 文件/0 错误，scoped diff 检查通过。此次为样式改动，没有增加镜像测试。日志 `artifacts/campus-map/npm-test-typography-20261020.log`。
- PASS 开发者工具：逻辑宽度 320px，首页、指南针标题/引导语及地图页浅/深截图核对；computed font-family 已确认标题为 Song 栈、正文和按钮为 UI 栈。地图页内容增高后底部鸣谢需要轻滚，正文与按钮正常，无固定高度截断；主标题未挤压。深色通过现有 theme.view 临时应用页面变量，检查后恢复浅色，没有写入用户主题偏好。截图 `typography-home.png`、`typography-guides.png`、`typography-map-light.png`、`typography-map-dark.png` 位于同一产物目录。
- 尚未做全部页面截图与真实手机字形验收。README 和本状态 owner 已更新，API 契约不变；未提交/推送、改生产、生成新预览码或上传微信。既有地图发布开关与用户 project.config.json 等改动保留。

### 2026-10-20 地图选择页视觉优化（历史记录）

- 范围仅 `pages/campus-map-select/index.wxml` 与 `index.wxss`：原整张按钮改为信息卡片与独立原生打开按钮，修正正文/署名继承按钮粗体的问题；增加 2D、3D 识别标记，缩短说明，统一贡献者区域、分隔线及按钮位置，保留 cure/NKUwiki 与绅右同学署名。导航按钮使用主题主色，导览按钮使用柔和底色；未开放时按钮禁用并显示状态。
- 复用既有主题变量、无新依赖或图片；小屏隐藏重复用途角标，信息允许换行，保留安全区底距。JS、路由、正式地址、模型、发布开关及 API 均未改。
- PASS：`node --test test/theme.test.js test/campus-map-3d.test.js` 19/19；选择页 WXML 1 文件/0 错误；静态检查 28 页面/5 Tab。仅样式与模板改动，没有新增镜像测试，也未重复前轮已通过的完整 340 项测试。
- PASS 开发者工具：实际逻辑宽度 320px，浅色、深色截图两张卡片及底部鸣谢完整可读、未见横向溢出；深色通过现有 theme.view(true) 临时应用页面变量，检查后恢复浅色，未写入用户主题偏好。点击新的 `#open-campus-tour` 按钮后，真实路由为 campus-map-3d、正式 URL 正确、fromSelection=true，随后调用返回回到选择页。一次辅助边界查询表达式语法错误未作为证据，截图与实际 windowWidth 独立核对。
- 截图：`artifacts/campus-map/selection-polished-light.png`、`selection-polished-dark.png`。没有重新生成微信预览码、上传或发布；手机真机与网页渲染验收状态不变。

### 2026-10-20 校园地图选择子页面（功能交付记录）

- 按用户要求，指南针“校园地图”经 `utils/navigation.js` 打开新增 `pages/campus-map-select/index`，两张独立卡片分别进入原生地图和已有网页地图。腾讯地图：cure 学长提供、保留 NKUwiki 项目组鸣谢、八里台/津南、二维平面、支持导航；2D / 3D 校园地图：绅右同学提供、津南校区、二维三维切换与建筑导览。
- 原生地图导航栏改为“腾讯地图”，移除原地图内部“三维校园”按钮；原生地图路径、地点数据、搜索、收藏及导航保持兼容，旧三维分享启动所需的内部跳转保留。网页页导航栏与分享文案更新为 2D / 3D，失败页从选择页进入时返回选择页；旧原生入口仍返回原地图。三维模型、服务器网页及生产 API 未改。
- 新页面沿用全局浅/深主题、原生按钮和紫色主题变量；两张卡片始终展示贡献者说明，网页地图不可用时显示“暂未开放”，点击不会绕过开关。保持 `enabled:false / developEnabled:true`，体验/正式版本没有因本次布局调整而开放网页地图。
- PASS：相关测试 42/42，完整 `npm.cmd test` **340/340**（36 契约、122 页面、105 搜索指南、27 内容、50 学习指南针）；静态检查 28 页面/5 Tab，WXML 36 文件/0 错误，scoped diff 空白检查通过。新增两项回归覆盖选择页跳转/发布开关/重试，以及网页失败后返回选择页；复用旧地图、分享、主题测试。
- PASS 开发者工具：从指南针实际点击校园地图进入选择页，浅色卡片、署名、能力说明截图完整；原生入口确认进入 `pages/campus-map/index`；调用网页入口处理函数后真实页面栈为 guides → campus-map-select → campus-map-3d，正式 URL 正确且 fromSelection=true；调用返回处理函数后回到 guides → campus-map-select。初次自动化连接超时、过渡阶段 currentPage 结果滞后及 nth-child 查询失败均未计为通过，随后以实际页面栈确认。截图 `artifacts/campus-map/selection-20261020.png`；测试日志 `npm-test-selection-20261020.log`。
- 本轮未重新验收网页模型渲染、手机触摸、双账号分享及深色模拟器截图；自动化主题检查不能替代真机。没有生成新的预览码、上传、审核或发布，10 月 17 日二维码不含本次改动。原有 project.config.json、design/nku-study-v2 等用户改动保留。
- README、网页 INTEGRATION 入口说明和本状态 owner 已同步，API 契约不变。人工验收：重新编译 → 指南针 → 校园地图，分别选择两张地图并返回。

### 2026-10-17 正式网页接入与扫码预览（历史验收记录）

- 用户已直接把静态构建部署到服务器并通过 Caddy 接入 `https://nkustudy.top/campus-map/?embed=wechat`，确认公众平台业务域名已配置。小程序仅需正式 HTTPS 地址，不依赖网站 Git 提交；本轮没有修改服务器、网站仓库或生产 API。
- 只读公网检查：地图首页及带 embed 参数页面 HTTP 200；JS/CSS、credits、许可、校徽共五个文件与本地构建哈希一致。首页使用原包标题“津南校区 · 3D 导览白模实验”，与本地“津南三维校园地图”不同，HTML 均无显式 Cache-Control。因此严格 `verify-deployment.mjs` 仍 FAIL，不能宣称严格发布核验通过；建议维护方后续统一标题并设置 HTML 重新验证缓存。浏览器实际显示 3D 校园及地点列表，未读取到警告/错误日志；证据 `artifacts/campus-map/browser/public-live.png`。
- 开关 owner `features/campus-map-3d/config.js`：`enabled:false` 保留；新增 `developEnabled:true` 与 `isEnabled()`，只让 `envVersion=develop` 的开发工具/扫码预览开放。trial/release/未知环境及读取环境失败均关闭。原生地图和独立页统一调用该判断；没有临时改 data 来伪造开放。两套地图数据/存储及模型未变。
- PASS：相关地图/主题测试 33/33；完整 `npm.cmd test` **338/338**（36 契约、122 页面、103 搜索指南、27 内容、50 学习指南针）；27 页面/5 Tab 静态检查、35 个 WXML/0 错误和 scoped diff 检查通过。日志 `artifacts/campus-map/npm-test-preview.log`。
- 开发者工具：实际点击津南 `.map-3d` 成功进入 `pages/campus-map-3d/index`，available/webVisible=true、failed=false，URL 为正式地址。**渲染未通过**：多次截图仅显示网页标题与空白正文，小程序控制台 error 查询为空；不能因此断言网页已渲染，浏览器成功也不能替代 web-view。首次自动化连接超时，打开项目窗口后恢复。证据 `native-live-webview-final.png`，留待真机对照定位。
- PASS 预览构建：`create_preview_qrcode` 返回 success=true，包大小 **1,525,472 字节**，二维码已落盘 `artifacts/campus-map/wechat-preview-20261017.png`。启动页面 `pages/campus-map/index?campusId=j`。这是扫码开发预览，不是体验版上传、审核或正式发布；二维码不代表真机验收已通过。
- 待用户真机：扫码进入津南原地图 → 三维校园，先确认正文与模型；再测搜索、缩放/旋转、返回、失败重试、后台恢复，以及两账号地点分享与全校复位后分享。先收集手机系统、微信版本及具体失败现象；未验收前不启用发布开关。README 与接入/部署说明已同步；API 契约不变。未暂存/提交/推送，原有 project.config.json 与 design/nku-study-v2 改动保留。

### 2026-10-17 津南三维校园融合（初次本地交付记录，部署状态已由上节更新）

- 用户批准方案：保留八里台/津南原生地图，津南增加“三维校园”，使用独立 web-view 打开固定 `https://nkustudy.top/campus-map/?embed=wechat`。原地图继续导航，网页用于模型浏览；两套搜索、常用、最近独立，不新增 API、登录或地图 Key。API 契约无变化。
- 实现 owner：网页在 `web/campus-map/`；原生入口在 `pages/campus-map/`；独立页面在 `pages/campus-map-3d/`；来源与路径、发布开关在 `features/campus-map-3d/config.js`（**enabled:false**）。链接 helper 只接受来自网页目录的 110 个地点 ID；有当前网页 URL 时严格限制同源/路径，复位无 ID 即分享全校；缺失 URL 时使用入口 ID。直接分享启动先建立津南原地图，再打开三维页，让系统返回有正确上一页；正常返回不刷新或清空原地图。
- 原生错误页移除 web-view 后可重建组件，防止重复重试、旧组件错误和卸载后的回调影响新页面；外壳及导航沿用现有手动主题。津南三个顶部操作并排，八里台与指南原路线保留。所有原生地图数据、76 个数字 marker、MiniSearch 和 cure/NKUwiki 鸣谢保留。
- 导入核验：原 ZIP 的 141 个清单文件校验通过；导入 95 个源码文件及 3 份依赖许可；src/data/reference/锁文件共 40 个文件逐字节一致，未抓取 OSM、重建模型或修改保护基线。当前 93 建筑/地标、110 地点、78 默认命名标签；保护检查为 17 个文件和 27 个内联建筑节点。来源哈希见 `web/campus-map/IMPORT.json`，许可和维护边界见 `INTEGRATION.md`。
- **PASS 本地**：锁定依赖安装 `npm.cmd ci --ignore-scripts --no-audit --no-fund`；网页 `npm.cmd run check` 完成构建、数据、几何、深链接、相机/LOD、手势数学、模型保护、搜索与 ID 白名单检查。根目录完整 `npm.cmd test` **337/337**（36 契约、122 页面、102 搜索指南、27 内容、50 学习指南针），含 9 项三维页面专项；静态检查 27 页面/5 Tab，WXML 35 文件/0 错误。源码扫描排除依赖、构建输出和测试产物，仍检查自有网页源码。
- **PASS 本地浏览器**：实际 3D 打开；“公教A / 二食 / 图书管 / tsg”首项与选中 ID 正确；分类、详情、常用/最近、跨二维切换保留常用、复位清除 URL、小屏 320px 和横屏 844px 无横向溢出、图层关闭按钮可达。强制 WebGL 上下文丢失后自动二维并保留图书馆选择及 93 个建筑。冷缓存 128 KiB/s + 400ms 模拟网络最终加载完成（页面 load 约 14.5 秒）；冻结/恢复后仍为 3D 并保留图书馆。浏览器导航/读取曾超时，随后以实际 URL、ready 和 UI 核实，未把超时直接算作通过。
- **PASS 开发者工具的有限回归**：关闭开关时直接进入三维页显示“暂未开放”，webVisible=false 且 url 为空；“返回原地图”到津南 34 点、mapError=false。原地图搜索并选中“津南校区图书馆”，进入关闭态页面再返回后，校区/查询/选中地点仍保持。通过临时页面 data 显示三维按钮核对三按钮并排，截图后立即恢复隐藏；配置和点击处理仍保持关闭。首次 automator 连接暂态超时，窗口就绪后操作通过；截图期间代码热重编译曾回到首页，不把该截图作为返回验收证据。
- **BLOCKED / 待验收**：独立测试浏览器启动被自动审批拦截（仅返回 blocked by policy），改用应用内浏览器。该接口不支持双指事件和启动前 WebGL2 故障注入，完整手势模拟、无 WebGL2 首次加载及真机性能未验证；数学与静态降级检查不能替代设备验收。原包四份专用 CDP 浏览器脚本保留，未声称本轮整套执行通过。
- **BLOCKED 网页部署**：`node scripts/verify-deployment.mjs` 只读 GET 目标 index、带哈希 JS/CSS、credits、许可、校徽共 6 文件，均 HTTP 404；本地静态 ZIP 与 SHA-256 清单交由网站维护方挂载 `/campus-map/`，不覆盖主站，保留旧哈希资源且 HTML 不长缓存。详见 `web/campus-map/DEPLOYMENT.md`。
- **SKIP 微信真机/发布**：尚未完成线上 HTTPS web-view、iOS/Android 打开/返回/错误重试、两账号地点分享与复位后分享；不把浏览器或 VM 测试等同真机。发布开关保持关闭，网页部署与真实链路验证后再启用并单独安排上传。未提交/推送、改生产、上传、审核或发布。保留原有 `project.config.json` 和 `design/nku-study-v2/` 用户改动。
- 交接：`artifacts/campus-map/campus-map-static-20261017.zip` 为静态部署包；测试日志、截图、源文件一致性清单位于同一产物目录（Git 忽略）。README、原地图来源说明及网页接入/部署说明已同步。最短人工复查：本目录 `npm run preview -- --port 4180 --strictPort` 打开本地三维网页；开发者工具直接进三维页检查关闭态并返回津南。部署验收脚本通过后进行真机验收。

### 2026-10-13 README 宣传片与仓库整理

- 用户提供 `宣传片/NKUStudy宣传片 第二版/工程/out/final-bgm.mp4`，要求放入 README，并补上上游网站及仓库。已核实 `https://nkustudy.top` 与网站/公共 API 仓库 `https://github.com/shview/NKU-study-resources`；当前仓库仍是原生微信小程序客户端。
- 原视频为 60.1 秒、H.264/AAC、50,212,129 字节（约 47.89 MiB）；原字节复制为 `docs/assets/video/nkustudy-promo-v2.mp4`，SHA-256 与来源一致。封面从原视频截帧为 `docs/assets/video/nkustudy-promo-v2-poster.jpg`。README 提供可点击封面及 MP4 链接，注明展示画面与统计信息并非实时数据。
- 按用户确认的精确清单，移除 6 张已无 Git 跟踪文本引用的 `docs/assets/readme/` 旧截图，以及已停用的 `docs/COLLABORATION_PLAN-formatted.md` 历史副本；`AGENTS.md` 的 owner 描述随之更新。当前协作状态继续只由本文件持有。删除前已在仓库外保存 Git 跟踪内容快照，原文件也可由父提交恢复。历史交接文档中的旧文件名保留为当时记录，不作为当前入口。
- Git 交付：仅暂存本轮 11 项相关文件；`project.config.json` 的既有本地换行差异及未跟踪的 `design/nku-study-v2/` 保持原样。提交 [266c8cf](https://github.com/mzk-C4/NKU-study-wxapp/commit/266c8cfcc0ca4d3b98b64632b97a482aa7b66d13) 已推送 `origin/main`，`ls-remote` 与本地 HEAD 完全一致，`main...origin/main=0/0`。[CI 38363572218](https://github.com/mzk-C4/NKU-study-wxapp/actions/runs/38363572218) 对应同一 headSha，completed/success。媒体 SHA-256、视频元数据、7 个目标不存在和 scoped staged diff 空白检查均通过；本轮未重复本地全量测试，CI 已独立执行。
- GitHub README 渲染已确认封面、MP4 与上游仓库链接出现，远端媒体文件为 50,212,129 字节；实际浏览器播放可从仓库首页点击封面手工确认。本轮未修改小程序运行代码、API 契约或生产数据，未执行微信开发者工具上传、审核、真机验收或发布。

### 2026-10-12 最新工作区 Git 同步

- 用户明确授权“更新到云端 git”。目标为当前 `main` → `origin/main`，纳入已实现的主题适配、现有原生页面/组件配色与列表呈现、公开可选字段校验、MiniSearch 地图搜索/来源/许可/维护脚本、对应测试与两张既有地图验收图；不另改业务实现，不启用 `design/nku-study-v2/`。
- 提交前核对 API、README、现有状态与脚本/测试调用链；同步模块导入不会发起网络或写文件，新增测试使用本地 fixture 与 mock。PASS：`npm.cmd test` 328/328（36 + 122 + 93 + 27 + 50），静态门禁 26 页面/5 Tab；`python scripts/check-wxml.py miniprogram` 为 34 文件/0 错误；scoped diff 检查加入 cr-at-eol 兼容既有 Windows 换行后通过。没有批量格式化用户文件、重复安装依赖或重新运行生产检查。
- README 补齐当前主题/列表能力与本轮测试成绩，不将可选浏览量/标签预留描述为后端已上线。MiniSearch 7.2.0 的 MIT 许可副本与来源随代码保留；两张地图图像只作为 10 月 11 日既有模拟器记录，不当作本轮真机或主题验收。
- Git 交付：通过电脑已启用的回环代理进行单次命令读取/fetch，提交前 main...origin/main=0/0；104 个文件提交为 [7fd80a499a771790fb9cbe8f46ec9668e4939ecd](https://github.com/mzk-C4/NKU-study-wxapp/commit/7fd80a499a771790fb9cbe8f46ec9668e4939ecd)，精确提交推送 origin/main 成功，ls-remote 核对远端一致。[CI 38195703934](https://github.com/mzk-C4/NKU-study-wxapp/actions/runs/38195703934) 对应同一 headSha，watch 返回 completed/success。未修改系统代理、全局 Git 配置、证书、SSL 校验、分支保护或工作流；普通推送当时提示 required test 尚未产生，随后上述 CI 已实际通过。本段为交付后的证据同步。
- 排除并原样保留：`project.config.json` 的既有换行差异（忽略行尾空白后无内容差异）及停用的 `design/nku-study-v2/`。没有删除原图、旧截图或本机资料；不暂存私有开发者工具配置或微信上传任务上下文。
- 本次只执行 Git 交付与本地验证，不调用微信工具、生产写接口或发布操作。当前独立微信任务的用户版本为 2.2.0，旧 2.1.0 请求结果未知，以下记录完整保留；本次 Git 推送不改变其上传结论或授权门禁。

### 2026-10-12 用户纠正版本为 2.2.0 与上传状态核对

- 用户明确当前项目版本为 `2.2.0`，此前代理自行填写的 `2.1.0` 不作为用户指定版本。后续版本说明和上传目标应采用 `2.2.0`，下面保留实际发起过的 `2.1.0` 请求历史，不将其改写为已上传 2.2.0。
- 用户返回后查询原上传确认任务；CLI 首先报告 WechatIDE 连接失效并自动重新认证，随后返回 `ok=false / Task not found`。当前没有成功回执，上传结果未知；未重复发起上传，未审核或正式发布。
- 本次更新说明：资料库卡片标签与紧凑布局、课评评分和样本数层级、指南等页面统一浅粉紫背景；当前整包还包含全局手动浅深色主题与校园地图搜索更新。底部原导航图标和写评价按钮保留。生产接口尚未提供浏览量或课评标签汇总，不将这两项预留能力描述为已上线。

### 2026-10-12 当前更新开发版 2.1.0 上传（等待工具内确认）

- 用户明确要求上传本轮更新版本，沿用 `D:\NKU platform\NKU-study-wxapp`、AppID `wx4fe2a7554180e903`，版本 `2.1.0`；备注为“更新资料库和课评列表样式，统一浅粉紫底色；包含当前全局浅深色主题及地图搜索更新，保留底部导航图标和写评价按钮。”没有改动业务代码或 Git 状态，没有发起审核或正式发布。
- 上传前 PASS：`npm.cmd run release:check` 退出码 0（当前全量测试、26 页面/5 Tab 静态检查、生产 `/api/v1/home` 只读检查）；已安装 wechatide 0.3.11 状态为 `loginExpired=false/versionRelation=equal`，CLI 无令牌要求。工具直接编译课评 WXML、课程卡片 WXML 与指南 WXSS 均 `success=true`，这些局部编译不等于整包或真机验收。
- 上传任务已发起但尚未成功：`wechatide -c Codex upload` 返回 `taskId=confirmation_upload_6f66859e-f981-4b55-b5a8-fc27a9ed515c`、`taskType=confirmation_upload`、`status=pending`、`Waiting for user confirmation.`。已提示用户到开发者工具确认，按技能要求不主动轮询上传确认、不重复提交。该响应的 `success=true` 只表示创建了确认任务，不能写成代码已上传。
- 恢复时先执行 `polling_task_result --task-id confirmation_upload_6f66859e-f981-4b55-b5a8-fc27a9ed515c` 核对原任务；pending/未知状态不得重新 upload，只有真实成功回执后同步上传结论。非敏感任务上下文保存在工作区 `outputs/wechat-upload-2.1.0-pending.json`。

### 2026-10-12 资料库/课评列表与页面底色统一（本地实现）

- 授权范围：按本聊天两页提案调整列表；用户要求底部导航与图标、课评“写评价”按钮保持原样，并补充统一页面淡粉底色。目标为现有 `NKU-study-wxapp`，没有修改独立的参赛候选目录。
- 实现：`components/course-card` 增加去重、最多两个真实课程标签及资料数量标记，空行收起并移除虚线；`pages/courses` 收紧布局与标题/总数层级；`pages/reviews-tab` 调整统计栏、卡片、评分 /5 与评价样本量，预留可选标签/浏览量行。`utils/list-card-presentation.js` 持有展示规则，`services/public-api.js` 只读取经过校验的可选公开字段。没有改动搜索、分页、课程跳转或写评价鉴权流程。
- 底色：浅色页面统一 `var(--nk-bg, #F6F3F7)`，修正 `pages/guides/index.wxss`、`features/learning-compass/catalog.wxss`（分类/搜索/PDF 目录复用）、`pages/guide-detail/index.wxss` 与 `pages/campus-map/index.wxss` 的白色覆盖；深色统一既有 `#19161E`，卡片与页头继续使用 surface 颜色。
- 数据边界：只读核对生产 `/courses?page_size=2` 与 `/review-groups` 为 HTTP 200，当前未返回 `view_count/tag_counts`。浏览量显示口径为次数；评价标签需服务端汇总，当前不显示假数据、不用全站总量替代、不逐卡拉取评价详情。字段兼容见 `docs/API.md`。
- PASS：`node --test test/list-card-presentation.test.js test/public-api.test.js test/public-api-contract.test.js test/reviews-tab-search.test.js test/courses-multiselect.test.js test/write-review-entry.test.js test/theme.test.js test/guide-pages.test.js test/campus-map.test.js` **99/99**；`node scripts/check-miniprogram.js` 为 26 页面/5 Tab；三个改动 WXML 目录均 1 文件/0 错误；scoped diff 使用 `cr-at-eol` 兼容既有 CRLF 后空白检查通过。新增展示测试已加入 `test:pages`，保留同时进行的主题测试入口。
- PASS：本地浏览器对当前 WXML/WXSS 的辅助布局检查在 320、390、840px、浅/深两种模式下无横向溢出；首页、资料、课评、指南、我的、指南目录与详情的计算背景分别一致为 `rgb(246,243,247)` / `rgb(25,22,30)`。快照逐文件 SHA-256 核对底部导航配置、图标、既有主题模块及课评 JS 未变，写评价按钮 WXML/WXSS 原样保留。辅助浏览器渲染不能代替微信原生模拟器或真机验证。
- 未运行：本轮微信开发者工具/真机验收、全量测试、CI 与上传；仅本地修改，无提交/推送/生产写入。人工验收：开发者工具重新编译，切换五个 Tab 与指南目录/详情，查看浅粉底色、资料库标签和卡片间距；再切深色主题，并核对底部原图标和写评价按钮。

### 2026-10-12 全局浅色/深色主题（本地实现，未上传）

- 用户确认补齐整套深色模式并在「我的」切换。原根因为 `features/learning-compass/catalog.wxss` 独立跟随 `prefers-color-scheme`，但 `utils/theme.js` 固定浅色。现移除该独立规则，由 `utils/theme.js` 统一持有本机布尔偏好 `nkustudy_theme_dark`，默认浅色，不自动跟随系统，不需要登录、不修改账号数据。
- 范围：26 个已注册页面使用 `registerThemedPage` 保留原页面生命周期并在加载/显示时同步主题；各页 `page-meta` 统一页面底色、导航栏与 CSS 配色变量，Tab 栏同步。已在「我的」增加浅色/深色选择；应用内卡片、表单、目录、指南详情、地图周边界面和自定义弹层使用公共配色，浅色保留原颜色 fallback。二维码、头像、轮播原图不反色。深色 Tab 使用原中性图标与浅紫选中文字，浅色恢复原紫色选中图标。
- 边界：只适配当前已注册的原生页面，不重新启用历史 AI 页面；外部 web-view 内容、微信原生弹窗/PDF 阅读器、地图底图由各自容器控制，不承诺随手动主题变色。未改变资料、登录、搜索或反馈 API；保留其他聊天的地图与列表呈现改动，本任务不修改 API 契约。
- 自动化 PASS：`npm.cmd test` 327/327（36 契约、121 页面含 6 项主题专项、93 搜索指南、27 内容、50 历史学习指南针）；静态检查 26 页面/5 Tab；`python scripts/check-wxml.py miniprogram` 34 文件/0 错误。主题专项覆盖畸形/失效存储、全栈页面同步、再次创建页面、生命周期参数/返回值、保存失败提示、全部路由接入与配色对比度。原网站入口测试改为验证主题 onLoad 不发业务请求，而非要求 onLoad 不存在。
- 模拟器已实测：在「我的」点深色，导航栏/Tab/卡片同步；首页、资料库（含独立组件）、指南首页、新生分类及 PDF 学生资料列表深色截图可读。学生资料曾取得过渡白屏截图，随后等待 `.catalog-title` 后实图正常；期间自动化导航也出现超时，不把过渡截图或超时算作通过。未做手机真机、全部页面截图或线上版本验收。
- 10 月 12 日继续验收 PASS：重新打开项目后首页及「我的」保持浅色，读取 `themeDark=false`；实际点击深色再点击浅色，分别读取 true/false，再进入 PDF 学生资料列表取得浅色实图（导航栏与内容一致）。项目刚打开时自动化导航/选择器曾超时，待实际首页稳定后正常，未通过修改业务代码掩盖工具暂态。再次完整测试 327/327、静态 26 页面/5 Tab、WXML 34/0 通过；scoped diff 检查采用 `core.whitespace=cr-at-eol` 兼容工作区既有 Windows 换行，未统一格式化用户文件。
- 验收方法：重新编译 → 我的 → 外观设置 → 深色，进入指南分类、PDF 学生资料及课程详情；返回我的切浅色，再重启检查本机记忆。主题选择不改变已有业务内容。本地完成不等于微信体验版/正式版更新；本轮没有暂存、提交、推送、上传、审核或发布。

### 2026-10-11 NKUwiki 地图智能搜索融合（本地实现，未上传）

- 用户确认“地图修好了”，要求继续融合 `packages/wiki-map` 与 `docs/.vitepress/data/map-data.js`。固定核对上游 main `20ad5fcb42de480192df8aa480936f4409d2dc45`，与原 `53db8ef` 相比仍为八里台 42 点、津南 34 点，名称、描述、GCJ02 坐标、分类、图标和图片无变化；同步来源基准与永久 ID 注册表的 revision，既有 1～76 数字 ID 不变。
- 实现 owner：`miniprogram/features/campus-map/search.js` 适配上游 MiniSearch 7.2.0 的中文单字/二元组、前缀及模糊召回，复用本地文本归一化；加入每个查询词组的连续近似匹配约束，避免原始 OR 搜索“不存在的建筑”也召回大量常见字点位。名称直接命中优先，其余按相关性排序。索引首次搜索时建立，页面继续使用原生腾讯地图；地图启动/重载、布局、校区切换清空查询、收藏/最近时间顺序与导航逻辑保持。
- 数据与依赖：`scripts/sync-campus-map.js` 支持可选 aliases 数组（校验、trim、去重），当前上游实际没有别名，不声称所有点位支持拼音。官方 npm MiniSearch 7.2.0 tarball SHA-512 已核对，CommonJS 引擎保存在 `miniprogram/lib/minisearch.js`，含完整 MIT 许可头，另存许可副本；NKUwiki MIT 与既有许可证 SHA-256 一致。没有安装网页 Vue/高德 SDK，没有复制网页 Key、增加搜索 API、运行时 GitHub 请求或搜索账号要求。维护边界见 [SOURCE.md](../miniprogram/packages/campus-map/features/campus-map/SOURCE.md)。
- 自动化 PASS：`node --test test/campus-map-search.test.js test/campus-map.test.js test/local-experience.test.js test/guide-pages.test.js` **61/61**，包括全部 76 个完整名称召回、错字/漏字、组合词、空/无结果、别名/拼音/首字母 fixture、分类名称、查询上限、别名非法输入、常用/最近交集、地图重载以及微信 JS-only 模块加载后的实际搜索。新专项已纳入 `test:search-guide`。首次新增测试将已有分类键 `sports` 误写成 `sport`，修正测试数据后通过；没有更改真实分类或放宽搜索逻辑来掩盖错误。
- 静态 PASS：新增/修改业务 JS 语法检查，`node scripts/check-miniprogram.js` 为 26 页面/5 Tab，`python scripts/check-wxml.py miniprogram/pages/campus-map` 为 1 文件/0 错误；scoped diff 空白检查通过。固定上游数据 dry-run 无增删变化，执行生成后业务数据及 17 个图标无语义差异。未重复运行全量测试、CI 或生产请求。
- 开发者工具 PASS：从指南真实地图按钮进入，搜索“图书官”首项为八里台图书馆，腾讯底图正常；切到津南搜索“图书 自习”只返回津南校区图书馆（1 marker），点击后标记、名称气泡、详情、导航按钮可见；“不存在的建筑”显示空态，再点“查看本校区全部地点”恢复 34 点/34 markers，query 清空、mapError 为 false。当前 error 关键词控制台结果为空。首次自动化连接因项目未打开/启动超时未计入通过，开窗并核实当前页后继续正常验证；未改代理、域名校验、设备或字体设置。
- 截图：[错字搜索](./assets/campus-map-20261011/typo-search.jpg)、[组合词及选中详情](./assets/campus-map-20261011/combined-search-detail.jpg)。手机输入法、大字、导航跳转及线上版本本轮未验收；模拟器证据不替代真机。
- 文档与交付：README、地图 SOURCE、许可及本状态 owner 已同步；`docs/API.md` 无契约变化。保留 `project.config.json` 与 `design/nku-study-v2/` 的既有改动。未暂存/提交/推送、上传开发版、提交审核或发布。人工验收：重新编译进入「指南 → 校园地图」，依次试搜“图书”“图书官”“图书 自习”和无结果词，再切校区/分类/常用检查结果与地图标记。

### 2026-10-09 最新源码与 README 的 Git 交付

- 用户明确要求“把最新的版本上传到 GitHub 上，并且根据小程序内容完善一下 readme”。本轮提交范围包含既有地图适配/图标/来源许可/维护脚本、资料详情注册与编码修复、HiNKU 合作 helper/素材/公告/五张轮播、首页紧凑布局及对应回归测试、文档与既有实测截图；不另改业务实现，不因 Git 上传声称微信线上版本已更新。
- README 保留选课与资料为核心、南开紫与校训定位，补齐使用流程、HiNKU 首页跳转边界、飞书组织成员入群说明、头像/手机号验证入口、地图常用/最近与可收起详情、文档格式/失败出口、uploadFile 域名和第三方许可。替换已停用 AI 的旧截图，使用 10 月 8 日真实模拟器截图并注明 10 月 9 日首页间距随后调整；移除未重新核验的线上固定指南数量，不冒充实时数据。API.md 仅补写源码已使用的 `/auth/phone-verify` 路由，不表示新增后端部署。
- 本轮 PASS：`npm.cmd test` 310/310（36 + 112 + 85 + 27 + 50），静态门禁 26 页面/5 Tab；`python scripts/check-wxml.py miniprogram` 为 34 文件/0 错误；scoped diff 空白检查、README 27 个本地链接/图片引用检查通过。执行前核对测试及脚本调用链；地图同步模块导入不执行网络或写入，未运行同步 `--write`、生产预检或任何生产提交。
- Git 交付：普通 fetch 与读取遇到连接重置/连接失败，使用单次命令 `-c http.version=HTTP/1.1` 后读取及 fetch 成功，提交前 main...origin/main=0/0。64 个文件提交为 [c1f04e3e8efaaf73a7d3819e33251955738ca080](https://github.com/mzk-C4/NKU-study-wxapp/commit/c1f04e3e8efaaf73a7d3819e33251955738ca080)，精确提交推送 origin/main 成功，ls-remote 已确认远端指向该 SHA。未修改全局 Git 配置、系统代理、证书或 SSL 校验。普通推送提示 required test 状态当时尚未产生；随后独立查询 [CI 37937418827](https://github.com/mzk-C4/NKU-study-wxapp/actions/runs/37937418827) 为 completed/success，headSha 与功能提交一致；没有更改分支保护或工作流。本段为交付后的证据同步。
- 保留且排除：`project.config.json` 既有改动经比较只是换行/末尾换行差异，无语义变化，保持本机原样；用户已决定不落地的 `design/nku-study-v2/` 不暂存、不上传、不删除。原图与旧截图不清理。
- 本轮未操作微信开发者工具、手机端或后台，不上传开发版、不提交审核、不正式发布。之前的模拟器/用户验收只按原记录保留；登录网络、手机跨小程序跳转、二维码识别、键盘/导航/大字与版本上传仍不能用本地或 CI 测试代替。

### 2026-10-09 首页公告位置与顶部留白调整

- 按用户明确要求，仅调整首页 WXML/WXSS：顺序改为品牌与站点统计 → 搜索区 → 公告 → 轮播；去掉 340px 以下统计强制换行规则，保留右侧两行数值及纵向分隔线，缩小顶部与模块间距。公告的内容、打开/关闭逻辑、轮播图及五个 Tab 均不变，保留本轮前的 HiNKU 等改动。
- UI 技能采用现有原生组件与颜色，控制间距，不新增依赖或动画。更新公告顺序断言，并补顶部不强制换行及模块间距回归。
- PASS：`node --test test/home-community.test.js test/home-carousel.test.js test/site-status.test.js` 25/25；`node scripts/check-miniprogram.js` 26 页面 / 5 Tab；相关 diff 空白检查。模拟器截图实际可见统计与品牌同排、公告处于搜索和轮播之间、手册入口完整显示。运行时信息查询曾超时，但截图成功，不把超时记为通过。
- 未运行全量测试或手机真机，未修改 API、登录、网络配置，未上传、发布或 Git 提交/推送。可重新编译首页检查；此前主站网络与登录故障仍需独立处理，不以视觉验收代替网络恢复。

### 2026-10-08 公告扩大与内测群二维码（本地实现，未上传）

- 用户要求加入内测群二维码、公告拉长并减少臃肿。弹窗由内容高度改为 88vh，外侧间距 40rpx → 20rpx，最大宽度 680rpx → 720rpx，使用安全区上限；正文由固定 38vh 改为 flex 填充可用空间。精简重复介绍、合并合作标题/上线状态，将两列块状服务按钮改为细分隔线入口；HiNKU 主按钮放回对应服务正文，底部仅常驻「我知道了」，关闭/滚动逻辑保留。
- 在正文后加入独立「加入 NKUStudy 内测群」区，复用原始 `assets/home/beta-group.jpg`。沿用轮播白色二维码区域的视窗尺寸比例显示完整码区，不重绘、替换或压缩原文件；点击码区或「查看原图 / 保存二维码」通过 `previewBetaQr` 打开完整原图，显示失败用受控提示。保留飞书群、组织内部成员与到飞书相册识别的说明，微信不承担识别入群。第五张轮播与原入群页保留。
- 入群信息写入客户端合作公告 owner，计入已读内容版本，非首页文字提醒也包含入群介绍。公共响应契约不变；README、API 文档的客户端公告说明与本状态 owner 同步。
- PASS：`node --test test/home-carousel.test.js test/home-community.test.js` 21/21，包括二维码原字节 SHA256 校验；`node scripts/check-miniprogram.js` 为 26 页面/5 Tab，首页 WXML 为 1 文件/0 错误，scoped diff 检查通过。未新增仅镜像低影响实现的测试，也未重跑全量测试。
- 模拟器 PASS：320px 设备实看宽高扩大后的公告，联合图、合作说明与四个轻量入口可见；正文滚动到底后，内测群介绍、完整码区、原图入口和成员限制可见，固定关闭按钮不被裁切。[顶部](./assets/hinku-20261008/announcement-expanded-top-320.jpg)、[入群区](./assets/hinku-20261008/announcement-expanded-qr-320.jpg)。编译后的首次截图为空白过渡页，不计为通过；后续渲染与正文滚动成功。没有改变设备或字体设置。
- 未提交、推送、上传或发布；手机二维码识别/保存和 HiNKU 跳转待验收。最省事验收：重新编译首页打开公告，向下滚到内测群，点击原图并保存，再到所属组织飞书扫一扫从相册识别；关闭后再次进入不重复提醒，顶部入口可随时打开。

### 2026-10-08 公告联合主视觉与服务融合（本地实现，未上传）

- 用户提供 NKU STUDY 徽章与 HiNKU 标识，要求合成一张合作图嵌入首页公告。内置 image_gen 以两张图为参考，生成暖白纸感联合主视觉：徽章、HiNKU 字标与中央乘号，由连续紫金色纸带连接，底部融入书本、课表和校园元素。完整提示与输出路径见 [生成记录](../design/home-banners-prompts.md)。原图 `design/nkustudy-hinku-cooperation-source.png`，客户端 JPEG `assets/home/nkustudy-hinku-cooperation.jpg` 为 1100px 宽、101271 字节，仅等比例缩小和 JPEG 编码。画面标识是参考原图的生成合成版本。（2026-12-04 更新：客户端 JPEG 已不在仓库；同一份原字节在对象存储 `content/mp-announcements/20261204-717fdb342b75.jpg`。）
- 首页公告按联合图、合作说明、可点击服务区组织，`widthFix` 完整显示主视觉。原本四个标签改为原生按钮，均同步调用固定 HiNKU 首页 helper，ARIA 说明进入首页后选择服务；原界面截图默认收起，可展开，关闭公告恢复收起。底部「前往 HiNKU 查询」和「我知道了」常驻，长内容在正文内滚动；远程公告保留。合作图片路径加入 `HINKU_NOTICE`，纳入已读版本，旧版已读用户可收到本次图文更新提醒。
- PASS：`node --test test/home-carousel.test.js test/home-community.test.js` 21/21；`node scripts/check-miniprogram.js` 为 26 页面/5 Tab，首页 WXML 为 1 文件/0 错误，scoped diff 检查通过。此次为图片、局部交互与布局调整，未增加镜像实现的测试，未重新跑全量测试。
- 模拟器 PASS：320px 设备实看联合图完整显示、双方标识可辨、底部按钮无裁切；使用原生正文滚动后，四个入口和说明均可见。[公告顶部](./assets/hinku-20261008/cooperation-announcement-320.jpg)、[滚动后的服务区](./assets/hinku-20261008/cooperation-services-320.jpg)。带自动化就绪等待的截图一次超时，随后直接截图与滚动成功，未修改项目逻辑处理工具连接。未实际打开 HiNKU，未验收展开截图的手机操作。
- 同步 README、API 文档中的客户端公告说明、本状态 owner 和生成记录；公开 API 契约与生产配置不变。未提交、推送、上传或发布。人工验收：重新编译首页，从顶部公告查看联合图，滚动查看四项服务，展开/收起 HiNKU 界面，再用手机检查服务入口跳转与关闭后不重复提示。

### 2026-10-08 HiNKU 统一风格与合作公告（本地实现，未上传）

- 用户要求加入 HiNKU 标识和真实界面、丰富自动弹出合作公告，随后指出第四张与前三张风格不统一。最终第四张复用前三张的 WXML 字体、布局和文字链接，使用同一暖白底、南开紫/淡金与纸感校园插画；内置 image_gen 参考前三张与用户素材生成校园服务图，手机内带 HiNKU 界面，旁有班车、课表和校园卡。最终素材 `assets/home/hinku-banner.jpg` 为 1200×400、57488 字节，原图在 `design/hinku-banner-source.png`，完整提示见 [生成记录](../design/home-banners-prompts.md)。仅缩小和编码 JPEG，未改变生成画面。
- 用户原始两图原字节保存在 `assets/home/hinku-logo.png`、`assets/home/hinku-preview.png`，SHA256 与附件一致。公告保留准确标识与可滚动的原始界面图；轮播中的界面为概念插画，不充当可点击的真实功能。第五张飞书二维码及原字节保持，指南页服务说明同步为课表、班车、校园卡余额、电费，并保留学校公告与场地预约说明。（2026-12-04 更新：这两张原图已按负责人授权从仓库删除，需要时从删除之前的 Git 历史取回。）
- 公告 owner：`features/home-announcement.js` 增加固定合作说明与复合视图，首页和 App 共用。合作已读键 `nkustudy_hinku_notice_seen_v1` 与已有远程公告键独立，避免在线/离线切换重复提醒或丢失远程已读状态。首次、远程或合作正文变化自动提示，关闭后相同内容不再自动弹出；远程请求失败仍显示合作说明。首页弹窗有 HiNKU 跳转按钮，非首页继续提供查看全文/留在原页选择；不执行任意远程导航，App 前后台轮次与冷启动保护保留。
- PASS：`node --test test/home-carousel.test.js test/home-community.test.js test/guide-pages.test.js` 44/44，覆盖原跳转/飞书二维码、首次请求失败、关闭后重载、在线离线已读一致、非首页离线提示、远程更新与旧前台请求隔离。`node scripts/check-miniprogram.js` 为 26 页面/5 Tab；首页与指南 WXML 各 0 错误，scoped diff 检查通过。没有重复跑全量测试或向生产提交测试数据。
- 模拟器：320px 设备已实际看到统一风格第四页、4/5 指示、未裁切标题/描述/跳转链接，以及自动出现的合作公告、四项服务和底部两个按钮。[第四页](./assets/hinku-20261008/carousel-320.jpg)、[合作公告](./assets/hinku-20261008/announcement-320.jpg)。公告截图拍摄时还未加入下方原始界面图，能证明顶部内容与按钮布局，不代表该图片在弹窗中的滚动验收。自动化读写在热更新期间三次超时但后续方法调用和截图成功；另有一次 CLI 内联 JSON 解析失败，已改用参数文件，不改项目逻辑来规避工具问题。
- 文档同步 README、本状态 owner、API 文档中的客户端公告说明和插画提示词；公开 API 响应契约及生产配置未改变。未提交、推送、上传或发布，手机跨小程序跳转待验收。人工验收：重新编译首页，滑到第 4/5 页，再从顶部打开公告并滚动查看原图，点击「前往 HiNKU 查询」；关闭公告后重新进入验证不重复弹出。HiNKU 跳转仍是固定正式版首页，具体功能路径未提供。

### 2026-10-08 hinku 移入轮播第四页（本地实现，未上传）

- 按用户最新要求，首页轮播顺序为资料、评价、指南、hinku、飞书内测群二维码。`features/home-carousel.js` 在前三页之后插入 hinku，复用现有指南插画背景；既有飞书群二维码卡移为第五页，二维码原字节和完整二维码页面不变。首页移除独立 hinku 卡片及其专用间距样式；指南页校园服务入口保留。此布局取代下节初版首页独立卡片。
- 首页 `openSlide` 增加小程序跳转分支，同步调用固定 hinku helper；图片加载失败时仍能点击文字打开。原有自动轮播、暂停、触摸暂停与动态页数指示继续使用。
- PASS：`node --test test/home-carousel.test.js test/home-community.test.js test/guide-pages.test.js` 41/41，验证五页顺序、各页实际导航、hinku 图片失败后的跳转及飞书二维码原字节；`node scripts/check-miniprogram.js` 通过（26 页面/5 Tab），`python scripts/check-wxml.py miniprogram/pages/home` 为 1 文件/0 错误，scoped diff 检查通过。
- README 同步第四/第五页说明，公开 API 契约不变。未进行本轮模拟器和真机验收，未提交、推送、上传或发布。人工验收：重新编译首页，滑到第 4/5 页，分别点击打开 hinku 与完整飞书二维码，确认底部显示 4/5 和 5/5。

### 2026-10-08 hinku 合作友链（本地实现，未上传）

- 用户确认与 hinku 合作并提供 AppID `wxbd7dc59babb6d536`。首页新增「友链 · hinku」，指南页新增「校园服务 · hinku」，均展示「学校公告 · 场地预约 · 课表查询」，点击进入对方正式版首页。未提供功能页路径，当前不直达具体功能；收到正式路径后再对接。对方回链由对方维护，本轮仅实现 NKUStudy 一侧。
- 实现 owner：`miniprogram/utils/partner-mini-program.js` 固定目标 AppID 和 release 环境；两页 JS/WXML 复用该 helper，首页 WXSS 增加卡片间距。导航由点击同步触发，重复点击去重，取消静默，失败可重试；旧微信缺少接口时提示更新。首页友链在网络加载状态之外，可独立使用。已有地图、资料详情与配置改动保留。
- 自动化 PASS：`node --test test/home-carousel.test.js test/home-community.test.js test/guide-pages.test.js` 41/41，包含固定目标、正式版、首页无远程数据、重复点击、取消、失败重试与接口不可用分支。`node scripts/check-miniprogram.js` 通过（26 页面/5 Tab）；分别运行 `python scripts/check-wxml.py miniprogram/pages/home` 和 `python scripts/check-wxml.py miniprogram/pages/guides`，两页均 0 错误；本轮 scoped diff 检查通过。
- 文档：README 增加合作友链能力，本文件同步当前状态；生产公开 API 契约无变化。未进行模拟器或真机跳转验收，未提交、推送、上传或发布。最省事验收：重新编译，分别在首页和指南页点击 hinku，手机微信确认能进入对方首页；取消后再点一次，并返回 NKUStudy 检查原页面。具体服务由对方提供。

### 2026-10-08 校园地图更新与启动故障修复（本地实现，未上传）

- 授权与范围：本聊天用户在 10 月 5 日计划后明确“开始实施吧”，随后反馈“校园地图现在好像又打不开了”。继续实施原生地图更新，同时优先处理本次启动故障；独立聊天停止新视觉稿的要求保持不变，没有落地 `design/nku-study-v2/`，也未改动其他聊天的资料入口修复或配置。
- 故障根因及修复：本轮初版页面直接 `require('../../features/campus-map/source.json')`；Node 测试允许该写法，但小程序实际报 `module 'features/campus-map/source.json.js' is not defined`，页面初始化中断。改为 `source.js` 的 CommonJS 导出，同步脚本也生成 JS；删除本轮生成的旧 JSON，并新增模拟微信 JS-only 模块加载器的启动回归。此故障由本轮改动引入，已向用户说明；不是本次腾讯底图网络失败。
- 已实现：同步固定上游版本的 17 类配色/图标（PNG 合计约 49KB），76 个点位的名称、说明和 GCJ02 坐标保持；只有当前校区实际有点位的类别展示。顶部两行（校区/分类选择、搜索），新增搜索清空与原生分类 picker，列表/详情可以收起；短介绍不保留固定空白，长图文内部滚动，导航按钮和 cure 学长项目组致谢常驻。选中 marker 放大/置顶，筛选适配视野，常用模式移除选中点时保留其标记直至关闭详情。
- 来源与兼容：增加主楼相关文章复制入口、多图字段适配、来源/贡献者弹窗和许可说明；未假定 NKUwiki 已配置为小程序业务域名。新增手动同步脚本及永久数字 ID 注册表；不执行远程脚本，不在用户打开页面时请求 GitHub。原有 1～76 ID 和本机常用/最近键名保留，常用容量随可用点位数增长，最近仍最多 12 处。来源维护方式见 [SOURCE.md](../miniprogram/packages/campus-map/features/campus-map/SOURCE.md)。
- 自动化 PASS：`node --test test/campus-map.test.js test/local-experience.test.js test/guide-pages.test.js` 53/53；覆盖模块加载、ID 重排/删除/新增、图标资源、筛选视野、选中标记、存储增长、键盘状态、图文和异常输入。`node scripts/check-miniprogram.js` 为 26 页面/5 Tab，`python scripts/check-wxml.py miniprogram/pages/campus-map` 为 1 文件/0 错误，地图改动 scoped diff 空白检查通过。同步脚本对固定版本再次 dry-run 为 76 点、无增删/字段变化；未重复运行全量测试或生产请求。
- 模拟器 PASS：真实从指南按钮进入地图；八里台 42 点、津南 34 点及分类图标可见，津南重载后底图恢复；主楼选中气泡、简要详情、图片展开和底部导航按钮可见。390px 宽度列表状态地图由此前约 305px 增至约 391px。320×568 设备详情和展开图文无底部按钮裁切；23px 字号设置返回值已读取，列表仍可见，但不将其等同于真机字体适配验收。搜索不存在的地点返回空列表，清空后恢复，列表收起/展开状态读取 true/false。重新进入页面后 error 关键词日志为空；该结果只表示当前匹配日志无错误，不覆盖其他页面所有历史日志。
- 截图：[八里台 390px](./assets/campus-map-20261008/balitai-390.jpg)、[津南重载后 390px](./assets/campus-map-20261008/jinnan-390.jpg)、[展开详情 390px](./assets/campus-map-20261008/detail-390.jpg)、[展开详情 320px](./assets/campus-map-20261008/detail-320.jpg)。设备切换会重启小程序，期间 CLI 超时或首页过渡截图不计入通过证据；未通过反复修改代码处理工具连接暂态。
- 尚未完成：手机微信中的真实键盘、图片预览和导航跳转，以及 360/430px 与真机大字体验。测试窗口后续被最小化且检测到用户操作，停止继续操作窗口；模拟器最后设置为 iPhone 5（320×568）、字号 23，可在设备栏恢复此前 iPhone 12/13（390×844）、字号 16。没有调整系统代理、域名校验或安全设置。
- 交付边界：仅本地文件变更，无 Git 暂存/提交/推送、开发版上传、审核或发布。API 契约不变。最省事验收为重新编译后进入「指南 → 校园地图」，检查校区切换、分类、搜索清空、收起/展开、主楼图片与导航；手机体验版需后续上传才包含本地修复。

### 2026-10-07 资料下载入口修复（本地，未上传）

- 根因：课程资料列表已经改为跳转 `pages/resource-detail/index`，详情页四份文件存在，但 `app.json` 未注册该路由。修复前模拟器点击资料后仍停在列表，直接导航失败；此故障发生在下载请求之前，不应归为所有文件链接失效。
- 用户确认后补注册已有详情页；课程资料入口及同课程相关资料跳转统一编码 ID，并增加受控失败提示。保留原下载 helper、公开 API、资源域白名单和域名校验，不修改网站或生产数据；既有地图、偏好、配置和设计改动未触碰。
- 自动化 PASS：新增回归测试在修复前分别因漏注册和参数未编码失败，修复后资料专项 14/14 通过；完整 `npm.cmd test` 退出码 0，静态门禁 26 页面 / 5 Tab；本轮源码与测试的 `git diff --check` 通过。测试覆盖真实页面导航目标已注册、页面文件完整、未被现有打包规则排除及跳转失败提示。
- 开发者工具 PASS：重新编译后，从高等数学 A（下）资料列表点选 2021 级试卷进入正确详情页，路由参数与标题匹配。进一步在该页运行时以真实 URL 调用 `wx.downloadFile → wx.openDocument`，返回 HTTP 200 与打开成功回调；无 mock。模拟器截图仅确认详情页，不据此声称已经目视核验 PDF 阅读器内容。编译初期导航曾被刷新打断并超时，待当前页面稳定后重验通过。
- 线上只读抽查三份高数 PDF 的 Range 请求均为 206、PDF 类型及正确长度；不是全量链接复查。未执行手机真机、全格式、大文件或全部课程下载验收；用户可在开发者工具重新编译后，以「资料 → 高等数学 A（下）→ 2021 级试卷 → 下载并打开」验收，并在真机复验。未上传、提交审核、发布或 Git 提交/推送。公开 API 契约不变，`docs/API.md` 无需改动。

### 2026-10-05 本聊天保留原页面与模拟器验收补充

- 用户明确“不要更新你这个新的页面了，就按照原来的页面就可以”。本聊天停止 `design/nku-study-v2/` 新视觉稿落地，继续原小程序页面；设计稿及原图仅在本地保留，不删除、不随验收日志上传。本条不覆盖下方独立地图调研记录，也不授权实施该计划。本轮没有原生页面、路由、接口、脚本、测试或依赖变化，既有 `project.config.json` 用户修改保持原样。
- 微信连接已恢复：状态检查自动派生的授权任务 `auth_fe2e22991b7c686844d634e7489ccae794944cd0c36dd999` 第三次查询返回 success / authorization_success，authorized、alreadyTrusted 为 true；随后及本轮状态检查为 versionRelation=equal、loginExpired=false、tokenRequired=false。未输出登录身份或令牌。旧授权查询的连接错误仍不等于旧任务终态，当前没有待确认的上传任务。
- 10 月 4 日当前项目没有 runtimeid，重新打开现有 fullMode 项目窗口后恢复运行。PASS：10 月 2 日原首页重新编译后可见，首页搜索进入正确路由，筛选展开 / 收起读取 true / false，确认“高等数学”后当次 total=153 且结果实图可见。10 月 4～5 日从指南进入地图，八里台底图及 42 个地点可见；核对 data-id 后点击津南按钮，campusId=j、places.length=34，重新加载后津南底图、列表与常驻 cure 鸣谢仍可见。
- 证据限制：nth-child 选择器曾命中第一个校区，改用已核对的 data-id 后才记为切换通过；一次 .place-row 等待超时不记为成功。地点详情中原有常用状态保持原样，没有删除用户记录。error 关键词日志无匹配不代表全部日志零错误。全部草稿/收藏状态、真实导航、真机、小屏、大字体验仍未完成本轮 GUI 验收，不以自动化或 HTML 预览替代。
- 本聊天只更新修改日志及三张无账号凭据的原页面实测图，并在此追加状态；下方地图计划等并行改动保留，不整份暂存本共享文档。整理日志时 Git 状态出现并行地图数据、页面 JS、本机偏好、同步脚本和标记资源改动，不纳入本聊天提交，也不把本轮截图当作这些后续实现的验收。本聊天未修改原生代码、未重复运行历史 292 项测试。Git fetch 一次连接重置，随后独立 ls-remote 成功确认远端 main 仍为 448bee37e173cae177dd3d445a0e1416a4cfd730，与本地 HEAD 一致；因此本次日志可在原 main 代码基线上单独交付。
- 上传仍有目标确认门禁：现有 AppID wx4fe2a7554180e903、候选开发版 2.1.0 尚未获用户确认，不发起上传、不提交审核或正式发布。明确目标后执行新一轮发布检查、上传并核对真实回执；不再要求用户重复解决已恢复的连接故障。
- 修改日志及原页面实图：[CHANGELOG_2026-10-02.md](./CHANGELOG_2026-10-02.md)。API 契约无变化。

### 2026-10-05 NKUwiki 地图更新与布局改进计划（调研完成，待实现）

- 用户提供 `NKUwiki/NKUwiki/packages/wiki-theme`，要求核对地图集成更新和现有布局并给出计划。本次只改本状态文档，保留现有地图、常用/最近地点功能及工作区既有设计稿和配置改动。
- 上游按读取时提交 `53db8ef5908b7f4554c8391fcfd43b64473000db` 固定比较：[MapView.vue](https://github.com/NKUwiki/NKUwiki/blob/53db8ef5908b7f4554c8391fcfd43b64473000db/packages/wiki-theme/theme/components/MapView.vue) 是 Vue/高德地图网页组件；南开真实点位在 [map-data.js](https://github.com/NKUwiki/NKUwiki/blob/53db8ef5908b7f4554c8391fcfd43b64473000db/docs/.vitepress/data/map-data.js)，主题包内的 example 仅为示例。集成沿用小程序原生腾讯 map 和现有 GCJ02 坐标，转换数据与交互，不直接安装网页主题或复制其高德 Key。
- 差异核对 PASS：当前与上游均 76 点（八里台 42、津南 34），稳定字符串 ID、名称、分类、校区、坐标、介绍均一致，无新增/删除点位。上游提供分类图标与配色、`photos` 多图结构和 `article` 字段；实际只有主楼含图片及相关文章，不能表述为新增一批实景图。新增配置分类 `shop` / `tool` 暂无点位，不应生成空分类按钮。
- 模拟器观察：官方 wechatide CLI 能读取页面和截图，已见两校区腾讯底图、列表及敬业广场短介绍详情。当前 390px 页面宽度下，列表状态地图约 305px 高，短介绍详情状态约 253px 高；顶部校区/搜索/分类三行占高，固定 180rpx 介绍容器在短文后留白，列表不能收起，标记统一紫色且选中态不明显。原生 map 最小高度仅 100rpx，展开介绍、键盘和小屏存在进一步挤压风险，后几项是源码判断，尚未完成对应实机验收。未获得稳定展开态测量，不将其写为已复现结果。

实施顺序与完成标准：

1. **P0 数据适配与来源记录。** 在 `features/campus-map/data.js` 接入分类图标/颜色、图片及文章字段，保留现有本地图片说明。建立手动运行的上游同步/差异检查脚本，记录来源版本并校验 ID 唯一、校区、分类、坐标和引用；只抽取数据，不执行下载的脚本或在用户启动时拉取 GitHub。保持现有 `markerId` 映射，避免常用/最近所存数字 ID 因数组重排错位；核对常用数量上限对未来增点的影响。验收为 76 个现有点位不丢失、既有本机收藏和最近记录仍对应原地点。
2. **P0 布局调整。** 将顶部压缩为紧凑校区切换与搜索/分类入口，增加清空搜索；完整分类按需展开。底部使用可收起的地点面板，提供“收起 / 列表 / 地点详情”明确按钮状态，首轮不依赖拖拽手势。短介绍按内容占高，长介绍和图片有上限且内部滚动，导航按钮保持可见；普通浏览状态以地图至少占可用内容区一半为目标，小屏和键盘出现时收起次要面板。保留安全区和常驻贡献致谢，为地图控制按钮及腾讯署名留出空间。
3. **P1 地图与详情联动。** 将分类图标转换为原生 marker 可用的本地资源，使用图形加颜色区分类别；选中点位放大/置顶并与详情对应。筛选结果提供合适视野，清空搜索、切换校区和全景复位行为一致；常用模式取消常用时明确处理当前选中点，避免详情仍在而标记消失。保留重载错误恢复、全部/常用/最近和原生导航。
4. **P1 图文与贡献者。** 兼容多图预览，提供主楼 Wiki 相关文章入口；核对业务域名和现有外链组件，无法内嵌时使用固定来源链接与复制入口。页面保留“地图内容由 cure 学长的 wiki 项目组提供，感谢贡献！”，补充来源版本及适用许可说明（上游代码 MIT、内容 CC BY-NC-SA 4.0）。定位、更多导航平台和深色地图作为后续独立增强；上游已移除步行路线规划、校区边界数组为空，本轮不承诺相关数据或功能。
5. **P0/P1 验证与交付。** 覆盖数据适配、稳定 ID、筛选和常用/最近兼容回归，检查 WXML 与变更差异。在微信模拟器对两校区、无结果、短/长介绍、有图/无图、收起/展开、底图重载逐项截图；补验 320/360/390/430px、键盘、大字号及底部安全区，再用手机微信验证地图、图片预览和打开导航。交付前后截图及实际结果，不以浏览器设计稿或静态测试代替真机验收。

- 预计修改范围：`miniprogram/pages/campus-map/index.js/.wxml/.wxss`、`miniprogram/features/campus-map/data.js`、分类图标资源、同步脚本及必要回归测试；本机偏好模块仅在兼容适配确有需要时修改。指南保留现有校园地图入口，公开后端 API 契约不变。
- 本轮验证限于上游数据静态比对、源码审查及当前模拟器观察；没有地图代码改动，未重复运行历史 292 项测试，未进行 Git 提交/推送、开发版上传或发布。下一步从数据兼容与底部面板布局开始实现上述计划。

### 2026-10-02 nku study 选课与资料视觉提案（本地设计稿）

- 用户希望视觉变化更明显，随后明确名称使用 `nku study`，核心服务是选课和课程资料，并提供 `D:\大学事情\高顿实习\小红书图片`。本轮在 `design/nku-study-v2/` 制作首页、选课搜索、课程资料、辅助指南、我的五个可交互 HTML 设计页；没有覆盖原生 WXML/WXSS 或修改生产接口。
- 首页以图书馆实景、南开紫与校训建立校园识别，独立搜索与选课参考/课程资料双主入口优先展示，评价、指南和地图辅助呈现。字体、留白和内容层级按 frontend-design 技能统一；保留原四轮播及完整内测海报、协作者和非官方说明，二维码不重绘。
- 采用图书馆1、校园俯瞰、海棠、公交楼夕阳四张照片，按原字节复制到设计 assets；SHA256 与四份原图一致，原目录没有改写或移动。有第三方水印的学生中心照片未使用。公开上传或原生打包前需核对图片使用权，并优化尺寸、体积与元数据。
- 本地验证 PASS：三个脚本语法检查、五页/四图静态检查、10 条本机 HTTP 路由与写方法拒绝检查；浏览器交互 20/20，控制台 0 warning/errors，320px/390px 无横向溢出且首页主标题保持两行。证据见设计目录的 `browser-checks.json`、`home-phone.jpg` 和 `resources-phone.jpg`。
- 预览只绑定 `127.0.0.1:8127` 并显式限定可访问文件。课程、资料文件和登录态均标注为示例，没有生产请求、真实下载、持久存储或账号操作。这些结果只证明 HTML 设计预览，不代替微信模拟器、真机或大字体验验收；本轮没有原生代码变化，未重复运行小程序发布测试。
- `project.config.json` 的既有用户修改保持原样；本轮没有 Git 暂存、提交、推送、微信工具授权或上传。待用户确认视觉方向后再映射到现有小程序页面与路由，保留未在缩略设计稿中完整展示的账号、登录、草稿、收藏、下载和异常处理能力。前一轮微信调试/上传阻塞状态不因设计稿完成而改变。
- 历史设计说明仅在本地 `design/nku-study-v2/README.md`；用户随后决定继续原页面，不启用、不上传该设计稿。

### 2026-10-02 校园体验更新（实现与 Git 交付完成，微信调试和上传受阻）

- 用户已确认逐步实现首页/搜索美化、地图常用与最近地点、评价/反馈草稿和收藏页状态；同时授权测试调试、上传 Git 与小程序开发版、提供修改日志。沿用原生微信组件、NKUStudy 后端及南开紫/暖白，没有引入 CloudBase、AI、支付或新生产接口。
- 首页保留四张轮播、公告、飞书入口、完整协作者名单，增加校训元素及更清楚的原生搜索按钮；搜索课程筛选可展开/收起，确认搜索或打开结果时记录最多 10 条本机历史，输入中的临时字符不逐条留存。
- 地图保留全部 76 个 GCJ02 点位、两校区、原图、导航、地图重载和常驻 cure 项目组致谢；新增全部/常用/最近列表与详情展开，最近去重最多 12 处。常用地点与课程云收藏不同，仅本机持久化，存储失败提示不阻断导航。
- 评价草稿以正式课程 ID、目录 ID、精确历史课程名区分；反馈普通表单与纠错预填区分。字段沿用原上限，350ms 合并写入，离开页面补存，按 user.id 隔离（反馈游客单独隔离）。每个账号最多 20 份表单，7 天过期草稿不恢复、在后续写入清理；不保存 Token 或账号资料。失败保留，确认成功才清除，清除失败明确提示先核对本人记录，禁止自动重发。
- 收藏页补齐骨架加载、行内失败与重试、未登录/空收藏的明确下一步；异步请求完成时检查轮次和账号，避免旧账号结果穿透。草稿、收藏与反馈列表的迟到响应/卸载边界有回归覆盖。
- PASS：npm.cmd run release:check 完整 292/292（36 + 106 + 75 + 25 + 50），25 页面/5 Tab 静态门禁，生产 /api/v1/home 只读检查；python scripts/check-wxml.py miniprogram 为 34 文件/0 错误，git diff --check 通过。新增 16 项 local-experience 专项已纳入标准 npm test。
- Git：推送前 fetch origin main 并核对 main...origin/main 为 0/0；本轮 27 个文件已提交为 d3427d9e2f8d749ab32f92b307e28b3476406cbd，并推送 origin/main，ls-remote 已确认远端指向该提交。此前工作区地图修正与测试完整保留，安装到 Codex 的技能不进入项目提交。
- GitHub CI：[run 36954027383](https://github.com/mzk-C4/NKU-study-wxapp/actions/runs/36954027383) 为 completed/success，test job 的 npm test 步骤成功。普通 main 推送响应曾提示 required status check 尚未产生，随后上述检查已实际通过；没有修改分支保护或工作流。
- 微信调试：本机发现 wechatide-skill 0.3.9 与工具 2.02.2608070；自带安装检查对含空格安装路径误报 cli_unavailable，PowerShell 正确引用后 CLI 可执行。原授权任务 auth_4b6cc75f12ba580ec919e47cab10515ec1e11c1f73f35da7 最初为 pending，后续恢复检查返回 AUTH_TASK_ERROR/source=connect，结果未知，不作为失败或成功终态。进程检查未发现该安装目录的工具进程后，已启动现有微信开发者工具并确认进程运行；旧任务查询仍提示 Failed to connect to WechatIDE。没有重发授权、绕过 CLI 安全设置或发起上传。需用户确认重新连接并在工具中允许 Codex；连接后先核对登录/版本，再执行模拟器编译、交互与截图。
- 发布门禁：候选开发版 2.1.0、现有 AppID wx4fe2a7554180e903 已向用户请求确认；不提交审核或正式发布。未读取上传私钥、未关闭域名校验、未向生产写评价/反馈；工具授权与上传目标未确认前不上传。
- 恢复后的阻塞审计：同一连接/授权与目标确认缺口连续三个目标回合存在。第一轮启动已安装工具并确认进程运行，第二轮独立确认远端 main 为 2dad7f830098ccad4b881b2658f663039e64cc16，且 [CI 36955280151](https://github.com/mzk-C4/NKU-study-wxapp/actions/runs/36955280151) completed/success；第三轮工作区干净、工具进程仍运行，但同一原授权任务继续返回 AUTH_TASK_ERROR/source=connect，未收到用户重新连接或版本确认。连接错误不等于原任务终态；没有重发授权或上传。实现、自动化、Git 和日志已交付，但本轮真实模拟器调试与开发版成功回执仍缺，完整目标转为 blocked。恢复需要用户明确确认重新连接与开发版版本，并在工具中允许 Codex；随后先核对原任务、就绪状态与登录，再调试上传。
- 修改日志：[CHANGELOG_2026-10-02.md](./CHANGELOG_2026-10-02.md)。API 调用契约没有变化，API.md 无需修改；真机、窄屏、大字体验及开发版上传结果仍未验证，不将本地测试等同于这些结果。


### 2026-09-30 头像功能单次提交交付

- 用户明确授权将头像代码、测试和文档整理为一次提交并推送；交付目标为 `origin/codex/sync-main-20260928`，不改变主线或执行小程序发布。
- 交付内容：原生 chooseAvatar、预览/上传/两步保存、取消/错误重试、昵称保留、文件与资源 URL 校验、并发/会话保护；资料保存重试复用已上传资源。接口契约见 [API.md](./API.md)，后端回交和用户验收见 [头像交接记录](./AVATAR_UPLOAD_BACKEND_HANDOFF.md)。
- 用户在 2026-09-30 整体确认选择保存、完全重进、重新登录、取消和失败重试均正确；平台域名、隐私声明及后端格式限制此前已获用户完成确认。真机结果来自用户反馈，未补造设备/版本/截图。
- 提交范围仅头像相关 13 个文件；不包含既有 project.config.json、本地后端运维交接文件或协作文档中的无关同步/运维记录。工作区中的这些内容继续保留。
- PASS：从暂存区导出的独立副本执行 npm test 272/272（36 + 90 + 71 + 25 + 50），静态检查 24 页面/5 Tab；python3 scripts/check-wxml.py miniprogram 为 33 文件/0 错误，暂存差异空白检查通过。未再次操作真机或写入生产。
- 发布仍单独安排：本次 Git 交付不包含上传体验版、提交微信审核或正式发布。

### 2026-10-01 校园地图底图恢复与布局修正（本地验收通过）

- 按用户提供的来源说明，在地图页底部新增常驻致谢：“地图内容由 cure 学长的 wiki 项目组提供，感谢贡献！”；列表与地点详情状态均展示。修改限 WXML/WXSS，不影响点位或导航；文案补充后地图/指南回归 27/27、单文件 WXML 检查与 diff 空白检查通过，未上传。
- 已定位底图空白的本机网络原因：控制台同时报告 rt3/rt0.map.gtimg.com/tile 与 mapstyle.qpic.cn 样式文件的 XMLHttpRequest 错误及“获取样式文件失败”。相同样式 GET 直连返回 HTTP 200、1,188,956 字节，经过本机代理时 TLS 握手失败；原生 tile GET 直连亦为 HTTP 200。HEAD 的 404 不作为瓦片 GET 失败证据。
- 基础库从 3.17.0（灰度）换到 3.16.3 后仍空白；临时 --no-proxy-server 启动参数也未解决模拟器请求。实际生效的修正为开发者工具「设置 → 代理设置 → 不使用任何代理，勾选后直连网络」。只调整工具自身网络模式，未修改 Windows 系统代理、证书或域名校验；当前本机调试基础库为 3.16.3。
- 页面改为固定铺满可用区域并由 flex 分配地图高度，移除底部多余留白；分类按钮恢复内容宽度、校区按钮等宽。详情内容固定高度内部滚动，使介绍/图片不挤走导航按钮。
- 新增原生 map 的 binderror 提示和始终可用的“重新加载”：重建 map 时保留校区、筛选、视角和地点详情，拦截重复重试和卸载后的异步回调。渲染层资源失败不一定触发 binderror，因此不能声称所有底图失败都会自动显示错误提示。
- GUI PASS：实际从指南进入校园地图，八里台/津南道路、建筑、绿地与点位均显示；津南图书馆详情及导航按钮可见，重新加载后底图恢复且选择保留。重新编译后上述操作的控制台为 0 errors；其他页面既有 warning 不在本轮处理范围。
- 自动化 PASS：node --test test/campus-map.test.js test/guide-pages.test.js 为 27/27；node scripts/check-miniprogram.js 为 25 页面/5 Tab；单文件 WXML 检查与 git diff --check 通过。变更范围为地图页 JS/WXML/WXSS、地图测试和本文件，公开 API 契约不变，无需更新 API.md。
- 未执行真机微信导航、图片预览或逐点实地核验，未申请/写入腾讯地图 Key，未提交、推送、上传或发布。此次故障修正无需 Key；后续如接入搜索/路线等 WebService，应按对应服务申请和配置 Key。人工验收入口为「指南 → 校园地图」，切换两校区并点选地点、重新加载、在手机上打开导航。

### 2026-09-30 校园地图模拟器渲染排查（历史记录，底图已于上节恢复）

- 已实际看到指南入口与地图页，八里台 42 个地点标记和列表显示，腾讯原生 map 底图空白；控制台出现 rt3.map.gtimg.com/tile 请求的 XMLHttpRequest 渲染错误。不能将底图空白归为坐标丢失，也尚不能确定网络或工具基础库为根因。
- 修正 pages/campus-map/index.wxss 中分类按钮的原生默认宽度，使用 width:auto 与不收缩布局；校区按钮显式等宽。地图逻辑单测 3/3 和静态检查 25 页面/5 Tab 通过，git diff --check 通过。修正后模拟器交互多次未响应，控件树仅返回 disabled 窗格，视觉回归尚未完成。
- 官方 CLI 返回服务端口关闭；未更改安全设置。原包装 CLI 退出码 1 无输出，不能算成功编译证据。未上传、发布或切换基础库，未完成真机验收。下一步需在响应正常的开发者工具重新编译并查看原生 map 的真实请求错误，或用手机微信预览比较底图。

### 0.0 2026-09-30 指南页校园地图接入（本地实现）

- 当前工作目录为根目录下的 NKU-study-wxapp；整理结果中的同名项目副本未修改。指南页新增校园地图入口，注册原生 pages/campus-map/index 页面。
- 从用户指定的 整理结果/05_地图内容/CQUMAPS-1.0/js/data.js 导入全部 76 个地点，保留八里台/津南校区、分类、GCJ02 坐标、介绍与主楼原图；本地数据 owner 为 miniprogram/features/campus-map/data.js。
- 支持校区切换、分类筛选、名称/介绍搜索、地图标记与列表选择、详情图片预览、校区视角复位和 wx.openLocation 导航。地图底图使用小程序原生 map，不依赖原网页高德 Key 或 web-view 域名。未接入网页步行路线规划或当前位置采集。
- 验证：node --test test/campus-map.test.js test/guide-pages.test.js 26/26 通过；node scripts/check-miniprogram.js 通过（25 页面、5 Tab）；git diff --check 通过。地图交互、图片预览、原生地图及导航的开发者工具/真机渲染尚未验收，点位准确性沿用原素材，未逐点实地核验。
- 人工验收：进入指南 → 校园地图，切换两校区、筛选学院楼、搜索主楼、点击标记/列表查看详情与图片、打开导航；无结果时检查提示，返回指南检查原分类/PDF 入口。
- 已将地图测试加入 test:search-guide。公开 API 契约未变化，无需更新 API.md；已纳入本轮 Git 提交，未上传小程序或发布，本节不覆盖之前头像等任务的阻塞状态。


### 0.0 2026-09-28 完整目标阻塞审计（等待后端与用户配合）

- 上轮有实际进展：原生反馈界面验收、网站投稿失败回退及测试。本轮只读复核，公开后端 main 仍为 `d219f37f1df5f2e43c640134e3a3697e80b85312`，profile 路由仍仅保存 nickname/avatar_url；当前客户端没有 chooseAvatar/uploadFile 接入，不能宣称一键微信头像已经实现。
- 头像上传契约、业务域名确认和真实认证/真机验收缺口已连续三个恢复后的目标回合存在。没有收到接口文档、后台域名配置证据或人工验收结果；此前公开源码、现有接口、测试与模拟器路径已核对，不能通过编造接口、使用管理上传、自动登录或关闭域名校验完成这些条件。
- 完整需求判定：圆头像与登录卡、顶部公告/更新提醒、固定 NKUCS.ICU 链接、四张轮播和群码完整页已有本地实现及相应证据；原生反馈保留且与网站资料投稿分离。微信头像一键持久化未实现，站点内嵌跳转与认证反馈、群码大图的真机端到端仍未验收，因此目标未完成，转为 blocked 等待配合。
- 最近完整验证仍为上一轮 228/228、24 页面/5 Tab、33 WXML 零错误；本轮无业务代码变化，不重复运行测试。2.0.1 修正仍未上传，也没有 Git 提交/推送、审核或发布。
- 恢复条件：提供普通用户头像图片上传接口文档（路由、鉴权、字段、限制和响应），确认 nkustudy.top 与 nkucs.icu 业务域名，完成本人真机登录/反馈和群码大图检查；不需要发送密码、Token 或 AppSecret。

### 0.0 2026-09-28 模拟器入口验收与网站投稿失败回退（本地，未上传）

- 上轮原生反馈异常处理属于有效进展。本轮使用电脑操作技能实际进入“我的”，圆头像、登录卡片、“前往网站投稿”和“小程序内提交”提示可见；点击意见反馈后看到原生反馈表单及公开列表，没有填写或提交生产反馈。
- 点击资料投稿进入固定参与页，但微信模拟器显示“不支持打开 https://nkustudy.top/participate/”。因此网站内嵌可用性不能认定通过，也不能用代码路由正确代替页面打开成功。未修改业务域名、未关闭合法域名校验。
- 为避免失败页无后续操作，参与页新增 binderror 回退，显示固定网站链接、复制/手动选择、重试；不恢复原生资料投稿。按 baseline-ui 复用已有卡片/按钮。再次实际点击投稿入口，已看到回退卡片和两个按钮；复制按钮逻辑与复制失败提示通过模拟测试，未执行系统剪贴板写入。
- 全量 `npm.cmd test` 228/228、24 页面/5 Tab 静态检查通过，WXML 33 文件 0 错误，scoped diff 空白检查通过。业务变更仅参与页三文件，新增固定 URL、失败/复制/重试回归测试；未上传或 Git 提交/推送。
- 群码完整页此前已验收，本轮尝试补验独立大图：自动化拖动轮播两次被模拟器识别为指南点击，后续 Tab 输入也未稳定响应，未看到大图打开结果。不能据此断言真机滑动故障或大图成功，未为模拟器输入现象修改轮播代码；需后续人工真机确认。
- 完整目标仍未完成：头像文件上传接口、nkucs.icu/nkustudy.top 业务域名确认、真实认证反馈与真机大图尚缺。没有收到用户新配置或接口回复；这是恢复后连续第二轮同类外部条件缺失，保留当前进展，不标记完成。

### 0.0 2026-09-28 继续原目标：原生反馈异常处理补验（本地，未上传）

- 上一轮属于有效进展：按用户 2.0.1 澄清恢复网站资料投稿、保留原生反馈。本轮继续该边界，不恢复已停用的原生资料投稿。
- 发现原生反馈页只判断 HTTP >= 400，会将部分格式异常响应视为成功并清空输入；提交期间继续编辑也可能丢失内容。修正为整数 2xx 且 `ok:true` 才成功，失败显示受控行内提示且保留本页内容，禁止提交期间编辑与重复提交。投诉上下文成功后清空，网络结果不明确时提示先核对本人反馈，不自动重发；预填链接错误编码不再导致页面加载抛错。
- 重新只读核对公开后端 `handleFeedbackSubmit` 的成功与 400/403/429 返回约定，没有向生产提交反馈。最新公开 profile 路由仍只读 JSON 的 nickname/avatar_url，没有发现普通用户头像文件上传接口；业务域名及真实登录验收未获得新确认。
- PASS：`npm.cmd test` 227/227，24 页面/5 Tab 静态检查；新增异常响应、并发编辑、网络失败及预填边界测试。SKIP：本轮未操作开发者工具或真机、未真实登录/投稿、未上传 2.0.1、未提交审核或 Git 推送。源码改动限反馈页及其测试，API 文档同步行为。
- 完成审计：圆头像样式、公告、群码已有此前模拟器证据；原生反馈本轮增加行为测试但真实接收未验收；一键微信头像持久化仍未实现，NKUCS.ICU 真机跳转仍缺域名确认，完整目标未完成。恢复后阻塞审计重新计数，本轮为首次再次核验；仍有用户/后端条件待提供，不能据本地测试标记目标完成。

### 0.0 2026-09-28 2.0.1 需求澄清：网站资料投稿、原生意见反馈（本地已修正）

- 用户纠正此前理解：资料上传/投稿只能去网站完成；希望在小程序内操作的是意见反馈，而非原生资料投稿。
- 个人页资料投稿恢复至 `pages/participate-web/index`，固定打开 `https://nkustudy.top/participate/`；提示“前往网站投稿”。原生 `submit-resource` 从 app.json 取消注册，投稿与旧进度页加入打包排除；源码及已存草稿保留，不删除。
- 意见反馈继续进入原生 `pages/feedback/index`，提示“小程序内提交”，保留现有表单、提交接口、本人反馈和管理员回复；未修改服务端或生产内容。UI 技能仅用于保持原有组件与最小文案改动，不重做布局。
- PASS：`npm.cmd test` 223/223、24 页面/5 Tab 静态检查；入口与原生反馈提交专项 12/12；diff 空白检查通过。新测试模拟提交接口，证明表单走反馈提交而非网站导航；不等同于真实登录提交成功。
- 本轮未上传、审核、发布、提交或推送，未做真机验证。用户可重新编译后从“我的”分别检查两个入口；网站 web-view 真机仍受业务域名配置约束。

### 0.0 2026-09-28 当前工作区再次上传 2.0.0（成功，未提交审核）

- 按用户“还是上传2.0.0版本”执行，保留当前业务代码；通过开发者工具界面确认覆盖体验版，核对版本号为 2.0.0 并上传，约 02:05 观察到“代码上传成功”。本条覆盖下方改进尚未上传的历史状态，不代表未完成的头像接口已实现。
- 上传前 `npm.cmd run release:check` 退出码 0：222 项测试、25 页面/5 Tab 静态检查、生产 `/api/v1/home` 只读预检通过；`git diff --check` 通过。未重新扫描全量下载链接，未进行真机登录、投稿或域名跳转验收。
- 本次备注：`2.0.0：优化下载流程与个人页，新增原生资料投稿、顶部公告及更新提醒、内测群轮播入口；评价必须登录，移除打赏与 AI 入口。`
- 上传成功面板列出 21 个未打包文件；工具代码质量面板另提示图片和音频资源大小不应超过 200 K，属于仍需处理的优化提示，非上传失败。未为消除提示改写原始二维码。
- 未提交审核、正式发布或 Git 提交/推送。下一步由用户在微信公众平台核对版本并真机验收；头像上传接口、nkucs.icu 业务域名和真实认证投稿仍须另行确认。

### 0.0 2026-09-28 上传后的五项界面改进（进行中，未再次上传）

后续补验（同日约 01:44）：

- 补齐分享链接直达非首页的冷启动公告提醒：使用入口 path，在页面尚未挂载时做有上限的本地等待；进入后台取消等待，旧前台请求不能覆盖新公告。修正公告 A → B → A 时错误跳过提醒，以及本地存储写入失败时重复弹窗的问题。
- 投稿提交中禁用输入和选择器，避免成功响应清掉后续编辑；保存草稿失败时不跳转登录页。成功判断还要求明确的整数 HTTP 状态码，不能仅靠 `ok:true`。
- 本轮全量测试 222/222 通过（16 + 60 + 71 + 25 + 50）；WXML 33 文件 0 错误，25 页面/5 Tab 静态检查通过，diff 空白检查通过。新增的冷启动、前后台竞态、表单锁定及草稿失败测试均覆盖实际处理函数，而非仅检查字符串。
- 电脑操作技能实测：第四张轮播的完整二维码及文案正常；点击后打开原生内测群页面并显示完整原始飞书海报和组织限制。发现按钮换行，已按 UI 设计技能改为全宽。已从个人页点击“资料投稿”进入原生“分享资料”页，字段及未登录提示显示正常。未执行扫码入群、保存到相册、真实登录或生产投稿；独立大图预览被随后热重载打断，不能宣称已验收该动作。
- 再次只读核验公开后端 main，仍为 `d219f37f1df5f2e43c640134e3a3697e80b85312`；公开 profile 路由仍只保存头像 URL，没有发现普通用户图片上传端点。该缺口及业务域名确认缺口已连续三轮目标工作存在；没有收到接口文档或后台配置确认。

当前完成审计：圆头像与新登录卡已在模拟器看到；原生投稿表单与防误提交逻辑有代码/测试及未登录渲染证据，但真实接收未验收；顶部公告和可点击 NKUCS.ICU 文本已在模拟器看到，更新识别/前后台/冷启动有测试，但业务域名真机跳转未验收；第四张轮播及完整原码页已实看，二维码原字节校验一致。**微信头像一键选择并持久化尚未实现，不能标记整个目标完成。** 后续接口接入、真实认证投稿与业务域名验收需要后端 owner/用户提供外部条件，不应编造接口、改用管理员上传、偷偷读凭据或绕过域名校验。已能独立完成的功能与测试保留在工作区，当前交接等待用户回复。

- 与上节状态基准区分：2.0.0 的成功上传发生在这些新改动之前；以下内容只在本地工作区，尚未提交、推送或再次上传。完整目标仍为圆头像与微信头像选择、原生投稿、顶部更新公告弹窗、NKUCS.ICU 跳转、第四张内测群二维码轮播卡，尚未全部完成。
- 本轮按 UI 设计技能保留南开紫/暖金风格，个人页改为圆头像和留白卡片，显示服务端已有头像并在图片失败时回退首字；微信头像选择与保存仍缺普通用户图片上传接口，已询问用户后端契约，没有用本地临时图片冒充成功。后端交接要求见 docs/API.md。
- 资料投稿接通仓库已有原生表单，补课程输入、有效登录校验、HTTPS 分享链接校验、长度约束、严格成功响应、防重复提交、失败草稿保留；复用已核验的内容反馈接收通道。去掉原有虚假的本地审核进度与未注册页面导航，明确由管理员核对收录；原意见反馈入口保留。没有提交测试内容到生产后台。
- 公告移至品牌栏下、主横幅上；首次/正文更新显示悬浮公告，同条关闭后持久记为已读。后台恢复停留非首页时有原生新公告提示，不强制丢弃当前页面，可查看全文。首页加载去重，静默刷新失败保留已有内容；关闭公告和更新去重有单测。
- NKUCS.ICU 从原 Markdown 文字变成固定站点链接并注册独立 web-view，失败保留复制链接；业务域名尚未确认。第四张轮播延用前三张奶油色/紫色背景，原始飞书群二维码作为独立图层，点击看完整原图。原图 SHA-256 与用户附件完全一致，未重绘或改变二维码；明确提示仅限组织内部成员，非微信群。
- 验证：最终全量 npm test 218/218 通过（16 + 56 + 71 + 25 + 50），其中新增功能测试 7/7 通过；25 页面/5 Tab 静态通过；33 个 WXML 文件扫描 0 错误；生产 /home 只读预检通过；git diff --check 无错误。后续如再改动，应重新跑相关门禁。
- 开发者工具先出现首页请求超时及模拟器无响应，随后恢复，已实际看到四图轮播、圆头像登录卡、顶部公告与弹窗；根据渲染修复了关闭按钮默认宽度、链接正文错行。原生投稿页、二维码完整打开、NKUCS.ICU 真机跳转、手机号验证后的真实投稿与头像全流程仍未验收。不能把本地测试或此前 2.0.0 上传成功当作本目标已完成。
- 下一步：继续补齐交互/异常测试和模拟器验收，等待后端头像接口及 nkucs.icu 业务域名确认；必要的隐私声明/头像内容安全配置由小程序 owner 核验。本轮尚未达到完成或 blocked 门槛，目标保持 active。

### 0.0 2026-09-28 2.0.0 上传成功（未提交审核）

- 用户再次明确要求上传 2.0.0。本轮不修改业务功能，不执行 Git 暂存、提交或推送，不提交审核或正式发布。
- 重新运行 `npm.cmd run release:check`，退出码 0；本地测试、23 页面/5 Tab 静态检查及生产 `/api/v1/home` 只读预检通过。未重新进行全量链接审计或真机验证，不能据此保证全部资料有效或审核通过。
- 通过微信开发者工具 Stable 2.02.2608070 原生界面操作，关闭工具自身更新失败提示，确认覆盖现有体验版，核对版本字段为 `2.0.0` 后上传。北京时间约 00:54，工具明确显示“代码上传成功”；这次成功结论覆盖下方 09-27 上传未成功的历史记录。
- 上传备注：`2.0.0：优化资料下载流程和异常提示，更新首页轮播及生存手册入口，评价必须登录，移除打赏与 AI 入口。`
- 工具同时列出 21 个未打包文件，已显示条目包括无依赖组件和 packOptions.ignore 中的旧 AI 文件；不是上传失败。下一步由用户在微信公众平台核对开发版本/体验版并做真机下载、登录评价验收，再决定提交审核。

### 0.0 2026-09-27 2.0.0 上传尝试（未确认上传成功，等待界面可用）

- 用户明确要求仍上传 2.0.0，授权仅上传开发版本，不包含提交审核、正式发布或 Git 提交/推送。
- 上传前快速验证：npm.cmd run release:check 退出码 0，211 项测试、23 页面/5 Tab 静态检查及生产 /home 预检通过。针对此前 10 条失效资料，7 条当前地址 Range GET 206 且 PDF 文件头正常，3 条旧 ID/同名条目不再返回；4 份超 200MB PDF 仍超限。并未重新扫描全部 979 个地址或真机验收。
- 大学物理Ⅲ/Ⅳ当前目录 ID 分别为 e1bddfd0-6f16-47c5-be86-23a8007f0024、2ac26962-b2da-496e-8d83-b478e087cd4c；旧物理Ⅳ ID 请求 COURSE_NOT_FOUND，新搜索索引未发现这两个旧课程 ID 引用。旧分享入口仍有风险。
- 当前安装的开发者工具 CLI 已迁移到 Electron，仓库旧封装未正常工作；官方 cli.bat upload --version 2.0.0 返回 IDE service port disabled（进程虽退出 0，但业务失败，不能认定上传成功）。未开启服务端口或更改安全设置。
- 依电脑操作技能切换至原生界面，关闭已有模拟器无响应提示后发现覆盖体验版确认框。随后输入被 user input was detected 阻止，窗口多次被其他应用遮挡，另一次定位返回 unknown screenshotId；未填写 2.0.0 表单、未点击最终上传、无成功回执。停止争用界面，等待用户暂时停止鼠标/键盘输入后继续；不得把本轮描述为已上传。

### 0.0 2026-09-27 全量公开下载地址检查（已完成检查，未修复线上数据）

- 用户要求检查全部链接。本轮范围为当前 API 的全部课程资料、线上指南及学院 variant 原件，以及本机指南 PDF，不扩展至登录页和全网站任意外链。
- 北京时间 17:21—17:32：457 门课程资料接口全部读取成功，共 966 条课程资料引用；18 篇指南及学院变体共 22 条原件引用，加本机 7 条 PDF，共 995 条引用、979 个去重下载地址。目录读取失败为 0。
- 使用新增 scripts/audit-download-links.mjs 四并发、只读 Range GET 前 64 字节、异常重试一次。初检 969 个可读取，7 个复查 404，3 个首次 404 后遇到 429；等待后逐条低频 HEAD 复核，该 3 个均 404。因此最终 10 个失效地址，969 个可读取地址中另有 4 个 PDF 超过微信单次 200MB 上限。10 条失效记录随后复查均仍在正式资源列表中。
- 失效涉及大学物理学基础Ⅳ、高等数学A（上）、高等数学B（上）、初级宏观经济学、定量化学分析各 1 条，中级微观经济学 5 条。超限涉及有机化学2-2、化学概论、民法学（物权法）、有机化学2-1。指南原件未发现异常。
- 完整报告及可交接 CSV：reports/download-audit-2026-09-27T09-21-47-741Z/summary.md、issues.csv；results.json 保留初检证据，recheck.json 保留降频复核结论。node --check 检查脚本通过，实际扫描退出码 0；未运行业务全量测试（业务代码未改），未做全文件完整性或真机验证。
- 没有修改生产数据、资源存储、后台配置或小程序业务代码，没有提交/推送、上传或审核操作。下一步由网站 owner 按 CSV 核对实际存储路径并修正/补回 10 条资料；大文件压缩/分册或保留浏览器下载后，再做真机与复审验收。链接抽检/全量可达性不能代替过审保证。

### 0.0 2026-09-27 根据失效链接截图再次核验（覆盖上一轮抽样结论）

- 用户提供诊断截图，指出大学物理学基础Ⅲ同名教材一个地址 404、另一个 200。本轮独立只读复核：此前记录 1dvTXuAnquhbjTlvFiDGH7l6 对应“电子课本”目录的原下载地址确实 HEAD 404；记录 ETd1nCvEYghC_BMd5fbbBxlV 对应“电子课本及习题答案”目录的地址 HEAD 200、application/pdf、54217512 字节。
- 最新 GET /api/v1/courses/30747877-6205-4876-8359-10fe17fc9ed5/resources 已由上一轮 8 条变为 7 条，失效记录不再返回，正常同名教材仍在。无法确认是谁或何时调整；助手未修改生产数据，不能将这次线上变化归功于本地下载代码。
- 结论：至少这一项故障是资源地址失效，不是延长超时或配置域名能修复的；上一轮 PPTX 抽查和 211 项本地测试不证明其他资源有效。客户端改动属于下载交互与兼容处理，不能宣称已修复线上死链或拒审原因。
- 本轮只更新交接状态，不再改业务代码、不上传。待用户重新进入课程资料页获取新列表并真机检查；其他课程链接与平台拒审原因仍未完成验证。

### 0.0 2026-09-27 课程资料下载流程修复（本地，待真机与驳回原因核实）

- 用户反馈小程序下载失败且再次被拒，网站下载正常；本轮未收到最新驳回截图/具体失败文件，不能认定确切拒审原因。当前状态新增本节客户端修复，尚未提交、推送、上传或发布，仍由用户自行上传。
- 只读核验正式 API 的大学物理学基础Ⅲ 资源列表，下载地址仍为 resources.nkustudy.top，未发现域名被 adapter 过滤。抽查 3.10电磁.pptx：空 Referer、网站 Referer、微信 Referer 的 HEAD 均 200；实际 GET 为 200、414763 字节、PPTX Content-Type、ZIP 容器签名 50-4B-03-04。该证据仅代表抽样资源，不代表全站、真机或所有地区网络。公开网站源码 main 仍为 6352c94b892615fbb4145d4683ec4e5dc29d3783。
- 仅修改课程下载 owner utils/resource-download.js：超时 30 秒改 120 秒，展示进度、防重复；限制 openDocument 到支持格式，规范化/推断扩展名；不支持或预览失败提供用户主动转发文件/复制链接，不再保存到沙箱后提示可从微信文件管理查看；超过 200MB 先提示浏览器下载；下载失败提供重试/复制/反馈，域名错误明确提示 downloadFile 配置。
- 保留原下载域名白名单和合法域名校验；不改网站服务、API 地址、指南原件、首页、评价、登录或此前网站入口改动。同步 docs/API.md，新增下载回归测试；没有读取凭据或操作微信后台。
- PASS：npm.cmd test 全部通过（211 项），23 页面/5 Tab 静态检查通过；专项 19/19 覆盖域名安全、进度/防重、文档打开、ZIP 转发、预览失败、低版本降级、超限、域名错误、HTTP 异常及扩展名。SKIP：开发者工具/真机端到端，未核验小程序后台 downloadFile 域名配置；不能据此声称已解决具体拒审原因或保证过审。
- 下一步：提供最新拒审截图/失败文件；在微信公众平台核对 downloadFile 合法域名包含 https://resources.nkustudy.top（不是业务域名）；重新编译后用真机测试 PDF/PPTX 下载预览、ZIP 转发与失败恢复，再由用户上传。

### 0.0 2026-09-27 移除小程序打赏与赞助，仅保留网站入口（用户自行上传）

- 用户最新要求覆盖此前上传安排：本轮不再操作开发者工具，不上传、不提交审核、不发布，也不做 Git 提交或推送。此前继续上传尝试只启动工具并完成 release:check，未点击最终上传。
- “我的”中“捐助支持”改为“访问 NKUStudy 网站”；沿用既有页面样式和原 pages/donate/index 路由以兼容旧入口，但页面内容和实现完全替换为固定 https://nkustudy.top/ 链接、复制按钮与复制结果/失败提示。
- 移除小程序金额选择、自定义金额、昵称/备注收集、捐赠记录、支付弹窗及 wx.requestPayment；移除 public-api.getDonate/createDonateOrder，不再请求 GET /donate 或 POST /donate/pay。没有修改网站服务、网站支付或历史数据；旧客户端代码可从 Git 历史找回。
- 本轮业务改动仅限 pages/profile 的这一菜单与事件、pages/donate 四个文件、public-api 中两项捐助 API；此前首页、协作者、指南、登录与评价等工作区内容原样保留。测试及本状态/API 文档同步记录。
- PASS：npm.cmd test 202/202，23 页面/5 Tab 静态检查通过；专项 19/19，覆盖固定首页链接复制、重复点击防护、复制失败提示、无支付页面行为及无捐助 API。miniprogram 全文检索无 requestPayment/getDonate/createDonateOrder 或打赏/赞助/捐助/捐赠文案；git diff --check 通过。SKIP：本轮不再控制开发者工具，未做真机视觉验证；用户可重新编译后打开“我的 → 访问 NKUStudy 网站”验收并自行上传。

### 0.0 2026-09-27 用户确认生产登录校验已部署

- 用户明确回复“线上已部署这段校验逻辑”。据此解除部署状态待确认项；证据为用户确认，不是助手独立生产实测，也未确认精确部署 SHA。
- 后端源码登录拦截已在上一轮核验，无需重复开发或索取密钥。待完成项为整改后小程序真机验收（未登录、登录过期、手机号未验证、已验证投稿）、开发版上传与平台复审；不能宣称已经过审。
- 本轮仅更新状态与契约文档，不修改业务代码，不访问生产写接口，不上传、审核或发布，不提交或推送 Git。

### 0.0 2026-09-27 公开后端源码核验更新（覆盖下方旧快照判断）

- 用户补充同学的源码与生产配置分离说明后，只读获取 GitHub main 当前提交 `6352c94b892615fbb4145d4683ec4e5dc29d3783`。未读取生产密钥、未访问服务器、未部署或发起评价写请求。
- 该提交 server/public-api-router.mjs:335–350 已在 POST /api/v1/reviews 写入前要求有效 authUser，否则 401 AUTH_REQUIRED；未完成手机号验证时 403 PHONE_VERIFY_REQUIRED（isPhoneVerified 方法存在时）；提交使用认证取得的 authUser.id。
- server/mp-auth-service.mjs:351–361 验证凭证格式、服务端会话记录、有效期、用户存在和封禁状态；撤销会话删除相应凭证记录。因此“缺少后端强制登录实现”的旧快照疑虑对本次所读提交不成立。
- 剩余待验收项：生产部署是否包含该提交的校验；整改包真机的未登录、过期、已登录未验证、已验证投稿流程；公开作者展示与平台复审。当前不再要求提供生产配置/密钥或重新编写已有鉴权。

### 0.0 2026-09-27 评价必须登录整改（客户端已改，后端待核验，未上传）

- 用户截图显示拒审原因为“匿名社交”；本轮目标为评价必须登录，不能将登录等同于保证审核通过，也不能只删文案宣称合规。
- 现有评价列表/课程评价的写评价入口已有登录检查；补齐 write-review 页面重新显示、深链进入及实际提交时的会话检查。未登录显示原生“去微信登录”按钮，登录过期或服务端 401 隐藏表单并要求重新登录；不自动重发，不修改手机号验证流程，防止重复点击提交。
- 删除匿名发布开关和相关事件/成功文案；页面及 public-api.submitReview 均固定 anonymous=false，API 改为 auth=required，缺失或过期会话在请求层零网络调用。保留评价只读浏览和三类课程投稿路径，不修改历史评价或公开个人信息。
- 只读检查本机旧网站源码快照 D:\NKU platform\整理结果\01_核心项目\NKU-study-resources-site：public-api-router.mjs 的评价 POST 使用 authUser?.id || null，public-api-service.mjs 未向写入服务传递 anonymous 字段。该快照不是已核验的生产版本，未修改它，也未登录服务器、发起生产评价测试或部署。
- 后端阻塞：需要当前生产仓库/维护人确认 POST /api/v1/reviews 在写入前强制验证 Token，并从会话绑定作者；缺失/伪造/过期/撤销凭证必须 401 且零入队、零写盘，认证服务缺失必须拒绝写入。不得根据前端检查声称全链路已保证。公开作者展示方式和平台审核还需单独验收。
- 文档同步 README 与 docs/API.md；本轮不自动上传、审核、发布、提交或推送。此前 1.1.1 上传仍未完成。
- PASS：最终 npm.cmd test 200/200，23 页面/5 Tab 静态检查通过；专项覆盖缺失/过期会话零请求、服务端 401 清会话、三类课程鉴权契约、禁止匿名参数绕过、重复点击、深链登录门禁与重新显示页面检查；git diff --check 通过。SKIP：真机、开发者工具本轮视觉、生产登录/投稿与审核验收，未使用真实身份或发布测试评论。

### 0.0 2026-09-26 生存手册标题、致谢与 1.1.1 上传准备（尚未上传）

- 首页入口、手册页面正文标题与导航栏标题统一为“NKU 计网 软件 人智大类生存手册”；保留 https://nankai.feishu.cn/wiki/O36Dw5fQVibzsnkx4ptcZreDnAf 原文链接及复制链接阅读方式。
- 首页新增“感谢编写手册的学长 · 飞书原文”，手册页感谢参与编写、整理与持续完善的各位学长，署名及更新以原文为准；没有虚构作者姓名或复制正文。
- 保留本轮期间工作区已有的王绅右账号 yhqkwxs，并同步名单回归断言，不覆盖该编辑。
- PASS：npm.cmd run release:check 退出码 0，192/192 测试、23 页面/5 Tab 静态检查、正式 /api/v1/home 只读预检；git diff --check 通过。开发者工具重新编译并检查首页轮播、手册入口和手册详情标题、致谢、原文链接显示正常；未做真机验证。
- 计划上传 1.1.1，包含当前首页轮播、手册入口、协作者更新及 AI 移除。CLI 未正常返回，改用电脑操作技能打开开发者工具上传表单；因持续检测到用户输入、随后窗口被最小化，停止争用界面，尚未修改表单版本或点击最终“上传”。上次核对项目上传记录仍为 1.1.0，不能将本轮改动描述为已上传。
- 继续时需用户暂时停止界面操作，再恢复开发者工具、重新观察上传表单，填写 1.1.1 并核验成功结果。本轮未提交审核、正式发布或 Git 提交/推送。

### 0.0 2026-09-26 协作者展示信息更新（工作区，未上传）

- 按用户最新要求，原刘铠嘉的展示名改为 K，稳定 id=k、学号 2511144 和邮箱 qklzhenhc@icloud.com 保持不变；新增 cure（nkuwiki合作方）与王绅右（2513137）。没有为新增两位虚构联系方式，其余五项原样保留，共八项。
- 改动 owner：pages/home/index.js；同步 README、内测公告草稿与首页回归断言。旧段落保留为历史记录，当前以本节为准。
- PASS：node --test test/home-carousel.test.js test/search-page.test.js 共 30/30；git diff --check 无空白错误。未提交、推送或上传；开发者工具重新编译后可在首页底部核对八项署名，真机视觉本轮未运行。

### 0.0 2026-09-26 移除指南针 AI 工具（工作区，未上传）

- 按用户要求移除指南首页 AI 卡片和共用目录搜索底部追问按钮，删除相应事件处理、导航 helper 及已无用途的首页 AI 样式；分类区自然上移，不影响指南搜索、四分组、PDF 目录、详情与原文打开。
- app.json 不再注册 pages/guide-assistant/index；project.config.json 加入 pages/guide-assistant 与 features/guide-assistant 的打包排除项。历史实现与本机历史记录不删除；旧调用兼容函数在 production/reference 均返回 FEATURE_REMOVED，不发起 AI 请求。未修改或关闭网站后端。
- API 文档标记旧 AI 契约为历史参考；README 标明当前功能范围及历史截图；新版补充公告增加 AI 工具移除说明。1.1.0 历史公告仍描述已上传旧包，不能当作本轮新包公告。
- PASS：完整 npm test 192/192，23 页面/5 Tab 静态检查。初次回归遇到旧的“必须显示 AI 标题”断言失败，按新需求改为入口缺失断言后全量复跑通过；保留旧实现回归测试，并增加路由、打包排除、首页/目录入口消失和零 AI 请求断言。
- 本轮不提交、不推送、不上传；保留上一轮首页与协作者全部未提交修改。微信开发者工具、真机及实际上传包未验收，需重新编译检查“指南”及带关键词的指南搜索页均无 AI 入口。

### 0.0 2026-09-26 首页轮播、飞书入口与内测公告（工作区，未上传）

- 用户确认三张主题横幅由助手设计；飞书仅保留原文入口，不搬运正文；公告写好由用户转发，不代发。
- 首页移除“大家在看”及其热门课程渲染；原“选课季/指南建设中”卡合并为课程资料、选课评价、指南三张可点击图片轮播。保留搜索、访问统计、最近更新、公告、协作者与备案号。
- 使用原生 swiper，6 秒自动轮播，提供暂停/播放；隐藏页面与触摸时停止自动轮播，手动暂停跨 Tab 往返保持；图片失败仍保留文字和点击入口。中文使用 WXML 实时文字，不烘焙进图片。
- 新增 assets/home 三张 1200×400 JPEG 插画（内置 image_gen 生成，压缩交付副本共 117509 字节，生成原图不改动）；提示词见 design/home-banners-prompts.md。素材随包提供，不增加请求域名。
- 新增首页“飞书文档”入口与 pages/feishu-document 页面，固定原文链接为用户提供的 nankai.feishu.cn wiki；只复制链接并显示浏览器打开、飞书登录/权限说明。不内嵌 web-view，不修改域名配置，不获取正文、不复制原文权限。
- 飞书 lark-cli 的用户登录已过期，公开网页抓取也未读到文档；未确认真实标题与所有内测成员访问权限，页面暂使用通用标题“飞书文档”。本轮未重新授权飞书，不将登录态或凭据写入客户端。
- 本地主页原来只有五位协作者，没有 K；按用户给出的实名信息新增第六项：刘铠嘉 / 2511144 / qklzhenhc@icloud.com，其余五项不改动。
- docs/BETA_RELEASE_ANNOUNCEMENT.md 提供 1.1.0 与本轮首页更新两段草稿，明确设置体验版、获取体验码并验收后再发送；本轮改动不冒充已上传到 1.1.0。
- 新增 test/home-carousel.test.js 并加入默认 test:pages，覆盖路由/素材、移除旧区块、名单、暂停/触摸/隐藏、图片失败、固定飞书链接与剪贴板成功/失败。PASS：专项 5/5；完整 npm test 退出码 0；静态检查 24 页面/5 Tab；31 个 WXML 文件零错误；git diff --check 无空白错误（仅 Git 换行转换提示）。
- SKIP：本轮未运行开发者工具视觉、真机、窄屏/大字体或新体验版验收；自动化与插画检查不代替这些验证。
- 本轮没有生产数据、API 契约、手机号验证逻辑或支付逻辑变化；没有 Git 提交、推送、上传、审核或群消息发送。保留此前 docs/COLLABORATION_PLAN.md 的未提交上传记录。
- 下一步：微信开发者工具与真机验收三图滑动/点击、暂停后切 Tab、窄屏文字、飞书复制链接及访问权限；确认后另行授权上传。当前开发平台里的 1.1.0 仍是本轮改动前的包。

### 0.0 2026-09-26 开发版本 1.1.0 上传成功（当前）

- 源码目录：`D:\NKU platform\NKU-study-wxapp`；上传前工作区干净，本地 `main`、缓存 `origin/main` 与实时 GitHub `main` 均为 `e8a3787318c7c538883306ee0af0758aa5995dcc`（PR #55）。
- AppID：`wx4fe2a7554180e903`，小程序根目录 `miniprogram/`。已在微信开发者工具 Stable 2.02.2608070 打开该目录，窗口中的项目路径与 AppID 均已核对。
- PASS：本轮 `npm.cmd run release:check` 退出码为 0，包含完整本地测试、23 页面/5 Tab 静态检查与正式 `https://nkustudy.top/api/v1/home` 只读预检。
- 本次实际上传版本为 `1.1.0`（特性更新），时间为 2026-09-26 12:54:44（北京时间），上传备注为空。此前拟定的 `1.0.3` 未上传；以上传界面及最终记录中的 `1.1.0` 为准。
- PASS：用户扫码恢复登录后，开发者工具明确显示“代码上传成功”；日志 `2026-09-26-12-10-06-107.log:1141` 于 `12:54:44.185` 记录 `[uploadFile] progressSuccess`；对应项目元数据记录 `uploadInfo.version=1.1.0`、`updateType=MINOR`、`lastUploadTime=1790398484192`，AppID 与项目路径均匹配。
- 开发者工具首页首次显示请求超时，重试后恢复课程数据与公开统计。开发者工具代码质量页显示未发现代码质量问题；成功窗口列出的 14 个未打包文件属于无依赖文件剔除提示，不是上传失败。
- 本轮上传成功只证明开发版本已提交到微信；未提交审核、未发布正式线上版、未验证新体验版或真机完整流程。后续可在微信公众平台版本管理核对 `1.1.0` 并开展体验验收和审核发布。
- 本轮业务源码、项目配置和 API 契约未改动；仅同步本状态文档，未提交或推送 Git 变更。

### 0.0 2026-09-24 指南功能改造

- 用户本轮需求优先于历史“仅限学业、不含校园生活”规划：保留首页学习指南针品牌，AI 入口和对话标题为“学习和生活指南针”；四分组精确为“新生入学、学海无涯、在校生活、学长焚决”。不凭空创作生活规章或未收录资料。
- 首页不再展示近期更新及完整 PDF 列表。原仓库 7 份 PDF 保留在 feature-local documents 数据模块，新增 guide-documents 子页；旧 guide-category 路由复用目录页逻辑。
- 新增 guide-search 专用入口，不改变现有全站搜索。完整指南目录与 PDF 简介合并，本地分类/类型筛选、近义词（挂科/重修、保研/推免、宿舍/住宿等）、组合关键词、相关性排序、安全高亮、20 条分批。旧五分类 API 不变；读取失败保留明确的部分结果提示与重试，详情来源安全规则不变。
- AI 客户端：长回答历史保留上限由 1000 改为 12000 字；接口历史仍遵守每条 1000 字与 9 轮，保留首尾条件及适用范围；允许拒答后补充条件；增加步骤/材料、适用范围、信息确定性追问；空回答不记成功；搜索带入问题不混入旧会话；防重复发送；新话题/历史切换取消旧请求的页面影响。
- 文件 owner：首页 pages/guides；共用目录 features/learning-compass/catalog* 与 documents；新 pages/guide-search、guide-documents；分类 pages/guide-category；AI pages/guide-assistant、features/guide-assistant/controller、learning-compass/api；页面注册 app.json 和 utils/navigation。
- PASS：npm test 全部 187/187，23 页面/5 Tab 静态检查；WXML 标签检查 30 文件/0 错误。保留原有 23 个 guide-pages 测试项，按新目录结构迁移断网、重试、分页、卸载和导航断言，新增 11 项目录/对话测试。早期试跑失败为旧标题/入口断言及新测试 mock，均修正后完整复跑。
- SKIP：微信开发者工具、真机、大字体、体验版、真实 AI 请求与回答质量评测，因本轮未操作用户开发者工具或调用需登录的生产 AI。没有模型换代、服务端提示词、知识库入库或生产部署；不能把客户端修复宣称为模型能力或全部生活问题覆盖。
- 下一步：开发者工具导入本次完整目录，编译并验证四入口、PDF 子页、搜索“挂科怎么办/保研/GPA”、断网目录提示、AI 补充条件与中途新话题。真机验收通过后再由用户决定上传和 Git 提交。无需数据库迁移。
- 若需进一步提升学校/生活知识回答正确率，应在生产后端仓库单独进行知识来源补充、检索/提示词改造和固定问题集评测；本前端仓库不能代替该工作。

### 0.0 2026-08-25 指南分支集成快照

- 集成来源为 `origin/feat/syk-search-guide@d960ad3`，目标为当前 `feat/participate-webview`；保留现行 5-Tab、评价增强、反馈、网页投稿和生产 `public-api` adapter。
- 已接入学习指南针新版首页、五类入口展示、指南助手页面、断网恢复、30 天本机会话历史、搜索/置顶/重命名/删除、问题就地编辑以及 develop 回答预览。
- 指南列表与详情继续读取现行 `GET /guides` 和 `GET /guides/{guideId}`；指南助手不会调用未开放的 AI 端点，trial/release 在线状态仍明确提示“AI问答正在建设中”。
- 指南分支中的旧 reference server 未恢复；其历史本地生成数据和确定性 AI 评测结论保留在文档中，但不能作为当前运行实现或生产能力声明。
- 合并后本地证据：`npm test` 为 105/105，通过 17 页面/5 Tab 静态门禁；`python scripts/check-wxml.py miniprogram` 扫描 22 个 WXML、0 错误；`node scripts/release-preflight.js` 对生产 `/home` 的只读预检通过。
- 微信开发者工具、375px、大字体、真机、体验版与正式 AI 服务仍未在本次合并中验收；本地结果不能替代这些外部证据。

### 0.1 2026-08-18 快照

- 当前分支：`feat/syk-search-guide`。
- 当前本地提交：`e86978b docs: update collaboration and API documentation`；其父提交为 `c92b7c3 feat: align mini program with public API`。
- 当前未暂存改动除既有指南、adapter、本地 reference mock、测试和文档工作外，又覆盖 `miniprogram/config.js`、搜索页 JS/WXML/WXSS/presentation、搜索引擎、导航以及搜索/adapter/状态文档；新增 `test/api-config.test.js`。所有既有 modified、staged 和 untracked 内容继续视为用户工作，没有清理、暂存、提交或推送。
- 微信 `envVersion` 与 API profile 已解耦：develop 默认 production，trial/release 强制 production；只有 develop 可通过固定本地存储值 `reference` 切换 `127.0.0.1`，未知值、任意 URL 和读取异常均回退生产。production profile 在开发者工具中仍使用正式 `q` 并允许评价分组；reference 才保留旧查询和安全降级。
- 正式搜索页无课程 facet 时只加载一次 `getSearchIndex()` 完整快照，随后本地执行四类 Fuse 搜索、类型计数和 20 条分批显示；任一课程 facet 生效时强制进入课程类型并使用正式 `/courses` 服务器分页，清空全部 facet 返回索引模式。教师/资料/指南导航分别遵守“细化为课程/进入所属课程资料页/按稳定 ID 进入指南详情”。
- 首轮旧 `test/search-page.test.js` 因仍断言“正式搜索不得使用 Fuse 或索引”出现 `4 pass / 13 fail`；随后按新契约替换为 adapter owner、本地索引、双模式、并发与导航断言。生产首次“化学”快照又发现跨字段跳字导致 2 门明显无关课程进入候选；已将跳字匹配收窄到名称/简称/别名并增加回归，最终生产复验只保留 6 门正式匹配课程。
- 最终本地证据：新增/修改 JavaScript 的 `node --check` 全部通过；配置 `5/5`、搜索页 `23/23`、服务端搜索行为 `7/7`、public adapter `12/12`；`test:client-contract` 为 `77/77`；`verify:quick` 的 12 页/4 Tab 静态检查通过；最终 `verify:local` 为服务端 `13/13`、客户端 `77/77`、12 页/4 Tab 静态检查全部通过。
- 用户此前已人工验收搜索“有机化学”的高亮、全宽结果卡和搜索框内圆形清除按钮；本轮保留对应自动化断言，但新的四类/双模式行为仍需用户在微信开发者工具重新编译验收。
- 指南首轮人工验收确认列表、详情等其余交互正常，同时发现原生 `guide-row` 被自动居中并收窄；已按课程卡验证过的宿主规则补齐列表和按钮的强制全宽，等待用户重新编译复验。
- 本地 `127.0.0.1:3000` 继续只是参考 fixture；新版默认不会因 `develop` 自动访问它，必须显式设置 reference profile。
- 2026-08-18 公开只读核验：`verify:external` 首次沙箱内运行被 `EACCES` 拦截，获准网络重跑后 `/home` 通过；`/health` 为 200 且 `status=ok`；`/search-index` 为 200，版本 `q6P7s23G1WuXKGXt5e6_qCzJ`，`generated_at=2026-08-17T00:00:00.000Z`，共 945 项（课程 68、教师 37、资料 840、指南 0）。同一响应快照仅在内存中验证，未写入仓库。本轮没有登录、写入、部署或修改生产。
- 该版本内按最终客户端规则搜索“化学”命中 6 门课程：`87ba5c77-9726-55fe-a534-7d6871c79080 化学概论`（名称/标签/search_text）、`187580a8-426a-5f69-8ed2-ec43305db878 化学实验室安全`（名称/标签）、`4239dba2-418c-562b-ac34-ccaa79349768 定量化学分析`（名称/标签）、`eaaab7cc-e442-595a-9b21-592e03309d46 有机化学2-1`（名称/标签）、`6e092e95-13fb-50a6-bbdb-8e7fcda650bd 人体中的化学`（名称/search_text）、`ff390f58-9dad-581d-91c4-25182d56a30d 结构化学`（名称/search_text）；所有公开名称、简称、别名、标签、教师或 search_text 中连续包含“化学”的课程均已召回，缺失 0。
- 生产指南仍为 0，指南真实详情/导航无法生产验收，原阻塞保持不变。体验版和真机证据仍未运行，不得由本地或公开 GET 推断。
- 搜索输入保持 250ms debounce；类型切换只在本地重算，facet 变化会先取消定时器再发起 latest-request-wins 课程请求。
- 2026-08-18 搜索人工验收收尾（用户确认）：开发者工具当前读取生产真实数据，搜索结果与当前生产数据一致；“有学”等分散字符可正确召回“有机化学”，连续完整名称高亮正确；搜索页断网、网络失败提示、重试与恢复均通过，课程 facet、教师结果、资料结果和其他未提出的搜索能力正常。以上为用户人工验收事实，不由本地自动化替代。
- 本轮展示层已修复分散字符高亮：连续命中保持单段高亮，名称/简称/别名的分散命中按同一展示字段内的递增原文位置逐字符高亮，并对每一段 HTML 转义；教师、标签等连续/token 字段不会被展示层扩展为跳字匹配。类型筛选保留五个紧凑的原生按钮单行横向滚动，并常驻显示“左右滑动”文字、右侧渐变和箭头；自动化已覆盖，仍待用户在开发者工具复验新视觉与交互。
- 2026-08-18 白屏复查已取得确定根因：调试器 Network 的全局 `Offline` 会阻断微信开发者工具内部 `127.0.0.1` 运行时和按需组件加载。Offline 下切换课程 Tab 时，路由和 Tab active 已进入 `pages/courses/index`，正文先停留旧页后变为空白；Console 明确出现 `Component is not found in path "wx://not-found"`，内部 `127.0.0.1/.../__dev__/...` 资源为 `ERR_INTERNET_DISCONNECTED`。完全不请求 API 的“我的”同样可能空白，证明页面 JS/WXML 未获得运行机会，而不是各页未设置 `error`。恢复 Network 为 `Online` 并重新编译后首页正常恢复。后续不得用全局 Offline 作为业务断网证据；应保持调试器 Online，只断开外部网络或仅阻断 `https://nkustudy.top/api/v1/*`。真机和体验版仍需独立复验。
- 新增独立 `test/offline-pages.test.js`，以受控 `NETWORK_ERROR` 验证首页、课程列表和课程概览都会结束 loading、写入安全错误并保留 `state-view` 重试绑定；同时证明“我的”只读取本机 `browse_history`，不引用 `publicApi`、`wx.request` 或 request helper。首次将该测试写入受哈希保护的 B-1 `page-interaction.test.js` 导致完整客户端测试 `77/78`，随后恢复受保护文件并迁移到独立测试，最终客户端 `78/78`、服务端 `13/13`、12 页/4 Tab 静态检查全部通过。`docs/ACCEPTANCE.md` 已记录正确断网验收方法。

- 本轮指南客户端加固（不改变上述开发者工具白屏归因）：列表以页面拥有的 `isEmpty` 明确表示“本次成功且 `items=[] / total=0`”；不一致的空分页结果进入安全错误；网络与其他公开读取失败可显式重试；详情将 `404 GUIDE_NOT_FOUND`/无可用详情与网络失败分开；Tab 的 `onShow` 只保留 error、empty 或 ready 状态，绝不重复请求。共享 `state-view` 已核对 loading/error/empty 互斥、重试按钮和状态区高度，无需修改。
- 本轮指南自动化：`test/guide-pages.test.js` `14/14`，完整客户端契约 `77/77`，静态门禁为 12 页/4 Tab 通过。覆盖初始 loading、网络/HTTP 安全错误、true empty、恢复 retry、分类切换/旧请求静默、Tab 往返、卸载保护、加载更多失败及同页重试、无效 ID/404/网络恢复、可选字段、复制链接与相关课程导航。仍缺微信开发者工具、真机和体验版人工验收；本地结果不替代生产验证。
- 用户决策：`SYK-06` 首批指南正文整理以及 `SYK-07` 内容时效和正式内容审核延期到后续内容阶段。本阶段只完成无需真实指南数据的客户端能力；后续提供合法数据并由后端发布即可，无需重做页面交互。生产指南仍为 0，本轮未创建、修改或回退任何指南数据。

### 0.1.1 2026-08-20 学习指南针内容方向（用户已确认）

面向合作伙伴的完整方案交接与可转发摘要见 [`docs/LEARNING_COMPASS_KNOWLEDGE_BASE_HANDOFF.md`](./LEARNING_COMPASS_KNOWLEDGE_BASE_HANDOFF.md)；本文件继续作为任务状态 owner，交接文档不重复维护任务完成度或 API 事实。

#### Decision：本模块的定位

- “学习指南针”优先建设为面向南开本科生的学习知识库，为后续 AI 回答提供经过整理、可追溯的基础知识；它不是泛校园生活百科，也不是第二个课程资料仓库。
- 选课修读、考试成绩、学籍毕业、学业拓展、规范权益等低频变化或固定内容，优先从产品负责人提供并审核的学校/学院手册、正式通知和制度材料中整理。
- 课程资料、学习笔记、评价和同学经验第一阶段不进入指南知识库或AI来源；未来是否融合重新讨论。
- “课程学习方法”暂不作为首批硬性内容要求。不同学科、专业和个人差异较大，当前已有资料主要是单门课程笔记，不能假设已经形成通用学习方法；未来有足够、可核验的同学经验时再扩展。
- 学术边界、学术诚信和 AI 使用规范可以纳入知识库，但以学校手册中的简明、可引用内容为主，不额外扩展成一套重复的资料规范栏目。
- 课程信息错误继续使用现有反馈入口；任课教师、助教、教务处、团委等职责和地点因学院差异较大，暂不建设成通用指南栏目。
- 暂不纳入宿舍、泛校园生活或只适用于单个学院的办事导航；除非后续确认其对本科生学习有稳定且可复用的直接影响。

#### Decision：内容来源与边界

- 第一阶段只使用产品负责人主动提供并审核的校内正式材料；课程资料和同学经验属于未来候选，不进入当前来源层。
- 本地 seed 或参考服务只能用于联调和结构验证，不能直接当作生产知识库正文；正式内容仍需由生产 owner 根据权威文件发布。
- 已确认第一阶段采用混合方案：知识库、检索索引和 AI 问答放在 `NKUStudy.top` 生产体系中，小程序继续负责指南浏览、普通搜索和原文跳转；AI 不可用时基础指南和搜索仍须可用。本地 reference `server/` 仍只用于联调，不发展为第二套生产服务。
- 当前生产 API 的旧四分类继续作为现状事实，但第一阶段目标产品改为五分类：选课与修读、考试与成绩、学籍与毕业、学业拓展、规范与权益；后续需要正式契约评审，旧接口不再反向决定UI设计。

#### Retained objection：当前不应过度扩张的部分

- 不把“同学有笔记”直接等同于“已经有通用学习方法”；课程学习方法需要单独评估适用范围、证据和个体差异。
- 不把课程资料中的偶然经验、群聊说法或单个学院流程直接回答成全校规则。
- 不为了追求“完整”而补充与现有资料页、反馈入口或学院通知重复的内容。

#### Idea：后续可继续讨论的知识库维度

- 辅助标签、跨分类标签、二级标签和按学习阶段筛选均延期；当前不设计UI、不建字段，作为后续代办保留。
- 内容维护不要求手工填写大量元数据；系统自动保留能够回到原文的最小来源映射（展示名称、链接/文件入口和片段或页码定位），用户通过回答中的引用按钮查看原文。AI 可以提醒年份、年级和专业差异，但不能仅凭自身判断证明内容是最新。
- 设计“证据优先”的回答边界：有权威内容就给结论和来源；只有经验内容就标明经验性质；没有足够证据时明确说明未知并引导到正式文件或反馈入口。
- 将同学上传的笔记和经验先作为候选材料，经过课程、学期和适用范围整理后再决定是否进入可检索知识；不直接把所有上传内容喂给 AI。
- 用覆盖率、来源引用率、过期内容数、纠错响应时间和“无法回答”比例评估知识库质量，而不是只看文章数量。

#### Decision：2026-08-21 第一阶段 AI 交互约束

- AI 回答先给直接结论，再说明适用年级/专业等前提，在对应位置提供可点击原文引用，结尾提醒“如有冲突，以最新官方文件为准”。
- “我的”页面可由用户主动填写入学年份和专业，系统推导年级并作为后续检索上下文；第一阶段只保存在本机，可编辑、可清除，不同步到账号。未填写时必要时提醒，但不阻塞普通指南浏览。
- 多个专业、年级或学院都可能适用时，分别展示候选范围，不替用户做身份选择。
- 用户上传资料默认表示愿意公开，并允许在完成二次脱敏、整理和审核后进入 AI 可检索经验知识；采用“草稿 → 审核 → 发布”流程，只有已发布内容允许 AI 检索，同学资料必须经过人工最终确认。
- 第一阶段一个会话只处理一个主题，单次输入最多 1000 字、最多 10 轮问答、保存 30 天；其他主题或超出限制时新开会话。重复问题缓存继续后置决定。
- 发布前准备人工问题集，验证范围识别、时效提醒、来源跳转、冲突处理、无答案拒答和 AI 不可用时的基础能力降级。

#### Decision：2026-08-21 AI 服务位置

- 知识库、检索和 AI 问答由 `NKUStudy.top` 生产后端承载，小程序只调用最小问答接口，不在客户端运行检索或模型，也不接触模型密钥。
- 仓库中的参考 `server/` 继续只用于契约、fixture 和本地联调，不扩建为第二套生产服务。

#### Decision：2026-08-21 来源打开与引用规则

- 官方网页通过公开 HTTPS 链接直接打开；无法打开时提供复制链接作为降级。
- 官方 PDF/Word 下载后使用微信文档查看器打开，并显示可用的页码或章节；第一阶段不强求自动跳转到精确页。
- 同学资料只允许打开经过脱敏、整理和审核的公开副本或课程资料入口，不打开含个人信息的原始文件。
- 已整理指南跳转到指南详情，同时保留原始来源链接。
- AI 回答的相关段落使用“[来源 1]”等标记，回答末尾展示来源卡片和“查看原文”按钮；无法精确定位时至少打开正确文件，不阻塞回答。
- 系统自动保留来源名称、链接和可用的片段/页码定位，不要求内容维护者手工维护复杂元数据。

#### Decision：2026-08-21 公开资料、AI 服务管理与上线验收

- 上传页面明确告知用户资料允许公开，并允许平台在完成脱敏和审核后用于 AI 检索；用户申请撤回并完成核验后，相关公开内容在 7 天内下架并移出 AI 索引。版权投诉先暂停公开，再进行复核。
- 模型通过服务端配置替换，不绑定单一供应商；内部开发账号暂不限量，正式公开后默认每用户每日 20 次。
- AI 请求限制：单次请求最长等待 30 秒；超时或异常自动重试 1 次；若仍失败，返回普通知识库入口和搜索入口，不影响基础浏览功能。
- 上线前由团队准备至少 30 个真实问题；事实、适用范围和时效判断的整体正确率不低于 90%。来源可打开、隐私不泄露、无依据不编造、AI 故障不影响普通浏览四项必须 100% 通过，否则不发布 AI 入口。

#### 方案讨论状态

完整清单见 [`docs/LEARNING_COMPASS_KNOWLEDGE_BASE_HANDOFF.md`](./LEARNING_COMPASS_KNOWLEDGE_BASE_HANDOFF.md) 的“第一阶段核心方案清单”。八项问题已经全部确认；当前改为本地先行：内容文件盘点、接口设计和分阶段实施计划见 [`docs/LEARNING_COMPASS_IMPLEMENTATION_PLAN.md`](./LEARNING_COMPASS_IMPLEMENTATION_PLAN.md)，后端新增接口单独见 [`docs/LEARNING_COMPASS_API_REQUIREMENTS.md`](./LEARNING_COMPASS_API_REQUIREMENTS.md)，材料审查提示词见 [`docs/LEARNING_COMPASS_MATERIAL_REVIEW_PROMPT.md`](./LEARNING_COMPASS_MATERIAL_REVIEW_PROMPT.md)。

当前盘点事实：阶段一/二、SRC-005与本地published/AI最小闭环已完成。五篇经审核指南仅在本地为`published`，生成版本为`851f17ad3663c9801d32a89c`；五分类列表、详情`sections/sources`、search-index和确定性assistant已通过本地验证。SRC-005父来源为`ready`，backlog为35项candidate、1项blocked、3项deferred。本地seed、生成数据和assistant都不是生产。

2026-08-22 学生手册材料审查：此前七份 DOCX 的审查报告只作为历史工作记录；本轮以内容负责人确认的完整 Markdown 为准。分类报告已经完成；培养方案相关结论后续已移出第一阶段指南范围。在来源、适用范围、时效和人工核验完成前，不进入发布知识库。

当前不再追加一轮“决定五篇draft是否提交review”：产品负责人已授权它们作为本地published进行投影与评测。后续两条主线都先在本地推进：一是将现有39项backlog继续整理为更完整的指南内容；二是继续用本地实现验证五分类、`sections/sources`与AI请求/响应到底需要哪些字段和行为。只有本地需求稳定后，才把缺失接口和必要后端信息整理成最小交接清单交给后端owner，不要求后端owner承担产品契约设计。`POST /api/v1/guide-assistant/answers`仍未成为生产契约，本地需求未稳定前不更新`docs/API.md`，客户端也不调用未开放AI端点。

### 0.2 状态同步规则

本文件不会自行感知仓库或后端变化；持续更新由仓库执行规则保证。任何任务只要改变任务完成度、API 可用性、阻塞条件、验证证据、提交/PR 或发布状态，结束前都必须：

1. 先核对源码 owner、[`docs/API.md`](./API.md)、后端 owner 提供的最新正式契约和 Git 状态。
2. 更新本文件的状态基准、相关任务状态、证据、阻塞原因和下一步，不用聊天摘要覆盖已确认事实。
3. 若客户端实际使用的公开契约变化，同步更新 [`docs/API.md`](./API.md)；不得把本地 `server/` 当成生产事实。
4. 运行 `git diff --check`，并在交接中明确说明本文件已更新；若事实未变化，也要说明无需更新。
5. 新聊天开始处理项目状态、搜索、指南或 API 前，依次阅读 `AGENTS.md`、本文件、[`docs/API.md`](./API.md)，再运行 `git status --short --branch` 和 `git log -3 --oneline`。

状态含义：`✅` 表示在注明的证据范围内完成；`❌` 表示尚未完成，可能包含“部分实现”或“被外部依赖阻塞”，必须阅读说明。未实际运行的生产、真机或体验版验证不能打勾。

`docs/COLLABORATION_PLAN-formatted.md` 是历史格式化副本，不再承载或同步状态；后续只更新本文件。

## 一、项目目标

使用原生微信小程序完成 NKUStudy 移动端 MVP，覆盖首页、课程、搜索、资料、评价、指南和个人中心等 12 个设计界面，并实现：

- 游客直接浏览课程、资料、评价和指南；
- 收藏、投稿、写评价时再触发微信登录；
- 从 `NKUStudy.top` 的现有数据源读取真实内容；
- 资料投稿、课程评价、失效反馈进入审核流程；
- 完成接口联调、真机验收和微信体验版发布。

## 二、本次调整后的职责边界

### 2.1 五人技术组负责

- 小程序页面、公共组件、交互和异常状态；
- `/api/v1` 接口契约、字段映射与联调；
- GitHub Issues、PR、项目看板和代码审核；
- 微信公众平台配置、真机测试和体验版发布；
- 由沈弋皓汇总接口实现和部署交接包，邵游堃作为当前服务器管理者完成生产配置、部署和回滚。

### 2.2 邵游堃作为当前服务器管理者负责

- 生产服务器账号、SSH、Caddy、进程和防火墙管理；
- 部署或反向代理 `https://nkustudy.top/api/v1`；
- 配置微信服务端密钥、运行环境变量和备份；
- 轮换交接材料中已经暴露的服务器、管理端和对象存储凭据；
- 向其他成员提供非敏感的 API 地址、健康检查和部署结果。

### 2.3 明确不做的事情

- 马兆坤不登录或管理不属于自己的服务器，也不负责创建部署账号；
- 五人组不在群聊、飞书或 GitHub 中传递生产密码、Token、Secret；
- 小程序不调用网站的 `/admin-api/*`，不接触管理端 Cookie；
- 小程序不保存对象存储管理密钥，不通过客户端拼接私有地址；
- 不把小程序仓库中的参考 `server/` 直接部署成第二套生产数据源。

## 三、生产架构与数据原则

1. `NKUStudy.top` 现有课程 JSON 和资源对象存储是生产数据的唯一权威来源。
2. 小程序仓库中的 `server/` 仅用于接口契约、模拟数据和本地联调。
3. 沈弋皓负责把现有网站数据映射为统一的 `Course`、`CourseOffering`、`Resource`、`Review`、`Guide` 类型。
4. 邵游堃负责把沈弋皓交付的适配层部署到生产环境，并通过 HTTPS 暴露 `/api/v1`。
5. 资料下载直接使用公开、受控的资源域名；写入操作统一提交到专用 API 并进入审核。

## 四、页面与负责人

| 负责人 | 页面模块 | 对应设计稿 | 兼任职责 | 建议分支 |
|---|---|---|---|---|
| 马兆坤 | 首页 | 01 首页 | GitHub、计划、公共组件、集成、体验版 | `feat/mzk-home` |
| 沈弋皓 | 课程模块 | 02 课程库、04 课程概览 | 后端、生产服务器、数据适配、课程管理与审核 | `feat/syh-course-api` |
| 邵游堃 | 搜索、指南模块 | 03 搜索、08 指南、09 指南详情 | 搜索索引、指南内容结构 | `feat/syk-search-guide` |
| 洪修睿 | 资料、投稿模块 | 05 课程资料、07 资料详情、10 分享资料 | 资源链接、失效反馈、投稿流程 | `feat/hxr-resource-flow` |
| 丁宇鑫 | 评价、个人中心 | 06 课程评价、11 写评价、12 我的 | 微信登录、收藏、历史和个人记录 | `feat/dyx-review-profile` |

列表页与详情页按同一业务模块计算，因此每位组员负责一至两个模块。

## 五、个人 To-do List

### 马兆坤｜项目管理、首页与最终集成

- [x] `MZK-01` 初始化目录、四项 TabBar 和公共视觉变量
- [x] `MZK-02` 建立搜索框、课程卡片、标签和状态组件
- [x] `MZK-03` 完成首页搜索、快捷入口、选课季提示和课程区块
- [x] `MZK-04` 建立 Issues、PR 模板、标签、项目看板和分支保护
- [x] `MZK-05` 将 [NKUStudy MVP 项目看板](https://github.com/users/mzk-C4/projects/1) 设为公开
- [x] `MZK-06` 完成 [PR #8](https://github.com/mzk-C4/NKU-study-wxapp/pull/8) 的非作者审核和合并
- [ ] `MZK-07` 收集各模块依赖，冻结联调顺序和每日风险清单
- [ ] `MZK-08` 在沈弋皓提供地址后配置 `API_BASE_URL` 和微信 request 合法域名
- [ ] `MZK-09` 组织小屏安卓、iPhone、微信大字体真机验收
- [ ] `MZK-10` 完成体验版上传、成员试用反馈和最终发布清单

**不属于马兆坤的任务：** 登录生产服务器、创建 Linux 账号、配置 Caddy、管理对象存储密钥。

### 沈弋皓｜课程模块、后端、生产服务器与管理流程

- [ ] `SYH-01` 梳理网站现有 JSON、资源地址与小程序字段的映射表
- [ ] `SYH-02` 确保 A–E 分类、课程属性、标签和建议修读阶段独立存储
- [ ] `SYH-03` 维护 `Course`、`Teacher`、`CourseOffering`、`Resource`、`Review`、`Guide` 契约
- [ ] `SYH-04` 完成课程库：分类、标签、属性、排序、分页和空状态
- [ ] `SYH-05` 完成课程概览：简介、教师、学期、评价维度和常见标签
- [ ] `SYH-06` 输出 `/api/v1` 请求、响应、错误码和示例数据
- [ ] `SYH-07` 在网站代码中实现数据适配，并整理生产部署与回滚说明
- [ ] `SYH-08` 完成课程新增、修改、发布、归档及资料/评价审核规则
- [ ] `SYH-09` 审核所有接口变更并支持四个前端模块联调
- [ ] `SYH-10` 轮换交接材料中出现过的服务器、管理端和对象存储凭据
- [ ] `SYH-11` 确认现有网站数据源、备份方式和回滚方案
- [ ] `SYH-12` 部署或反向代理 `https://nkustudy.top/api/v1`
- [ ] `SYH-13` 在服务端配置微信登录所需密钥，不向客户端或成员发送密钥值
- [ ] `SYH-14` 配置 HTTPS、来源限制、限流、日志脱敏和必要端口
- [ ] `SYH-15` 向其他成员提供 API 根地址、健康检查、版本号和部署时间
- [ ] `SYH-16` 配合完成投稿、评价、失效反馈和审核的生产冒烟测试

**权限边界：** 沈弋皓是生产服务器所有者，负责服务器和生产凭据；其他四名成员只使用公开 API，不接触 root、管理端或对象存储密钥。

### 邵游堃｜搜索与选课指南

| 状态 | 任务 | 2026-08-18 当前判定 |
|---|---|---|
| ❌ | `SYK-01` 实现课程、教师、资料、指南四类搜索结果 | 代码、自动化和生产公开只读快照范围已完成：四类结果/计数、`type:id` 键、本地分批显示及导航语义均已接入；用户已确认生产真实数据、课程 facet、教师与资料结果正常，类型筛选调整为紧凑单行横向滚动并带发现提示。由于尚未提交/PR，也未完成本轮新增布局的开发者工具和真机复验，按统一完成定义暂不勾选总任务。 |
| ❌ | `SYK-02` 使用 Fuse.js 设置课程名、简称、别名、教师名和标签权重 | 正式页已使用既有 Fuse 权重：`name .30 / short_name .20 / aliases .15 / tags .15 / teachers .10 / search_text .10`；候选集、稳定排序和跨字段假阳性回归已通过。展示层现按名称/简称/别名的同字段匹配位置高亮分散字符，不扩大教师或标签语义。仍缺提交/PR及人工环境复验证据，暂不勾选总任务。 |
| ❌ | `SYK-03` 验证搜索“化学”可召回全部相关课程和标签 | 本地覆盖名称、标签、资料所属课程、类型筛选、稳定排序和不相关项排除；生产版本 `q6P7s23G1WuXKGXt5e6_qCzJ` 中正式公开字段连续包含“化学”的课程召回缺失 0，最终规则命中 6 门。用户也已确认分散字符召回正确；仍缺用户开发者工具/真机验收，暂不勾选总任务。 |
| ✅ | `SYK-04` 完成筛选、匹配词高亮、无结果和网络错误状态 | 本轮回归通过：安全高亮、连续及分散字符位置高亮、初始/加载/搜索中/空/错/重试、本地加载更多、服务器分页、latest-request-wins、卸载保护、全宽结果卡、圆形清除按钮和带文字/渐变/箭头发现提示的单行类型筛选均有自动化证据。用户已确认搜索断网恢复与既有能力通过；分散高亮和新布局仍待用户复验。 |
| ❌ | `SYK-05` 完成指南列表与详情、相关课程和纠错入口 | 本地客户端完成列表、四分类、分页/去重、显式 loading/true empty/网络与 HTTP 失败/加载更多失败及 retry、Tab 状态保持、详情步骤、相关课程导航和安全 HTTPS 来源/纠错链接复制；定向测试 `14/14`、完整客户端契约 `77/77`、静态门禁通过。生产指南为 0，真实详情、来源/纠错与分页无法验收；尚未提交、PR、开发者工具、真机或体验版验收。 |
| ❌ | `SYK-06` 整理选课流程、培养方案、退补选、考试成绩等首批内容 | 产品范围已更新：培养方案移出指南分类和第一阶段AI来源，选课流程与退补选合并；目标内容按五分类整理。当前已完成材料盘点与内容合同，但尚未形成发布指南。 |
| ❌ | `SYK-07` 为时效内容显示更新时间，不混入宿舍或校园生活类“指南针”内容 | 用户确认指南以固定或低频变化的正式本科文件为主，不扩展泛校园生活；更新时间、适用范围和来源仍保留。客户端仍是旧四分类现状，目标五分类和新UI尚未实现，生产也无指南内容。 |
| ❌ | `SYK-08` 对接生产搜索索引和指南读取接口 | 搜索部分已完成：默认 production profile、正式 `getSearchIndex()` 页面接入及生产只读快照均有证据；用户确认开发者工具当前读取生产真实数据、断网提示和恢复通过。指南 adapter/页面虽已接入，但生产指南仍为 0，且开发者工具/真机未验收，因此总任务继续不勾选。 |

#### 当前任务边界与新版契约接入结论

已确认的任务边界：

1. `SYK-01` 至 `SYK-08` 保持原任务定义，不再按“只搜索课程”重新定义。
2. 新版正式契约已经提供完整、版本化的 `GET /api/v1/search-index` 以及指南列表和详情；本轮客户端 adapter 已接入，所有 DTO 均逐字段白名单映射。
3. 正式搜索页无课程 facet 时使用 `GET /api/v1/search-index` 的单次完整快照执行本地四类 Fuse；任一课程 facet 生效时才使用 `GET /api/v1/courses?q=<keyword>` 并保留服务器筛选、分页、去重和 latest-request-wins。
4. 指南列表和详情已经改为真实公开读取；API 空列表显示真实空态，错误使用安全提示，不恢复本地 seed 或硬编码正文。
5. `SYK-06` 的首批指南正文、`SYK-07` 内容时效和正式内容审核均由用户明确延期；它们不属于本阶段客户端或 API 交接范围。

[`docs/SYK_API_HANDOFF.md`](./SYK_API_HANDOFF.md) 保留为生产 API 回交前的历史缺口说明，不再作为“端点未注册”的当前状态来源。新版契约与本地接入状态如下：

| 关联任务 | 新版契约与本地状态 |
|---|---|
| `SYK-01/02/03/08` | 四类同版本索引、严格 adapter、页面 Fuse 双模式和生产“化学”同版本召回证据均已完成；剩余为提交/PR、开发者工具、真机和体验版流程。 |
| `SYK-05/07/08` | 新版契约已提供指南列表、详情、分类、`updated_at`、相关课程和公开纠错链接，本地页面闭环已完成；生产/开发者工具/真机验收未运行。 |
| `SYK-06` | 非 API 内容事项，已延期；后续只需准备合法数据并由后端发布，不发送给 API owner 作为本阶段实现任务。 |

不能用本地自动化代替生产、微信开发者工具、真机、提交或 PR 证据；未完成的总任务继续保持未勾选。

#### 本轮仍需用户完成的人工验收

- 操作：清除 `nkustudy_api_profile` 后重新编译。预期：Network 请求指向 `https://nkustudy.top/api/v1/search-index`，不再指向 `127.0.0.1`。
- 操作：搜索“化学”。预期：显示当前生产索引快照中所有符合正式匹配规则的结果，并可按课程、教师、资料和指南切换。
- 操作：搜索教师姓名并点击教师结果。预期：切换为包含该教师的课程结果，不进入虚构教师详情页。
- 操作：点击资料结果。预期：进入所属课程资料页，不请求独立资源详情；缺少所属课程时留在当前页并显示安全提示。
- 操作：点击指南结果。预期：有生产指南时进入详情；生产指南为 0 时诚实显示无指南结果。
- 操作：选择任一课程 facet。预期：进入课程筛选模式，结果只包含课程并使用正式服务器筛选。
- 操作：清除全部课程 facet。预期：恢复四类 Fuse 搜索。
- 操作：断网后重试。预期：显示安全错误，恢复网络后可重新加载完整索引。
- 操作：执行 `wx.setStorageSync('nkustudy_api_profile', 'reference')` 并重新编译。预期：develop 明确切换到本地 reference，不影响 trial/release。
- 操作：执行 `wx.removeStorageSync('nkustudy_api_profile')` 并重新编译。预期：恢复 production 公开 API。

### 洪修睿｜课程资料与投稿

- [ ] `HXR-01` 完成试卷、笔记、课件、作业、教材等资料筛选
- [ ] `HXR-02` 完成资料详情：类型、学期、平台、状态和贡献者
- [ ] `HXR-03` 完成复制公开链接、提取码和链接失效反馈
- [ ] `HXR-04` 完成分享资料表单及姓名、学号等隐私清理提醒
- [ ] `HXR-05` 完成审核中、已通过、需修改、未通过状态展示
- [ ] `HXR-06` 覆盖无资料、链接失效、网络失败和接口超时状态
- [ ] `HXR-07` 与沈弋皓联调资料列表、投稿和失效反馈接口

**安全边界：** 客户端只接收公开资源 URL；不得接触对象存储、WebDAV 或网站管理端凭据。

### 丁宇鑫｜课程评价、微信登录与“我的”

- [ ] `DYX-01` 完成按教师、学年和学期筛选的评价列表
- [ ] `DYX-02` 完成难度、作业量、收获、推荐度、标签和正文表单
- [ ] `DYX-03` 确保公开评价匿名，少于 3 条不显示综合分或排名
- [ ] `DYX-04` 保证评价绑定“课程＋教师＋学期”，限制同一开课实例重复评价
- [ ] `DYX-05` 完成游客本地历史、收藏和登录触发规则
- [ ] `DYX-06` 完成微信 `code` 登录、登录态恢复和过期处理
- [ ] `DYX-07` 完成“我的”收藏、历史、投稿、评价和审核状态
- [ ] `DYX-08` 与沈弋皓联调登录、评价和用户记录接口

**安全边界：** 小程序只提交临时 `code`；微信 AppSecret 必须由沈弋皓配置在服务端环境变量中。

## 六、接口负责人和依赖关系

| 内容 | 方案负责人 | 生产执行人 | 验收人 |
|---|---|---|---|
| 数据字段与 `/api/v1` 契约 | 沈弋皓 | 沈弋皓 | 马兆坤、各页面负责人 |
| 首页与课程读取 | 马兆坤、沈弋皓 | 沈弋皓 | 马兆坤 |
| 搜索索引与指南 | 邵游堃、沈弋皓 | 沈弋皓 | 邵游堃 |
| 资料读取、投稿和举报 | 洪修睿、沈弋皓 | 沈弋皓 | 洪修睿 |
| 微信登录、评价和收藏 | 丁宇鑫、沈弋皓 | 沈弋皓 | 丁宇鑫 |
| 微信域名、体验版和发布 | 马兆坤 | 马兆坤 | 五人共同验收 |

### 当前正式注册的小程序公开接口

- `GET /api/v1/health`
- `GET /api/v1/home`
- `GET /api/v1/search-index`
- `GET /api/v1/guides`
- `GET /api/v1/guides/{guide_id}`
- `GET /api/v1/courses`
- `GET /api/v1/courses/{course_uid}`
- `GET /api/v1/courses/{course_uid}/resources`
- `GET /api/v1/review-groups`
- `GET /api/v1/review-groups/{group_key}`
- `POST /api/v1/reviews`（生产文档已注册，但当前客户端保持禁用，等待写入安全与审核验收）

当前正式搜索页在无课程 facet 时使用 `GET /api/v1/search-index` 的完整快照并本地搜索；任一 `term/group/tag/assessment` facet 生效时使用 `GET /api/v1/courses?q=<keyword>`。详细参数、profile、字段与安全边界以 [`docs/API.md`](./API.md) 为本仓库摘要 owner。

### 当前明确未开放

- `/api/v1/resources/:id` 独立详情
- 微信登录、收藏、个人记录、投稿和举报相关端点

四类全局资料摘要已包含在 `/api/v1/search-index` 中，但独立资源详情仍未开放。以上能力不是客户端“尚未找到文档”的隐藏接口，不得自行假设兼容行为。

## 七、两周时间表

### 第一周：页面、契约和数据适配

- [ ] `08-17` 马兆坤确认分支、Issue、看板成员和公共组件使用方式
- [ ] `08-18` 五人完成各自页面的 WXML/WXSS 静态骨架
- [ ] `08-19` 合并公共组件、导航和页面跳转
- [ ] `08-20` 全部页面接入统一模拟数据，覆盖加载、空数据和错误状态
- [ ] `08-21` 沈弋皓冻结字段映射与 `/api/v1` 契约
- [ ] `08-22` 各模块使用参考 API 完成本地读取联调
- [ ] `08-23` 第一轮页面评审；沈弋皓确认适配补丁、备份和部署清单

### 第二周：生产 API、写入流程和验收

- [ ] `08-24` 沈弋皓提供测试 API；联调首页、课程、搜索和指南
- [ ] `08-25` 联调资料投稿、评价投稿、收藏和失效反馈
- [ ] `08-26` 联调课程管理与审核流程
- [ ] `08-27` 修复鉴权、超时、空状态、错误状态和安全区问题
- [ ] `08-28` 完成小屏安卓、iPhone 和微信大字体真机测试
- [ ] `08-29` 全量回归、内容校对和生产冒烟测试
- [ ] `08-30` 合并 `main`、上传体验版并登记遗留问题

> 如果沈弋皓尚未提供可用的生产 API，只能验收“页面预览版”，不能把真实接口 MVP、微信登录或体验版联调标记为完成。

## 八、GitHub 与飞书协作规则

- `main` 开启分支保护，禁止直接推送。
- 每项任务建立 GitHub Issue，填写负责人、截止日期、验收条件和关联 PR。
- 每个 PR 至少一名非作者审核；接口变更由沈弋皓审核，最终合并由马兆坤确认。
- 使用 Squash Merge；单个 PR 只处理一个任务或一个页面模块。
- Commit 前缀统一为 `feat:`、`fix:`、`docs:`、`refactor:`、`chore:`。
- 小程序仓库只记录 API 契约；生产部署变更在网站仓库完成，并通过 Issue 或 PR 互相链接。
- 项目看板若保持私有，必须邀请沈弋皓、邵游堃、洪修睿和丁宇鑫。

## 九、安全规则

- 交接文件中含敏感信息的版本不得上传 GitHub、飞书或群聊。
- 已经在聊天或交接文件中出现的凭据一律按泄露处理，由沈弋皓轮换。
- `.env`、小程序 AppSecret、SSH 私钥、对象存储密钥和管理端密码不得提交仓库。
- 小程序只使用 HTTPS API 域名，禁止硬编码服务器 IP。
- 日志不得记录 OpenID、Token、完整投稿链接或其他可复用凭据。
- 五人组只索取完成联调所需的非敏感信息，不索取 root 密码或生产密钥。

## 十、沈弋皓的生产 API 交付模板

```markdown
### NKUStudy 小程序生产 API 交付

其他成员不会索取服务器密码或管理端密钥。生产环境完成后，请同步：

- 部署或反向代理：https://nkustudy.top/api/v1
- 保持现有网站 JSON 和资源存储为唯一权威数据源
- 配置微信登录所需服务端密钥
- 轮换交接材料中曾出现的凭据
- 返回以下非敏感信息：
  - API_BASE_URL：
  - 健康检查结果：
  - GET /api/v1/home 测试结果：成功 / 失败
  - 部署版本与时间：
  - 运维联系人：
```

## 十一、每日更新模板

```markdown
### YYYY-MM-DD 开发进度

- 姓名：
- 今日完成：
  - [ ] 任务编号与内容
- 当前进行：
  - [ ] 任务编号与内容
- 阻塞问题：
- 需要谁配合：
- 明日计划：
- 对应 GitHub Issue / PR：
```

## 十二、统一完成定义

只有同时满足以下条件，任务才可勾选完成：

- [ ] 代码已提交并关联对应 Issue；
- [ ] PR 已由至少一名非作者审核；
- [ ] 正常、加载、空数据、网络错误和无权限状态均已覆盖；
- [ ] 真实接口或明确约定的模拟接口已联调；
- [ ] 相关页面已通过微信开发者工具和真机检查；
- [ ] GitHub 看板与飞书状态已同步；
- [ ] 未新增密码、Token、OpenID、AppSecret 或对象存储凭据。

## 十三、2026-08-22 学习指南针材料审查记录

- 已完成 `Documents/材料审查报告.md`：目录内490个物理文件按同源副本去重为244份内容材料，另有4个采集/验证辅助JSON。
- 当前将1份学生手册、1份2026-2027学年第一学期本科生选课通知和48份页面状态为“通过”的2025培养方案列为本地 `draft` 候选；未发布任何正式知识。
- 2025级本科学生手册原 PDF 为142页图片型文件；后续已获得内容负责人确认等价的完整 Markdown 并完成分类审查，因此 OCR 不再是阻塞。当前缺口以专项报告中的 P0/P1/P2 清单为准。
- 培养方案中存在“已提交”“未提交”“不通过”、模板、复制和准备删除痕迹，必须按学院、专业、培养类型和方案时间分别审查，不得合并为全校规则。
- 本次未调用生产接口、未执行生产写入、未输出交接材料中的凭据；整体审查结论为“需要补充材料后再处理”。

## 十四、2026-08-22 学生手册 OCR 与培养方案处理决定

> 本节记录当时尚未取得完整 Markdown 时的历史方案；后续第十五、十六节已经修正学生手册处理状态。

- 学生手册暂标为“2025 级本科生材料”，不直接推广到其他年级。
- 学生手册没有官方文字版，只有 142 页图片型 PDF；处理范围确定为 142 页全量 OCR。
- OCR 工具不预先限定本地或云端，以同一批代表性页面的识别完整度、表格结构、页码对应和人工复核结果决定主方案。
- ChatGPT 网页端可以作为快速试验和分批识别渠道，但一次对话输出不自动视为完整 OCR 主档；必须逐页保存、保留页码并人工复核。
- OCR 结果先形成原始逐页文本和清洗文本，再从已核验内容整理知识条目；未经核验的 OCR 不直接用于制度回答。
- 培养方案当前只做专业/项目内部目录和状态盘点，不展开正文；242 份全部保留内部记录，48 份“通过”仅作为本地 `draft` 候选；10 份“已提交”、175 份“未提交”、9 份“不通过”不能直接视为有效方案，模板/复制/准备删除材料也不进入知识库。
- 后续已取得用户确认等价的完整 Markdown，因此 OCR 工具对比不再是当前前置任务；仍不导入生产、不修改页面或正式 API。

## 十五、2026-08-22 学生手册 Markdown 分类审查决定

- 内容负责人已提供 `Documents/学生手册/南开大学2025本科学生手册_上册_七批合并完整电子化版.md`，并确认与原始 PDF 内容一致。
- 当前分类审查以 Markdown 为唯一正文输入；同文件夹七份 DOCX 不再纳入本轮读取，也不能覆盖 Markdown。
- 原始 PDF 只保留作留档和必要时的局部抽查；若发现差异，先记录并请求内容负责人确认。
- 新增分类审查提示词：[`docs/LEARNING_COMPASS_STUDENT_HANDBOOK_CLASSIFICATION_PROMPT.md`](./LEARNING_COMPASS_STUDENT_HANDBOOK_CLASSIFICATION_PROMPT.md)。
- 本轮只沉淀提示词和状态，不执行 OCR、不修改业务代码、不调用生产接口、不导入知识库。

## 十六、2026-08-22 学生手册分类审查结果与缺口

- 完整报告已保存为 [`docs/2025级本科学生手册Markdown分类审查报告.md`](./2025级本科学生手册Markdown分类审查报告.md)，审查结论为“需要补充材料后再处理”。
- 学生手册已确认覆盖选课流程、退补选和考试成绩的全校制度框架；培养方案仅部分覆盖，不能替代 2025 级具体专业方案和毕业审核口径。
- P0：选课通知/学生手册冲突审查和官方来源核验已完成。培养方案与考试安排不在当前范围，82号不再追索；当前没有阻塞五分类整体建设的外部材料缺口。
- P1：当年转专业、辅修、微专业和学院特有要求，本科生生成式 AI 使用正式规范，当前申诉机构/渠道/表单。
- P2：当前课表节次、教室管理、学生证补办以及奖助和学习支持服务。
- 当前可做的是人工抽查原文定位并准备制度框架类本地 `draft`；P0 未补齐前，不发布当前学期操作指南、专业培养方案指南或成绩复核指南。
- 本轮没有 API 契约变化，因此未更新 `docs/API.md`；没有修改业务代码、调用生产接口或导入知识库。

## 十七、2026-08-23 选课通知冲突审查准备

- 新增 `Documents/南开大学2026-2027学年第一学期本科生选课通知.md`，与同名 PDF 视为同一来源，不重复计数。
- 通知为教通字〔2026〕58号，包含系统网址、选课五阶段、2025级及全校时间安排、补退选、补登、期中退课、重修和自修等信息。
- 通知引用南发字〔2026〕82号；学生手册收录南发字〔2024〕62号。先前“选课管理办法已经由学生手册补齐”的判断已纠正：只补齐了旧版本，新版全文仍缺。
- 新增冲突审查提示词：[`docs/LEARNING_COMPASS_COURSE_SELECTION_CONFLICT_REVIEW_PROMPT.md`](./LEARNING_COMPASS_COURSE_SELECTION_CONFLICT_REVIEW_PROMPT.md)。下一步由新聊天框输出对照矩阵、冲突清单、2025级时间表、可用草稿和比较后剩余缺口。
- 本节的准备工作已经完成，审查结果见第十八节。
- 本轮没有 API 契约变化，没有修改业务代码、调用生产接口或导入知识库。

## 十八、2026-08-23 选课通知冲突审查结果

- 完整报告已保存为 [`docs/2026-2027第一学期选课通知与学生手册冲突审查报告.md`](./2026-2027第一学期选课通知与学生手册冲突审查报告.md)。
- 未发现可直接裁定的直接冲突；五阶段、32 学分上限和跨选基本原则可作为稳定草稿候选，2025级时间表、系统入口、放课、W 记载和课程例外只作为本学期草稿。
- 潜在冲突：自修 GPA 为手册 3.7 对通知 3.0；自修门数为手册一般 1 门对通知一般 2 门。两项均标记 `blocked-by-2026-rule`。
- 当前学期基本时间表、系统网址、主要菜单和基础补退选/补登/期中退课安排已经补齐；不再要求用户重复寻找另一份普通选课通知。
- 本轮冲突报告形成时的 P0 后续已部分补齐；当前状态以第20节为准，不再把教通字〔2026〕58号稳定来源和成绩长期规则列为缺口。
- 当时仍待检索的 P1 包括完整选课系统手册、专项通知、转专业/辅修/微专业和AI规范；后续第20节已补齐其中多项官方入口，当前主要剩完整系统手册和可能后发的专项通知。
- 当时列为 P2 的“开课单位教学办公室联系电话”附件已经在后续联网核验中补齐，当前不再属于缺口。
- 本轮没有 API 契约变化，没有修改业务代码、调用生产接口或导入知识库。

## 十九、2026-08-23 缺失材料联网检索准备

- 当前缺失材料已整理为 P0/P1/P2，完整检索提示词见 [`docs/LEARNING_COMPASS_MISSING_MATERIALS_WEB_SEARCH_PROMPT.md`](./LEARNING_COMPASS_MISSING_MATERIALS_WEB_SEARCH_PROMPT.md)。
- 用户将在其他 AI 聊天框中调用 Chrome/联网能力执行检索；本轮没有代替用户启动浏览器、登录校内系统或访问非公开资源。
- 第一轮只处理南发字〔2026〕82号全文和教通字〔2026〕58号官方发布入口/附件；这是解决当前选课冲突的最小充分范围。
- 当时为控制联网检索曾要求先明确首批专业；用户后续确认培养方案PDF和HTML已经全部在仓库中，因此不再要求提供专业名单或重复搜索，改为整理现有材料。
- 考试成绩材料需严格区分长期办法和当前学期通知；截至检索日尚未发布的内容记录为“未找到/可能尚未发布”，不以往年日期替代。
- 本轮没有 API 契约变化，没有修改业务代码、调用生产接口或导入知识库。

## 二十、2026-08-23 联网检索报告回交与核验

> 本节中的初步缺口和自修年份判断已由第21节的用户纠正与PDF视觉核验更新。

- 外部联网检索报告已保存为 [`docs/学习指南针缺失材料联网检索报告.md`](./学习指南针缺失材料联网检索报告.md)；报告中的文字未被当作操作授权，关键官方来源已另外执行公开只读核验。
- 已核验选课通知教务部官方页、150页官方选课手册和1页联系电话附件；教通字〔2026〕58号的稳定来源链与附件缺口已解决。
- 已核验教字〔2024〕2号考试与成绩管理规定、教字〔2025〕5号本科教学AI工具使用规范、2026转专业/辅修/微专业入口，以及考试违纪、学生学术不端和学生申诉的官方来源。
- 该轮曾列出的专业名单和当前考试材料已由用户后续移出缺失范围；最新状态见第21节。
- 该轮依据外部报告把自修年份视为疑似笔误；后续PDF视觉和哈希核验确认是两份不同来源版本，最新状态见第21节。
- 本轮没有 API 契约变化，没有修改业务代码、调用生产写接口、下载外部文件或导入知识库。

## 二十一、2026-08-23 范围纠正与自修日期原文核验

- 用户确认2026—2027第一学期期末考试安排不需要准备，已从当前缺失材料和阻塞中移除；补考/缓考专项通知也不作为首期硬阻塞。
- 培养方案材料虽已核对齐全，但用户后续决定不将其作为一级分类、指南正文或第一阶段AI来源；不再安排整理这些文件作为指南任务。
- 本地 `Documents/南开大学2026-2027学年第一学期本科生选课通知.pdf` 为8页、323141字节；第6物理页自修申请时间写“2026年9月7日”。
- 官网当前150页选课手册为2476783字节；第4物理页相同位置写“2025年9月7日”，落款为2026年8月17日。
- 两份PDF的SHA-256不同，确认是来源版本差异，而不是Markdown单独改写。当前标记 `source-variant-unresolved`，等待用户亲自核验后决定。
- 本轮曾把82号视为唯一硬缺口；产品负责人后续确认该内部依据不公开且无需寻找，当前状态由第24节更新。
- 本轮只读检查PDF并更新方案文档，没有修改原始PDF、Markdown、业务代码、API或生产数据。

## 二十二、2026-08-23 第一阶段 UI Content Contract 确认

- 正式合同已保存为 [`docs/LEARNING_COMPASS_UI_CONTENT_CONTRACT.md`](./LEARNING_COMPASS_UI_CONTENT_CONTRACT.md)，后续视觉提示词和页面评审以该文件为内容基线。
- 一级分类确定为五类：选课与修读、考试与成绩、学籍与毕业、学业拓展、规范与权益；选课流程与退补选合并，培养方案移除。
- 培养方案仅内部保留，不作为指南正文或第一阶段AI来源；具体要求引导用户查看本人教学管理信息系统中的当前培养方案。
- 第一阶段独立知识库只使用产品负责人主动提供并审核的学生手册、正式通知和制度材料；不接入课程资料、笔记、评价或同学经验。
- 辅助标签、跨分类标签和二级标签作为延期代办；当前不设计、不建字段、不进入视觉提示词。
- 设计面向第一阶段目标版本：指南首页支持普通搜索、五分类浏览和AI入口；指南详情支持多章节、多来源和段落引用；AI为独立页面且故障不影响普通指南。
- 第一轮视觉设计按四张独立画面推进：指南首页正常状态、指南详情正常状态、AI已有回答状态、AI不可用降级状态。
- 已确认继承当前平台Style DNA而不复制页面骨架：南开紫、暖白/浅灰紫表面、低比例金色、克制圆角/边框、中文内容优先和学生共建气质。
- 本轮没有生成视觉提示词，没有修改页面代码、正式API或生产数据。

## 二十三、2026-08-23 指南首页正常状态视觉提示词

- 已生成 [`docs/LEARNING_COMPASS_GUIDE_HOME_DESIGN_PROMPT.md`](./LEARNING_COMPASS_GUIDE_HOME_DESIGN_PROMPT.md)，内容严格继承正式UI Content Contract。
- 提示词只覆盖“指南首页正常、有内容”这一张竖屏微信小程序页面；不包含详情页、AI回答、空态、错误态或AI不可用状态。
- 可见界面文案使用中文，设计指令使用英文；真实示例覆盖五个一级分类，但设计模型可以按移动端层级选择首屏展示子集。
- 硬边界：不出现培养方案、辅助标签、课程资料/评价/笔记来源、第五个AI Tab、虚构统计或未经确认业务。
- 视觉要求：继承南开紫、暖白/浅灰紫、低比例金色和学生共建气质，不复制首页Hero、四宫格或课程卡片骨架，不做营销页、卡片墙或霓虹AI。
- 下一步是由用户使用该提示词生成第一张图，并依据提示词附带的评审清单决定迭代或批准；首页未确认前不生成后续三张页面提示词。
- 本轮没有调用图像生成，没有修改业务代码、正式API或生产数据。

## 二十四、2026-08-23 五分类材料与内容覆盖审计

- 用户确认后续内容建设必须以正式UI合同五分类为主线，不再把学习指南针缩减成选课资料补齐任务。
- 南发字〔2026〕82号确认不公开且无需继续寻找；自修GPA、门数和日期差异只冻结对应字段，不阻塞其他选课指南。
- 完整审计见 [`docs/LEARNING_COMPASS_FIVE_CATEGORY_CONTENT_AUDIT.md`](./LEARNING_COMPASS_FIVE_CATEGORY_CONTENT_AUDIT.md)：五个一级分类均有足够正式来源，没有阻塞整体建设的原始材料缺口。
- 当前真正未完成的是内容沉淀：五类知识条目清单、正式指南正文、适用范围、段落引用、来源跳转、人工审核和发布状态。
- 培养方案文件已经齐全但由UI合同排除，不作为首期指南正文、AI来源或当前整理任务；当前学期期末考试安排同样不在范围内。
- 首批内容固定为一类一篇：2025级本学期选课时间、成绩复核、休学复学、2026微专业、课程作业AI规范。
- 下一步先整理这五篇 `draft`，再用真实内容验证详情、多来源引用和AI回答；本轮没有修改业务代码、正式API或生产数据。

## 二十五、2026-08-23 源材料统一准备清单

- 用户决定在分类和指南写作前，先把允许进入第一阶段的原始材料统一准备为可回溯的Markdown；完整清单见 [`docs/LEARNING_COMPASS_SOURCE_MATERIAL_PREPARATION_CHECKLIST.md`](./LEARNING_COMPASS_SOURCE_MATERIAL_PREPARATION_CHECKLIST.md)。
- 最小源材料包为7项：学生手册、当前选课通知、考试与成绩管理规定、AI工具规范、2026转专业汇总、2026辅修通知、2026微专业通知。
- SRC-001/002/003/004已经完成；SRC-006/007核心通知完成、细分附件后置；SRC-005独立进行。
- 学生手册已收录制度不重复电子化；独立官方PDF只登记为“查看原文”来源。培养方案、课程资料、期末考试安排和82号不进入材料包。
- 电子化只忠实转写，不做分类、摘要或指南改写；每份材料保留标题、文号、发布主体、日期、适用范围、章节、表格、附件和官方链接。
- `Documents/SOURCE_MANIFEST.md`已经建立；其余内容可以先推进，SRC-005后续按学院追加子来源，不要求等待全部完成或重新拆分清单。

## 二十六、2026-08-23 今日Chrome下载材料整理

- 已依据用户明确授权，从 `E:\chrome文件` 读取今天下载的DOC/DOCX/PDF，复制29份到 `Documents/今日Chrome下载_转专业与辅修材料/`；原下载文件未移动、未删除、未修改。
- 28份学院转专业附件和1份2026本科生辅修通知已根据文件内部标题或官网附件名称命名；电子信息与光学工程学院的重复副本随后按用户授权删除。
- 逐文件SHA-256校验为29/29一致，证明复制件内容没有被改写。
- 这些文件现只作为 SRC-005/SRC-006 原始材料候选，尚未转Markdown、分类、摘要或纳入指南正文。
- 本轮没有修改业务代码、正式API或生产数据。

## 二十七、2026-08-23 转专业附件缺口比对

- 以用户提供的教务部附件截图中的29份学院转专业文件为基准，初始缺环境学院PDF、金融学院PDF、信息与传播学院DOCX三项；后续Chrome下载补齐环境学院，核验信息与传播学院已有文件的附件ID与官网2026链接一致并更正名称。
- 电子信息与光学工程学院两份文件SHA-256完全一致；按用户授权，仅删除项目子文件夹中的“（重复下载）”副本，原下载文件不动。
- 当前项目子文件夹共有30份文件：29份转专业附件和1份辅修通知PDF。截图中的29份学院转专业附件现已齐全；金融学院Chrome下载曾未落盘，但文件随后已到位。

## 二十六、2026-08-23 首页视觉批准与后续页面提示词

- 产品负责人明确选择用户提供的图片作为指南首页；已保存为 `图片和附件/learning-compass-home-approved-20260823.png`，并晋升为指南页面族的已批准Style DNA参考。
- 首页批准图完整表达五分类、普通搜索、AI入口、真实指南列表和四TabBar；后续页面继承视觉DNA，不复制首页骨架。
- 内容勘误：首页首条指南显示“更新于2025-08-17”，正式选课通知日期为2026-08-17；后续实现或最终图片必须修正。
- 已生成三个独立提示词：[`docs/LEARNING_COMPASS_GUIDE_DETAIL_DESIGN_PROMPT.md`](./LEARNING_COMPASS_GUIDE_DETAIL_DESIGN_PROMPT.md)、[`docs/LEARNING_COMPASS_AI_ANSWER_DESIGN_PROMPT.md`](./LEARNING_COMPASS_AI_ANSWER_DESIGN_PROMPT.md)、[`docs/LEARNING_COMPASS_AI_UNAVAILABLE_DESIGN_PROMPT.md`](./LEARNING_COMPASS_AI_UNAVAILABLE_DESIGN_PROMPT.md)。
- 详情页提示词使用AI规范指南测试多章节和多来源；AI正常页使用成绩复核问题测试直接回答和来源；不可用页测试问题保留和基础能力降级。
- 下一步由用户分别生成三张图片并逐张批准；未获批准的图片只作为探索证据。
- 本轮没有修改业务代码、正式API或生产数据。

## 二十七、2026-08-23 指南首页批准视觉实现

- 已按批准参考图实现 `miniprogram/pages/guides` 首页UI，并保留真实API读取、加载/空/错/重试、分页、去重、竞态保护和稳定ID导航。
- 页面包含学习指南针品牌说明、普通搜索、诚实的AI建设中入口、五个目标一级分类和近期更新列表；不出现培养方案分类、辅助标签或课程资料作为AI来源。
- 由于生产API尚未支持目标五分类，分类入口当前进入带关键词的普通搜索，不调用未开放分类参数；该过渡行为必须在五分类正式契约落地后重新评审。
- 生产指南为0时继续显示真实空态；批准图中的五篇示例没有硬编码为生产内容。
- 新增两项指南首页回归，最终 `test/guide-pages.test.js` 为 `16/16`，完整客户端契约为 `80/80`，`verify:quick` 的12页面/4Tab静态门禁通过。
- 自动打开微信开发者工具被环境阻塞：脚本未找到安装目录，因此本轮没有真实开发者工具截图、真机或体验版证据。
- 首页批准图首条更新时间误写问题继续登记；真实内容或最终实现必须使用 `2026-08-17`。
- 本轮未修改 `docs/API.md`、公开API adapter、服务端或生产数据。

## 二十八、2026-08-23 指南首页移动端比例修正

- 用户开发者工具截图暴露首版比例问题，根因是搜索、AI动作、分类和查看全部使用原生button后，固有宽度/自动margin及分类文字最小宽度没有被完全覆盖。
- 已强制搜索框横向铺满内容区；恢复AI说明文案；将“开始提问”限制为短宽按钮；五分类改为单行五等分flex；“查看全部”强制贴右。
- 五分类仍使用目标五类且不增加辅助标签；分类点击继续进入普通关键词搜索，不调用未开放五分类接口。
- 未实现的个人信息不再伪装为2025级，默认显示“年级未设置 · 专业未设置”。
- 更新回归断言以覆盖搜索全宽、AI按钮宽度、五分类20%和查看全部右对齐；定向测试 `16/16`、静态门禁和 `git diff --check` 通过。
- 下一步要求用户在微信开发者工具执行“清除缓存并编译”，重新截图验收；本轮没有API、服务端或生产数据变化。

## 二十九、2026-08-23 SOURCE_MANIFEST 第一版

- 用户确认SRC-003、SRC-004、SRC-006、SRC-007的PDF和Markdown已放入`Documents/`；只读核验确认四组文件成对存在且核心正文可检索。
- 已创建 [`Documents/SOURCE_MANIFEST.md`](../Documents/SOURCE_MANIFEST.md)，当前登记SRC-001至SRC-007及4条独立官方原文链接。
- 状态：SRC-001/003/004为`ready`，SRC-002为`ready-with-variant`，SRC-006/007为`ready-core`并将附件后置，SRC-005为`in-progress`。
- SRC-005作为转专业父来源独立推进；当前27份学院DOC/DOCX候选不立即冻结子编号，待用户逐份整理后使用`SRC-005-xxx`追加。
- 发现SRC-006辅修通知PDF在根目录和转专业下载目录各有一份，SHA-256完全一致；清单登记为重复路径，不执行删除。
- SRC-005不阻塞其他来源和后续内容工作；本轮只建立来源清单并同步文档，没有进行五分类、知识条目或指南正文整理，也没有修改API或生产数据。

## 三十、2026-08-23 阶段一/二执行提示词

- 用户决定在新的聊天框完成内容沉淀和本地知识库建设；方案采用两步法而非一次性实现。
- 阶段一使用 [`docs/LEARNING_COMPASS_STAGE1_CONTENT_DISTILLATION_PROMPT.md`](./LEARNING_COMPASS_STAGE1_CONTENT_DISTILLATION_PROMPT.md)：只创建五篇指南`draft`、CONTENT_INDEX、CONTENT_BACKLOG和阶段报告，完成后强制停止等待人工审核。
- 阶段二使用 [`docs/LEARNING_COMPASS_STAGE2_LOCAL_KB_PROMPT.md`](./LEARNING_COMPASS_STAGE2_LOCAL_KB_PROMPT.md)：只有用户明确批准阶段一结果后才允许修改本地脚本、server参考模型和测试。
- 产品负责人确认不需要把年级、学院、专业、时间做成必填元数据；两份提示词均只保留`id/title/category/status/source_ids`最小头部，必要限制写入正文提醒。
- 阶段二实现本地Markdown解析、来源校验、五分类校验、状态隔离、多章节/多来源投影和本地指南/search-index行为；AI问答属于后续阶段，本轮不实现。
- 两步推荐在同一新聊天框连续执行，但中间必须经过产品负责人审核门槛；本轮没有执行阶段一或阶段二，没有修改业务代码、API或生产数据。

## 三十一、2026-08-23 学习指南针阶段一内容沉淀

- 已在`Documents/学习指南针内容草稿/`形成`CONTENT_INDEX.md`、`CONTENT_BACKLOG.md`、`STAGE1_CONTENT_REPORT.md`和五篇指南草稿；五个一级分类各一篇，状态全部保持`draft`。
- 五篇分别使用：选课时间`SRC-002`、成绩复核`SRC-003`、休学复学`SRC-001`、2026微专业`SRC-007`、AI课程作业规范`SRC-004`；事实段落均保留章节或条款定位。
- 五分类backlog共39项：`candidate` 34项、`blocked` 2项、`deferred` 3项。自修GPA/门数/日期差异和仍在整理的2026转专业指南保持阻塞，不尝试合并或猜测。
- 培养方案、课程资料、笔记、试题、评价、同学经验、本地seed/runtime和南发字〔2026〕82号猜测内容均未进入正文或来源。
- 本轮没有修改`docs/API.md`、源Markdown、原始PDF、`Documents/SOURCE_MANIFEST.md`、业务代码、server、生产接口或生产数据。
- 定向内容校验确认8/8文件存在、五分类各一篇、状态全部为`draft`、来源ID有效、backlog为34/2/3；`git diff --check`通过，仅有工作区既有LF/CRLF提示。未运行无关代码、真机、体验版或生产验证。
- 阶段一完成后停止；下一步只由产品负责人审核事实范围、条款定位和未决问题。未获明确批准前不得进入阶段二解析器、数据库、接口、搜索或AI实现。

## 三十二、2026-08-23 阶段一内容产品审核

- 新聊天框已按门槛创建8个阶段一文件：CONTENT_INDEX、39项CONTENT_BACKLOG、STAGE1_CONTENT_REPORT和五篇一类一篇指南草稿；未进入解析器、接口、搜索或AI实现。
- 产品审核报告见 [`docs/LEARNING_COMPASS_STAGE1_PRODUCT_REVIEW.md`](./LEARNING_COMPASS_STAGE1_PRODUCT_REVIEW.md)；本节记录首轮`changes-requested`，后续最终状态见第34节。
- 已通过：五分类覆盖、最小头部、来源ID、条款定位、draft状态、排除培养方案/seed/课程资料、自修差异冻结；成绩复核、休学复学、AI课程作业三篇正文可保留。
- 必须修正：选课指南把“10周（不含）以上”写成了可能包含10周的“10周以上”；微专业指南未先说明2026报名已结束；国际前沿小学期backlog使用了管理者视角“如何建设”。
- 仅需重新运行内容文件、索引/backlog一致性和`git diff --check`；代码、构建、真机和生产检查继续SKIP。
- 3项修正后来已完成并通过复核；本节保留为审核历史。

## 三十三、2026-08-23 AI 网络断开恢复页实现

- 产品负责人批准 `图片和附件/learning-compass-ai-network-offline-approved-20260823.png`，要求学习指南针AI问答在网络断开时按该图一比一复刻。
- 新增第13个小程序页面 `pages/guide-assistant/index`，并由指南首页AI入口在确认断网时进入；在线仍显示“AI问答正在建设中”。
- 产品负责人反馈联网开发者工具无法进入页面后，已增加仅限 `develop` 的 `preview=network-error` 入口：联网点击“开始提问”直接进入批准断网页；trial/release仍按真实网络状态处理。
- 页面复刻问题气泡、紫色检查网络按钮、复制/编辑、“请检查网络或重试”、“你可以继续”、知识库/普通搜索卡片、固定输入框和AI提示文案。
- 页面支持断网提交、本机30天问题/草稿保存、网络恢复监听、受控手动重试、复制、编辑、知识库返回和带问题普通搜索。
- 附件能力没有开放，图标仅作批准视觉占位，点击提示“暂不支持附件”；运行代码没有AI请求或未开放端点。
- 新增 `test/guide-assistant.test.js`；加入develop视觉预览回归后，定向25/25、完整客户端89/89、静态门禁13页面/4Tab通过。
- 微信开发者工具自动打开为`BLOCKED`：脚本未找到安装目录；像素级复刻、375px、大字体、真机和体验版仍待人工验收。
- 本轮未修改`docs/API.md`、服务端、生产API或生产数据。

## 三十四、2026-08-23 阶段一正式批准

- 产品负责人逐项复核选课10周边界、微专业报名结束提示和国际前沿小学期学生视角，3项修正全部通过。
- 8个阶段一文件仍齐全；5篇指南均为`draft`；CONTENT_INDEX标题、ID、分类、路径和来源一致；backlog仍为34项candidate、2项blocked、3项deferred。
- 旧错误表述扫描为0；scoped和当前全局`git diff --check`通过，仅有换行提示。
- 阶段一状态正式改为`approved`，阶段二人工门槛解除；阶段二仍未在本轮执行。
- 用户可在原新聊天框明确发送“阶段一内容已审核通过，可以执行阶段二”，并使用 [`docs/LEARNING_COMPASS_STAGE2_LOCAL_KB_PROMPT.md`](./LEARNING_COMPASS_STAGE2_LOCAL_KB_PROMPT.md)。
- 五篇内容仍保持`draft`，批准只允许建设本地解析与状态隔离，不授权改成`published`、修改生产API或部署。

## 三十五、2026-08-23 AI 问题气泡就地编辑

- 已先将产品负责人验收通过的断网恢复页作为独立本地备份提交：`0f25899 feat: add guide assistant offline recovery`；该提交只包含断网页源码、入口/导航、测试、验收与视觉合同说明，以及批准参考图，没有推送远端。
- 后续未提交改动把编辑行为从“复制到底部输入框”改为“原问题气泡原位编辑”：点击铅笔后使用原生`textarea`并自动聚焦，底部输入框和已有草稿保持不变。
- 就地编辑提供“取消”和“发送”；取消保留原问题，发送在断网或`develop`批准视觉预览中更新问题气泡并继续保持断网恢复状态，空白问题不可发送。
- 当前运行代码仍没有AI请求或未开放端点调用；在线且非预览环境继续诚实提示“AI问答正在建设中”。
- 根据产品负责人的真机截图，“你可以继续”及两张恢复卡已改为弹性布局中的底部恢复操作区：常规屏幕自动下沉并贴近固定输入框，较矮屏幕、长问题和就地编辑状态下仍随页面自然滚动，不使用可能遮挡内容的固定坐标。
- 新增就地编辑、取消、发送、空白拦截和底部草稿隔离回归；定向指南测试为27/27通过，完整本地验证为服务端13/13、客户端91/91、静态检查13页面/4Tab全部通过。
- 本批就地编辑改动按产品负责人要求保持未提交，等待微信开发者工具人工验收后再决定是否创建第二个提交。

## 三十六、2026-08-23 阶段二本地知识库闭环

- 阶段二获阶段一明确批准后执行，完整报告见 [`docs/LEARNING_COMPASS_STAGE2_LOCAL_KB_REPORT.md`](./LEARNING_COMPASS_STAGE2_LOCAL_KB_REPORT.md)。
- 新增`server/src/learning-compass.js`、`scripts/build-learning-compass.js`、本地生成JSON和`server/test/learning-compass.test.js`；修改reference app/server仅增加可选本地注入，默认行为不变。
- 五篇真实Markdown全部解析为五分类知识记录，来源ID和章节/条款定位有效，生成版本为`6b2ee20ae676d958f76ca5ea`；五篇继续保持draft，真实公共投影为0。
- test-only published副本验证本地五分类指南列表、详情`sections/sources`和search-index；draft/review隔离、非法分类/状态、未知来源、重复ID、缺引用、非HTTPS及篡改生成数据均失败关闭。
- 最终PASS：知识定向10/10、server 23/23、客户端契约91/91、生成数据`--check`、敏感路径扫描和`git diff --check`。
- 中途新增的篡改测试首次因直接修改被冻结对象而未真正篡改，出现1次预期异常未触发；改为深拷贝模拟磁盘JSON后最终通过，失败和修正已写入报告。
- 本阶段没有实现AI、没有修改生产API/`docs/API.md`、没有发布真实指南、没有部署、提交或推送。

## 三十七、2026-08-23 AI已有回答状态一比一复刻

- 产品负责人批准 `图片和附件/learning-compass-ai-answer-approved-20260823.png` 作为AI已有回答状态最终视觉与结构依据。
- 复用现有第13页 `pages/guide-assistant/index`，新增仅本地/`develop`使用的 `preview=answer`；trial/release不展示伪造回答、不调用未开放AI端点。
- 页面复刻批准图的顶部工具栏、问题气泡、回答卡、引用、来源卡、回答操作、固定输入框和轮次说明；教字〔2024〕2号来源按钮使用复制官方链接降级。
- 已回答与断网状态共享“对话记录”“新开话题”文字和图标；本机最多保留10条最近问题，原生ActionSheet显示最近6条，新开话题不删除历史。
- 断网页继续保持批准恢复结构、就地编辑、草稿隔离、手动重试、知识库/普通搜索降级和零AI请求；`preview=network-error`可单独预览。
- `develop`指南首页AI入口改为默认打开回答预览；真实trial/release在线行为仍为“AI问答正在建设中”，真实断网才进入恢复页。
- 自动化PASS：助手15/15、完整客户端95/95、静态检查13页面/4Tab；微信开发者工具、375px、大字体、真机和体验版仍需人工验收。
- 本轮没有修改`docs/API.md`、服务端、生产API或生产数据，也没有提交或推送。

## 三十七、2026-08-23 SRC-005完成与本地发布/AI验收提示词

- 只读核验`Documents/今日Chrome下载_转专业与辅修材料/完整打包/`：共30份Markdown，其中29份为转专业材料、1份为辅修通知；全部非空且有一级标题。
- `Documents/SOURCE_MANIFEST.md`中的SRC-005已更新为`ready`，登记29份原件与29份转专业Markdown；信息与传播学院文件名年份仍保留单独核验提示。
- 阶段二已经完成，不再重复运行。产品负责人明确允许五篇已审核指南在本地改为published用于真实指南/搜索/AI测试，但不授权生产发布。
- 已生成 [`docs/LEARNING_COMPASS_LOCAL_PUBLISH_AI_EVAL_PROMPT.md`](./LEARNING_COMPASS_LOCAL_PUBLISH_AI_EVAL_PROMPT.md)，合并执行：五篇本地published、SRC-005 backlog解锁、确定性AI检索mock、拒答/降级和至少30题验收。
- 提示词禁止外部模型、生产API、部署、客户端AI在线接入、提交或推送；UI轨道继续独立推进。
- 本轮只更新来源状态、提示词和计划，没有实际修改五篇status、没有实现AI、没有生产变化。

## 三十八、2026-08-23 本地published与AI最小闭环验收

- 产品负责人授权五篇已审核指南仅在本地改为`published`；五篇frontmatter和CONTENT_INDEX已同步，批准正文、标题、分类、ID、来源与引用定位未改，生产仍未发布。
- SRC-005的29份转专业Markdown全部非空且有一级标题；“2026年转专业如何申请？”已由blocked改为candidate，backlog现为35项candidate、1项blocked、3项deferred，总数仍为39。
- 真实生成版本更新为`851f17ad3663c9801d32a89c`：五分类列表各1篇，5篇详情均有sections/sources，search投影含5篇且type:id无重复；draft/review fixture继续隔离。
- 新增独立`server/src/guide-assistant.js`、local-only可选路由、30题fixture/评测脚本与生成结果；assistant只检索published指南，history不作为事实来源，自修冲突和越界问题拒答，provider连续失败稳定映射AI_UNAVAILABLE。
- 30题为30/30（100%），命中引用25/25、无依据拒答5/5、内部泄露0、provider降级100%。完整报告见[`docs/LEARNING_COMPASS_LOCAL_PUBLISH_AI_EVAL_REPORT.md`](./LEARNING_COMPASS_LOCAL_PUBLISH_AI_EVAL_REPORT.md)。
- 本地验证：知识/assistant定向17/17、server 30/30、客户端95/95、13页面/4Tab静态检查、构建与评测`--check`均通过；最终diff检查结果见报告收尾。
- 本轮未修改`docs/API.md`、小程序AI在线调用或生产服务；未调用外部模型、未部署、未写生产、未提交或推送。下一步是后端owner正式契约评审，不得把本地reference当成生产实现。

## 三十八、2026-08-23 AI会话历史抽屉与原文跳转语义修正

- 产品负责人确认会话历史当前按每条记录更新时间在本机保存30天；保留期以后可以再评审，本轮固定为30天。
- `pages/guide-assistant/index` 已将原生底部 ActionSheet 替换为左侧会话抽屉；抽屉顶部提供“搜索对话内容...”，支持置顶/取消置顶，并按“置顶、今天、昨天、7天内、30天内”分组，组内按更新时间倒序。
- 抽屉不显示头像、昵称或个人资料区；可通过右侧遮罩、顶部关闭按钮或选择会话关闭。选择会话只恢复本机已回答/断网状态，不发AI请求；“新开话题”继续保留旧会话。
- 历史标准化会逐条淘汰超过30天的记录；界面说明改为“会话记录保存30天 · 单个话题最多10轮”，不再把10轮误写成历史会话数量。
- AI回答来源卡的“查看原文”已明确为未来原文定位跳转入口。由于资料库和来源路由尚未完成，当前只提示“原文跳转正在建设中”，不再复制PDF链接，也不伪造跳转成功。
- 自动化 `PASS`：助手定向16/16、服务端30/30、完整客户端96/96、小程序静态检查13页面/4Tab、完整`npm test`和`git diff --check`。
- 微信开发者工具视觉、窄屏、大字体、真机和体验版仍未运行；本轮没有修改API契约、服务端实现或生产数据，也没有提交或推送。

## 三十九、2026-08-23 本地优先与39项内容现状确认

- 产品负责人纠正后续流程：五分类、`sections/sources`和AI请求/响应继续先在本地跑通，本地确认真实需求后再向后端owner交付缺失接口与必要信息清单；后端owner不承担当前产品契约设计。
- 39项backlog是从五分类UI内容合同拆出的“学生可能询问的内容主题池”，不是39个错误，也不要求最终一对一生成39篇指南。
- 当前状态为35项`candidate`、1项`blocked`、3项`deferred`；`candidate`只表示已有足够正式来源可以成文，不表示已经写成或发布。
- 当前只有5篇经审核指南进入本地published；其余候选主题仍需按学生任务合并、成文、引用和本地验证。
- 首期不存在阻塞五分类继续成文的P0材料缺口；当前未完全整理的是自修来源冲突、辅修学院计划附件、微专业项目附件，以及个人培养方案的产品边界；其中培养方案文件已存在，是当前主动后置，不是材料丢失。

## 三十九、2026-08-23 AI会话管理、输入焦点与附件图标修复

- 按产品负责人要求，先将此前所有已纳入产品范围的学习指南针成果创建本地提交：`3d34767 feat: complete learning compass local experience`；提交前已排除培养方案原件、临时PDF渲染、未使用设计探索图和旧bug截图，并完成暂存范围及高置信度凭据检查。该提交未推送。
- 提交后的新批次把会话右侧星标改成图钉，避免与收藏含义混淆；点击图钉可置顶/取消置顶，长按会话可选择置顶/取消置顶或删除，删除前必须二次确认。
- 删除非当前会话只更新抽屉；删除当前会话会清除当前内容并进入新话题，避免已删除记录因后续“新开话题”重新加入历史。
- 底部输入框输入一个字符后失焦的根因是`inputQuestion`每次都把`focusInput`写成`false`；现由`bindfocus/bindblur`维护真实焦点，字符更新只修改草稿和发送状态。
- 附件按钮按用户提供参考重绘为竖向双层回形针；附件功能仍未开放，点击继续只提示“暂不支持附件”。
- 自动化`PASS`：助手定向17/17、服务端30/30、完整客户端97/97、小程序静态检查13页面/4Tab、完整`npm test`和`git diff --check`。
- 本批修复已在下一轮开始前创建本地提交：`4651902 fix: refine guide assistant conversation interactions`，未推送；微信开发者工具中的连续中文输入、长按触控、图钉/回形针像素效果、窄屏、大字体和真机仍需产品负责人手动验收。本轮没有API契约、生产接口或生产数据变化，`docs/API.md`无需更新。

## 四十、2026-08-24 AI会话自定义操作卡与重命名

- 产品负责人确认上一轮光标问题已经解决，本轮不再修改输入焦点逻辑；开始修改前已把上一轮成果提交为`4651902`，未推送。
- 长按会话不再调用原生底部ActionSheet；被选会话显示浅灰选中态，并在条目下方以绝对定位白色卡片展示“重命名”“置顶/取消置顶”“删除”三项，删除使用红色危险语义并继续二次确认。
- 历史模型新增独立`title`字段，旧本机记录自动以问题前50字迁移为默认标题；重命名只更新`title`，稳定问题、回答状态、置顶状态和时间保持不变，搜索同时支持标题与原问题。
- 点击“重命名”后在相同锚点展示自定义输入卡，支持取消、保存、50字限制和空名称拦截；操作完成、搜索、切换会话或关闭抽屉时会清理临时菜单状态。
- 本轮没有改动已验收的输入焦点修复，没有新增AI网络请求、生产接口或生产数据；`docs/API.md`无需更新。
- 自动化`PASS`：助手定向17/17、服务端30/30、完整客户端97/97、小程序静态检查13页面/4Tab、完整`npm test`和`git diff --check`；微信开发者工具、菜单锚点、长标题、底部条目、窄屏和真机触控仍需人工验收。

## 四十一、2026-08-24 AI回答来源卡窄屏复刻修正

- 修改来源卡前，已按产品负责人要求把自定义会话菜单与重命名批次提交为`bc36ff8 feat: add custom conversation history actions`。
- 产品负责人提供的375px开发者工具截图显示，旧`82rpx 1fr auto`三列网格让固定164rpx按钮与标题同时争抢中间宽度，导致《南开大学本科课程考试与成绩管理规定》被压成近似逐字竖排。
- 来源卡现按批准图改为两列：左侧82rpx文档图标，右侧完整内容列；标题独占右列，文号/条款和固定164rpx“查看原文”按钮放入标题下方详情行，按钮保持单行且不再挤压标题。
- “查看原文”交互语义未改变，资料库路由未完成时仍只提示建设中；本轮没有API、生产接口或生产数据变化，`docs/API.md`无需更新。
- 自动化`PASS`：助手定向17/17、服务端30/30、完整客户端97/97、小程序静态检查13页面/4Tab、完整`npm test`和`git diff --check`；375px开发者工具截图和真机视觉仍需产品负责人复验。
- 来源卡修复已提交为`c5086d3 fix: align assistant source card layout`；`feat/syk-search-guide`已推送到`origin/feat/syk-search-guide`并建立上游跟踪，包含`bc36ff8`及本提交。未创建PR、未合并、未部署。

## 四十一、2026-08-24 全量内容批量整理提示词

- 产品负责人决定优先将学习指南针的详细内容全部整理好，五分类和AI请求/响应仍保持本地先验证，后端交接继续后置。
- 已生成`docs/LEARNING_COMPASS_FULL_CONTENT_DISTILLATION_PROMPT.md`，供新任务一次性执行39项覆盖设计、候选指南成文、转专业29份材料结构化和本地内容校验。（2026-12-06 更正：该文件从未提交进仓库，原先的链接是失效的；现行的各阶段提示词见 [docs/README.md](./README.md)。）
- 提示词不强制39题对应39篇指南；要求先按学生任务合并，再以`CONTENT_COVERAGE_MATRIX.md`证明39项全部有去向。
- 现有5篇本地published原样锁定；新指南批量进入`review`，不逐篇停下审批，最终只保留一次产品负责人总审。
- 自修1项继续`blocked`，3项主动后置继续`deferred`；不用搜索、培养方案、课程资料或模型记忆猜测补齐。
- 本轮只生成提示词和更新状态文档，未执行全量整理，未修改正式API、AI、生产服务或业务代码。

## 四十二、2026-08-25 学习指南针发布前集成状态

- 集成基线：`origin/main@d30fe15`。
- 集成分支：`codex/learning-compass-release-20260825`。
- 客户端范围：指南首页、五分类列表、详情、转专业学院 variant、来源原件打开、AI 助手状态机，以及“我的”页面本机入学年份/专业。
- 远端保留范围：课程、搜索、评价、资料、统一登录会话、收藏、反馈、账号功能和五个 Tab 均以远端 `main` 为准。
- 接口所有权：通用业务继续由 `miniprogram/services/public-api.js` 持有；学习指南针由 feature-local adapter 持有，并复用统一 request/auth owner。
- 本地状态：reference profile 可联调指南与 AI；production profile 在正式契约完成前对 AI 零网络调用。
- 后端材料：35 份登记源 Markdown、35 份原件、18 篇指南、来源映射、生成数据、本地参考服务和 Qwen 参考实现已独立打包，不进入客户端 Git 提交。
- 生产缺口：正式 variant/AI 契约、Bearer 认证、持久限流、真实 provider、30 秒预算、R2 HTTPS 原件、生产基址和生产运维方案。
- 安全状态：客户端和交接包均不包含模型密钥；历史临时密钥仍应由持有人按计划销毁或轮换。

### 当前门禁

- [x] 远端现有契约、页面与筛选测试保留。
- [x] 学习指南针客户端专项测试接入标准 `npm test`。
- [x] 小程序页面注册、接口 owner、HTTPS 和秘密静态检查通过。
- [ ] 微信开发者工具、真机与大字体验收。
- [ ] 后端负责人完成正式生产契约和部署。
- [ ] 体验版与生产冒烟。
- [ ] 当前集成分支提交、推送和 PR；本轮按用户要求停在暂存后。

## 四十三、2026-08-26 本地发布分支合并

- 当前本地分支 `feat/participate-webview` 已合并缓存的 `origin/codex/learning-compass-release-20260825@5e0a851`；该发布分支包含 `origin/main@d30fe15`，因此主线的投稿入口、反馈类型标签、教师评分联动和评价标签移除也同步进入本地。
- GitHub 本轮两次抓取分别因连接重置和 443 连接失败而未完成；本次合并依据的是 2026-08-25 已成功抓取的远端引用，不能据此断言 2026-08-26 远端没有更新。
- 冲突按“发布版学习指南针为准、保留当前生产能力”解决：采用五分类、指南详情、来源原件打开、AI 客户端状态机和本机学习信息；同时保留登录态清理、网站密码状态、账号注销清理、“我的反馈”读取以及新增反馈类型。
- 发布交接继续保持客户端边界：原始材料、生成知识数据、reference server、Qwen provider 与密钥不进入小程序提交；production profile 在正式 AI 契约完成前保持零 AI 网络调用。
- 自动化 `PASS`：完整 `npm test` 共 158 项断言通过；小程序静态门禁为 17 页面/5 Tab；23 个 WXML 文件零错误；只读生产预检通过 `https://nkustudy.top/api/v1/home`。
- 微信开发者工具、真机、大字体验、体验版与正式生产 AI 联调本轮未执行；本地合并不包含推送、PR 或部署。

## 四十四、2026-08-27 本地 main 汇总

- 本地 `main` 已依次汇总缓存的 `origin/main@d30fe15`、完整指南与个人中心修复分支 `feat/participate-webview@a790e5a`，以及首页协作者/公开站点统计分支 `feat/home-collaborators@b858a37`。
- 首页现展示五位协作者，并以匿名公开的 `visit-api` 统计呈现安全运行时长与累计访问量；生产 `GET /visit-api/stats` 只读检查返回 `ok=true`，当前未返回 `startedAt`，客户端按已核验启用时间兼容展示。
- 旧备份分支和已被主线等价吸收或替代的历史功能分支未重复合并，避免重复提交和恢复废弃实现；未跟踪的 `NKU-study-resources/` 继续保留在提交范围外。
- GitHub 抓取在普通连接、授权连接和 HTTP/1.1 重试中分别因 443 不可达或连接重置失败；因此本轮只可确认合并了 2026-08-25 已缓存的远端引用，不能断言 2026-08-27 远端没有更新。
- 自动化 `PASS`：完整 `npm test` 各阶段合计 166/166；小程序静态门禁 17 页面/5 Tab；23 个 WXML 文件零错误；只读生产 `/api/v1/home` 预检与 `/visit-api/stats` 检查均通过。
- 微信开发者工具、真机、大字体验、体验版、正式生产 AI 联调、远端推送与 PR 本轮未执行。

## 四十五、2026-08-25 学习指南针生产回交与客户端正式接线

后端负责人通过`LEARNING_COMPASS_PRODUCTION_HANDOFF.md`回交生产事实：A批普通指南与B批AI接口均已部署；AI真实调用仍等待管理页配置DashScope Key。该回交修正第十三节“正式生产契约尚未完成”的旧状态。

### 已由客户端独立只读验证

- 生产`GET /guides`返回18篇，五分类数量为3/3/4/5/3。
- 转专业指南包含29个学院variant；抽查两个学院正文哈希不同。
- 生产`GET /search-index`含18个顶层指南项，转专业恰好一次。
- 抽查R2 PDF与DOCX来源HEAD均返回200，Content-Type分别正确。
- AI无Token请求返回401 `AUTH_REQUIRED`，未触发模型调用。

### 客户端本轮完成

- production与reference均通过feature-local adapter调用正式`POST /guide-assistant/answers`；请求要求统一Bearer Token和30秒超时。
- `profile.admission_year`由本机字符串规范化为后端契约要求的四位整数；history保持最多9个已完成轮次。
- 指南首页、AI页面、发送、新话题、编辑重问和重新生成已移除production建设中门禁。
- 正式回答引用继续只接受R2白名单；401登录恢复不静默重发原问题。
- 自动化最终结果：`npm.cmd test` 135/135通过，静态检查17页面/5 Tab通过，生产`/home`发布预检通过，秘密模式扫描0命中。

### 仍需外部权限完成

- [ ] 后端管理页安全配置DashScope Key，并明确选择`qwen3.7-plus`。
- [ ] 后端“测试连接”通过并完成30题真实模型评测。
- [ ] 微信公众平台确认request与downloadFile合法域名。
- [ ] 微信开发者工具、真机、大字体、体验版和生产登录问答验收。
- [x] 本轮客户端修改已整理为第二次提交并推送当前功能分支。
- [ ] PR创建、非作者审核、合并与正式发版。
- [ ] `教通字〔2026〕18号`原件后续补入；不阻塞首期功能上线，但阻止宣称材料零缺口。

## 四十六、2026-08-26 学习指南针客户端质量闭环

- 本轮仅核对并完善客户端 Markdown、AI `responseBlocks`、指南正文结构化渲染、章节导航、内联反馈和五分类展示；未更改 API 契约、生产配置或后端状态。
- AI 正常回答、业务拒答、历史恢复/选择、重新生成、编辑重问、新话题、删除会话和传输失败均不会复用旧 `responseBlocks`；回答、拒答和历史答案都通过结构化块渲染。
- 指南及学院 variant 正文保持原始 `body` 兼容字段，同时由 `blocks`、`previewBlocks`、`visibleBlocks` 控制渲染；章节锚点稳定唯一，切换、展开和 variant 更新会重新测量。
- 同页反馈仅调用现有 `feedback-api/submit`，只提交 `title`、`content`、`type`、`resourceRef`；内容附带指南、当前章节与可用来源上下文，不离开当前页。
- 自动化证据：新增 Markdown、AI blocks、章节/导航、反馈与图标布局回归；`npm.cmd test`、`npm.cmd run check:miniprogram` 和 `node scripts/release-preflight.js` 均通过。人工微信验收按本轮范围未执行。
- 30题生产评测候选继续保持未批准、未读取、未运行，且本轮没有生产 AI 调用或 Token 读取。`project.config.json` 是既有用户改动，未触碰；其既有尾随空白仍使全局 `git diff --check` 失败。

### 2026-08-26 补充：反馈弹窗与回答评价图标

- 指南详情的“反馈本指南问题”改为固定遮罩居中弹窗；点击遮罩或关闭按钮可关闭，弹窗内容区不会误触关闭，仍复用既有反馈接口与原有提交状态。
- AI 回答的点赞、点踩由 CSS 手绘形状替换为本地 SVG 资源，保留未选中和选中两种状态，避免不同渲染环境下图形变形。
- 自动化证据：`node --test test/guide-pages.test.js` 22/22、`npm.cmd test` 141/141、`npm.cmd run check:miniprogram` 和 `node scripts/release-preflight.js` 均通过。
- 未运行微信开发者工具、真机与大字体人工验收；未调用生产 AI、未读取 Token。`project.config.json` 与三份 30 题候选文件继续排除在本轮提交之外。

### 2026-08-27 独立评价 Tab 课程/教师模糊搜索

- 已完成独立“评价”Tab 的公开评价分组本地课程名/教师名搜索；结果仍是一张“课程＋教师”分组卡，并只用稳定 `group_key` 编码进入原有评价详情。
- 复用 `search-utils` 的 NFKC、80 字上限、token 与散字匹配；评价页小型纯函数 adapter 先逐字段确定候选，再用 Fuse 作确定性稳定排序。通用高亮/HTML 转义已抽至 `utils/search-highlight`，主搜索页继续通过原有 presentation 导出使用，回归测试保持通过。
- 修改范围仅限评价 Tab 搜索、共享高亮 owner、专项测试与测试脚本；课程统计改为按 `course_id` 去重，无 id 时以安全归一化课程名后备，评价总数仍汇总当前分组。
- 自动化证据：专项评价搜索测试、`test:search-guide`、`test:pages`、`check:miniprogram` 与完整 `npm test` 均已在隔离工作树执行；微信开发者工具、真机、体验版未运行。
- 未修改公开 API、生产数据或部署状态；未调用 `/search-index`，未改服务端、评价详情、提交或审核逻辑。
- 验收收尾：输入框保留用户原始（最多 80 字）内容，归一化查询仅作为内部状态；评价详情导航严格只接受并编码 API 的 `group_key`。`project.config.json` 为人工验收期间的既有开发者工具改动，已保留并排除在本任务范围外。

## 四十七、2026-08-28 主线同步与 README 视觉完善

- 已成功抓取并合并 `origin/main@4715765` 到本地 `main`；远端的生产指南、正式 AI 客户端接线、指南内容呈现、评价 Tab 搜索和学生指南 PDF 均已进入主线，合并提交为 `d3e235a`。
- 冲突以远端正式学习指南针实现为主体，同时保留首页匿名站点统计、个人中心网页密码状态、反馈入口和账号注销后的本机会话清理；未跟踪的 `NKU-study-resources/` 未进入提交范围。
- README 已按当前正式契约重写，新增项目定位、功能地图、学习指南针状态、客户端架构、快速开始、质量门禁、安全边界、协作说明和发布边界。
- `D:/NKU platform/NKU image` 的 6 张实际小程序截图已生成 `720×1558` WebP 展示副本并清除 EXIF；原图未修改，仓库展示副本总计约 285 KB。
- 自动化 `PASS`：契约 14/14、页面 24/24、搜索与指南 62/62、内容 16/16、学习指南针 46/46；23 个 WXML 零错误，静态门禁为 17 页面/5 Tab。
- 本轮未运行微信开发者工具、真机、大字体、体验版或生产 AI 真实问答；这些人工与外部权限检查仍以验收交接文档为准。

## 四十八、2026-09-07 评价功能主线同步

- 同步基线更新为 `origin/main@184ac71`，纳入 PR #42～#45：全课程评价投稿与管理员回复、写评价登录门禁与反馈页改版、北京时间日期格式、写评价课程选择器五项增强。
- 本地原有评价投稿改动先通过 23 项相关测试并提交，再以线性变基重放到最新主线；冲突处理中保留远端完整页面实现，只保留远端尚未覆盖的统一 API adapter 契约修复。
- `POST /reviews` 现在会完整透传 `course_id`、`catalog_course_id` 和 `course_title` 三种课程标识，使正式课程、目录课程和历史评价组的页面提交都能到达生产 API；对应契约已同步到 `docs/API.md`。
- 远端新增的课程选择器、反馈日期和反馈筛选测试已接入标准 `npm test`，避免测试文件存在但默认门禁不执行。
- 自动化 `PASS`：完整 `npm test` 共 171 项通过，静态门禁为 17 页面/5 Tab；23 个 WXML 文件零错误，`git diff --check` 无新增空白问题。
- 未跟踪的 `NKU-study-resources/` 继续排除在提交范围外；本轮未运行微信开发者工具、真机、体验版或生产写入。


## 2026-11-17 生存手册与网站指南

用户授权导入飞书生存手册，并在网站侧栏增加学习指南针。网站与后端已发布20261117-handbook：原18篇指南加15篇手册（总览+14栏目），正文6张图片保留。客户端catalog.js识别student_experience并归入学长焚决，详情来源说明区分学生经验。31项相关测试通过。客户端未上传/发布，线上旧客户端的标签文案需等此修改发布后更新；正文和API已可读取。

网站沿用生产紫色动态主题与原校徽（未以本地过期Layout/CSS覆盖），公网页面/API/图片200。后台附件归档仍在进行，原始资料在 E:/大学事情/南开生存手册；一篇引用文档无法读取，记录在_sync对应清单（实际目录为_同步记录）。

### 2026-11-17 补充：小程序内阅读与图片

- 用户要求同步修改小程序内容。指南首页的生存手册按钮已改为进入本地目录页，沿用网站生产 API；15 篇手册可独立筛选、搜索和打开。保留四个展示主题、紫色外观、`/assets/brand.png` 校徽，以及 C++ 飞书友链。
- `catalog.js` / `catalog-page.js` 持有手册筛选，学生经验与学校指南分别标记；`guides` 页面提供入口，`guide-detail` 保留完整正文、作者与来源。Markdown 解析器仅为学生手册开启图片块，6 张正文原图原位显示、点击放大、长按菜单和失败重试；正文链接与飞书来源可复制。原文入口说明已同步更新。
- 原生阅读页限制章节导航高度，并固定顶部导航，修正空白区域与滚动时内容覆盖状态栏的问题。未改主题色或替换品牌资源。
- `PASS`：`node --test test/guide-pages.test.js test/guide-catalog.test.js test/markdown.test.js test/home-carousel.test.js`，50/50；`npm run check:miniprogram`，30 页面 / 5 Tab，源码包体在 2 MiB 预算内。本次范围 `git diff --check` 通过；全仓检查仍有其他任务既有的 `test/guide-assistant.test.js` 尾随空白，未改动。
- `PASS`：`artifacts/handbook-20261117/verify-public-content.cjs` 只读核对真实生产 API，15 篇正文保留、6 张图均 HTTP 200，最大单页 data 为 298892 字节；证据保存在同目录 `public-content-check.json`。
- `PASS`：微信开发者工具 2.02.2608080 已登录并打开本仓库，实测指南首页 → 生存手册（15 项）→ 搜索“专业分流” → 正文与原图 → 点击进入全屏图片预览；截图在 `artifacts/handbook-20261117/`。错误关键词日志查询无匹配。首次跨页面等待遇到旧页面栈超时，重新读取当前页后确认目录与数据正常。
- `SKIP`：手机真机、体验版上传和正式发布未执行，本次交付为本地客户端修改与开发者工具预览。最短验收路径：指南 → 生存手册 → 搜索“专业分流” → 点图查看原图；手机旧安装包需后续上传审核发布才会获得新入口与图片渲染代码。

### 2026-11-17 补充：飞书原始结构与 mp-html

- 用户指出 Markdown 转换后的排版仍不理想，要求查找 GitHub 小程序适配器。已固定采用 `jin-yufeng/mp-html` v2.5.2 原生微信组件，保留 MIT 与上游运行时代码，来源记录于 `docs/MP_HTML_SOURCE.md`。
- 网站离线编译器 `scripts/compile-feishu-handbook.py` 将归档 DocxXML 直接编译成白名单 HTML。15 篇手册保留 6 张原图、159 个原附件入口和 148 个标题锚点，支持行内加粗/链接、嵌套列表、引用提示及表格结构；未知结构或缺失图片映射时报错，用户 ID 与私有联系方式不进入公共 HTML。原 Markdown 保留兼容旧客户端与网站。
- 生产详情接口已增加 `feishu-html-v1` / `body_html` / `body_outline`，契约已同步两仓库 `docs/API.md`。现有 18 篇学校指南、29 个学院变体与 AI 检索内容保留。首次部署因服务文件属主变化导致读取失败，回滚后修复属主并更新部署脚本，第二次部署及公网核验成功，备份仍在服务器；当前服务 active。
- 小程序 `features/learning-compass/api.js` 保留富文本字段；`guide-detail` 使用 mp-html 连续排版、原生目录选择与锚点定位，已收录手册链接直接进入详情，外链/附件复制飞书原文入口；紫色主题与原校徽保留。详情页面迁入同路径分包，主包 1952.2 KiB、详情分包 101.9 KiB，实际上传包体仍以微信工具为准。
- `PASS`：4 项 Python 编译回归、8 项后端指南测试、65 项小程序指南/契约/主题相关测试；静态检查 30 页面 / 5 Tab / 1 分包通过。只读公网核验 15 篇富文本、6 图 HTTP 200，最大客户端页面 data 为 156665 字节，证据在 `artifacts/handbook-20261117/public-content-check.json`。
- `PASS`：微信开发者工具中显示连续图文、紫色标题和嵌套列表，实际点击原生目录“科研”后正确跳转；正文原图可见。截图见 `richtext-detail.jpg`、`richtext-outline.jpg`、`richtext-image.jpg`。本次图片全屏预览最终状态与深色截图未可靠取证，不将其标为通过；组件默认图片预览已启用，主题自动化回归通过。跨页立即调用自动化工具偶发超时，重新读取已加载页面后可继续。
- `SKIP`：手机真机、体验版上传与微信正式发布。最短验收：指南 → 生存手册 → 专业分流 → 本文目录选择科研；上滑查看原图并点击放大。本轮主对话已结束开发者工具操作。
- 用户另行要求处理“C++ 笔记”，已创建独立对话 `01a1e9db-50bd-7013-9d8d-92b370b32643`，交接原文地址与上述组件方案；C++ 内容本身不在本轮已完成手册范围内。

### 2026-11-17 C++ 笔记独立候选（未发布）

- 已按完整飞书 DocxXML 修订 22113 编译 63 章，保留 458 个代码块、166 张原图、95 个嵌入表格、592 个有效标题锚点、7 处公式、作者署名与22个附件原文入口。两处空白一级标题并入相邻章，另4处空白二级标题不进入目录。
- 网站独立文件为 scripts/compile-feishu-cpp.py、fetch-cpp-assets.py、merge-cpp-notes.mjs、content/cpp-notes.json；候选 artifacts/cpp-notes/candidate-snapshot.json 共96项。没有改原手册快照或后台。网站 docs/CPP_NOTES_IMPORT.md 持有复现与发布条件。
- 客户端原 C++ 入口增加按章目录，通过现有 GET /guides 和 GET /guides/:id 接口读取；ID 为 cpp-notes-NNN。生产尚未加入数据时明确显示“章节尚未上线”，保留原文出口。目录类型独立为 C++，不混入手册筛选。
- PASS：Python 完整性2项、网站契约1项、客户端相关37项、静态检查；63章通过原生 mp-html 解析器，最大节点数据约400KB。实际 HTML 排版预览在网站 artifacts/cpp-notes/preview-images.png、preview-code.png；这是本地浏览器证据，不是微信模拟器或真机。
- 协作保留：没有修改 guide-detail、reader-style、mp-html，没有使用开发者工具。共用详情页的“生存手册”固定标题仍需在主会话释放文件后改为按内容显示 C++ 笔记；之后验收章节跳转、代码/表格横滚、图片、深色与真机。
- 未发布、未提交/推送、未上传微信。下一步由网站 owner 以最新快照重新合并并发布166张图片及候选，再完成客户端共享标题收尾和微信验收；所需条件是授权发布窗口与服务器连接，不在文档中保存凭据。

### 2026-11-17 C++ 微信模拟器装载补充

- 用户要求装载到微信后，已在开发者工具 2.02.2608080 重新编译并装载63章目录、166张原图；点击目录进入真实 guide-detail/mp-html 页面，代码、嵌入表格、原图实际渲染。当前停在“数制转换与数据存储”的代码/表格位置。
- 详情页增加 isCppNotes 并按内容显示“C++ 笔记”导航标题；新增回归验证。此次页面与 C++ 专项31/31通过，先前目录联合回归38/38通过。
- 本次为当前模拟器会话的本地候选注入，不是生产 API 验收。合法域名校验保持开启；原图通过小程序文件系统缓存读取，只有指南列表/C++详情在当前会话使用预览数据。没有修改API profile、生产服务、mp-html或上传微信。重新编译会恢复线上数据；需要再次装载时运行 artifacts/cpp-notes/load-preview.cjs（自动化端口19421）。
- 证据：artifacts/cpp-notes/wechat-directory.png、wechat-code.png。原生图片预览、深色和手机真机未在本轮验收；网站候选仍未发布。前文共享标题待收尾与未操作开发者工具的边界由本条更新。

### 2026-11-18 双仓源码同步

- 小程序共用指南详情页按指南 ID 识别 C++ 笔记并显示对应导航标题；新增回归在本轮复跑 29/29 通过。此前模拟器候选装载的证据和边界见上节。
- 本次将该修复和状态记录提交到小程序 `main`；网站仓库同步指南内容源、网站指南页、AI 服务修复及 C++ 章节候选。C++ 章节仍须由网站维护方按发布流程部署，Git 提交不代表生产接口已有 63 章，也不代表微信上传或真机通过。

### 2026-11-18 修复 C++ 本地预览随编译丢失

- 用户截图显示入口已更新但目录提示未上线。根因：旧方案仅注入当前逻辑层内存，编译后消失；另有 D:/ 与 D:\ 项目路径形成不同开发者工具项目标识的问题。此次按用户实际 D:\NKU platform\NKU-study-wxapp 窗口装载。
- 新增 cpp-preview.js：仅 develop + devtools + 显式本地开关启用；目录和按章JSON保存到模拟器 USER_DATA_PATH，原图沿用166张缓存。C++目录和固定ID详情读取本地缓存，普通指南列表、学校指南和其他网络请求保持生产链路，不再替换 wx.request。客户端目录明确标记本地预览未上线。
- 装载器 artifacts/cpp-notes/load-preview.cjs 已改为持久缓存安装。关闭预览可在开发者工具执行 wx.removeStorageSync('nkustudy_cpp_preview_v1') 后重编译；清除全部模拟器缓存后需要重新装载。正式版/体验版/手机端忽略此缓存，生产仍需网站部署。
- PASS：38项目录/页面/API回归，1项缓存跨模块加载及环境隔离回归；主包1957.8KiB，未超过2048KiB。真实Ctrl+R重新编译后，未再次装载即读取63章，oldInjection=false；点第4章后正文与代码正常。证据 artifacts/cpp-notes/persistent-after-recompile.png、persistent-code.png。当前仅一个匹配项目窗口。
- 未修改生产服务、未上传微信、未提交或暂存本轮改动；保留原有暂存与其他会话改动。

### 2026-11-18 本地预览源码交付

- 持久预览模块、目录与详情接线、入口提示、API 状态说明及测试随本次 Git 同步交付。`npm test` 426/426 通过，静态检查 30 页面、5 Tab、1 分包，主包源码 1957.8 KiB / 2048 KiB。
- 本地预览仅在开发者工具的 develop 环境显式开启；网站 C++ 章节仍是独立候选。上述交付不代表小程序体验版、正式版或网站生产内容已更新。

### 2026-11-18 手机目录为空核验

- 用户真机截图显示 C++ 入口的“章节尚未上线”，尚未进入章节正文；不能据此认定图片或排版故障。公开 GET /api/v1/guides?page=1&page_size=100 实测 total=33、cpp-notes 章节=0，data_updated_at=2026-11-17T21:26:46+08:00。开发者工具的63章来自上述本地缓存，与手机生产数据不同。
- 基于当前网站本地快照重新生成 artifacts/cpp-notes/phone-publish-candidate.json：原33篇加63章共96篇，166张原图在库。网站 test/cpp-notes.test.mjs 1/1通过，验证原指南与AI检索保持不变、C++富文本详情完整。
- 尚未登录服务器或发布。下一步需获明确网站发布授权，核对服务器最新快照后合并C++、部署原图与内容，并检查公网目录/详情/图片及真机。此次未调整小程序包体；用户另图的质量检查不能解释生产目录缺少数据。

### 2026-11-18 C++生产发布与手机验收完成

- 用户明确授权后，读取生产最新33篇快照、备份并合并63章，线上现为96篇。部署166张原图及内容源，使用实际生产DTO验证原指南和AI检索不变；未替换线上服务代码。原子替换快照并重启接口服务后active、health正常，备份保留。
- PASS：公网63章HTML及目录逐项一致，166张图片HTTP 200且SHA-256与原图一致。网站证据 artifacts/cpp-notes/production-checks-20261118.json，部署回执 artifacts/cpp-notes/phone-deployment.md。
- 已移除当前开发者工具 nkustudy_cpp_preview_v1 开关，直接读生产接口：目录63章、localCppPreview=false、chapterError为空；正文、表格和原图实际显示。截图 artifacts/cpp-notes/production-directory-20261118.png、production-chapter-20261118.png、production-image-20261118.png。
- 用户随后确认“没问题了，手机上也是对的”，本次手机目录/阅读问题已验收。未上传微信、未提交/推送Git。包体质量优化不属于此次故障根因，本轮未改动。后续网站重新生成快照必须保留C++合并步骤，避免回退到本地33篇基线。
