const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { publicApi } = require('../miniprogram/services/public-api')
const authSession = require('../miniprogram/utils/auth-session')

// 网页扫码登录确认页：进入页面不报错，未登录时当页登录并保存会话，手机号验证状态以服务器为准。
const root = path.join(__dirname, '..', 'miniprogram')
const tick = () => new Promise(resolve => setImmediate(resolve))
const token = 'abcdefghijklmnopqrstuvwxyzABCDEFGH1234567890'
const sessionPayload = { token, expires_in: 3600, user: { id: 7, nickname: '小紫' } }

function harness(t) {
  const previousWx = global.wx
  const storage = new Map()
  const logins = []
  global.wx = {
    getStorageSync: key => storage.get(key),
    setStorageSync: (key, value) => storage.set(key, value),
    removeStorageSync: key => storage.delete(key),
    login(options) { logins.push(options.timeout); options.success({ code: 'wx-code' }) }
  }
  t.after(() => { global.wx = previousWx })
  return { storage, logins }
}

function stub(t, name, implementation) {
  const original = publicApi[name]
  publicApi[name] = implementation
  t.after(() => { publicApi[name] = original })
}

function loadPage(t) {
  const modulePath = require.resolve('../miniprogram/pages/login-confirm/index')
  const previousPage = global.Page
  let definition
  global.Page = value => { definition = value }
  delete require.cache[modulePath]
  require(modulePath)
  global.Page = previousPage
  t.after(() => { delete require.cache[modulePath] })
  return Object.assign({}, definition, { data: { ...definition.data }, setData(patch) { Object.assign(this.data, patch) } })
}

async function settle() {
  for (let step = 0; step < 4; step += 1) await tick()
}

test('the page is registered and opens with a ticket from the scene or manual input without throwing', async t => {
  harness(t)
  const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'))
  assert.ok(app.pages.includes('pages/login-confirm/index'))

  let page = loadPage(t)
  page.onLoad({ scene: encodeURIComponent('t=TICKET-1') })
  await settle()
  assert.equal(page.data.ticket, 'TICKET-1')
  assert.equal(page.data.loggedIn, false)
  assert.equal(page.data.phoneChecked, false)

  page = loadPage(t)
  page.onLoad({ ticket: 'TICKET-2' })
  assert.equal(page.data.ticket, 'TICKET-2')
  page.onManualInput({ detail: { value: '  TICKET-3  ' } })
  page.useManualTicket()
  assert.equal(page.data.ticket, 'TICKET-3')
})

test('confirming while logged out signs in on the spot, saves the session and confirms the ticket', async t => {
  const { logins } = harness(t)
  const confirmed = []
  stub(t, 'loginWechat', async code => { assert.equal(code, 'wx-code'); return sessionPayload })
  stub(t, 'getMe', async () => ({ id: 7, nickname: '小紫', phone_verified: true }))
  stub(t, 'confirmWebLogin', async ticket => { confirmed.push(ticket); return { confirmed: true } })
  const page = loadPage(t)
  page.onLoad({ ticket: 'TICKET-1' })
  await page.confirmLogin()

  assert.deepEqual(logins, [10000])
  assert.equal(authSession.getToken(), token)
  assert.deepEqual(confirmed, ['TICKET-1'])
  assert.equal(page.data.done, true)
  assert.equal(page.data.confirming, false)
  assert.equal(page.data.error, '')
  assert.equal(page.data.loggedIn, true)
  assert.equal(page.data.phoneVerified, true)

  // 已确认后不再重复提交。
  await page.confirmLogin()
  assert.equal(confirmed.length, 1)
})

test('the phone warning follows the server rather than the cached snapshot, and stays silent when the check fails', async t => {
  const { storage } = harness(t)
  storage.set(authSession.STORAGE_KEY, { token, expires_at: Date.now() + 3600000, user: { id: 7, phone_verified: true } })
  let me = async () => ({ id: 7, phone_verified: false })
  stub(t, 'getMe', () => me())
  const page = loadPage(t)
  page.onLoad({ ticket: 'TICKET-1' })
  assert.equal(page.data.loggedIn, true)
  assert.equal(page.data.phoneChecked, false)
  await settle()
  assert.equal(page.data.phoneChecked, true)
  assert.equal(page.data.phoneVerified, false)

  me = async () => { throw new Error('网络异常') }
  page.onShow()
  await settle()
  assert.equal(page.data.loggedIn, true)
  assert.equal(page.data.phoneChecked, false)

  // 页面只在服务器明确说“未验证”时才提示。
  const template = fs.readFileSync(path.join(root, 'pages/login-confirm/index.wxml'), 'utf8')
  assert.match(template, /wx:if="\{\{loggedIn && phoneChecked && !phoneVerified\}\}" class="warn"/)
})

