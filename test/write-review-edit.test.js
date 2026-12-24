const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

// 写评价页的「修改模式」（2026-12-23 负责人提出：用户要能修改、删除自己的评价）。
// 带着评价编号进来：按编号读出自己那一条，带入评分和内容；课程和老师只读；保存时只发评分和内容。
const SESSION = { token: 'testtokenabcdef123456', expires_at: Date.now() + 86400000, user: { id: 1 } }
let stored = SESSION
const toasts = []
const titles = []
let navigatedBack = 0
global.wx = {
  showToast: options => toasts.push(options.title),
  showModal: () => {},
  navigateBack: () => { navigatedBack++ },
  navigateTo: () => {},
  switchTab: () => {},
  setNavigationBarTitle: options => titles.push(options.title),
  getStorageSync: () => stored,
  removeStorageSync: () => { stored = null }
}
global.Page = () => {}
const { createWriteReviewPage, EDIT_SAVED_BACK_DELAY_MS } = require('../miniprogram/pages/write-review/index.js')

const own = (extra = {}) => ({
  id: 'r1', course_title: '中文课程', teacher_name: '张老师', rating: 5, body: '原来的评价内容，字数足够长。', tags: ['讲解清晰'],
  status: 'approved', hidden: false, created_at: '2026-12-01T00:00:00.000Z', updated_at: '2026-12-01T00:00:00.000Z', ...extra
})

function fakeApi(overrides = {}) {
  const calls = { update: [], submit: 0 }
  return {
    calls,
    getHome: async () => ({ review_submission: { min_length: 5, moderation_required: false } }),
    getMyReview: async () => own(),
    updateMyReview: async (id, input) => { calls.update.push([id, input]); return { review: own({ ...input }), pending: false } },
    submitReview: async () => { calls.submit++; throw new Error('修改模式不该发一条新评价') },
    ...overrides
  }
}

function makePage(api) {
  const page = createWriteReviewPage(api)
  page.setData = function (patch) { Object.assign(this.data, patch) }
  page.data = Object.assign({}, page.data)
  const submit = page.submit.bind(page)
  // 保存成功后页面会等一会儿再返回；测试不等它，把那个定时器收掉。
  page.submit = async () => {
    const result = await submit()
    clearTimeout(page._editBackTimer)
    return result
  }
  return page
}

async function openEdit(api) {
  const page = makePage(api)
  page.onLoad({ review_id: 'r1' })
  await page.prepare()
  return page
}

test('opening with a review id enters edit mode, fills the form from the author’s own review and keeps no local draft', async () => {
  const api = fakeApi()
  const page = await openEdit(api)
  assert.deepEqual([page.data.editMode, page.data.reviewId], [true, 'r1'])
  assert.deepEqual([page.data.course.name, page.data.teacher, page.data.rating, page.data.body, page.data.tags], ['中文课程', '张老师', 5, '原来的评价内容，字数足够长。', ['讲解清晰']])
  assert.deepEqual([page.data.loading, page.data.error, page.data.pickerMode, page.data.isLoggedIn, page.data.minLength], [false, '', false, true, 5])
  assert.equal(page._draft, undefined, '修改不用本机草稿：原来的内容在站点上')
  assert.deepEqual(titles, ['修改评价'], '标题栏写明是修改')
  assert.equal(api.calls.submit, 0)
})

test('saving in edit mode sends only the rating and the text, then goes back; the message follows the verdict', async () => {
  const api = fakeApi()
  const page = await openEdit(api)
  page.setRating({ currentTarget: { dataset: { score: '3' } } })
  page.inputBody({ detail: { value: '作者改过的评价内容，字数依然足够长。' } })
  global.getCurrentPages = () => [page]
  navigatedBack = 0
  toasts.length = 0
  await page.submit()
  assert.deepEqual(api.calls.update, [['r1', { rating: 3, body: '作者改过的评价内容，字数依然足够长。' }]], '不带课程、老师、标签')
  assert.equal(api.calls.submit, 0)
  assert.deepEqual([toasts, page.data.submitting, page._reviewSubmitted], [['已保存'], false, true])
  page.backAfterEdit()
  assert.equal(navigatedBack, 1)
  assert.equal(EDIT_SAVED_BACK_DELAY_MS >= 600, true, '提示停留一会儿再返回')
  // 站点开着先审后发：改完要等审核，提示语不一样。
  const pendingApi = fakeApi({ updateMyReview: async (id, input) => { pendingApi.calls.update.push([id, input]); return { review: own({ ...input }), pending: true } } })
  const pending = await openEdit(pendingApi)
  toasts.length = 0
  await pending.submit()
  assert.deepEqual(toasts, ['已保存，等待审核'])
  delete global.getCurrentPages
})

