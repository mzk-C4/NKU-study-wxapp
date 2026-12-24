const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { publicApi } = require('../miniprogram/services/public-api')
const authSession = require('../miniprogram/utils/auth-session')

// 「我的评价」（2026-12-23 负责人提出：用户要看自己的历史评价，并能修改、删除）。
// 小程序原本就有这一页，但只能看：没登录时和「还没有评价」长得一样、不分页、不能改也不能删。
const root = path.join(__dirname, '..')
const SESSION = { token: 'testtokenabcdef123456', expires_at: Date.now() + 86400000, user: { id: 1 } }
const settle = () => new Promise(resolve => setTimeout(resolve, 0))

/** 加载页面模块（Page() 只截取定义），返回一个带假 setData 的页面实例。 */
function loadPage() {
  let definition
  const previousPage = global.Page
  global.Page = value => { definition = value }
  const target = require.resolve('../miniprogram/pages/my-reviews/index')
  try { delete require.cache[target]; require(target) } finally {
    delete require.cache[target]
    if (previousPage === undefined) delete global.Page; else global.Page = previousPage
  }
  const page = { ...definition, data: JSON.parse(JSON.stringify(definition.data)) }
  page.setData = function (patch, callback) { Object.assign(this.data, patch); if (callback) callback.call(this) }
  return page
}

/** 假的 wx：记下导航、弹窗、提示；存储里放着登录态。confirm 决定弹窗点了确定还是取消。 */
function fakeWx(t, { stored = SESSION, confirm = true } = {}) {
  const calls = { navigateTo: [], showModal: [], showToast: [], switchTab: [], stopPullDownRefresh: 0 }
  let value = stored
  const previous = global.wx
  global.wx = {
    getStorageSync: () => value,
    removeStorageSync: () => { value = null },
    navigateTo: options => calls.navigateTo.push(options),
    showModal: options => {
      calls.showModal.push(options)
      if (confirm) Promise.resolve().then(() => options.success && options.success({ confirm: true }))
    },
    showToast: options => calls.showToast.push(options),
    switchTab: options => calls.switchTab.push(options),
    stopPullDownRefresh: () => { calls.stopPullDownRefresh++ }
  }
  t.after(() => { if (previous === undefined) delete global.wx; else global.wx = previous })
  return { calls, setStored: next => { value = next } }
}

function patch(t, name, implementation) {
  const original = publicApi[name]
  publicApi[name] = implementation
  t.after(() => { publicApi[name] = original })
}

const review = (id, extra = {}) => ({
  id, course_title: `课程${id}`, teacher_name: '张老师', rating: 5, body: `正文${id}`, status: 'approved', hidden: false,
  created_at: '2026-12-01T00:00:00.000Z', updated_at: '2026-12-01T00:00:00.000Z', ...extra
})
const tap = id => ({ currentTarget: { dataset: { id } } })

test('logged out: a login prompt instead of an empty list, no request, and pull-to-refresh no longer throws', async t => {
  const wx = fakeWx(t, { stored: null })
  let asked = 0
  patch(t, 'getMyReviews', async () => { asked++; return { items: [], total: 0, page: 1, page_size: 20 } })
  const page = loadPage()
  page.onShow()
  await settle()
  assert.deepEqual([page.data.loggedIn, page.data.loading, page.data.reviews, asked], [false, false, [], 0], '没登录不发请求')
  // 以前没登录时 load() 不返回可以等待的结果，下拉刷新一拉就报错。
  page.onPullDownRefresh()
  await settle()
  assert.equal(wx.calls.stopPullDownRefresh, 1, '下拉的转圈会停下')
  page.goLogin()
  assert.deepEqual(wx.calls.switchTab.map(item => item.url), ['/pages/profile/index'])
})

