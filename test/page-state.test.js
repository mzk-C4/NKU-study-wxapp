const test = require('node:test')
const assert = require('node:assert/strict')
const { createRequestGeneration } = require('../miniprogram/utils/request-generation')
const { parseMarkdown } = require('../miniprogram/utils/markdown')

test('website entry only copies the fixed homepage URL and handles copy failures', t => {
  const previousPage = global.Page
  const previousWx = global.wx
  t.after(() => { global.Page = previousPage; global.wx = previousWx })
  let page
  let clipboard
  let copies = 0
  global.Page = definition => { page = definition }
  global.wx = {
    setClipboardData(options) { copies++; clipboard = options },
    request() { assert.fail('website entry must not request donation data') },
    requestPayment() { assert.fail('website entry must never launch payment') }
  }
  const modulePath = require.resolve('../miniprogram/pages/donate/index')
  delete require.cache[modulePath]
  require(modulePath)
  page.setData = patch => Object.assign(page.data, patch)
  page.onShow()
  page.onLoad() // Global theme lifecycle must not introduce a business request.
  assert.equal(page.data.themeDark, false)
  assert.equal(page.pay, undefined)
  assert.equal(page.confirmDonate, undefined)
  page.copyWebsite()
  page.copyWebsite()
  assert.equal(copies, 1)
  assert.equal(clipboard.data, 'https://nkustudy.top/')
  clipboard.success()
  clipboard.complete()
  assert.equal(page.data.copied, true)
  assert.equal(page.data.copying, false)
  page.copyWebsite()
  clipboard.fail()
  clipboard.complete()
  assert.equal(page.data.copied, false)
  assert.match(page.data.copyError, /复制失败/)
})

test('profile retains a neutral website entry with no in-app donation UI or payment calls', () => {
  const fs = require('node:fs')
  const path = require('node:path')
  const read = file => fs.readFileSync(path.join(__dirname, '../miniprogram', file), 'utf8')
  const profile = read('pages/profile/index.wxml')
  assert.match(profile, /bindtap="openWebsite"/)
  assert.match(profile, /访问 NKUStudy 网站/)
  assert.doesNotMatch(profile, /捐助|赞助|打赏|openDonate/)
  const page = read('pages/donate/index.wxml')
  assert.match(page, /复制网站链接/)
  assert.doesNotMatch(page, /捐助|捐赠|赞助|打赏|金额|<web-view|bindtap="pay"/)
  assert.doesNotMatch(read('pages/donate/index.js'), /requestPayment|getDonate|createDonateOrder/)
  assert.doesNotMatch(read('services/public-api.js'), /createDonateOrder|getDonate|\/donate\/pay/)
  assert.equal(JSON.parse(read('pages/donate/index.json')).navigationBarTitleText, 'NKUStudy 网站')
  const config = JSON.parse(read('app.json'))
  assert.ok(config.pages.includes('pages/donate/index'))
})

