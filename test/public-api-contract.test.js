const test = require('node:test')
const assert = require('node:assert/strict')
const fixtures = require('./fixtures/public-api')
const { adaptCourse, adaptResourceList, createPublicApi } = require('../miniprogram/services/public-api')
const { validDownloadUrl } = require('../miniprogram/utils/resource-download')

function transportFixture() {
  const calls = []
  // /network/access 依次返回：开启限制（带后台配置的标题与正文）、未开启限制。
  const access = [
    { campus: false, mode: 'enforced', ip: '203.0.113.9', title: '仅校园网可下', message: '请连接校园网后下载' },
    { campus: true, mode: 'off', ip: '198.51.100.7' },
  ]
  return {
    calls,
    async get(path, data, options) {
      calls.push({ method: 'GET', path, data, ...(options ? { options } : {}) })
      if (path === '/network/access') return access.shift()
      if (path === '/home') return fixtures.home
      if (path === '/courses') return fixtures.courses
      if (path.endsWith('/resources')) return fixtures.resources
      if (path === `/courses/${fixtures.course.id}`) return fixtures.course
      if (path === '/review-groups') return { items: [fixtures.reviewGroup], total: 1 }
      if (path === '/review-groups/group-key') return fixtures.reviewGroup
      if (path === '/me') return { user: { id: 7, nickname: '小紫', avatar_url: '', has_web_password: true, phone_verified: true } }
      if (path === '/me/favorites') return { items: [{ course_id: fixtures.course.id, name: fixtures.course.name, term: '大一上', group: '通识选修课' }], total: 1, page: 1, page_size: 100 }
      if (path === '/me/reviews') return { items: [{ id: 'review-me', course_title: fixtures.course.name, teacher_name: '张老师', rating: 5, body: '正文', status: 'pending' }], total: 1, page: 1, page_size: 100 }
      if (path === '/me/feedback') return { items: [{ id: 'feedback-me', title: '问题', content: '正文', status: 'open' }], total: 1, page: 1, page_size: 100 }
      throw new Error(`unexpected GET ${path}`)
    },
    async post(path, data, options) {
      calls.push({ method: 'POST', path, data, ...(options ? { options } : {}) })
      if (path === '/auth/wechat') return { token: 'abcdefghijklmnopqrstuvwxyzABCDEFGH1234567890', expires_in: 2592000, user: { id: 7, nickname: '' } }
      if (path === '/me/profile') return { user: { id: 7, nickname: data.nickname, avatar_url: '' } }
      if (path === '/me/web-password') return { ok: true }
      if (path === '/me/delete-account') return { deleted: true, note: '账号绑定关系已删除，已发布内容保留。' }
      if (path === '/auth/logout') return { revoked: true }
      if (path === '/favorites') return { favorited: true, created: true, total: 1 }
      return { submitted: true, pending: true }
    },
    async put(path, data, options) {
      calls.push({ method: 'PUT', path, data, ...(options ? { options } : {}) })
      if (path.startsWith('/reviews/')) return { review_id: 'review/with space', helpful_count: data.reaction ? 3 : 2, viewer_reaction: data.reaction }
      return {}
    },
    async delete(path, data, options) {
      calls.push({ method: 'DELETE', path, data, ...(options ? { options } : {}) })
      return { favorited: false, removed: true, total: 0 }
    }
  }
}

test('course and resource adapters keep only the documented public DTO', () => {
  const course = adaptCourse(fixtures.course)
  const resource = adaptResourceList(fixtures.resources).items[0]
  assert.equal(course.id, fixtures.course.id)
  assert.equal(course.group, '通识选修课')
  assert.equal('basePath' in course, false)
  assert.equal('source' in course, false)
  assert.equal(resource.download_url, 'https://resources.nkustudy.top/resources/test.pdf')
  assert.equal('path' in resource, false)
})

