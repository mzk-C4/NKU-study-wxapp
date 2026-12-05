const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { buildResourceReference, sendDeadLinkReport } = require('../miniprogram/utils/resource-report')
const { showDownloadFailure, downloadResource, validDownloadUrl, copyDownloadLink } = require('../miniprogram/utils/resource-download')

test('dead-link report keeps a concise resource reference and rejects non-2xx responses', async () => {
  const originalWx = global.wx
  const resource = { title: '期末试卷.pdf', section: '历年试题' }
  assert.equal(buildResourceReference('概率论', resource), '概率论 / 历年试题 / 期末试卷.pdf')

  let request = null
  global.wx = {
    request(options) {
      request = options
      options.success({ statusCode: 503, data: {} })
    }
  }

  await assert.rejects(sendDeadLinkReport('概率论', resource, '链接打不开'), /503/)
  assert.equal(request.url, 'https://nkustudy.top/feedback-api/submit')
  assert.deepEqual(request.data, {
    title: '资源失效：期末试卷.pdf',
    content: '资源：概率论 / 历年试题 / 期末试卷.pdf\n\n链接打不开',
    type: 'content',
    contact: '',
    website: ''
  })
  global.wx = originalWx
})

test('download failure offers retry and dead-link feedback', () => {
  const originalWx = global.wx
  let reportCount = 0
  let downloadCount = 0
  let modal = null
  global.wx = {
    showModal(options) { modal = options },
    showLoading() {},
    hideLoading() {},
    showActionSheet(options) { options.success({ tapIndex: 1 }) },
    downloadFile(options) { downloadCount += 1; options.fail({ errMsg: 'network error' }) }
  }

  const resource = { download_url: 'https://resources.nkustudy.top/resources/test.pdf' }
  const options = { onReport() { reportCount += 1 } }
  showDownloadFailure(resource, options, '网络中断。')
  assert.equal(modal.cancelText, '更多操作')
  modal.success({ cancel: true })
  assert.equal(reportCount, 1)
  modal.success({ confirm: true })
  assert.equal(downloadCount, 1)
  global.wx = originalWx
})

function mockDownload(t, overrides = {}) {
  const originalWx = global.wx
  const calls = { modals: [], downloads: [], documents: [], transfers: [], loading: [], hidden: 0, copied: [] }
  global.wx = {
    showModal(options) { calls.modals.push(options) },
    showLoading(options) { calls.loading.push(options) },
    hideLoading() { calls.hidden += 1 },
    showToast() {},
    downloadFile(options) { calls.downloads.push(options) },
    openDocument(options) { calls.documents.push(options); options.success() },
    shareFileMessage(options) { calls.transfers.push(options) },
    setClipboardData(options) { calls.copied.push(options.data); options.success() },
    ...overrides
  }
  t.after(() => { global.wx = originalWx })
  return calls
}

const sample = { title: '测试资料.pdf', extension: 'PDF', size: 54217512, download_url: 'https://resources.nkustudy.top/resources/test.pdf' }

function loadResourcePage(t, name) {
  const originalPage = global.Page
  const modulePath = require.resolve(`../miniprogram/pages/${name}/index`)
  let page
  global.Page = definition => { page = definition }
  delete require.cache[modulePath]
  require(modulePath)
  global.Page = originalPage
  t.after(() => { delete require.cache[modulePath] })
  return page
}

test('resource card opens a registered, packaged detail page with encoded identifiers', t => {
  const calls = mockDownload(t)
  global.wx.navigateTo = options => { calls.navigation = options }
  const page = loadResourcePage(t, 'course-resources')
  page.data = { id: 'course &/中文', resources: [{ id: 'resource +&#' }] }
  page.openResource({ currentTarget: { dataset: { id: 'resource +&#' } } })
  const url = new URL(calls.navigation.url, 'https://local.test')
  const route = url.pathname.slice(1)
  const root = path.join(__dirname, '..')
  const app = JSON.parse(fs.readFileSync(path.join(root, 'miniprogram/app.json'), 'utf8'))
  const project = JSON.parse(fs.readFileSync(path.join(root, 'project.config.json'), 'utf8'))
  assert.ok(app.pages.includes(route), 'download detail page must be registered')
  for (const extension of ['js', 'json', 'wxml', 'wxss']) {
    assert.ok(fs.existsSync(path.join(root, 'miniprogram', `${route}.${extension}`)))
  }
  assert.ok(!project.packOptions.ignore.some(item => item.value === route || item.value === 'pages/resource-detail'))
  assert.equal(url.searchParams.get('courseId'), page.data.id)
  assert.equal(url.searchParams.get('resourceId'), page.data.resources[0].id)
  calls.navigation.fail({ errMsg: 'internal navigation error' })
  assert.match(calls.modals[0].content, /重试/)
  assert.doesNotMatch(calls.modals[0].content, /internal/)
})

