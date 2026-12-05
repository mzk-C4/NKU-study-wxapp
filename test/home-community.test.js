const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { SEEN_KEY, CACHE_KEY, MAX_ITEMS, NKUCS_URL, announcementView, homeAnnouncementView, announcementText, createAnnouncementReader, createAnnouncementLoader } = require('../miniprogram/features/home-announcement')
const { createPublicApi, publicApi } = require('../miniprogram/services/public-api')
const feedbackApi = require('../miniprogram/utils/feedback-api')
const auth = require('../miniprogram/utils/auth-session')
function page(name) {
  let result
  const old = global.Page
  global.Page = value => { result = value }
  const target = require.resolve('../miniprogram/pages/' + name + '/index')
  try { delete require.cache[target]; require(target) } finally { global.Page = old }
  result.data = structuredClone(result.data)
  result.setData = patch => { for (const [key, value] of Object.entries(patch)) {
    const [first, second] = key.split('.')
    if (second) result.data[first][second] = value
    else result.data[first] = value
  } }
  return result
}

// 小程序公告由网站后台「内容管理 → 小程序公告」保存，接口返回 { revision, items }；这里是一条勾选了弹出提示的公告。
function payload(items) { return { revision: 'rev-1', items } }
const NOTICE = { id: 'a-notice01', title: '内测公告 第一版', content: '第一版正文', popup: true, publishedAt: '2026-12-01T08:00:00.000Z' }
function memoryStorage(store = new Map()) {
  return { store, getStorageSync: key => store.get(key), setStorageSync: (key, value) => store.set(key, value), removeStorageSync: key => store.delete(key) }
}

test('popup dismissal is remembered by announcement id and storage failures are non-blocking', () => {
  const storage = memoryStorage()
  let reader = createAnnouncementReader(storage)
  const first = homeAnnouncementView(payload([NOTICE]))
  assert.equal(reader.isUnread(first), true)
  reader.dismiss(first)
  assert.equal(storage.store.get(SEEN_KEY), 'a-notice01')
  reader = createAnnouncementReader(storage)
  assert.equal(reader.isUnread(first), false, '同一条看过就不再弹')
  assert.equal(reader.isUnread(homeAnnouncementView(payload([{ ...NOTICE, content: '改了正文' }]))), false, '改正文不改 id，不会重新弹')
  assert.equal(reader.isUnread(homeAnnouncementView(payload([{ ...NOTICE, id: 'a-notice02' }]))), true, '新的弹出公告会再弹')
  assert.equal(reader.isUnread(homeAnnouncementView(payload([{ ...NOTICE, popup: false }]))), false, '没勾选弹出的公告不自动弹')
  assert.equal(reader.isUnread(null), false)
  const broken = createAnnouncementReader({ getStorageSync() { throw Error() }, setStorageSync() { throw Error() } })
  assert.equal(broken.isUnread(first), true)
  broken.dismiss(first)
  assert.equal(broken.isUnread(first), false)
})