test('course requests use only the server filter contract and enforce page_size <= 100', async () => {
  const transport = transportFixture()
  const api = createPublicApi(transport)
  await api.getCourses({ q: '概率论', group: '通识选修课', term: '大一上', tag: '数学', assessment: '绩点制', category: '旧分类', sort: '旧排序', page_size: 200 })
  assert.deepEqual(transport.calls[0], { method: 'GET', path: '/courses', data: { page: 1, page_size: 100, q: '概率论', term: '大一上', group: '通识选修课', tag: '数学', assessment: '绩点制' } })
})

test('reviews use group endpoints and the one-rating submission body', async () => {
  const transport = transportFixture()
  const api = createPublicApi(transport)
  const course = await api.getCourse(fixtures.course.id)
  const groups = await api.getCourseReviewGroups(course)
  assert.equal(groups[0].items[0].rating, 5)
  await api.submitReview({ course_id: course.id, teacher: '张老师', rating: 5, tags: ['讲解清晰'], body: '正文', anonymous: true, difficulty: 1 })
  assert.deepEqual(transport.calls.at(-1), { method: 'POST', path: '/reviews', data: { course_id: course.id, catalog_course_id: '', course_title: '', teacher: '张老师', rating: 5, tags: ['讲解清晰'], body: '正文', anonymous: false }, options: { auth: 'required' } })

  await api.submitReview({ catalog_course_id: 'cat-e-course', teacher: '高老师', rating: 5, body: 'E 课正文', anonymous: true })
  assert.deepEqual(transport.calls.at(-1), { method: 'POST', path: '/reviews', data: { course_id: '', catalog_course_id: 'cat-e-course', course_title: '', teacher: '高老师', rating: 5, tags: [], body: 'E 课正文', anonymous: false }, options: { auth: 'required' } })

  await api.submitReview({ course_title: '3D 打印及应用', teacher: '李老师', rating: 4, body: '历史课程正文', anonymous: true })
  assert.deepEqual(transport.calls.at(-1), { method: 'POST', path: '/reviews', data: { course_id: '', catalog_course_id: '', course_title: '3D 打印及应用', teacher: '李老师', rating: 4, tags: [], body: '历史课程正文', anonymous: false }, options: { auth: 'required' } })
})

test('helpful reactions use the protected PUT contract and support cancellation', async () => {
  const transport = transportFixture()
  const api = createPublicApi(transport)
  const marked = await api.setReviewReaction('review/with space', 'up')
  const cancelled = await api.setReviewReaction('review/with space', null)

  assert.deepEqual(marked, { review_id: 'review/with space', helpful_count: 3, viewer_reaction: 'up' })
  assert.deepEqual(cancelled, { review_id: 'review/with space', helpful_count: 2, viewer_reaction: null })
  assert.deepEqual(transport.calls, [
    { method: 'PUT', path: '/reviews/review%2Fwith%20space/reaction', data: { reaction: 'up' }, options: { auth: 'required' } },
    { method: 'PUT', path: '/reviews/review%2Fwith%20space/reaction', data: { reaction: null }, options: { auth: 'required' } }
  ])
})

