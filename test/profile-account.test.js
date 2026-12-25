const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const auth = require('../miniprogram/utils/auth-session')
const drafts = require('../miniprogram/utils/form-draft')
const assistantStorage = require('../miniprogram/packages/guide-assistant/features/guide-assistant/storage')
const previousPage = global.Page
global.Page = () => {}
const { createProfilePage, accountLocalDataKeys } = require('../miniprogram/pages/profile/index')
global.Page = previousPage

const token = 'account-test-session-abcdefghijklmnopqrstuvwxyz'
const assistantKey = id => `${assistantStorage.PREFIX}user-${id}`
const draftRecord = {
  version: 1,
  entries: [{ kind: 'feedback', context: 'general', updatedAt: Date.now(), fields: { title: '草稿', content: '', contact: '', reportUrl: '', reportTarget: '', type: 'bug' } }]
}
// 不按账号存的本机数据：注销后必须原样保留（要不要清由负责人另行决定）。
const SHARED = {
  browse_history: [{ id: 'course-1', visitedAt: 1 }],
  nkustudy_learning_profile_v1: { version: 1, admission_year: 2025, major: '计算机科学与技术' },
  nkustudy_search_history_v1: { version: 1, items: ['高等数学'] },
  nkustudy_map_favorites_v1: { version: 1, items: ['library'] }
}
const QUEUED = { deleted: false, pending: true, note: '账号已停用，部分资料仍在清理中，请勿重复提交。' }
const DONE = { deleted: true, pending: false, note: '账号绑定关系已删除，已发布内容保留。' }
const PRIVACY_PHONE_HINT = { title: '请先同意隐私保护指引后再验证手机号', icon: 'none' }
const ORIGINAL_PHONE_NOTICE = { title: '未获取到授权，请重试', icon: 'none' }

function setup(t, { deleteResult = DONE, confirm = true } = {}) {
  const previousWx = global.wx
  const storage = new Map()
  const toasts = [], modals = [], removed = []
  global.wx = {
    getStorageSync: key => storage.get(key),
    setStorageSync: (key, value) => storage.set(key, value),
    removeStorageSync: key => { removed.push(key); storage.delete(key) },
    showToast: value => toasts.push(value),
    showModal: value => { modals.push(value); if (value.success) value.success({ confirm, cancel: !confirm }) },
    request() { assert.fail('account tests must never use live network') }
  }
  t.after(() => { global.wx = previousWx })
  auth.saveSession({ token, expires_in: 3600, user: { id: 7, nickname: '小紫', avatar_url: '' } })
  storage.set(drafts.key('user_7'), draftRecord)
  storage.set(assistantKey(7), { history: [{ role: 'user', content: '转专业要什么条件' }] })
  // 另一个账号、游客和开发模拟会话：不属于这次注销的账号，不能动。
  storage.set(drafts.key('user_8'), draftRecord)
  storage.set(drafts.key('guest'), draftRecord)
  storage.set(assistantKey(8), { history: [] })
  storage.set(`${assistantStorage.PREFIX}mock`, { history: [] })
  Object.entries(SHARED).forEach(([key, value]) => storage.set(key, value))
  const api = {
    isAvatarUploadAvailable: () => false,
    async getMe() { return auth.readSession()?.user },
    async getFavorites() { return { items: [], total: 0 } },
    async getMyReviews() { return { items: [], total: 0 } },
    async deleteMyAccount() { return deleteResult }
  }
  const page = createProfilePage(api, auth)
  page.data = { ...page.data, user: auth.readSession()?.user, isLoggedIn: Boolean(auth.readSession()) }
  page.setData = patch => Object.assign(page.data, patch)
  return { page, api, toasts, modals, removed, storage }
}

// confirmDeleteAccount 不返回 Promise：等它的 async 回调跑完。
const settle = () => new Promise(resolve => setTimeout(resolve, 0))
async function confirmDeletion(f) { f.page.confirmDeleteAccount(); await settle() }

test('the cleared keys are exactly where drafts and the assistant history are stored for the signed-in account', t => {
  const f = setup(t)
  // 两处各自的归属规则：form-draft 用 user_<id>，分包的 storage 用 user-<id>。
  assert.equal(drafts.owner(false), 'user_7')
  assert.equal(assistantStorage.owner(), 'user-7')
  assert.deepEqual(accountLocalDataKeys(7), [drafts.key('user_7'), assistantKey(7)])
  assert.deepEqual(accountLocalDataKeys(7).map(key => f.storage.has(key)), [true, true])
  // 没有有效用户编号时什么都不清。
  assert.deepEqual([0, -1, undefined, null, 'x', 7.5, NaN].map(accountLocalDataKeys), [[], [], [], [], [], [], []])
})