test('announcement view lists items newest first with rendered Markdown, safe images and a local date', () => {
  assert.equal(homeAnnouncementView(null), null)
  assert.equal(homeAnnouncementView(payload([])), null)
  const noon = new Date('2026-12-02T12:00:00.000Z')
  const view = homeAnnouncementView(payload([
    { id: 'a-notice02', title: ' 第二条 ', content: '## 小标题\n![合作主视觉](https://resources.nkustudy.top/content/mp-announcements/a.png)\n![内嵌](data:image/png;base64,iVBORw0KGgo=)\n[官网](https://nkustudy.top/)', popup: true, publishedAt: noon.toISOString() },
    { id: 'a-notice01', title: '第一条', content: '正文', popup: false, publishedAt: 'not-a-date' }
  ]))
  assert.deepEqual(view.items.map(item => [item.id, item.title, item.popup, item.date]), [
    // 正午 UTC 在所有时区都是同一个日历日，这里不依赖测试机的时区。
    ['a-notice02', '第二条', true, '2026-12-02'],
    ['a-notice01', '第一条', false, '']
  ])
  assert.equal(view.preview, '第二条', '公告栏显示最新一条的标题')
  assert.equal(view.popupId, 'a-notice02')
  assert.equal(view.count, 2)
  assert.equal(view.revision, 'rev-1')
  // 非 https 的图片（这里是内嵌 base64）不当图片显示：与 main 的 Markdown 规则一致，退回成一段说明文字（图片的 alt）。
  assert.deepEqual(view.items[0].blocks.map(block => block.type), ['heading', 'image', 'paragraph', 'paragraph'])
  assert.deepEqual(view.items[0].blocks[1], { id: 'block-1', type: 'image', src: 'https://resources.nkustudy.top/content/mp-announcements/a.png', alt: '合作主视觉' })
  assert.equal(announcementText(view), '第二条\n小标题\n内嵌\n官网', '提醒弹窗只取要弹出的那条；图片本身不占文字，被拒绝的图片只留下说明文字')
  assert.equal(homeAnnouncementView(payload(Array.from({ length: 25 }, (_, index) => ({ ...NOTICE, id: `a-many0${index}`, popup: false })))).count, MAX_ITEMS)
  assert.equal(homeAnnouncementView({ items: [NOTICE] }).revision.includes('a-notice01'), true, '接口没给 revision 时用内容自己算')
})

test('announcement dialog renders the remote list with previewable images and no hard-coded partner notice', () => {
  const markup = fs.readFileSync(path.join(__dirname, '../miniprogram/pages/home/index.wxml'), 'utf8')
  assert.ok(markup.indexOf('class="search-box home-search"') < markup.indexOf('class="announcement-bar"'))
  assert.ok(markup.indexOf('class="announcement-bar"') < markup.indexOf('class="home-carousel section"'))
  assert.match(markup, /!announcementOpen/)
  assert.match(markup, /wx:for="\{\{announcement\.items\}\}" wx:key="id"/)
  assert.match(markup, /wx:for="\{\{item\.blocks\}\}" wx:key="id" wx:for-item="block"/)
  assert.match(markup, /wx:elif="\{\{block\.type === 'image'\}\}" class="notice-image" src="\{\{block\.src\}\}" mode="widthFix"[^>]*data-src="\{\{block\.src\}\}" bindtap="previewAnnouncementImage"/)
  for (const type of ['heading', 'list-item', 'blockquote', 'table']) assert.ok(markup.includes(`block.type === '${type}'`), type)
  assert.match(markup, /bindtap="openAnnouncementLink"/)
  assert.doesNotMatch(markup, /partner-|previewBetaQr|openNkuCs|togglePartnerPreview|hinku-preview|beta-group\.jpg/, '硬编码的合作公告不再是公告弹窗的一部分')
  const styles = fs.readFileSync(path.join(__dirname, '../miniprogram/pages/home/index.wxss'), 'utf8')
  assert.match(styles, /\.notice-image\s*\{[^}]*width:\s*100%/)
  assert.doesNotMatch(styles, /partner-|announcement-qr/)
})

test('home header keeps site statistics beside the brand and limits announcement spacing', () => {
  const styles = fs.readFileSync(path.join(__dirname, '../miniprogram/pages/home/index.wxss'), 'utf8')
  assert.match(styles, /\.brand-row\s*\{[^}]*flex-wrap:\s*nowrap/)
  assert.doesNotMatch(styles, /\.site-status\s*\{[^}]*flex-basis:\s*100%/)
  assert.match(styles, /\.announcement-bar\s*\{[^}]*margin:\s*20rpx 0 0 !important/)
  assert.match(styles, /\.announcement-bar\s*\+\s*\.home-carousel\s*\{[^}]*margin-top:\s*16rpx/)
})