test('lists the author’s reviews with status, dates and whether each one can be edited', async t => {
  fakeWx(t)
  patch(t, 'getMyReviews', async () => ({ items: [
    review('a'), review('b', { status: 'pending' }), review('c', { status: 'rejected' }),
    review('d', { status: 'approved', hidden: true }), review('e', { updated_at: '2026-12-05T10:00:00.000Z' })
  ], total: 5, page: 1, page_size: 20 }))
  const page = loadPage()
  page.onShow()
  await settle()
  assert.equal(page.data.loggedIn, true)
  const [a, b, c, d, e] = page.data.reviews
  assert.deepEqual([a.status_label, a.editable, a.hint, a.created_date, a.updated_date], ['已公开', true, '', '2026-12-01', ''])
  assert.deepEqual([b.status_label, b.editable, b.hint], ['审核中', true, '等待审核，审核期间也可以修改。'])
  assert.deepEqual([c.status_label, c.editable, c.hint], ['未通过', true, '没有通过审核，可以修改后重新提交。'])
  // 被管理员隐藏的：显示「已隐藏」，不能改，可以删。
  assert.deepEqual([d.status_label, d.status_class, d.editable, d.hint], ['已隐藏', 'status--hidden', false, '已被隐藏，不能修改，可以删除。'])
  assert.equal(e.updated_date, '2026-12-05', '改过的评价显示修改日期')
  assert.deepEqual([page.data.total, page.data.hasMore, page.data.loading], [5, false, false])
})

test('a long history loads page by page, never duplicates a row, and stops at the end', async t => {
  fakeWx(t)
  const pages = [
    { items: Array.from({ length: 20 }, (_, index) => review(`p${index}`)), total: 23, page: 1, page_size: 20 },
    { items: [review('p19'), review('p20'), review('p21'), review('p22')], total: 23, page: 2, page_size: 20 }
  ]
  const asked = []
  patch(t, 'getMyReviews', async query => { asked.push(query); return pages.shift() })
  const page = loadPage()
  page.onShow()
  await settle()
  assert.deepEqual([page.data.reviews.length, page.data.hasMore, page.data.page], [20, true, 1])
  await Promise.all([page.loadMore(), page.loadMore()])
  assert.deepEqual(asked.map(query => [query.page, query.page_size]), [[1, 20], [2, 20]], '连点两次「加载更多」只多发一个请求')
  assert.deepEqual([page.data.reviews.length, page.data.hasMore, page.data.loadingMore, new Set(page.data.reviews.map(item => item.id)).size], [23, false, false, 23])
  await page.loadMore()
  assert.equal(asked.length, 2, '读完了就不再读')
})

test('edit hands the review id to the write-review page; a hidden review has no way in; logged out it goes to login', async t => {
  const wx = fakeWx(t, { confirm: false })
  patch(t, 'getMyReviews', async () => ({ items: [review('a/b'), review('h', { hidden: true })], total: 2, page: 1, page_size: 20 }))
  const page = loadPage()
  page.onShow()
  await settle()
  page.editReview(tap('a/b'))
  assert.equal(wx.calls.navigateTo[0].url, '/pages/write-review/index?review_id=a%2Fb', '编号编码后放进页面参数')
  page.editReview(tap('h'))
  assert.equal(wx.calls.navigateTo.length, 1, '被隐藏的不能改')
  page.editReview(tap('missing'))
  assert.equal(wx.calls.navigateTo.length, 1)
  page.deleteReview(tap('h'))
  assert.equal(wx.calls.showModal.length, 1, '被隐藏的可以删：先确认')
})

