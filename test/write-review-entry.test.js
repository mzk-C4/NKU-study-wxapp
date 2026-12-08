const test = require('node:test')
const assert = require('node:assert/strict')

global.wx = {
  showToast: () => {}, showModal: () => {}, navigateBack: () => {}, navigateTo: () => {}, switchTab: () => {},
  getStorageSync: () => ({ token: 'testtokenabcdef123456', expires_at: Date.now() + 86400000, user: { id: 1 } })
}
global.Page = () => {}
const { createWriteReviewPage, buildPickerEntries, filterEntries } = require('../miniprogram/pages/write-review/index.js')

function fakeApi(overrides = {}) {
  return {
    getHome: async () => ({ review_submission: { min_length: 5, moderation_required: false } }),
    getCourse: async (id) => ({ id, name: id === 'c1' ? '中文课程' : '课程', group: '通识选修课', teacher_groups: [{ teacher_name: '张老师' }] }),
    getReviewGroups: async () => ({
      items: [
        { group_key: 'k1', course_name: '3D 打印及应用', teacher_name: '李老师', review_count: 3, matched: false },
        { group_key: 'k2', course_name: '3D 打印及应用', teacher_name: '王老师', review_count: 2, matched: false },
        { group_key: 'k3', course_name: '中文课程', teacher_name: '张老师', review_count: 2, matched: true }
      ]
    }),
    getSearchData: async () => ({
      courses: [
        { id: 'c1', name: '中文课程' },
        { id: 'c2', name: '高等数学' }
      ],
      catalog: [
        { id: 'cat-1', name: '20世纪中国史学与史家', teachers: ['朱洪斌'] },
        { id: 'cat-2', name: '中国近现代史纲要', teachers: ['朱洪斌'] },
        { id: 'cat-3', name: '定量化学分析', teachers: ['邱晓航'] }
      ],
      groups: []
    }),
    submitReview: async (payload) => { fakeApi.lastSubmit = payload; return { submitted: true } },
    ...overrides
  }
}

function makePage(api) {
  const page = createWriteReviewPage(api)
  page.setData = function (patch) { Object.assign(this.data, patch) }
  page.data = Object.assign({}, page.data)
  return page
}

test('new reviews require an explicit score from one to five; no default five-star submission', async () => {
  let submitted = 0
  const page = makePage(fakeApi({ submitReview: async () => { submitted++; return {} } }))
  assert.equal(page.data.rating, 0)
  await page.onLoad({ course_id: 'c1' })
  await page.prepare()
  page.setData({ teacher: '张老师', body: '这是一段足够长的真实课程体验评价。' })
  for (const rating of [0, 6, -1, 2.5, '5', NaN]) {
    page.setData({ rating })
    await page.submit()
    assert.equal(submitted, 0)
  }
  page.setRating({ currentTarget: { dataset: { score: '4' } } })
  assert.equal(page.data.rating, 4)
  page.setData({ submitting: true })
  page.setRating({ currentTarget: { dataset: { score: '1' } } })
  assert.equal(page.data.rating, 4, 'submitting locks the score')
})

test('picker entries merge sources with review stats and derive course teachers from groups', () => {
  const entries = buildPickerEntries(
    { items: [
      { course_name: '3D 打印及应用', teacher_name: '李老师', review_count: 3 },
      { course_name: '3D 打印及应用', teacher_name: '王老师', review_count: 2 },
      { course_name: '中文课程', teacher_name: '张老师', review_count: 2 }
    ] },
    { items: [
      { id: 'c1', name: '中文课程', group: '通识选修课', review_count: 2 },
      { id: 'c2', name: '高等数学', group: '通识必修课', review_count: 0 }
    ] },
    { items: [{ id: 'cat-1', name: '20世纪中国史学与史家', teachers: ['朱洪斌'] }] }
  )
  assert.equal(entries.length, 4, 'manifest 2 门 + 历史组 1 门 + 目录 1 门')
  const groupEntry = entries.find(entry => entry.type === 'group')
  assert.equal(groupEntry.sub, '共5条评价，已有老师：李老师、王老师')
  const courseEntry = entries.find(entry => entry.type === 'course' && entry.id === 'c1')
  assert.deepEqual(courseEntry.teachers, ['张老师'], '课程条目老师由评价组统计派生')
  assert.equal(courseEntry.sub, '共2条评价，已有老师：张老师')
  const emptyEntry = entries.find(entry => entry.name === '高等数学')
  assert.equal(emptyEntry.sub, '暂时没有评价')
  const catalogEntry = entries.find(entry => entry.type === 'catalog')
  assert.equal(catalogEntry.catalogCourseId, 'cat-1')
  assert.equal(catalogEntry.sub, '暂时没有评价')
})