test('announcement loader caches the last successful list for offline launches and lets it expire after a week', async () => {
  const storage = memoryStorage()
  let now = Date.parse('2026-12-04T08:00:00.000Z')
  const failing = createAnnouncementLoader({ getMpAnnouncements: async () => { throw Object.assign(Error('接口不存在。'), { statusCode: 404 }) } }, storage, () => now)
  assert.equal(await failing.load(), null, '没有缓存时离线就是没有公告')
  await createAnnouncementLoader({ getMpAnnouncements: async () => payload([NOTICE]) }, storage, () => now).load()
  assert.deepEqual(storage.store.get(CACHE_KEY), { savedAt: now, payload: payload([NOTICE]) })
  assert.deepEqual(await failing.load(), payload([NOTICE]), '请求失败退回缓存')
  now += 8 * 24 * 60 * 60 * 1000
  assert.equal(await failing.load(), null, '缓存超过 7 天不再使用')
  await createAnnouncementLoader({ getMpAnnouncements: async () => payload([]) }, storage, () => now).load()
  assert.equal(storage.store.has(CACHE_KEY), false, '空列表是有效结果：清掉缓存，不继续展示旧公告')
  const many = payload(Array.from({ length: 25 }, (_, index) => ({ id: `a-many0${index}`, title: `公告 ${index}`, content: '正文', popup: false })))
  assert.equal((await createAnnouncementLoader({ getMpAnnouncements: async () => many }, storage, () => now).load()).items.length, MAX_ITEMS, '最多缓存 20 条')
  const noRemove = createAnnouncementLoader({ getMpAnnouncements: async () => payload([]) }, { getStorageSync: () => null, setStorageSync() {} })
  assert.deepEqual(await noRemove.load(), payload([]), '旧基础库没有 removeStorageSync 也不报错')
  const unwritable = createAnnouncementLoader({ getMpAnnouncements: async () => payload([NOTICE]) }, { getStorageSync() { throw Error() }, setStorageSync() { throw Error('quota') } })
  assert.deepEqual(await unwritable.load(), payload([NOTICE]), '缓存写不进去不影响本次展示')
})

test('home refresh opens only an unread popup announcement and keeps the last content when requests fail', async t => {
  const original = global.wx
  global.wx = memoryStorage()
  t.after(() => { global.wx = original })
  const home = page('home')
  home.announcementReader = createAnnouncementReader(global.wx)
  let resolve
  home.announcementLoader = createAnnouncementLoader({ getMpAnnouncements: () => new Promise(r => { resolve = r }) }, global.wx)
  const pending = home.loadAnnouncements()
  assert.equal(home.loadAnnouncements(), pending, '进行中的请求不重复发起')
  resolve(payload([NOTICE]))
  await pending
  assert.equal(home.data.announcementOpen, true)
  assert.equal(home.data.announcement.preview, '内测公告 第一版')
  home.closeAnnouncement()
  assert.equal(global.wx.store.get(SEEN_KEY), 'a-notice01')
  assert.equal(home.data.announcementOpen, false)
  // 同一条改正文不再弹；没勾选弹出的新公告只进列表。
  home.announcementLoader = createAnnouncementLoader({ getMpAnnouncements: async () => payload([{ ...NOTICE, content: '改了正文' }, { id: 'a-plain01', title: '普通公告', content: '不弹', popup: false }]) }, global.wx)
  await home.loadAnnouncements()
  assert.equal(home.data.announcementOpen, false)
  assert.equal(home.data.announcement.count, 2)
  home.announcementLoader = createAnnouncementLoader({ getMpAnnouncements: async () => payload([{ ...NOTICE, id: 'a-notice02' }]) }, global.wx)
  await home.loadAnnouncements()
  assert.equal(home.data.announcementOpen, true, '新的弹出公告再弹一次')
  home.closeAnnouncement()
  home.announcementLoader = createAnnouncementLoader({ getMpAnnouncements: async () => { throw Error('offline') } }, global.wx)
  await home.loadAnnouncements()
  assert.equal(home.data.error, '')
  assert.deepEqual(home.data.announcement.items.map(item => item.id), ['a-notice02'], '请求失败时保留上次内容')
  t.mock.method(publicApi, 'getHome', async () => { throw Error('offline') })
  await home.loadHome()
  assert.ok(home.data.announcement, '/home 失败不影响公告')
  assert.equal(home.data.announcementOpen, false)
  home.openAnnouncement()
  assert.equal(home.data.announcementOpen, true)
})