test('a rejected confirmation shows the reason and can be retried', async t => {
  harness(t)
  authSession.saveSession(sessionPayload)
  stub(t, 'getMe', async () => ({ id: 7, phone_verified: true }))
  const answers = [() => { throw new Error('请先完成手机号验证') }, () => ({ confirmed: true })]
  const confirmed = []
  stub(t, 'confirmWebLogin', async ticket => { confirmed.push(ticket); return answers.shift()() })
  const page = loadPage(t)
  page.onLoad({ ticket: 'TICKET-1' })
  await page.confirmLogin()
  assert.equal(page.data.done, false)
  assert.equal(page.data.confirming, false)
  assert.equal(page.data.error, '需先在「我的」页完成手机号验证')

  await page.confirmLogin()
  assert.deepEqual(confirmed, ['TICKET-1', 'TICKET-1'])
  assert.equal(page.data.done, true)
  assert.equal(page.data.error, '')
})

test('a failed sign-in explains where to log in and never reaches the confirm endpoint', async t => {
  harness(t)
  stub(t, 'loginWechat', async () => { throw new Error('登录响应缺少有效会话信息。') })
  const confirmed = []
  stub(t, 'confirmWebLogin', async ticket => { confirmed.push(ticket); return { confirmed: true } })
  const page = loadPage(t)
  page.onLoad({ ticket: 'TICKET-1' })
  await page.confirmLogin()
  assert.deepEqual(confirmed, [])
  assert.equal(page.data.done, false)
  assert.equal(page.data.error, '登录失败，请在「我的」页先完成微信登录')
  assert.equal(authSession.getToken(), '')
})

test('an empty ticket asks for the code instead of confirming', async t => {
  harness(t)
  const confirmed = []
  stub(t, 'confirmWebLogin', async ticket => { confirmed.push(ticket); return { confirmed: true } })
  const page = loadPage(t)
  page.onLoad({})
  await page.confirmLogin()
  assert.deepEqual(confirmed, [])
  assert.equal(page.data.error, '请输入网页上显示的登录码')
})

// ——— 测试站的二维码（scene 里带站点代码，2026-12-24）：小程序替那个站点登录、在那边验证手机号、在那边确认 ———
const siteToken = 'stg-site-token-abcdefghijklmnop'
const siteTicket = 'abcdefghijklmnopqrst'
function siteHarness(t, { phone = true } = {}) {
  const base = harness(t)
  const state = { phone }
  const calls = { login: [], me: [], verify: [], confirm: [] }
  const api = {
    name: 'NKUStudy 测试站',
    login: async code => { calls.login.push(code); return siteToken },
    me: async token => { calls.me.push(token); return { id: 99, nickname: '测试', phone_verified: state.phone } },
    verifyPhone: async (token, code) => { calls.verify.push([token, code]); state.phone = true; return { ok: true } },
    confirm: async (token, ticket) => { calls.confirm.push([token, ticket]); return { confirmed: true } }
  }
  const previous = publicApi.webLoginSite
  publicApi.webLoginSite = code => (code === 'stg' ? api : null)
  t.after(() => { publicApi.webLoginSite = previous })
  // 主站的接口：这个流程里一个都不该被调用。
  for (const name of ['loginWechat', 'getMe', 'confirmWebLogin']) stub(t, name, async () => { assert.fail(`测试站的二维码不该调用主站的 ${name}`) })
  return { ...base, calls, api, state }
}

test('a QR from the test site signs in on that site with a token kept in memory, confirms there, and never touches the main-site session', async t => {
  const h = siteHarness(t)
  const page = loadPage(t)
  page.onLoad({ scene: `s=stg&t=${siteTicket}` })
  await settle()
  assert.deepEqual([page.data.site, page.data.siteName, page.data.siteKnown, page.data.ticket], ['stg', 'NKUStudy 测试站', true, siteTicket])
  assert.deepEqual([page.data.siteReady, page.data.sitePhoneVerified, page.data.siteBusy], [true, true, ''])
  assert.deepEqual(h.calls.login, ['wx-code'])
  assert.deepEqual(h.calls.me, [siteToken])
  assert.equal(authSession.getToken(), '', '那个站点的令牌不写进本机的登录态')
  assert.deepEqual([page.data.loggedIn, page.data.phoneChecked], [false, false], '主站的登录状态没被查过')
  page.onShow()
  await settle()
  assert.deepEqual(h.calls.me, [siteToken], '重新显示页面也不去查主站')
  await page.confirmLogin()
  assert.deepEqual(h.calls.confirm, [[siteToken, siteTicket]])
  assert.equal(page.data.done, true)
  assert.equal(page.data.error, '')
  await page.confirmLogin()
  assert.equal(h.calls.confirm.length, 1, '已确认后不再重复提交')
})