test('delete asks first, then removes the row and the count and tells the user', async t => {
  const wx = fakeWx(t)
  const deleted = []
  patch(t, 'deleteMyReview', async id => { deleted.push(id); return { deleted: true, id } })
  patch(t, 'getMyReviews', async () => ({ items: [review('a'), review('b')], total: 2, page: 1, page_size: 20 }))
  const page = loadPage()
  page.onShow()
  await settle()
  page.deleteReview(tap('a'))
  await settle(); await settle()
  const modal = wx.calls.showModal[0]
  assert.deepEqual([modal.title, modal.content, modal.confirmText, modal.confirmColor], ['删除这条评价？', '「课程a」的这条评价删除后无法恢复。', '删除', '#dc2626'])
  assert.deepEqual(deleted, ['a'])
  assert.deepEqual([page.data.reviews.map(item => item.id), page.data.total, page.data.busyId], [['b'], 1, ''])
  assert.equal(wx.calls.showToast.at(-1).title, '已删除')
})

test('a declined confirmation deletes nothing', async t => {
  const wx = fakeWx(t, { confirm: false })
  patch(t, 'deleteMyReview', async () => assert.fail('点了取消就不该发请求'))
  patch(t, 'getMyReviews', async () => ({ items: [review('a')], total: 1, page: 1, page_size: 20 }))
  const page = loadPage()
  page.onShow()
  await settle()
  page.deleteReview(tap('a'))
  await settle()
  assert.equal(wx.calls.showModal.length, 1)
  assert.deepEqual([page.data.reviews.length, page.data.total, page.data.busyId], [1, 1, ''])
})

test('two quick taps never send two deletes', async t => {
  const wx = fakeWx(t)
  let finish = () => {}
  const deleted = []
  patch(t, 'deleteMyReview', id => new Promise(resolve => { deleted.push(id); finish = () => resolve({ deleted: true, id }) }))
  patch(t, 'getMyReviews', async () => ({ items: [review('a'), review('b')], total: 2, page: 1, page_size: 20 }))
  const page = loadPage()
  page.onShow()
  await settle()
  page.deleteReview(tap('a'))
  page.deleteReview(tap('a'))
  await settle()
  assert.equal(wx.calls.showModal.length, 2, '两个确认框都弹了出来')
  assert.equal(deleted.length, 1, '只发了一个请求')
  assert.equal(page.data.busyId, 'a')
  page.deleteReview(tap('b'))
  await settle()
  assert.equal(deleted.length, 1, '删除中点别的不发')
  finish()
  await settle(); await settle()
  assert.equal(page.data.busyId, '')
})

test('deleting the last row on a page while older pages remain reloads the list', async t => {
  fakeWx(t)
  const asked = []
  patch(t, 'deleteMyReview', async id => ({ deleted: true, id }))
  patch(t, 'getMyReviews', async query => {
    asked.push(query.page)
    return query.page === 1
      ? { items: Array.from({ length: 20 }, (_, index) => review(`p${index}`)), total: 25, page: 1, page_size: 20 }
      : { items: [], total: 24, page: 2, page_size: 20 }
  })
  const page = loadPage()
  page.onShow()
  await settle()
  page.deleteReview(tap('p0'))
  await settle(); await settle()
  // 后面还有没读出来的页：重新读一遍，接页时才不会漏掉一条。
  assert.deepEqual(asked, [1, 1])
  assert.equal(page.data.total, 25)
})

test('a review that is already gone refreshes the list; other failures keep the row and show the message', async t => {
  const wx = fakeWx(t)
  let asked = 0
  patch(t, 'getMyReviews', async () => { asked++; return { items: [review('a'), review('b')], total: 2, page: 1, page_size: 20 } })
  patch(t, 'deleteMyReview', async () => { throw Object.assign(new Error('评价不存在。'), { statusCode: 404, code: 'REVIEW_NOT_FOUND' }) })
  const page = loadPage()
  page.onShow()
  await settle()
  page.deleteReview(tap('a'))
  await settle(); await settle()
  assert.deepEqual([asked, wx.calls.showToast.at(-1).title, page.data.busyId], [2, '这条评价已经不在了', ''])
  const limited = loadPage()
  patch(t, 'deleteMyReview', async () => { throw Object.assign(new Error('删除太频繁，请稍后再试。'), { statusCode: 429, code: 'RATE_LIMITED' }) })
  limited.onShow()
  await settle()
  limited.deleteReview(tap('a'))
  await settle(); await settle()
  assert.deepEqual([limited.data.reviews.length, limited.data.total, limited.data.busyId], [2, 2, ''], '这一条还在，也没有卡在「删除中」')
  assert.equal(wx.calls.showToast.at(-1).title, '删除太频繁，请稍后再试。')
})