test('home data arriving after the announcements keeps them: /home no longer carries the announcement', async t => {
  // /home 的 announcement 是网站首页公告栏的一段文字（docs/API.md：2026-12-04 起小程序不再读取）。
  // 以前首页数据返回时会把它也交给 updateAnnouncement，解析出来是空值；它比公告接口晚返回时，公告和弹窗就一起消失。
  const original = global.wx
  global.wx = memoryStorage()
  t.after(() => { global.wx = original })
  const home = page('home')
  home.announcementReader = createAnnouncementReader(global.wx)
  let resolveAnnouncements
  home.announcementLoader = createAnnouncementLoader({ getMpAnnouncements: () => new Promise(r => { resolveAnnouncements = r }) }, global.wx)
  t.mock.method(publicApi, 'getHome', async () => ({ announcement: '网站首页公告栏的一段文字，不是小程序公告', latest_updates: [], community_support: null }))
  const announcements = home.loadAnnouncements()
  resolveAnnouncements(payload([NOTICE]))
  await announcements
  assert.equal(home.data.announcement.preview, '内测公告 第一版')
  assert.equal(home.data.announcementOpen, true)
  await home.loadHome()
  assert.equal(home.data.loading, false)
  assert.equal(home.data.home.announcement, '网站首页公告栏的一段文字，不是小程序公告', '首页数据照常保存')
  assert.equal(home.data.announcement.preview, '内测公告 第一版', '/home 返回后小程序公告还在')
  assert.equal(home.data.announcement.count, 1)
  assert.equal(home.data.announcementOpen, true, '没看过的弹出公告不会被收起')
  // 反过来的先后次序（首页数据先到、公告后到）也照常显示公告。
  await home.loadHome()
  home.announcementLoader = createAnnouncementLoader({ getMpAnnouncements: async () => payload([NOTICE]) }, global.wx)
  await home.loadAnnouncements()
  assert.equal(home.data.announcement.preview, '内测公告 第一版')
})

test('first launch with no network and no cache shows no announcement and leaves no error behind', async t => {
  const original = global.wx
  global.wx = memoryStorage()
  t.after(() => { global.wx = original })
  t.mock.method(publicApi, 'getHome', async () => { throw Error('offline') })
  const home = page('home')
  home.announcementReader = createAnnouncementReader(global.wx)
  home.announcementLoader = createAnnouncementLoader({ getMpAnnouncements: async () => { throw Error('offline') } }, global.wx)
  await home.loadHome()
  await home.loadAnnouncements()
  assert.equal(home.data.announcement, null)
  assert.equal(home.data.announcementOpen, false)
  assert.equal(home.data.error, 'offline', '/home 自己的错误照常显示')
})