test('edit checks the score and the length only; the teacher does not have to be touched', async () => {
  const api = fakeApi()
  const page = await openEdit(api)
  toasts.length = 0
  for (const rating of [0, 6, 2.5]) {
    page.setData({ rating })
    await page.submit()
  }
  page.setData({ rating: 5, body: '太短' })
  await page.submit()
  assert.deepEqual([api.calls.update.length, toasts[0], new Set(toasts).size], [0, '请完成评分并填写至少 5 字', 1])
})

test('a hidden review explains why it cannot be edited; a vanished one is reported; neither can be saved', async () => {
  const hiddenApi = fakeApi({ getMyReview: async () => own({ hidden: true, status: 'approved' }) })
  const hidden = await openEdit(hiddenApi)
  assert.deepEqual([hidden.data.loading, hidden.data.error], [false, '这条评价已被隐藏，不能修改；可以在「我的评价」里删除它。'])
  hidden.setData({ rating: 1 })
  await hidden.submit()
  assert.equal(hiddenApi.calls.update.length, 0, '页面报错的时候保存按钮点不动')
  const gone = await openEdit(fakeApi({ getMyReview: async () => null }))
  assert.deepEqual([gone.data.loading, gone.data.error], [false, '这条评价不存在，可能已经被删除。'])
  const failed = await openEdit(fakeApi({ getMyReview: async () => { throw new Error('网络连接失败') } }))
  assert.equal(failed.data.error, '网络连接失败')
})

test('saving after the login expired goes back to the login block; a vanished or hidden review is explained on the page; other errors toast and stay', async () => {
  const expired = Object.assign(new Error('登录已失效'), { statusCode: 401, code: 'AUTH_REQUIRED' })
  const page = await openEdit(fakeApi({ updateMyReview: async () => { throw expired } }))
  stored = SESSION
  await page.submit()
  assert.deepEqual([stored, page.data.isLoggedIn, page.data.submitting], [null, false, false])
  assert.match(page.data.loginMessage, /已失效/)
  stored = SESSION
  const vanished = await openEdit(fakeApi({ updateMyReview: async () => { throw Object.assign(new Error('评价不存在。'), { statusCode: 404, code: 'REVIEW_NOT_FOUND' }) } }))
  await vanished.submit()
  assert.deepEqual([vanished.data.error, vanished.data.submitting], ['评价不存在。', false])
  const noisy = await openEdit(fakeApi({ updateMyReview: async () => { throw Object.assign(new Error('修改太频繁，请稍后再试。'), { statusCode: 429, code: 'RATE_LIMITED' }) } }))
  toasts.length = 0
  await noisy.submit()
  assert.deepEqual([noisy.data.error, noisy.data.submitting, toasts], ['', false, ['修改太频繁，请稍后再试。']])
})

test('a double tap never saves twice, and a logged-out deep link with a review id stops before loading anything', async () => {
  let finish = () => {}
  const api = fakeApi({ updateMyReview: (id, input) => new Promise(resolve => { api.calls.update.push([id, input]); finish = () => resolve({ review: own({ ...input }), pending: false }) }) })
  const page = await openEdit(api)
  const saving = page.submit()
  await page.submit()
  assert.equal(api.calls.update.length, 1)
  finish()
  await saving
  stored = null
  let calls = 0
  const unexpected = async () => { calls++; return {} }
  const loggedOut = makePage({ getHome: unexpected, getMyReview: unexpected, updateMyReview: unexpected, submitReview: unexpected })
  loggedOut.onLoad({ review_id: 'r1' })
  await loggedOut.prepare()
  await loggedOut.submit()
  assert.deepEqual([loggedOut.data.isLoggedIn, loggedOut.data.loading, calls], [false, false, 0])
  stored = SESSION
})

test('in edit mode coming back to the page neither opens the course picker nor restores a draft over the review', async () => {
  const api = fakeApi()
  const page = await openEdit(api)
  const body = page.data.body
  page.onShow()
  assert.deepEqual([page.data.body, page.data.pickerMode, page._draft], [body, false, undefined])
})

test('the form in edit mode: course and teacher are read-only, there is no draft bar, and the button says 保存修改', () => {
  const template = fs.readFileSync(path.join(__dirname, '../miniprogram/pages/write-review/index.wxml'), 'utf8')
  assert.match(template, /<text wx:if="\{\{!editMode\}\}" class="course-change-link" bindtap="reselectCourse">更换<\/text>/)
  assert.match(template, /<view class="draft-bar" wx:if="\{\{!editMode\}\}">/)
  assert.match(template, /<view wx:if="\{\{editMode\}\}" class="section field"><text class="field-label">任课教师<\/text><view class="teacher-readonly">\{\{teacher\}\}<\/view>/)
  assert.match(template, /<view wx:else class="section field"><text class="field-label">任课教师<\/text><input/)
  assert.match(template, /bindtap="submit">\{\{editMode \? '保存修改' : \(moderationRequired \? '提交审核' : '提交评价'\)\}\}<\/button>/)
  assert.doesNotMatch(template, /服务器/)
})