test('picker loads full search data once and filters locally without server search', async () => {
  const api = fakeApi()
  let catalogCalls = 0
  api.getCatalog = async () => { catalogCalls += 1; return { items: [] } }
  const page = makePage(api)
  page.onLoad({})
  await page.prepare()
  assert.equal(page.data.pickerMode, true)
  assert.ok(page.data.pickerEntries.length >= 5, '课程库+目录池+历史组全部本地化')
  await page.inputPickerKeyword({ detail: { value: '史学' } })
  assert.ok(page.data.pickerFiltered.some(entry => entry.type === 'catalog' && entry.name === '20世纪中国史学与史家'))
  assert.equal(catalogCalls, 0, '不再向服务器发起目录搜索')
  const catalogEntry = page.data.pickerFiltered.find(entry => entry.type === 'catalog')
  page.setData({ pickerFiltered: [catalogEntry] })
  page.tapPickerEntry({ currentTarget: { dataset: { index: 0 } } })
  assert.equal(page.data.isCatalogMode, true)
  page.setData({ teacher: '朱洪斌', rating: 5, body: '讲得非常出色，推荐选择' })
  await page.submit()
  assert.equal(fakeApi.lastSubmit.catalog_course_id, 'cat-1')
  assert.equal(fakeApi.lastSubmit.course_id, undefined)
})

test('filterEntries ranks substring above subsequence abbreviation matches', () => {
  const entries = [
    { key: 'a', type: 'course', name: '高等数学B（上）', teachers: [], sub: '' },
    { key: 'b', type: 'course', name: '高等数学A（上）', teachers: [], sub: '' },
    { key: 'c', type: 'course', name: '数学文化与数学史', teachers: [], sub: '' }
  ]
  const byName = (list) => list.map(entry => entry.name)
  // 连续子串命中优先展示，但按序缩写命中不截断（排序合并）
  assert.deepEqual(byName(filterEntries(entries, '数学文化')), ['数学文化与数学史'])
  assert.deepEqual(byName(filterEntries(entries, '高数')), ['高等数学B（上）', '高等数学A（上）'])
  const mixed = [
    { key: 'x', type: 'course', name: '中国文化概论', teachers: [], sub: '' },
    { key: 'y', type: 'course', name: '化学概论', teachers: [], sub: '' }
  ]
  assert.deepEqual(byName(filterEntries(mixed, '化概')), ['中国文化概论', '化学概论'], '连续命中在前，缩写命中紧随其后')
  // 单字查询退化为包含匹配
  assert.equal(filterEntries(entries, '高').length, 2)
  assert.equal(filterEntries(entries, '').length, 3)
})

test('filterEntries supports abbreviation, partial and teacher matching', () => {
  const entries = [
    { key: 'a', type: 'catalog', name: '中国近现代史纲要', teachers: ['朱洪斌'] },
    { key: 'b', type: 'catalog', name: '定量化学分析', teachers: ['邱晓航'] },
    { key: 'c', type: 'group', name: '3D 打印及应用', teachers: ['李四', '王五'] },
    { key: 'd', type: 'course', name: '大学语文', teachers: [] }
  ]
  // 缩写按序取字：史纲 -> 中国近现代史纲要
  assert.deepEqual(filterEntries(entries, '史纲').map(e => e.name), ['中国近现代史纲要'])
  // 老师仅对评价组条目生效（连续子串）
  assert.deepEqual(filterEntries(entries, '王五').map(e => e.name), ['3D 打印及应用'])
  // 部分按序兜底：定划分 -> 定量化学分析（3字命中2字）
  assert.deepEqual(filterEntries(entries, '定划分').map(e => e.name), ['定量化学分析'])
  // 老师不再匹配非评价组条目（课程/目录仅名称）
  assert.equal(filterEntries(entries, '邱晓航').length, 0)
  // 拼音/乱码无结果
  assert.equal(filterEntries(entries, 'xyz').length, 0)
})