test('announcement images preview only over https and links go to in-app pages or the clipboard', t => {
  const original = global.wx
  t.after(() => { global.wx = original })
  const previews = [], copied = [], toasts = [], navigations = []
  global.wx = { previewImage: options => previews.push(options), setClipboardData: options => { copied.push(options.data); if (options.success) options.success() },
    showToast: options => toasts.push(options), navigateTo: options => navigations.push(options) }
  const home = page('home')
  const src = 'https://resources.nkustudy.top/content/mp-announcements/a.png'
  home.previewAnnouncementImage({ currentTarget: { dataset: { src } } })
  assert.equal(previews.length, 1)
  assert.equal(previews[0].current, src)
  assert.deepEqual(previews[0].urls, [src])
  assert.equal(previews[0].showmenu, true, '保留保存图片的菜单，二维码一类配图要能存下来')
  for (const unsafe of ['data:image/png;base64,iVBORw0KGgo=', 'http://example.com/a.png', 'javascript:alert(1)', '']) {
    home.previewAnnouncementImage({ currentTarget: { dataset: { src: unsafe } } })
  }
  assert.equal(previews.length, 1)
  home.openAnnouncementLink({ currentTarget: { dataset: { href: 'https://nkucs.icu/#/?id=nkucsicu' } } })
  assert.equal(navigations[0].url, '/pages/nkucs-web/index')
  home.openAnnouncementLink({ currentTarget: { dataset: { href: 'https://nkustudy.top/feedback?course=1' } } })
  assert.equal(navigations[1].url, '/pages/feedback/index')
  home.openAnnouncementLink({ currentTarget: { dataset: { href: 'https://example.com/a?b=1' } } })
  assert.deepEqual(copied, ['https://example.com/a?b=1'])
  assert.match(toasts[0].title, /链接已复制/)
  home.openAnnouncementLink({ currentTarget: { dataset: { href: 'https://nkustudy.top.evil.test/feedback' } } })
  assert.equal(copied.length, 2, '不是站内页面就复制，不跳转')
  home.openAnnouncementLink({ currentTarget: { dataset: { href: 'javascript:alert(1)' } } })
  home.openAnnouncementLink({ currentTarget: { dataset: { href: 'http://example.com/' } } })
  assert.equal(navigations.length, 2)
  assert.equal(copied.length, 2)
})

test('recent updates show public course tags without repeating them in card titles', async () => {
  const api = createPublicApi({
    async get(route) {
      assert.equal(route, '/home')
      return {
        latest_updates: [
          { id: 'discrete', title: '离散数学（计算机学院）', summary: '课程简介', tags: ['计算机学院', '普通班'], hiddenMetaTags: ['内部分类'] },
          { id: 'older', title: '旧格式课程（实验）', updated_at: '2026-11-21' },
          { id: 'math', title: '线性代数(工科大类)', tags: ['普通班'] }
        ]
      }
    }
  })
  const response = await api.getHome()
  const updates = page('home').buildUpdates(response.latest_updates)
  assert.deepEqual(updates.map(({ id, title, tags }) => ({ id, title, tags })), [
    { id: 'discrete', title: '离散数学', tags: ['计算机学院', '普通班'] },
    { id: 'older', title: '旧格式课程（实验）', tags: [] },
    { id: 'math', title: '线性代数(工科大类)', tags: ['普通班'] }
  ])
  assert.equal(response.latest_updates[0].title, '离散数学（计算机学院）')
  assert.equal(updates[0].lead, '课程简介')
  assert.equal(updates[1].updated, '2026-11-21')
  const markup = fs.readFileSync(path.join(__dirname, '../miniprogram/pages/home/index.wxml'), 'utf8')
  assert.match(markup, /class="update-tags" wx:if="{{item.tags.length}}"/)
  assert.match(markup, /<tag-chip wx:for="{{item.tags}}" wx:for-item="tag" wx:key="\*this" text="{{tag}}"/)
})