test('related resource navigation encodes identifiers and reports navigation failure', t => {
  const calls = mockDownload(t)
  global.wx.redirectTo = options => { calls.navigation = options }
  const page = loadResourcePage(t, 'resource-detail')
  page.data.courseId = 'course &/中文'
  page.openRelated({ currentTarget: { dataset: { id: 'related +&#' } } })
  const url = new URL(calls.navigation.url, 'https://local.test')
  assert.equal(url.searchParams.get('courseId'), page.data.courseId)
  assert.equal(url.searchParams.get('resourceId'), 'related +&#')
  calls.navigation.fail({ errMsg: 'internal navigation error' })
  assert.match(calls.modals[0].content, /重试/)
})

test('resource download retains exact HTTPS host validation', async t => {
  const calls = mockDownload(t)
  for (const url of ['https://resources.nkustudy.top.evil/a', 'https://resources.nkustudy.top:443/a', 'http://resources.nkustudy.top/a', 'https://resources.nkustudy.top/a b', 'https://resources.nkustudy.top/a\\b']) {
    assert.equal(validDownloadUrl(url), false)
    assert.equal(await downloadResource({ ...sample, download_url: url }), false)
  }
  assert.equal(calls.downloads.length, 0)
})

test('large PDF download shows progress, blocks double taps and opens the document', async t => {
  let progress
  const calls = mockDownload(t, { downloadFile(options) {
    calls.downloads.push(options)
    return { onProgressUpdate(callback) { progress = callback } }
  } })
  const pending = downloadResource(sample)
  assert.equal(await downloadResource(sample), false)
  assert.equal(calls.downloads.length, 1)
  assert.equal(calls.downloads[0].timeout, 120000)
  progress({ progress: 45 })
  assert.equal(calls.loading.at(-1).title, '下载中 45%')
  calls.downloads[0].success({ statusCode: 200, tempFilePath: '/tmp/pdf' })
  assert.equal(await pending, true)
  assert.equal(calls.documents[0].fileType, 'pdf')
  assert.equal(calls.documents[0].showMenu, true)
  const count = calls.loading.length
  progress({ progress: 100 })
  assert.equal(calls.loading.length, count)
  assert.equal(calls.hidden, 1)
})

test('unsupported archives offer an explicit transfer with a usable filename, not sandbox save', async t => {
  const calls = mockDownload(t)
  const pending = downloadResource({ ...sample, title: '课程资料.zip', extension: 'ZIP' })
  calls.downloads[0].success({ statusCode: 200, tempFilePath: '/tmp/random' })
  assert.equal(await pending, false)
  assert.equal(calls.documents.length, 0)
  assert.equal(calls.transfers.length, 0)
  calls.modals[0].success({ confirm: true })
  assert.equal(calls.transfers[0].fileName, '课程资料.zip')
  assert.equal(calls.transfers[0].filePath, '/tmp/random')
  assert.doesNotMatch(calls.modals[0].content, /已保存|文件管理/)
  calls.transfers[0].fail({ errMsg: 'shareFileMessage:fail cancel' })
  assert.equal(calls.modals.length, 1)
})

test('preview failure offers transfer or browser download without claiming save success', async t => {
  const calls = mockDownload(t, { openDocument(options) { options.fail({ errMsg: 'cannot open' }) } })
  const pending = downloadResource(sample)
  calls.downloads[0].success({ statusCode: 200, tempFilePath: '/tmp/pdf' })
  assert.equal(await pending, false)
  calls.modals[0].success({ cancel: true })
  assert.deepEqual(calls.copied, [sample.download_url])
})