test('no course_id opens picker mode and submits via course_title for groups', async () => {
  const api = fakeApi()
  const page = makePage(api)
  await new Promise(resolve => { page.onLoad({}); resolve() })
  await page.prepare()
  assert.equal(page.data.pickerMode, true)
  assert.ok(page.data.pickerEntries.length >= 2)
  // 选择历史组条目并提交
  const groupEntry = page.data.pickerEntries.find(entry => entry.type === 'group')
  page.setData({ pickerFiltered: [groupEntry] })
  page.tapPickerEntry({ currentTarget: { dataset: { index: 0 } } })
  await page.prepare()
  assert.equal(page.data.isGroupMode, true)
  assert.equal(page.data.course.name, '3D 打印及应用')
  assert.deepEqual(page.data.course.teacher_groups.map(item => item.teacher_name), ['李老师', '王老师'])
  page.setData({ teacher: '李老师', rating: 5, body: '讲得不错，收获很大' })
  await page.submit()
  assert.equal(fakeApi.lastSubmit.course_title, '3D 打印及应用')
  assert.equal(fakeApi.lastSubmit.course_id, undefined)
  assert.equal(fakeApi.lastSubmit.rating, 5)
})

test('course_title deep link skips the picker and submits to that group', async () => {
  const api = fakeApi()
  const page = makePage(api)
  page.onLoad({ course_title: '3D 打印及应用' })
  await page.prepare()
  assert.equal(page.data.isGroupMode, true)
  assert.equal(page.data.pickerMode, false)
  page.setData({ teacher: '王老师', rating: 4, body: '作业有点多，但收获很大' })
  await page.submit()
  assert.equal(fakeApi.lastSubmit.course_title, '3D 打印及应用')
})

test('a URL-encoded course_title from an existing review group is decoded, shown as the real name and matched with its teachers', async () => {
  // 从历史评价组进入时，course-reviews 页用 encodeURIComponent 传课程名；参数到本页时可能仍是编码的（如「网球初级」）。
  const encoded = encodeURIComponent('网球初级')
  assert.notEqual(encoded, '网球初级')
  const page = makePage(fakeApi({
    getReviewGroups: async () => ({
      items: [
        { group_key: 't1', course_name: '网球初级', teacher_name: '郭汶豪', review_count: 3, matched: false },
        { group_key: 't2', course_name: '网球初级', teacher_name: '马春波', review_count: 1, matched: false }
      ]
    })
  }))
  page.onLoad({ course_title: encoded })
  assert.equal(page.data.groupCourseTitle, '网球初级', '解码后才是课程名')
  assert.equal(page.data.isGroupMode, true)
  await page.prepare()
  assert.equal(page.data.pickerMode, false)
  assert.equal(page.data.course.name, '网球初级', '页面上显示的是课程名，不是一串百分号编码')
  assert.deepEqual(page.data.teacherOptions, ['郭汶豪', '马春波'], '能识别出这门课已有评价的老师')
  page.setData({ teacher: '郭汶豪', rating: 5, body: '老师讲得很细，入门足够了。' })
  await page.submit()
  assert.equal(fakeApi.lastSubmit.course_title, '网球初级', '提交给服务器的也是解码后的课程名')
})

test('course titles that are already decoded, or that merely contain a percent sign, are left alone', async () => {
  for (const title of ['3D 打印及应用', 'C++程序设计', '100%满意的课', '50%off 与 %zz 这类不是编码的写法']) {
    const page = makePage(fakeApi())
    page.onLoad({ course_title: title })
    assert.equal(page.data.groupCourseTitle, title, title)
  }
  const plus = makePage(fakeApi())
  plus.onLoad({ course_title: 'C%2B%2B%E7%A8%8B%E5%BA%8F%E8%AE%BE%E8%AE%A1' })
  assert.equal(plus.data.groupCourseTitle, 'C++程序设计', '编码过的加号也能还原')
})

test('course_id flow keeps original course_id submission', async () => {
  const api = fakeApi()
  const page = makePage(api)
  page.onLoad({ course_id: 'c1' })
  await page.prepare()
  assert.equal(page.data.isGroupMode, false)
  assert.equal(page.data.course.id, 'c1')
  page.setData({ teacher: '张老师', rating: 5, body: '课程质量很好，推荐选' })
  await page.submit()
  assert.equal(fakeApi.lastSubmit.course_id, 'c1')
  assert.equal(fakeApi.lastSubmit.course_title, undefined)
})


test('logged-out users are blocked before any submission flow', async () => {
  const api = fakeApi()
  const page = makePage(api)
  global.wx.getStorageSync = () => null
  try {
    page.onLoad({})
    await page.prepare()
    assert.equal(page.data.loading, false, '未登录时显示登录入口，不保持加载中')
    assert.equal(page.data.isLoggedIn, false)
    assert.equal(page.data.pickerMode, false)
  } finally {
    global.wx.getStorageSync = () => ({ token: 'testtokenabcdef123456', expires_at: Date.now() + 86400000, user: { id: 1 } })
  }
})