test('recent updates wrap encoded URLs without truncating overview text or sources', () => {
  const source = '[NKU-SE-Passport · 并行与分布式程序设计](https://github.com/Asever611/NKU-SE-Passport/tree/main/3_1_' + '%E5%B9%B6%E8%A1%8C'.repeat(32) + ')'
  const summary = '往届资料涉及 Pthread、OpenMP、MPI 和 CUDA。' + source
  const [update] = page('home').buildUpdates([{ id: 'parallel', title: '并行与分布式程序设计', summary, updated: '2026-11-22' }])
  assert.equal(update.lead, summary)
  const [pointUpdate] = page('home').buildUpdates([{ id: 'parallel', summary: '资料说明\n- ' + source }])
  assert.equal(pointUpdate.points[0].text, source)
  const styles = fs.readFileSync(path.join(__dirname, '../miniprogram/pages/home/index.wxss'), 'utf8')
  const rule = selector => {
    const match = styles.match(new RegExp('\\.' + selector + '\\s*\\{([^}]+)\\}'))
    assert.ok(match, selector)
    return match[1]
  }
  assert.match(rule('update-row'), /max-width:\s*100%/)
  assert.match(rule('update-row'), /box-sizing:\s*border-box/)
  assert.match(rule('update-head'), /flex-wrap:\s*wrap/)
  for (const selector of ['update-lead', 'update-point-text', 'update-title']) {
    assert.match(rule(selector), /word-break:\s*break-all/)
    assert.match(rule(selector), /overflow-wrap:\s*anywhere/)
    assert.doesNotMatch(rule(selector), /line-clamp|nowrap/)
  }
  assert.match(rule('update-point-text'), /min-width:\s*0/)
})

test('native submission requires a valid session and reports actual content-feedback acceptance', async t => {
  const old = global.wx
  const stored = new Map()
  global.wx = { showToast() {}, setStorageSync: (k, v) => stored.set(k, v), removeStorageSync: k => stored.delete(k) }
  t.after(() => { global.wx = old })
  const form = page('submit-resource')
  form.data.form = { courseName: '高数', title: '复习笔记', type: '笔记', platform: '百度网盘', url: 'https://pan.baidu.com/s/test', code: 'abcd', description: '本人整理的复习笔记' }
  let session = null, calls = 0, resolve
  t.mock.method(auth, 'readSession', () => session)
  t.mock.method(feedbackApi, 'submitFeedback', async body => { calls++; assert.equal(body.type, 'content'); assert.match(body.content, /课程：高数/); return new Promise(r => { resolve = r }) })
  await form.submit()
  assert.equal(calls, 0)
  assert.match(form.data.submitError, /登录/)
  session = { user: { id: 1 } }
  const pending = form.submit()
  await form.submit()
  assert.equal(calls, 1)
  resolve({ statusCode: 200, data: { ok: true } })
  await pending
  assert.equal(form.data.submitted, true)
  assert.equal(form.data.submitting, false)
  assert.equal(form.data.form.title, '')
  assert.equal(stored.has('nkustudy_submissions'), false)
})

test('non-home entry shows the popup announcement as plain text, falls back to the cache offline, and remembers a cancel', async t => {
  const old = { wx: global.wx, App: global.App, pages: global.getCurrentPages }
  t.after(() => { global.wx = old.wx; global.App = old.App; global.getCurrentPages = old.pages })
  global.App = () => {}
  const { createApp } = require('../miniprogram/app')
  const storage = memoryStorage()
  let modal = null, switched = false, response = null
  global.getCurrentPages = () => [{ route: 'pages/course-resources/index' }]
  global.wx = { ...storage, showModal: options => { modal = options }, switchTab: () => { switched = true } }
  const app = createApp({ getMpAnnouncements: async () => { if (!response) throw Error('offline'); return response } })
  await app.onShow()
  assert.equal(modal, null, '离线又没有缓存时不弹')
  storage.store.set(CACHE_KEY, { savedAt: Date.now(), payload: payload([{ ...NOTICE, id: 'a-cache001', content: '缓存里的公告' }]) })
  await app.onShow()
  assert.equal(modal.content, '内测公告 第一版\n缓存里的公告', '离线时用缓存')
  modal.success({ cancel: true }); modal.complete()
  modal = null
  await app.onShow()
  assert.equal(modal, null, '取消后同一条不再弹')
  assert.equal(switched, false)
  response = payload([{ ...NOTICE, id: 'a-notice02', content: '## 标题\n![图](https://example.com/a.png)\n正文 [链接](https://nkustudy.top/)' }])
  await app.onShow()
  assert.equal(modal.content, '内测公告 第一版\n标题\n正文 链接', '弹窗只留文字')
  assert.equal(switched, false)
})