test('older WeChat and failed transfer offer browser fallback', async t => {
  const calls = mockDownload(t, { shareFileMessage: undefined })
  const pending = downloadResource({ ...sample, extension: 'ZIP' })
  calls.downloads[0].success({ statusCode: 200, tempFilePath: '/tmp/zip' })
  await pending
  assert.match(calls.modals[0].content, /更新微信/)
  calls.modals[0].success({ confirm: true })
  assert.deepEqual(calls.copied, [sample.download_url])
})

test('files beyond platform limit skip download and offer the original browser link', async t => {
  const calls = mockDownload(t)
  assert.equal(await downloadResource({ ...sample, size: 200 * 1024 * 1024 + 1 }), false)
  assert.equal(calls.downloads.length, 0)
  assert.match(calls.modals[0].content, /200MB/)
})

test('domain configuration failure identifies downloadFile, not web-view business domain', async t => {
  const calls = mockDownload(t)
  const pending = downloadResource(sample)
  calls.downloads[0].fail({ errMsg: 'downloadFile:fail url not in domain list' })
  assert.equal(await pending, false)
  assert.match(calls.modals[0].content, /downloadFile.*https:\/\/resources\.nkustudy\.top/)
  calls.modals[0].success({ confirm: true })
  assert.deepEqual(calls.copied, [sample.download_url])
})

test('HTTP errors and empty downloads never reach document opening; later retry is allowed', async t => {
  const calls = mockDownload(t)
  for (const response of [{ statusCode: 403, tempFilePath: '/tmp/html' }, { statusCode: 200 }]) {
    const pending = downloadResource(sample)
    calls.downloads.at(-1).success(response)
    assert.equal(await pending, false)
  }
  assert.equal(calls.downloads.length, 2)
  assert.equal(calls.documents.length, 0)
})

test('extension is normalized or inferred before opening supported office documents', async t => {
  const calls = mockDownload(t)
  for (const resource of [{ ...sample, extension: ' .PPTX ' }, { ...sample, extension: '', title: '资料.docx' }]) {
    const pending = downloadResource(resource)
    calls.downloads.at(-1).success({ statusCode: 200, tempFilePath: '/tmp/file' })
    assert.equal(await pending, true)
  }
  assert.deepEqual(calls.documents.map(item => item.fileType), ['pptx', 'docx'])
})

const tick = () => new Promise(resolve => setImmediate(resolve))
const signedUrl = `https://resources.nkustudy.top/resources/test.pdf?nk_exp=1764723900&nk_sig=${'a'.repeat(64)}`
const campusRequired = () => Object.assign(new Error('文件下载仅限校园网环境，请连接校园网后再试。'), { statusCode: 403, code: 'CAMPUS_NETWORK_REQUIRED' })

test('a download asks for a fresh link first and downloads from that link, not from the public URL', async t => {
  const calls = mockDownload(t)
  const asked = []
  const options = { resolveDownloadUrl: async resource => { asked.push(resource.download_url); return { url: signedUrl, expires_in_seconds: 600, available: true } } }
  const pending = downloadResource(sample, options)
  assert.equal(calls.downloads.length, 0, 'nothing is downloaded before the link arrives')
  assert.equal(calls.loading[0].title, '正在获取链接')
  await tick()
  assert.deepEqual(asked, [sample.download_url])
  assert.equal(calls.downloads[0].url, signedUrl)
  assert.equal(calls.loading.at(-1).title, '正在下载')
  calls.downloads[0].success({ statusCode: 200, tempFilePath: '/tmp/pdf' })
  assert.equal(await pending, true)
  assert.equal(calls.documents[0].filePath, '/tmp/pdf')
})

test('off-campus answers show the website-configured title and text, and the check button opens the network page instead of retrying', async t => {
  const calls = mockDownload(t)
  const navigation = []
  global.wx.navigateTo = options => { navigation.push(options.url) }
  let attempts = 0
  const options = {
    resolveDownloadUrl: async () => { attempts += 1; throw campusRequired() },
    networkAccess: async () => ({ ip: '203.0.113.9', campus: false, mode: 'enforced', title: '网站配置的标题', message: '网站配置的正文。' })
  }
  assert.equal(await downloadResource(sample, options), false)
  assert.equal(calls.downloads.length, 0)
  assert.equal(calls.hidden, 1, 'the download lock is released')
  assert.equal(calls.modals.length, 1)
  const modal = calls.modals[0]
  assert.equal(modal.title, '网站配置的标题')
  // 标题与正文原样取网站的配置，不再追加写死的说明。
  assert.equal(modal.content, '网站配置的正文。')
  assert.doesNotMatch(modal.content, /代理|VPN|飞连|重试/)
  assert.equal(modal.confirmText, '网络检测')
  assert.equal(modal.cancelText, '取消')
  modal.success({ confirm: true })
  await tick()
  assert.deepEqual(navigation, ['/pages/network/index'])
  assert.equal(attempts, 1, 'confirming does not ask for a link again')
  assert.equal(calls.modals.length, 1, 'the dialog does not come back while the network is unchanged')

  // 「取消」只关闭弹窗；用户再点一次下载才会再请求一次链接。
  assert.equal(await downloadResource(sample, options), false)
  calls.modals[1].success({ cancel: true })
  await tick()
  assert.equal(navigation.length, 1)
  assert.equal(attempts, 2)
  assert.equal(calls.modals.length, 2)
})

