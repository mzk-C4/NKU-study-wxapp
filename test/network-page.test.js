const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const publicApi = require('../miniprogram/services/public-api')

const root = path.join(__dirname, '..', 'miniprogram')
const tick = () => new Promise(resolve => setImmediate(resolve))

function harness(t) {
  const previousWx = global.wx
  const copied = []
  const navigation = []
  global.wx = {
    getStorageSync: () => false,
    setClipboardData(options) { copied.push(options.data) },
    stopPullDownRefresh() {},
    navigateTo(options) { navigation.push(options.url) }
  }
  t.after(() => { global.wx = previousWx })
  return { copied, navigation }
}

function loadNetworkPage(t) {
  const modulePath = require.resolve('../miniprogram/pages/network/index')
  const previousPage = global.Page
  let definition
  global.Page = value => { definition = value }
  delete require.cache[modulePath]
  require(modulePath)
  global.Page = previousPage
  t.after(() => { delete require.cache[modulePath] })
  return Object.assign({}, definition, { data: { ...definition.data }, setData(patch) { Object.assign(this.data, patch) } })
}

function stubAccess(t, answer) {
  const original = publicApi.getNetworkAccess
  publicApi.getNetworkAccess = async () => answer()
  t.after(() => { publicApi.getNetworkAccess = original })
}

test('the network check page is registered and packaged without hard-coded policy text', () => {
  const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'))
  const project = JSON.parse(fs.readFileSync(path.join(root, '..', 'project.config.json'), 'utf8'))
  assert.ok(app.pages.includes('pages/network/index'))
  for (const extension of ['js', 'json', 'wxml', 'wxss']) {
    assert.ok(fs.existsSync(path.join(root, 'pages/network', `index.${extension}`)), `pages/network/index.${extension}`)
  }
  assert.ok(!project.packOptions.ignore.some(item => item.value === 'pages/network' || item.value === 'pages/network/index'))
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'pages/network/index.json'), 'utf8')).navigationBarTitleText, '网络检测')
  // 页面上只有状态文字；该怎么说由网站后台决定（提示区显示接口返回的标题与正文）。
  const template = fs.readFileSync(path.join(root, 'pages/network/index.wxml'), 'utf8')
  assert.match(template, /\{\{result\.title\}\}/)
  assert.match(template, /\{\{result\.message\}\}/)
  assert.doesNotMatch(template, /代理|VPN|飞连|连接校园网/)
})

test('the page shows the exit, the campus verdict and the website-configured notice', async t => {
  harness(t)
  let answer = { ip: '203.0.113.9', campus: false, mode: 'enforced', title: '网站标题', message: '网站正文' }
  stubAccess(t, () => answer)
  const page = loadNetworkPage(t)
  await page.check()
  assert.equal(page.data.loading, false)
  assert.equal(page.data.error, '')
  const result = page.data.result
  assert.equal(result.ip, '203.0.113.9')
  assert.equal(result.campusLabel, '否')
  assert.equal(result.modeLabel, '已开启：仅校园网可以下载')
  // 开启限制且不在校园网：标题位置与提示区都显示网站配置的文字。
  assert.equal(result.headline, '网站标题')
  assert.equal(result.title, '网站标题')
  assert.equal(result.message, '网站正文')
  assert.match(result.checkedLabel, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/)

  // 校园网内：当前网络可以下载。
  answer = { ip: '221.238.245.17', campus: true, mode: 'enforced', title: '网站标题', message: '网站正文' }
  await page.check()
  assert.equal(page.data.result.headline, '当前网络可以下载课程资料')
  assert.equal(page.data.result.campusLabel, '是')

  // 网站没有开启限制：不显示提示文字。
  answer = { ip: '203.0.113.9', campus: false, mode: 'off' }
  await page.check()
  assert.equal(page.data.result.headline, '下载限制未开启')
  assert.equal(page.data.result.title, '')
  assert.equal(page.data.result.message, '')
})

test('a failed check shows the error, and returning to the page runs a new check', async t => {
  harness(t)
  const answers = [() => { throw new Error('网络异常') }, () => ({ ip: '203.0.113.9', campus: false, mode: 'off' })]
  stubAccess(t, () => answers.shift()())
  const page = loadNetworkPage(t)
  await page.check()
  assert.equal(page.data.loading, false)
  assert.equal(page.data.error, '网络异常')
  assert.equal(page.data.result, null)

  // 首次进入不重复检测（onLoad 已经查过一次）；之后回到本页时网络可能变了，重新检测。
  page.checkedOnce = true
  page.onShow()
  for (let step = 0; step < 4; step += 1) await tick()
  assert.equal(page.data.error, '')
  assert.equal(page.data.result.ip, '203.0.113.9')
  assert.equal(answers.length, 0)
})

test('copying the result includes the verdict and leaves out the notice', async t => {
  const { copied } = harness(t)
  stubAccess(t, () => ({ ip: '203.0.113.9', campus: false, mode: 'enforced', title: '网站标题', message: '网站正文' }))
  const page = loadNetworkPage(t)
  page.copyResult()
  assert.equal(copied.length, 0, 'nothing to copy before a check')
  await page.check()
  page.copyResult()
  assert.equal(copied.length, 1)
  assert.match(copied[0], /出口 IP 203\.0\.113\.9；非校园网；下载限制已开启/)
  assert.doesNotMatch(copied[0], /网站正文/)
})

test('the profile page lists the network check and opens it', t => {
  const { navigation } = harness(t)
  const previousPage = global.Page
  global.Page = () => {}
  let createProfilePage
  try {
    ;({ createProfilePage } = require('../miniprogram/pages/profile/index'))
  } finally {
    global.Page = previousPage
  }
  const page = createProfilePage({}, { readSession: () => null })
  page.openNetwork()
  assert.deepEqual(navigation, ['/pages/network/index'])
  const template = fs.readFileSync(path.join(root, 'pages/profile/index.wxml'), 'utf8')
  assert.match(template, /bindtap="openNetwork"><text>网络检测<\/text>/)
})