test('native submission preserves bounded drafts on rejection and never assumes malformed responses succeeded', async t => {
  const old = global.wx
  const stored = new Map()
  global.wx = { showToast() {}, setStorageSync: (k, v) => stored.set(k, v) }
  t.after(() => { global.wx = old })
  t.mock.method(auth, 'readSession', () => ({ user: { id: 1 } }))
  const form = page('submit-resource')
  form.data.form = { courseName: '高数', title: '笔记', type: '笔记', platform: '百度网盘', url: 'https://pan.baidu.com/s/test', code: '', description: '' }
  t.mock.method(feedbackApi, 'submitFeedback', async () => ({ statusCode: 200, data: {} }))
  await form.submit()
  assert.equal(form.data.submitted, false)
  assert.equal(form.data.form.title, '笔记')
  assert.match(form.data.submitError, /未确认提交成功/)
  assert.equal(stored.get('nkustudy_resource_draft').title, '笔记')
  form.onInput({ currentTarget: { dataset: { field: '__proto__' } }, detail: { value: 'bad' } })
  assert.equal(Object.prototype.bad, undefined)
  for (const url of ['javascript:alert(1)', 'https://user@host.test/file', 'not a link']) {
    form.data.form.url = url
    assert.equal(form.validate(), false)
  }
})

test('beta card preserves supplied QR bytes and NKUCS route ignores arbitrary inputs', t => {
  const crypto = require('node:crypto')
  const bytes = fs.readFileSync(path.join(__dirname, '../miniprogram/assets/home/beta-group.jpg'))
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), '7b58f70086705a6ed229c367b26f34196d674c0f80101c9033799bb856a4f2c2')
  const old = global.wx
  t.after(() => { global.wx = old })
  let copied
  global.wx = { setClipboardData: options => { copied = options.data } }
  const target = page('nkucs-web')
  assert.equal(target.data.url, NKUCS_URL)
  target.failed()
  assert.equal(target.data.failed, true)
  target.copyLink()
  assert.equal(copied, NKUCS_URL)
  target.retry()
  assert.equal(target.data.failed, false)
})

test('warm resume on another page announces a new popup announcement without discarding that page', async t => {
  const old = { wx: global.wx, App: global.App, pages: global.getCurrentPages }
  t.after(() => { global.wx = old.wx; global.App = old.App; global.getCurrentPages = old.pages })
  global.App = () => {}
  const { createApp } = require('../miniprogram/app')
  let route = 'pages/submit-resource/index', modal, calls = 0, switched = ''
  global.getCurrentPages = () => [{ route }]
  global.wx = { ...memoryStorage(), showModal: options => { modal = options }, switchTab: options => { switched = options.url } }
  let current = payload([NOTICE])
  const app = createApp({ getMpAnnouncements: async () => { calls++; return current } })
  await app.onShow()
  assert.equal(modal.content, announcementText(homeAnnouncementView(payload([NOTICE]))))
  assert.equal(switched, '')
  modal.success({ cancel: true }); modal.complete()
  modal = null
  await app.onShow()
  assert.equal(modal, null)
  current = payload([{ ...NOTICE, id: 'a-notice02' }])
  await app.onShow()
  modal.success({ confirm: true }); modal.complete()
  assert.equal(switched, '/pages/home/index')
  route = 'pages/home/index'
  await app.onShow()
  assert.equal(calls, 3)
})