test('without a configured title the dialog falls back to the default title and the response text', async t => {
  const calls = mockDownload(t)
  global.wx.navigateTo = () => {}
  const blocked = { resolveDownloadUrl: async () => { throw campusRequired() } }
  const cases = [
    // 旧版网站的检测接口只返回正文。
    [async () => ({ message: '只有正文' }), '只有正文'],
    // 检测接口失败：用 403 响应里的文案。
    [async () => { throw new Error('offline') }, '文件下载仅限校园网环境，请连接校园网后再试。'],
    // 页面没有提供检测函数。
    [undefined, '文件下载仅限校园网环境，请连接校园网后再试。']
  ]
  for (const [networkAccess, content] of cases) {
    assert.equal(await downloadResource(sample, { ...blocked, networkAccess }), false)
    const modal = calls.modals.at(-1)
    assert.equal(modal.title, '仅校园网可以下载')
    assert.equal(modal.content, content)
    modal.success({ confirm: true })
    await tick()
  }
  assert.equal(calls.downloads.length, 0)
})

test('other link failures use the retry dialog, and a retry fetches a new link', async t => {
  const calls = mockDownload(t)
  let attempts = 0
  const options = {
    onReport() { calls.reported = true },
    resolveDownloadUrl: async () => {
      attempts += 1
      if (attempts === 1) throw Object.assign(new Error('网络连接失败，请检查网络后重试。'), { code: 'NETWORK_ERROR' })
      if (attempts === 2) throw Object.assign(new Error('文件不存在。'), { statusCode: 404, code: 'RESOURCE_NOT_FOUND' })
      if (attempts === 3) throw Object.assign(new Error('请求过于频繁。'), { statusCode: 429 })
      return { url: signedUrl }
    }
  }
  assert.equal(await downloadResource(sample, options), false)
  assert.equal(calls.modals[0].title, '下载失败')
  assert.match(calls.modals[0].content, /没能获取下载链接：网络连接失败/)
  assert.equal(calls.modals[0].cancelText, '更多操作')
  calls.modals[0].success({ confirm: true })
  await tick()
  assert.match(calls.modals[1].content, /没能获取下载链接：文件不存在。/)
  calls.modals[1].success({ confirm: true })
  await tick()
  assert.equal(calls.modals[2].title, '操作太频繁')
  assert.match(calls.modals[2].content, /请求过于频繁/)
  calls.modals[2].success({ confirm: true })
  await tick()
  assert.equal(attempts, 4)
  assert.equal(calls.downloads.length, 1)
  assert.equal(calls.downloads[0].url, signedUrl)
  calls.downloads[0].success({ statusCode: 403, tempFilePath: '/tmp/html' })
  await tick()
  // 下载本身失败时仍可反馈失效。
  assert.equal(calls.modals.at(-1).title, '下载失败')
  global.wx.showActionSheet = options => { options.success({ tapIndex: 1 }) }
  calls.modals.at(-1).success({ cancel: true })
  assert.equal(calls.reported, true)
})