test('course overview opens both forms of handbook links in-app and still copies other links', async t => {
  const oldPage = global.Page
  const oldWx = global.wx
  const routes = []
  const copied = []
  let history
  let overview
  global.Page = definition => { overview = definition }
  global.wx = {
    navigateTo: options => routes.push(options.url),
    setClipboardData: options => copied.push(options.data),
    getStorageSync: () => undefined,
    setStorageSync: (key, value) => { if (key === 'browse_history') history = value },
    setNavigationBarTitle: () => {}
  }
  const modulePath = require.resolve('../miniprogram/pages/course-overview/index')
  t.after(() => {
    global.Page = oldPage
    global.wx = oldWx
    delete require.cache[modulePath]
  })
  delete require.cache[modulePath]
  require(modulePath)
  const handbook = 'handbook-nekywqk5giak28k8cwpcoqkanjb'
  const feishu = 'https://nankai.feishu.cn/wiki/NekYwQK5GiAk28k8cwPcoQKanJb'
  const lookalike = `https://nkustudy.top.example/guides/${handbook}/`
  const tap = href => overview.openDescriptionLink({ currentTarget: { dataset: { href } } })
  tap(`https://nkustudy.top/guides/${handbook}/`)
  tap(`https://nkustudy.top/guides/${handbook}#fs-heading-3`)
  // Match the public descriptions of the three separately indexed courses.
  const softwareHandbook = 'handbook-pu3wwic5bizpgpkzi9hctkutnge'
  const aiHandbook = 'handbook-ftn9wyjgfi07wzk18qccmw99nje'
  const github = 'https://github.com/Asever611/NKU-SE-Passport/tree/main/2_1_离散数学_陈锐'
  const otherFeishu = 'https://nankai.feishu.cn/wiki/Vh4kwkuuuiAcNokoH6ycATtknBg'
  const description = [
    `[NKU-SE-Passport 课程资料](${github})`,
    `[学习指南针 · 软件学院篇「离散数学」](https://nkustudy.top/guides/${softwareHandbook}/)`,
    `[学习指南针 · 计密网生存手册](https://nkustudy.top/guides/${handbook}/) · [飞书原文](${feishu})`,
    `[学习指南针 · 人工智能学院生存手册](https://nkustudy.top/guides/${aiHandbook}/)`,
    `[飞书原文](https://nankai.feishu.cn/wiki/FTn9wyjGfi07WZk18qccMw99nje?from=course#section)`,
    `[飞书原文](${otherFeishu})`
  ].join('\n\n')
  const { publicApi } = require('../miniprogram/services/public-api')
  const course = { id: 'course', name: '测试课程', description, contributors: ['markdown'] }
  t.mock.method(publicApi, 'getCourse', async () => course)
  overview.data.id = course.id
  overview.setData = patch => Object.assign(overview.data, patch)
  await overview.loadCourse()
  assert.equal(overview.data.error, '')
  assert.equal(overview.data.course.description, description)
  assert.deepEqual(overview.data.course.contributors, ['markdown'])
  assert.equal(history[0].contributors, undefined)
  assert.deepEqual(overview.data.courseSources.map(source => source.platform),
    ['GitHub', '飞书手册', '飞书手册', '飞书手册', '飞书手册', '飞书文档'])
  assert.equal(overview.data.courseSources[0].detail, 'Asever611/NKU-SE-Passport')
  assert.equal(overview.data.courseSources[1].detail, '手册整理：崔迪及各篇署名贡献者')
  assert.equal(overview.data.courseSources.some(source => source.href === feishu), false)
  assert.equal(overview.data.courseSources.at(-1).action, '复制链接')
  const runs = overview.data.descriptionBlocks.flatMap(block => block.runs).filter(run => run.kind === 'link')
  assert.equal(runs.length, 7)
  assert.deepEqual(runs.map(run => run.href), parseMarkdown(description).flatMap(block => block.runs)
    .filter(run => run.kind === 'link').map(run => run.href))
  assert.equal(runs[3].text, '手册原文（小程序内）')
  assert.equal(runs[5].text, '手册原文（小程序内）')
  assert.equal(runs[6].text, '飞书原文')
  for (const { href } of runs) tap(href)
  const lookalikeFeishu = feishu.replace('feishu.cn', 'feishu.cn.example')
  const wrongCaseToken = feishu.replace('NekYw', 'nekyw')
  const docx = feishu.replace('/wiki/', '/docx/')
  tap(lookalike)
  tap(lookalikeFeishu)
  tap(wrongCaseToken)
  tap(docx)
  tap('javascript:alert(1)')
  assert.deepEqual(routes, [handbook, handbook, softwareHandbook, handbook, handbook, aiHandbook, aiHandbook]
    .map(id => `/pages/guide-detail/index?id=${id}`))
  assert.deepEqual(copied, [github, otherFeishu, lookalike, lookalikeFeishu, wrongCaseToken, docx])
})

test('course credit sources deduplicate citations and reject spoofed site names', () => {
  const { collectCourseSources } = require('../miniprogram/pages/course-overview/credits')
  const sources = collectCourseSources(parseMarkdown([
    '[误导链接](https://github.com.example/owner/repo)',
    '[误导链接](https://nankai.feishu.cn@example.org/wiki/abc)',
    '[普通参考](https://example.org/)',
    '| 类别 | 来源 |',
    '| --- | --- |',
    '| 作业 | [飞书作业](https://nankai.feishu.cn/docx/example) |',
    '',
    '[飞书作业重复](https://nankai.feishu.cn/docx/example)'
  ].join('\n')))
  assert.deepEqual(sources.map(({ platform, title }) => [platform, title]), [['飞书文档', '飞书作业']])
  assert.deepEqual(collectCourseSources(parseMarkdown('没有明确引用')), [])
})

test('only the latest request token may update a page', () => {
  const requests = createRequestGeneration()
  const firstQuery = requests.begin({ newQuery: true })
  const firstPage = requests.begin()
  assert.equal(requests.isLatest(firstQuery), false)
  assert.equal(requests.isLatest(firstPage), true)

  const nextQuery = requests.begin({ newQuery: true })
  assert.equal(requests.isLatest(firstPage), false)
  assert.equal(requests.isLatest(nextQuery), true)
})