test('another popup announcement is new again, and failed writes only suppress within the session', () => {
  let seen
  const reader = createAnnouncementReader({ getStorageSync: () => seen, setStorageSync: (_, value) => { seen = value } })
  const a = homeAnnouncementView(payload([NOTICE])), b = homeAnnouncementView(payload([{ ...NOTICE, id: 'a-notice02' }]))
  reader.dismiss(a)
  reader.dismiss(b)
  assert.equal(reader.isUnread(a), true)
  const broken = createAnnouncementReader({ getStorageSync: () => '', setStorageSync() { throw Error('quota') } })
  broken.dismiss(a)
  assert.equal(broken.isUnread(a), false)
  assert.equal(broken.isUnread(b), true)
})

test('cold deep-link launch waits for a mounted page; hiding cancels presentation', async t => {
  const old = { wx: global.wx, App: global.App, pages: global.getCurrentPages }
  t.after(() => { global.wx = old.wx; global.App = old.App; global.getCurrentPages = old.pages })
  global.App = () => {}
  const { createApp } = require('../miniprogram/app')
  let pages = [], queued, modalCount = 0
  global.getCurrentPages = () => pages
  global.wx = { getStorageSync: () => '', showModal: () => { modalCount++ } }
  t.mock.method(global, 'setTimeout', fn => { queued = fn; return 123 })
  const cleared = t.mock.method(global, 'clearTimeout', () => {})
  const app = createApp({ getMpAnnouncements: async () => payload([{ ...NOTICE, title: '分享入口公告' }]) })
  await app.onShow({ path: 'pages/course-overview/index' })
  assert.equal(modalCount, 0)
  assert.equal(typeof queued, 'function')
  pages = [{ route: 'pages/course-overview/index' }]
  queued()
  assert.equal(modalCount, 1)
  app.noticeModal = false
  pages = []
  await app.onShow({ path: 'pages/course-overview/index' })
  app.onHide()
  pages = [{ route: 'pages/course-overview/index' }]
  queued()
  assert.equal(modalCount, 1)
  assert.ok(cleared.mock.calls.length)
})

test('late responses from an old foreground visit never announce stale content', async t => {
  const old = { wx: global.wx, App: global.App, pages: global.getCurrentPages }
  t.after(() => { global.wx = old.wx; global.App = old.App; global.getCurrentPages = old.pages })
  global.App = () => {}
  const { createApp } = require('../miniprogram/app')
  global.getCurrentPages = () => [{ route: 'pages/profile/index' }]
  const displayed = [], resolves = []
  global.wx = { getStorageSync: () => '', showModal: options => displayed.push(options.content) }
  const app = createApp({ getMpAnnouncements: () => new Promise(resolve => resolves.push(resolve)) })
  const first = app.onShow()
  app.onHide()
  const second = app.onShow()
  resolves[1](payload([{ ...NOTICE, id: 'a-new00001', title: '新公告', content: '' }])); await second
  resolves[0](payload([{ ...NOTICE, id: 'a-old00001', title: '旧公告', content: '' }])); await first
  assert.deepEqual(displayed, ['新公告'])
})

test('submission freezes edited fields in-flight and does not leave when saving draft fails', t => {
  const old = global.wx
  t.after(() => { global.wx = old })
  let navigated = false
  global.wx = { setStorageSync() { throw Error('quota') }, showToast() {}, switchTab() { navigated = true } }
  const form = page('submit-resource')
  form.data.form.title = '正在提交的笔记'
  form.data.submitting = true
  form.onInput({ currentTarget: { dataset: { field: 'title' } }, detail: { value: '另一份笔记' } })
  form.onTypeChange({ detail: { value: 0 } })
  form.onPlatformChange({ detail: { value: 0 } })
  assert.equal(form.data.form.title, '正在提交的笔记')
  assert.equal(form.data.form.type, '')
  assert.equal(form.data.form.platform, '')
  form.data.submitting = false
  form.goLogin()
  assert.equal(navigated, false)
})