test('a login that expired while deleting clears the session and shows the login prompt', async t => {
  const wx = fakeWx(t)
  patch(t, 'getMyReviews', async () => ({ items: [review('a')], total: 1, page: 1, page_size: 20 }))
  patch(t, 'deleteMyReview', async () => { throw Object.assign(new Error('登录已失效'), { statusCode: 401, code: 'AUTH_REQUIRED' }) })
  const page = loadPage()
  page.onShow()
  await settle()
  page.deleteReview(tap('a'))
  await settle(); await settle()
  assert.deepEqual([page.data.loggedIn, page.data.reviews, page.data.busyId, page.data.loading], [false, [], '', false])
  assert.equal(authSession.readSession(), null, '本机的登录态已经清掉')
})

test('a response that arrives after a newer request, or after the account changed, never lands', async t => {
  const wx = fakeWx(t)
  const resolvers = []
  patch(t, 'getMyReviews', () => new Promise(resolve => { resolvers.push(resolve) }))
  const list = (id, total = 1) => ({ items: [review(id)], total, page: 1, page_size: 20 })
  const page = loadPage()
  page.onShow()
  page.load()
  assert.deepEqual([resolvers.length, page.data.loading], [2, true])
  // 第一次请求的结果后到：它已经过期，不落地。
  resolvers[0](list('old'))
  await settle()
  assert.deepEqual([page.data.reviews, page.data.loading], [[], true])
  resolvers[1](list('new'))
  await settle()
  assert.deepEqual([page.data.reviews.map(item => item.id), page.data.loading], [['new'], false])
  // 等待期间换了账号：这一个结果不用，按新账号再读一次。
  page.load()
  assert.equal(resolvers.length, 3)
  wx.setStored({ ...SESSION, token: 'anothertokenabcdef123456', user: { id: 2 } })
  resolvers[2](list('old-account'))
  await settle()
  assert.equal(resolvers.length, 4, '为新的账号又发了一次请求')
  assert.deepEqual([page.data.reviews, page.data.loading], [[], true], '重新读的时候先清空列表、显示加载中')
  resolvers[3](list('new-account'))
  await settle()
  assert.deepEqual([page.data.reviews.map(item => item.id), page.data.loading], [['new-account'], false])
})

test('the template offers edit and delete on every row, a login prompt and a load-more button', () => {
  const template = fs.readFileSync(path.join(root, 'miniprogram/pages/my-reviews/index.wxml'), 'utf8')
  assert.match(template, /class="card empty-record" wx:if="\{\{!loggedIn && !loading\}\}"/)
  assert.match(template, /bindtap="goLogin">去微信登录</)
  assert.match(template, /class="status \{\{item\.status_class\}\}">\{\{item\.status_label\}\}/)
  assert.match(template, /disabled="\{\{!item\.editable \|\| busyId\}\}" data-id="\{\{item\.id\}\}" bindtap="editReview">修改</)
  assert.match(template, /loading="\{\{busyId === item\.id\}\}" disabled="\{\{busyId\}\}" data-id="\{\{item\.id\}\}" bindtap="deleteReview">删除</)
  assert.match(template, /wx:if="\{\{item\.hint\}\}">\{\{item\.hint\}\}/)
  assert.match(template, /wx:if="\{\{loggedIn && hasMore && !loading && !error\}\}"[\s\S]*bindtap="loadMore">加载更多</)
  assert.doesNotMatch(template, /服务器/, '给用户看的文字里不提服务器')
})
