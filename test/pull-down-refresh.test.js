const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { publicApi } = require('../miniprogram/services/public-api')
const feedbackApi = require('../miniprogram/utils/feedback-api')

const root = path.join(__dirname, '..')
const apis = { publicApi, feedbackApi }
// 四个页面的 js 里早就写了 onPullDownRefresh，但页面 json 没开 enablePullDownRefresh，所以从来不会触发。
// 每项：页面目录、下拉时等待的那个请求、它成功时返回的数据。
const PAGES = [
  { name: 'home', request: ['publicApi', 'getHome'], ok: { community_support: { version: 1, enabled: false }, latest_updates: [] } },
  { name: 'courses', request: ['publicApi', 'getCourses'], ok: { items: [], total: 0, page: 1, page_size: 100, facets: { groups: [], terms: [], tags: [], assessments: [] } } },
  { name: 'reviews-tab', request: ['publicApi', 'getReviewGroups'], ok: { items: [], total: 0 } },
  { name: 'feedback', request: ['feedbackApi', 'listFeedback'], ok: { items: [] } }
]

// 加载页面模块（Page() 只截取定义），返回一个带假 setData 的页面实例。
function loadPage(name) {
  let definition
  const previousPage = global.Page
  global.Page = value => { definition = value }
  const target = require.resolve(`../miniprogram/pages/${name}/index`)
  try { delete require.cache[target]; require(target) } finally {
    delete require.cache[target]
    if (previousPage === undefined) delete global.Page
    else global.Page = previousPage
  }
  const page = { ...definition, data: JSON.parse(JSON.stringify(definition.data)) }
  page.setData = function (patch, callback) { Object.assign(this.data, patch); if (callback) callback.call(this) }
  return page
}

const settle = () => new Promise(resolve => setTimeout(resolve, 0))

for (const { name, request, ok } of PAGES) {
  test(`${name}: pull-to-refresh is enabled in the page config and the spinner always stops`, async t => {
    const config = JSON.parse(fs.readFileSync(path.join(root, 'miniprogram/pages', name, 'index.json'), 'utf8'))
    assert.equal(config.enablePullDownRefresh, true)

    const previousWx = global.wx
    let stops = 0
    global.wx = { getStorageSync: () => undefined, stopPullDownRefresh() { stops++ } }
    t.after(() => { global.wx = previousWx })

    const [owner, method] = request
    const original = apis[owner][method]
    let respond = () => new Promise(resolve => { finish = resolve })
    let finish = () => {}
    apis[owner][method] = (...args) => respond(...args)
    t.after(() => { apis[owner][method] = original })

    // 加载期间不停；加载结束后停一次。
    const page = loadPage(name)
    const refreshing = page.onPullDownRefresh()
    await settle()
    assert.equal(stops, 0)
    assert.equal(page.data.loading, true)
    finish(ok)
    await (refreshing || settle())
    assert.equal(stops, 1)
    assert.equal(page.data.loading, false)

    // 加载失败（例如断网）也必须停，并把错误显示出来。
    respond = async () => { throw new Error('网络连接失败，请检查网络后重试。') }
    const retrying = page.onPullDownRefresh()
    await (retrying || settle())
    assert.equal(stops, 2)
    assert.equal(page.data.loading, false)
    assert.equal(page.data.error, '网络连接失败，请检查网络后重试。')
  })
}

test('every page that stops a pull-down refresh declares it in its page config', () => {
  const pages = JSON.parse(fs.readFileSync(path.join(root, 'miniprogram/app.json'), 'utf8')).pages
  const declares = pages.filter(page => /stopPullDownRefresh/.test(fs.readFileSync(path.join(root, 'miniprogram', `${page}.js`), 'utf8')))
  for (const page of declares) {
    const config = JSON.parse(fs.readFileSync(path.join(root, 'miniprogram', `${page}.json`), 'utf8'))
    assert.equal(config.enablePullDownRefresh, true, `${page}.js 调用了 stopPullDownRefresh，但 ${page}.json 没有开启下拉刷新`)
  }
  // 这个检查覆盖到本次修的四个页面，而不是空转。
  for (const { name } of PAGES) assert.ok(declares.includes(`pages/${name}/index`), name)
})