test('when the test site has no verified phone yet, the page verifies it there and only then confirms', async t => {
  const h = siteHarness(t, { phone: false })
  const page = loadPage(t)
  page.onLoad({ scene: encodeURIComponent(`s=stg&t=${siteTicket}`) })
  await settle()
  assert.deepEqual([page.data.siteReady, page.data.sitePhoneVerified], [true, false])
  await page.confirmLogin()
  assert.deepEqual([h.calls.confirm, page.data.done], [[], false], '没验证手机号时不发确认')
  assert.match(page.data.error, /请先点上面的按钮验证手机号/)
  await page.onSitePhoneNumber({ detail: { errMsg: 'getPhoneNumber:fail user deny' } })
  assert.deepEqual(h.calls.verify, [], '没授权就不发验证请求')
  assert.match(page.data.error, /没有拿到手机号授权/)
  await page.onSitePhoneNumber({ detail: { code: 'phone-code-1', errMsg: 'getPhoneNumber:ok' } })
  assert.deepEqual(h.calls.verify, [[siteToken, 'phone-code-1']], '授权拿到的 code 交给测试站')
  assert.deepEqual([page.data.sitePhoneVerified, page.data.error, page.data.siteBusy], [true, '', ''])
  await page.confirmLogin()
  assert.deepEqual(h.calls.confirm, [[siteToken, siteTicket]])
  assert.equal(page.data.done, true)
})

test('a QR naming a site this version does not know says so instead of confirming anything; a broken code asks to rescan', async t => {
  const h = siteHarness(t)
  const page = loadPage(t)
  page.onLoad({ scene: 's=xyz&t=abcdefghijklmnopqrst' })
  await settle()
  assert.deepEqual([page.data.site, page.data.siteKnown, page.data.siteName, page.data.siteReady], ['xyz', false, 'xyz', false])
  assert.equal(h.logins.length, 0)
  await page.confirmLogin()
  assert.equal(page.data.done, false)
  const broken = loadPage(t)
  broken.onLoad({ scene: 's=stg&t=' })
  await settle()
  assert.deepEqual([broken.data.ticket, broken.data.siteKnown, broken.data.siteReady], ['', true, false])
  assert.equal(h.logins.length, 0, '没有登录码就不去登录')
  const template = fs.readFileSync(path.join(root, 'pages/login-confirm/index.wxml'), 'utf8')
  assert.match(template, /这个二维码指向的站点，本版本的小程序还不认识/)
  assert.match(template, /没有读出登录码。请回到网页点「刷新登录码」，重新扫一次。/)
})

test('a failed sign-in on the test site can be retried; the site branch has its own verify and confirm controls', async t => {
  const h = siteHarness(t)
  let fail = true
  const realLogin = h.api.login
  h.api.login = async code => { if (fail) throw new Error('网络异常'); return realLogin(code) }
  const page = loadPage(t)
  page.onLoad({ scene: `s=stg&t=${siteTicket}` })
  await settle()
  assert.deepEqual([page.data.siteReady, page.data.siteBusy], [false, ''])
  assert.match(page.data.error, /登录NKUStudy 测试站失败/)
  await page.confirmLogin()
  assert.deepEqual(h.calls.confirm, [])
  fail = false
  await page.signInToSite()
  assert.deepEqual([page.data.siteReady, page.data.error], [true, ''])
  // 万一微信把 scene 里的「&」当成参数分隔符：站点代码在 scene、登录码在 t 上，也认得。
  const split = loadPage(t)
  split.onLoad({ scene: 's=stg', t: siteTicket })
  await settle()
  assert.deepEqual([split.data.ticket, split.data.siteReady], [siteTicket, true])
  const template = fs.readFileSync(path.join(root, 'pages/login-confirm/index.wxml'), 'utf8')
  const from = template.indexOf('<block wx:if="{{site}}">')
  const site = template.slice(from, template.indexOf('<block wx:else>', template.indexOf('确认登录{{siteName}}')))
  assert.match(site, /open-type="getPhoneNumber" bindgetphonenumber="onSitePhoneNumber"/)
  assert.match(site, /disabled="\{\{!siteReady \|\| !sitePhoneVerified \|\| siteBusy\}\}" bindtap="confirmLogin">确认登录\{\{siteName\}\}/)
  assert.doesNotMatch(template, /服务器/)
})