test('authentication, favorites and personal reviews follow the protected server contract', async () => {
  const transport = transportFixture()
  const api = createPublicApi(transport)
  const login = await api.loginWechat('wechat-code')
  const user = await api.getMe()
  const favorites = await api.getFavorites({ page_size: 500 })
  const reviews = await api.getMyReviews({ page_size: 500 })
  const feedback = await api.getMyFeedback({ page_size: 500 })
  await api.updateProfile({ nickname: '新昵称' })
  const password = await api.setWebPassword(' pass word ')
  await api.addFavorite(fixtures.course.id)
  await api.removeFavorite('course/with space')
  const deletion = await api.deleteMyAccount()
  await api.logout()

  assert.equal(login.expires_in, 2592000)
  assert.equal(user.nickname, '小紫')
  assert.equal(user.has_web_password, true)
  assert.equal(user.phone_verified, true)
  assert.equal(favorites.total, 1)
  assert.equal(reviews.items[0].status, 'pending')
  assert.equal(feedback.items[0].status, 'open')
  assert.equal(password.ok, true)
  assert.equal(deletion.deleted, true)
  assert.equal(deletion.pending, false)
  assert.equal(deletion.note, '账号绑定关系已删除，已发布内容保留。')
  assert.deepEqual(transport.calls.filter(call => call.options).map(call => ({ method: call.method, path: call.path, auth: call.options.auth, data: call.data })), [
    { method: 'GET', path: '/me', auth: 'required', data: undefined },
    { method: 'GET', path: '/me/favorites', auth: 'required', data: { page: 1, page_size: 100 } },
    { method: 'GET', path: '/me/reviews', auth: 'required', data: { page: 1, page_size: 100 } },
    { method: 'GET', path: '/me/feedback', auth: 'required', data: { page: 1, page_size: 100 } },
    { method: 'POST', path: '/me/profile', auth: 'required', data: { nickname: '新昵称' } },
    { method: 'POST', path: '/me/web-password', auth: 'required', data: { password: ' pass word ' } },
    { method: 'POST', path: '/favorites', auth: 'required', data: { course_id: fixtures.course.id } },
    { method: 'DELETE', path: '/favorites/course%2Fwith%20space', auth: 'required', data: undefined },
    { method: 'POST', path: '/me/delete-account', auth: 'required', data: undefined },
    { method: 'POST', path: '/auth/logout', auth: 'required', data: undefined }
  ])
})

test('account deletion keeps the queued state and the server note', async () => {
  const queued = { deleted: false, pending: true, note: '账号已停用，部分资料仍在清理中，请勿重复提交。' }
  const queuedApi = createPublicApi({ async post(path, data, options) {
    assert.deepEqual([path, data, options], ['/me/delete-account', undefined, { auth: 'required' }])
    return queued
  } })
  assert.deepEqual(await queuedApi.deleteMyAccount(), queued)
  const doneApi = createPublicApi({ async post() { return { deleted: true, note: ' 账号绑定关系已删除，已发布内容保留。 ' } } })
  assert.deepEqual(await doneApi.deleteMyAccount(), { deleted: true, pending: false, note: '账号绑定关系已删除，已发布内容保留。' })
  // 没有 pending 字段的旧响应按「已完成」处理。
  const legacyApi = createPublicApi({ async post() { return { deleted: true } } })
  assert.deepEqual(await legacyApi.deleteMyAccount(), { deleted: true, pending: false, note: '' })
})

test('download URLs accept only the configured HTTPS resource origin', () => {
  assert.equal(validDownloadUrl('https://resources.nkustudy.top/resources/test.pdf'), true)
  assert.equal(validDownloadUrl('http://resources.nkustudy.top/resources/test.pdf'), false)
  assert.equal(validDownloadUrl('https://example.com/resources/test.pdf'), false)
})

test('the network check keeps the campus verdict, the mode and the website-configured notice', async () => {
  const transport = transportFixture()
  const api = createPublicApi(transport)
  assert.deepEqual(await api.getNetworkAccess(), { ip: '203.0.113.9', campus: false, mode: 'enforced', title: '仅校园网可下', message: '请连接校园网后下载' })
  assert.deepEqual(await api.getNetworkAccess(), { ip: '198.51.100.7', campus: true, mode: 'off', title: '', message: '' })
  assert.deepEqual(transport.calls.map(call => call.path), ['/network/access', '/network/access'])
})

test('anonymous browsing has zero calls to unsupported or management endpoints', async () => {
  const transport = transportFixture()
  const api = createPublicApi(transport)
  await api.getHome()
  await api.getCourses({})
  await api.getCourseResources(fixtures.course.id)
  await api.getReviewGroups()
  const paths = transport.calls.map(call => call.path)
  assert.equal(paths.some(path => /admin|submissions|reports/.test(path)), false)
})

