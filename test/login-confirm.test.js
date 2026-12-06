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