test('write-review load failure has an in-page retry that can recover', async () => {
  const originalPage = global.Page
  global.Page = () => {}
  const previousWx = global.wx
  global.wx = {
    showModal: () => {}, switchTab: () => {},
    getStorageSync: () => ({ token: 'testtokenabcdef123456', expires_at: Date.now() + 86400000, user: { id: 1 } })
  }
  const modulePath = require.resolve('../miniprogram/pages/write-review/index.js')
  delete require.cache[modulePath]
  const { createWriteReviewPage } = require(modulePath)
  global.Page = originalPage

  let attempts = 0
  const api = {
    async getCourse() {
      attempts += 1
      if (attempts === 1) throw new Error('服务暂时不可用')
      return { id: 'course-1', teachers: ['刘明铭', '杨东宝'], teacher_groups: [{ teacher_name: '刘明铭', review_count: 2 }] }
    },
    async getCourseReviewGroups() { return [] },
    async submitReview() {}
  }
  const page = createWriteReviewPage(api)
  page.data = { ...page.data, courseId: 'course-1' }
  page.setData = patch => Object.assign(page.data, patch)

  await page.prepare()
  assert.equal(page.data.loading, false)
  assert.equal(page.data.error, '服务暂时不可用')

  await page.prepare()
  assert.equal(page.data.loading, false)
  assert.equal(page.data.error, '')
  assert.equal(page.data.course.id, 'course-1')
  assert.deepEqual(page.data.teacherOptions, ['刘明铭', '杨东宝'])
  delete global.wx
  if (previousWx !== undefined) global.wx = previousWx
})

test('profile restores a valid session and renders server favorites and review states', async () => {
  const originalPage = global.Page
  global.Page = () => {}
  const modulePath = require.resolve('../miniprogram/pages/profile/index.js')
  delete require.cache[modulePath]
  const { createProfilePage } = require(modulePath)
  global.Page = originalPage

  const originalWx = global.wx
  global.wx = { getStorageSync(key) { return key === 'browse_history' ? [{ id: 'history-1' }] : null } }
  let updatedUser = null
  const sessionStore = {
    readSession() { return { token: 'token', user: { id: 7, nickname: '' } } },
    updateUser(user) { updatedUser = user },
    clearSession() {}
  }
  const api = {
    async getMe() { return { id: 7, nickname: '小紫', has_web_password: true } },
    async getFavorites() { return { items: [{ course_id: 'course-1', name: '概率论' }], total: 1 } },
    async getMyReviews() { return { items: [{ id: 'review-1', course_title: '概率论', teacher_name: '张老师', rating: 5, body: '讲解清晰', status: 'pending' }], total: 1 } }
  }
  const page = createProfilePage(api, sessionStore)
  page.data = { ...page.data }
  page.setData = patch => Object.assign(page.data, patch)

  await page.refresh()
  assert.deepEqual(updatedUser, { id: 7, nickname: '小紫', has_web_password: true })
  assert.equal(page.data.isLoggedIn, true)
  assert.equal(page.data.userInitial, '小')
  assert.equal(page.data.favoriteTotal, 1)
  assert.equal(page.data.reviews[0].status_label, '审核中')
  assert.deepEqual(page.data.history, [{ id: 'history-1' }])
  global.wx = originalWx
})

test('profile clears a rejected session without leaving stale personal data', async () => {
  const originalPage = global.Page
  global.Page = () => {}
  const modulePath = require.resolve('../miniprogram/pages/profile/index.js')
  delete require.cache[modulePath]
  const { createProfilePage } = require(modulePath)
  global.Page = originalPage

  const originalWx = global.wx
  global.wx = { getStorageSync() { return [] } }
  let cleared = false
  const sessionStore = {
    readSession() { return { token: 'token', user: { id: 7, nickname: '旧昵称' } } },
    updateUser() {},
    clearSession() { cleared = true }
  }
  const authError = Object.assign(new Error('请先登录'), { statusCode: 401, code: 'AUTH_REQUIRED' })
  const api = {
    async getMe() { throw authError },
    async getFavorites() { throw authError },
    async getMyReviews() { throw authError }
  }
  const page = createProfilePage(api, sessionStore)
  page.data = { ...page.data, favorites: [{ course_id: 'stale' }], reviews: [{ id: 'stale' }] }
  page.setData = patch => Object.assign(page.data, patch)

  await page.refresh()
  assert.equal(cleared, true)
  assert.equal(page.data.isLoggedIn, false)
  assert.deepEqual(page.data.favorites, [])
  assert.deepEqual(page.data.reviews, [])
  global.wx = originalWx
})