test('a completed deletion reports it, then clears the login state and only this account’s drafts and assistant history', async t => {
  const f = setup(t)
  await confirmDeletion(f)
  assert.deepEqual(f.toasts, [{ title: '已注销', icon: 'success' }])
  assert.equal(f.modals.length, 1)
  assert.equal(f.modals[0].title, '注销账号')
  assert.equal(auth.readSession(), null)
  assert.equal(f.page.data.isLoggedIn, false)
  assert.equal(f.page.data.user, null)
  assert.equal(f.storage.has(drafts.key('user_7')), false)
  assert.equal(f.storage.has(assistantKey(7)), false)
  for (const key of [drafts.key('user_8'), drafts.key('guest'), assistantKey(8), `${assistantStorage.PREFIX}mock`]) {
    assert.equal(f.storage.has(key), true, key)
  }
  for (const [key, value] of Object.entries(SHARED)) assert.deepEqual(f.storage.get(key), value)
  // 用户编号在清除登录状态之前取出：先清按账号存的两项，最后才清登录态。
  assert.deepEqual(f.removed, [drafts.key('user_7'), assistantKey(7), auth.STORAGE_KEY])
})

test('a queued deletion says the account is disabled and shows the server note instead of claiming it is done', async t => {
  const f = setup(t, { deleteResult: QUEUED })
  await confirmDeletion(f)
  assert.equal(f.toasts.length, 0)
  assert.equal(f.modals.length, 2)
  assert.equal(f.modals[1].title, '账号已停用，部分资料仍在清理中')
  assert.equal(f.modals[1].content, QUEUED.note)
  assert.match(f.modals[1].content, /请勿重复提交/)
  assert.equal(f.modals[1].showCancel, false)
  // 账号已停用：登录态和本机数据同样清掉。
  assert.equal(auth.readSession(), null)
  assert.deepEqual(f.removed, [drafts.key('user_7'), assistantKey(7), auth.STORAGE_KEY])
})

test('a queued deletion without a server note still tells the user not to resubmit', async t => {
  const f = setup(t, { deleteResult: { deleted: false, pending: true, note: '' } })
  await confirmDeletion(f)
  assert.equal(f.modals[1].title, '账号已停用，部分资料仍在清理中')
  assert.match(f.modals[1].content, /请勿重复提交/)
  assert.equal(f.toasts.length, 0)
})

test('a failed deletion keeps the login state and every local record', async t => {
  const f = setup(t)
  f.api.deleteMyAccount = async () => { throw new Error('系统繁忙，请稍后重试。') }
  await confirmDeletion(f)
  assert.deepEqual(f.toasts, [{ title: '系统繁忙，请稍后重试。', icon: 'none' }])
  assert.equal(auth.readSession().user.id, 7)
  assert.equal(f.page.data.isLoggedIn, true)
  assert.deepEqual(f.removed, [])
})

test('cancelling the confirmation changes nothing', async t => {
  const f = setup(t, { confirm: false })
  await confirmDeletion(f)
  assert.deepEqual([f.toasts.length, f.modals.length, f.removed.length], [0, 1, 0])
  assert.equal(f.storage.has(drafts.key('user_7')), true)
  assert.equal(f.storage.has(assistantKey(7)), true)
  assert.equal(auth.readSession().user.id, 7)
})

test('a phone-number failure related to privacy asks for the privacy guide; other failures keep the original notice', async t => {
  const f = setup(t)
  await f.page.onGetPhoneNumber({ detail: { errMsg: 'getPhoneNumber:fail privacy permission is not authorized' } })
  await f.page.onGetPhoneNumber({ detail: { errno: 112, errMsg: 'getPhoneNumber:fail api scope is not declared in the privacy agreement' } })
  assert.deepEqual(f.toasts, [PRIVACY_PHONE_HINT, PRIVACY_PHONE_HINT])
  f.toasts.length = 0
  // 用户拒绝、没有 detail、没有事件对象：都不是隐私授权问题，保留原来的提示。
  await f.page.onGetPhoneNumber({ detail: { errMsg: 'getPhoneNumber:fail user deny' } })
  await f.page.onGetPhoneNumber({ detail: {} })
  await f.page.onGetPhoneNumber(undefined)
  assert.deepEqual(f.toasts, [ORIGINAL_PHONE_NOTICE, ORIGINAL_PHONE_NOTICE, ORIGINAL_PHONE_NOTICE])
  // 拿到 code 时照常验证，不弹兜底提示。
  f.api.verifyPhone = async code => (assert.equal(code, 'the-code'), { phone_masked: '138****0000' })
  await f.page.onGetPhoneNumber({ detail: { code: 'the-code', errMsg: 'getPhoneNumber:ok' } })
  assert.equal(f.page.data.phoneVerified, true)
  assert.deepEqual(f.toasts.slice(3), [{ title: '已验证 138****0000', icon: 'none' }])
})

test('the privacy fallbacks sit on the native phone and avatar buttons', () => {
  const source = fs.readFileSync(path.join(__dirname, '../miniprogram/pages/profile/index.wxml'), 'utf8')
  assert.match(source, /open-type="getPhoneNumber" bindgetphonenumber="onGetPhoneNumber"/)
  assert.match(source, /open-type="chooseAvatar" bindchooseavatar="chooseAvatar"/)
})