test('authors read, edit and delete their own review through the protected contract', async () => {
  // 2026-12-23 负责人提出：用户要能修改、删除自己的评价。三条都要登录；只能动自己的（别人的和不存在的一样 404）。
  const calls = []
  const api = createPublicApi({
    async get(path, data, options) {
      calls.push({ method: 'GET', path, data, auth: options && options.auth })
      if (path === '/me/reviews/review%2F1') return { id: 'review/1', course_title: '课', teacher_name: '师', rating: 4, body: '改过的正文', tags: [], status: 'pending', hidden: false }
      if (path === '/me/reviews/missing') return {}
      throw new Error(`unexpected GET ${path}`)
    },
    async put(path, data, options) {
      calls.push({ method: 'PUT', path, data, auth: options && options.auth })
      return { review: { id: 'review/1', rating: 4, body: '改过的正文', status: 'approved' }, pending: false }
    },
    async delete(path, data, options) {
      calls.push({ method: 'DELETE', path, data, auth: options && options.auth })
      return { deleted: true, id: 'review/1' }
    }
  })
  const own = await api.getMyReview('review/1')
  assert.deepEqual([own.id, own.rating, own.body, own.status, own.hidden], ['review/1', 4, '改过的正文', 'pending', false])
  const saved = await api.updateMyReview('review/1', { rating: 4, body: ' 改过的正文 ' })
  assert.deepEqual([saved.pending, saved.review.status, saved.review.rating], [false, 'approved', 4])
  const removed = await api.deleteMyReview('review/1')
  assert.deepEqual(removed, { deleted: true, id: 'review/1' })
  assert.deepEqual(calls, [
    { method: 'GET', path: '/me/reviews/review%2F1', data: undefined, auth: 'required' },
    { method: 'PUT', path: '/reviews/review%2F1', data: { rating: 4, body: '改过的正文' }, auth: 'required' },
    { method: 'DELETE', path: '/reviews/review%2F1', data: undefined, auth: 'required' }
  ])
  // 标签没给就不带：小程序的写评价页没有标签输入，带上空的会把网页上填的标签清掉。
  calls.length = 0
  await api.updateMyReview('review/1', { rating: 5, body: '正文', tags: ['讲解清晰'] })
  assert.deepEqual(calls[0].data, { rating: 5, body: '正文', tags: ['讲解清晰'] })
  assert.equal(await api.getMyReview('missing'), null, '读不到内容时给 null，页面据此提示「不存在」')
})

test('confirming a web login for another site calls that site with an in-memory token and leaves the local session alone', async () => {
  // 2026-12-24：测试站的网页登录二维码里带着站点代码，小程序替那个站点登录、验证手机号、确认。
  const calls = []
  const api = createPublicApi({
    async get(path, data, options) { calls.push({ method: 'GET', path, data, ...options }); return { user: { id: 99, nickname: '测试', phone_verified: false } } },
    async post(path, data, options) {
      calls.push({ method: 'POST', path, data, ...options })
      if (path === '/auth/wechat') return { token: 'stg-token', expires_in: 3600, user: { id: 99 } }
      return path === '/auth/web-login/confirm' ? { confirmed: true } : { ok: true }
    }
  })
  const site = api.webLoginSite('stg')
  const base = 'https://new.nkustudy.top/api/v1'
  assert.deepEqual([site.name, await site.login(' wx-code ')], ['NKUStudy 测试站', 'stg-token'])
  const me = await site.me('stg-token')
  assert.deepEqual([me.id, me.phone_verified], [99, false])
  await site.verifyPhone('stg-token', 'phone-code')
  assert.deepEqual(await site.confirm('stg-token', 'ticket-123456'), { confirmed: true })
  assert.deepEqual(calls, [
    { method: 'POST', path: '/auth/wechat', data: { code: 'wx-code' }, baseUrl: base, token: '' },
    { method: 'GET', path: '/me', data: undefined, baseUrl: base, token: 'stg-token' },
    { method: 'POST', path: '/auth/phone-verify', data: { code: 'phone-code' }, baseUrl: base, token: 'stg-token' },
    { method: 'POST', path: '/auth/web-login/confirm', data: { ticket: 'ticket-123456' }, baseUrl: base, token: 'stg-token' }
  ])
  assert.deepEqual([api.webLoginSite('nope'), api.webLoginSite(''), api.webLoginSite(undefined)], [null, null, null], '不认识的站点代码给 null')
  assert.equal(Object.isFrozen(site), true)
})