test('resource submission uses the website while feedback stays native', () => {
  const fs = require('node:fs')
  const path = require('node:path')
  const root = path.join(__dirname, '..')
  const app = JSON.parse(fs.readFileSync(path.join(root, 'miniprogram/app.json'), 'utf8'))
  const profile = fs.readFileSync(path.join(root, 'miniprogram/pages/profile/index.js'), 'utf8')
  const participate = fs.readFileSync(path.join(root, 'miniprogram/pages/participate-web/index.js'), 'utf8')
  const feedback = fs.readFileSync(path.join(root, 'miniprogram/pages/feedback/index.wxml'), 'utf8')
  const project = JSON.parse(fs.readFileSync(path.join(root, 'project.config.json'), 'utf8'))

  assert.equal(app.pages.includes('pages/submit-resource/index'), false)
  assert.equal(app.pages.includes('pages/participate-web/index'), true)
  assert.equal(app.pages.includes('pages/feedback/index'), true)
  // 原生投稿页已删除（2026-12-06 负责人决定）：资料投稿只走网站参与页，打包配置里不再需要排除项。
  assert.equal(fs.existsSync(path.join(root, 'miniprogram/pages/submit-resource')), false)
  assert.equal(fs.existsSync(path.join(root, 'miniprogram/pages/submission-status')), false)
  assert.deepEqual(project.packOptions.ignore, [])
  assert.match(profile, /wx\.navigateTo\(\{ url: '\/pages\/participate-web\/index' \}\)/)
  assert.match(profile, /openFeedback\(\) \{ wx\.navigateTo\(\{ url: '\/pages\/feedback\/index' \}\)/)
  assert.match(participate, /https:\/\/nkustudy\.top\/participate\//)
  assert.match(feedback, /bindtap="submit">提交反馈/)
  assert.doesNotMatch(feedback, /web-view/)
})

test('profile footer shows the packaged version and prefers the current release version on each visit', t => {
  const fs = require('node:fs')
  const path = require('node:path')
  const previousWx = global.wx
  const previousPage = global.Page
  global.Page = () => {}
  t.after(() => { global.wx = previousWx; global.Page = previousPage })
  const { createProfilePage } = require('../miniprogram/pages/profile/index')
  const page = createProfilePage({}, { readSession: () => null })
  page.setData = patch => Object.assign(page.data, patch)
  global.wx = {
    getStorageSync: () => undefined,
    request() { assert.fail('version display must not make a network request') }
  }
  assert.equal(page.data.miniProgramVersion, '2.4.6')
  for (const [refresh, expected] of [
    [() => ({ miniProgram: { envVersion: 'release', version: '9.9.9' } }), '9.9.9'],
    [() => ({ miniProgram: { envVersion: 'trial' } }), '2.4.6'],
    [() => ({ miniProgram: { envVersion: 'develop' } }), '2.4.6'],
    [() => ({ miniProgram: { envVersion: 'release', version: ' ' } }), '2.4.6'],
    [() => { throw new Error('unsupported') }, '2.4.6'],
    [undefined, '2.4.6']
  ]) {
    global.wx.getAccountInfoSync = refresh
    page.onShow()
    assert.equal(page.data.miniProgramVersion, expected)
    assert.equal(page.data.isLoggedIn, false)
  }
  const template = fs.readFileSync(path.join(__dirname, '../miniprogram/pages/profile/index.wxml'), 'utf8')
  assert.match(template, /<view class="profile-version">小程序版本 \{\{miniProgramVersion\}\}<\/view>/)
})

test('profile login action owns a full-width native button layout', () => {
  const fs = require('node:fs')
  const path = require('node:path')
  const root = path.join(__dirname, '..')
  const markup = fs.readFileSync(path.join(root, 'miniprogram/pages/profile/index.wxml'), 'utf8')
  const styles = fs.readFileSync(path.join(root, 'miniprogram/pages/profile/index.wxss'), 'utf8')

  assert.match(markup, /class="login-button"[^>]*>微信登录<\/button>/)
  assert.match(styles, /\.login-button\s*\{[^}]*width:\s*100%\s*!important[^}]*min-width:\s*100%[^}]*max-width:\s*100%[^}]*margin:\s*24rpx\s+0\s+0\s*!important/s)
})

test('website submission load failure keeps a fixed URL copy and retry exit', () => {
  const originalPage = global.Page
  const originalWx = global.wx
  let page, clipboard
  global.Page = config => { page = config }
  const route = require.resolve('../miniprogram/pages/participate-web/index.js')
  delete require.cache[route]
  try {
    require(route)
    page.data = { ...page.data }
    page.setData = patch => Object.assign(page.data, patch)
    global.wx = { setClipboardData(options) { clipboard = options; options.fail() } }
    page.onLoad({ url: 'https://untrusted.example/' })
    assert.equal(page.data.url, 'https://nkustudy.top/participate/')
    page.failed()
    assert.equal(page.data.failed, true)
    page.copyLink()
    assert.equal(clipboard.data, 'https://nkustudy.top/participate/')
    assert.match(page.data.copyError, /复制失败/)
    page.retry()
    assert.equal(page.data.failed, false)
    assert.equal(page.data.copyError, '')
  } finally { global.Page = originalPage; global.wx = originalWx; delete require.cache[route] }
})