test('submission rechecks missing and expired sessions without calling API', async t => {
  const original = global.wx.getStorageSync
  t.after(() => { global.wx.getStorageSync = original })
  let submissions = 0
  const page = makePage(fakeApi({ submitReview: async () => { submissions++ } }))
  page.setData({ courseId: 'c1' })
  await page.prepare()
  page.setData({ teacher: '张老师', rating: 5, body: '这门课程的讲解很清晰，收获很多' })
  for (const stored of [null, { token: 'testtokenabcdef123456', expires_at: Date.now() - 1, user: { id: 1 } }]) {
    global.wx.getStorageSync = () => stored
    await page.submit()
    assert.equal(page.data.isLoggedIn, false)
    assert.equal(submissions, 0)
  }
})

test('401 blocks the form and never resubmits automatically', async t => {
  const original = global.wx.getStorageSync
  let stored = original()
  const previousRemove = global.wx.removeStorageSync
  global.wx.getStorageSync = () => stored
  global.wx.removeStorageSync = () => { stored = null }
  t.after(() => { global.wx.getStorageSync = original; global.wx.removeStorageSync = previousRemove })
  let submissions = 0
  const page = makePage(fakeApi({ submitReview: async () => {
    submissions++
    throw Object.assign(new Error('expired'), { statusCode: 401, code: 'AUTH_REQUIRED' })
  } }))
  page.setData({ courseId: 'c1' })
  await page.prepare()
  page.setData({ teacher: '张老师', rating: 5, body: '这门课程的讲解很清晰，收获很多' })
  await page.submit()
  assert.equal(stored, null)
  assert.equal(page.data.isLoggedIn, false)
  assert.equal(page.data.submitting, false)
  assert.match(page.data.loginMessage, /已失效/)
  assert.equal(page.data.body, '这门课程的讲解很清晰，收获很多')
  await page.submit()
  assert.equal(submissions, 1)
})

test('authenticated submission forces non-anonymous mode and blocks duplicate taps', async () => {
  let complete
  const submitted = []
  const page = makePage(fakeApi({ submitReview: payload => {
    submitted.push(payload)
    return new Promise(resolve => { complete = resolve })
  } }))
  page.setData({ courseId: 'c1' })
  await page.prepare()
  page.setData({ teacher: '张老师', rating: 5, body: '这门课程的讲解很清晰，收获很多', anonymous: true })
  const pending = page.submit()
  await page.submit()
  assert.equal(submitted.length, 1)
  assert.equal(submitted[0].anonymous, false)
  complete({ submitted: true })
  await pending
  assert.equal(page.data.submitting, false)
})

test('review form has an explicit login state and no anonymous switch', () => {
  const fs = require('node:fs')
  const path = require('node:path')
  const template = fs.readFileSync(path.join(__dirname, '../miniprogram/pages/write-review/index.wxml'), 'utf8')
  assert.doesNotMatch(template, /<switch|toggleAnonymous|checked="\{\{anonymous\}\}"/)
  assert.match(template, /bindtap="goLogin"/)
  assert.match(template, /isLoggedIn && !loading && !error && course/)
})

test('all logged-out deep links stop before loading data or exposing the picker', async t => {
  const original = global.wx.getStorageSync
  global.wx.getStorageSync = () => null
  t.after(() => { global.wx.getStorageSync = original })
  let calls = 0
  const unexpected = async () => { calls++; throw new Error('must not run') }
  const api = fakeApi({ getHome: unexpected, getCourse: unexpected, getReviewGroups: unexpected, getSearchData: unexpected, submitReview: unexpected })
  for (const options of [{}, { course_id: 'c1' }, { course_title: '历史课程' }]) {
    const page = makePage(api)
    page.onLoad(options)
    await page.prepare()
    await page.submit()
    assert.equal(page.data.isLoggedIn, false)
    assert.equal(page.data.pickerMode, false)
    assert.equal(page.data.loading, false)
  }
  assert.equal(calls, 0)
})

test('returning to a prepared form rechecks authentication without erasing the draft', async t => {
  const original = global.wx.getStorageSync
  t.after(() => { global.wx.getStorageSync = original })
  const page = makePage(fakeApi())
  page.setData({ courseId: 'c1' })
  await page.prepare()
  page.setData({ body: '保留尚未提交的评价草稿' })
  global.wx.getStorageSync = () => null
  page.onShow()
  assert.equal(page.data.isLoggedIn, false)
  assert.equal(page.data.body, '保留尚未提交的评价草稿')
  global.wx.getStorageSync = original
  page.onShow()
  assert.equal(page.data.isLoggedIn, true)
  assert.equal(page.data.body, '保留尚未提交的评价草稿')
  assert.equal(page.data.course.id, 'c1')
})