test('copy actions prefer the temporary link and fall back to the public URL with an explanation', async t => {
  const calls = mockDownload(t)
  assert.equal(await copyDownloadLink(sample, { resolveDownloadUrl: async () => ({ url: signedUrl }) }), true)
  assert.deepEqual(calls.copied, [signedUrl])
  assert.equal(calls.modals[0].title, '下载链接已复制')
  assert.match(calls.modals[0].content, /10 分钟内有效/)

  assert.equal(await copyDownloadLink(sample, { resolveDownloadUrl: async () => { throw campusRequired() } }), false)
  assert.equal(calls.copied[1], sample.download_url)
  assert.equal(calls.modals[1].title, '已复制原始链接')
  assert.match(calls.modals[1].content, /需要校园网/)

  // 服务器给出的地址不在资源域名下：不采用，退回公开直链。
  assert.equal(await copyDownloadLink(sample, { resolveDownloadUrl: async () => ({ url: 'https://evil.example/a.pdf' }) }), true)
  assert.equal(calls.copied[2], sample.download_url)
})

// 放在下面那个“把换取函数交给下载工具”的用例之前：那个用例最后发起的下载不会结束，下载锁会一直占着。
test('the resource detail page hands the network check to downloads, so a blocked download shows the website text', async t => {
  const calls = mockDownload(t)
  global.wx.navigateTo = () => {}
  const publicApi = require('../miniprogram/services/public-api')
  const originalLink = publicApi.getDownloadUrl
  const originalAccess = publicApi.getNetworkAccess
  const asked = []
  publicApi.getDownloadUrl = async () => { throw campusRequired() }
  publicApi.getNetworkAccess = async () => { asked.push(1); return { ip: '203.0.113.9', campus: false, mode: 'enforced', title: '网站标题', message: '网站正文' } }
  t.after(() => { publicApi.getDownloadUrl = originalLink; publicApi.getNetworkAccess = originalAccess })
  const page = loadResourcePage(t, 'resource-detail')
  page.data.courseId = 'course-id'
  page.data.resource = { ...sample, course_id: 'course-id' }
  page.download()
  for (let step = 0; step < 6; step += 1) await tick()
  assert.deepEqual(asked, [1])
  assert.equal(calls.modals.length, 1)
  assert.equal(calls.modals[0].title, '网站标题')
  assert.equal(calls.modals[0].content, '网站正文')
})

test('the resource detail page exchanges links through the adapter and hands the exchanger to downloads', async t => {
  const calls = mockDownload(t)
  const toasts = []
  global.wx.showToast = options => { toasts.push(options.title) }
  const publicApi = require('../miniprogram/services/public-api')
  const original = publicApi.getDownloadUrl
  const asked = []
  publicApi.getDownloadUrl = async (courseUid, downloadUrl) => { asked.push({ courseUid, downloadUrl }); return { url: signedUrl } }
  t.after(() => { publicApi.getDownloadUrl = original })
  const page = loadResourcePage(t, 'resource-detail')
  page.data.courseId = 'course-id'
  page.data.resource = { ...sample, course_id: 'course-id' }
  await page.copyLink()
  assert.deepEqual(asked, [{ courseUid: 'course-id', downloadUrl: sample.download_url }])
  assert.equal(calls.copied[0], signedUrl)
  assert.match(toasts.at(-1), /10 分钟内有效/)

  // 列表项没带课程编号时，用页面路由里的课程编号。
  page.data.resource = { ...sample, course_id: '' }
  await page.copyLink()
  assert.equal(asked[1].courseUid, 'course-id')
  assert.equal(calls.copied[1], signedUrl)

  // 换不到临时链接：退回原始链接并如实提示。
  publicApi.getDownloadUrl = async () => { throw campusRequired() }
  await page.copyLink()
  assert.equal(calls.copied[2], sample.download_url)
  assert.equal(toasts.at(-1), '已复制原始链接')

  // 下载按钮把换取函数交给下载工具。
  publicApi.getDownloadUrl = async () => ({ url: signedUrl })
  page.download()
  await tick()
  assert.equal(calls.downloads[0].url, signedUrl)
})

test('course pages expose share cards that return to course overview', () => {
  const pages = ['course-overview', 'course-resources', 'course-reviews']
  for (const page of pages) {
    const directory = path.join(__dirname, '..', 'miniprogram', 'pages', page)
    const source = fs.readFileSync(path.join(directory, 'index.js'), 'utf8')
    const config = JSON.parse(fs.readFileSync(path.join(directory, 'index.json'), 'utf8'))
    assert.match(source, /onShareAppMessage\s*\(/)
    assert.match(source, /pages\/course-overview\/index\?id=/)
    assert.equal(config.enableShareAppMessage, true)
    assert.equal(config.enableShareTimeline, true)
  }
})
