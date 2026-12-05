const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

// 校园地图、指南针 AI 和指南详情拆成了分包：这里守住注册方式、预下载规则，以及旧路径转发页的行为。
const projectRoot = path.resolve(__dirname, '..')
const miniRoot = path.join(projectRoot, 'miniprogram')
const read = name => fs.readFileSync(path.join(miniRoot, name), 'utf8')
const app = JSON.parse(read('app.json'))
const packages = app.subPackages || []
const subPages = packages.flatMap(item => item.pages.map(page => `${item.root}/${page}`))

// [拆分前的页面路径, 现在的分包页面路径]
const LEGACY = [
  ['pages/campus-map/index', '/packages/campus-map/pages/campus-map/index'],
  ['pages/campus-map-3d/index', '/packages/campus-map/pages/campus-map-3d/index'],
  ['pages/campus-map-select/index', '/packages/campus-map/pages/campus-map-select/index'],
  ['pages/guide-assistant/index', '/packages/guide-assistant/pages/guide-assistant/index']
]

function installWx(t, implementation = {}) {
  const previous = global.wx
  global.wx = { getStorageSync() { return false }, ...implementation }
  t.after(() => { if (previous === undefined) delete global.wx; else global.wx = previous })
}

function loadPage(route) {
  let definition
  const previous = global.Page
  const file = path.join(miniRoot, route + '.js')
  global.Page = value => { definition = value }
  try {
    // 同一个转发页在一个测试里会加载两次：先清模块缓存，Page(...) 才会再次被调用。
    delete require.cache[require.resolve(file)]
    require(file)
  } finally {
    delete require.cache[require.resolve(file)]
    global.Page = previous
  }
  return {
    ...definition,
    data: structuredClone(definition.data),
    setData(patch, done) { Object.assign(this.data, patch); if (done) done() }
  }
}

test('map, guide assistant and guide detail pages are registered in three subpackages; their old paths stay as main-package pages', () => {
  assert.deepEqual(packages.map(item => item.root), ['pages/guide-detail', 'packages/campus-map', 'packages/guide-assistant'])
  assert.deepEqual(subPages, [
    'pages/guide-detail/index',
    'packages/campus-map/pages/campus-map-select/index',
    'packages/campus-map/pages/campus-map/index',
    'packages/campus-map/pages/campus-map-3d/index',
    'packages/guide-assistant/pages/guide-assistant/index'
  ])
  for (const route of subPages) {
    assert.equal(app.pages.includes(route), false, `${route} 只能注册在分包里`)
    for (const extension of ['js', 'json', 'wxml', 'wxss']) assert.ok(fs.existsSync(path.join(miniRoot, `${route}.${extension}`)), route)
  }
  // 以前分享出去的卡片、收藏的路径还会打开旧路径，所以旧路径必须仍然是注册页面（转发页）。
  for (const [legacy] of LEGACY) assert.equal(app.pages.includes(legacy), true, legacy)
  for (const item of app.tabBar.list) assert.ok(app.pages.includes(item.pagePath), 'Tab 页面必须在主包')
})

// JSON.parse 遇到重复的键只保留最后一个：合并分支时 app.json 里出现过两个 subPackages，指南详情页因此没有注册。
test('app.json declares every top-level key once', () => {
  const keys = [...read('app.json').matchAll(/^ {2}"([^"]+)"\s*:/gm)].map(match => match[1])
  assert.ok(keys.includes('subPackages') && keys.includes('pages'))
  assert.deepEqual(keys.filter((key, index) => keys.indexOf(key) !== index), [])
})

test('every route that navigation.js opens is a registered page', t => {
  const urls = []
  installWx(t, { navigateTo: options => urls.push(options.url) })
  const navigation = require('../miniprogram/utils/navigation')
  navigation.openCourse('course')
  navigation.openSearch('query')
  navigation.openCourseResources('course')
  navigation.openGuide('guide')
  navigation.openGuideCategory('category')
  navigation.openGuideSearch('query')
  navigation.openGuideDocuments()
  navigation.openGuideAssistant('question')
  navigation.openCampusMap()
  const registered = [...app.pages, ...subPages]
  assert.equal(urls.length, 9)
  for (const url of urls) assert.ok(registered.includes(url.split('?')[0].slice(1)), `${url} 必须是注册过的页面`)
})

test('the preload rule only names registered main pages, existing packages and a known network', () => {
  const rules = Object.entries(app.preloadRule || {})
  assert.ok(rules.length > 0, '两个入口都在指南 Tab 上，应该配置预下载')
  for (const [page, rule] of rules) {
    assert.ok(app.pages.includes(page), `预下载页面必须注册：${page}`)
    assert.ok(['all', 'wifi'].includes(rule.network), page)
    assert.ok(rule.packages.length > 0, page)
    for (const root of rule.packages) assert.ok(packages.some(item => item.root === root), `${page} -> ${root}`)
  }
  assert.deepEqual(app.preloadRule['pages/guides/index'].packages, ['packages/guide-assistant', 'packages/campus-map', 'pages/guide-detail'])
})

test('old share paths redirect into the subpackage and carry every parameter over', t => {
  const urls = []
  installWx(t, { redirectTo: options => urls.push(options.url) })
  for (const [legacy, target] of LEGACY) loadPage(legacy).onLoad({})
  assert.deepEqual(urls, LEGACY.map(([, target]) => target))

  urls.length = 0
  // onLoad 收到什么就原样传什么：转发页只负责编码一次，目标页解码后与拆分前一致。
  loadPage('pages/campus-map/index').onLoad({ campusId: 'j', open3d: '1', buildingId: 'a b&c/中' })
  loadPage('pages/campus-map-3d/index').onLoad({ buildingId: 'osm-building-616829077' })
  loadPage('pages/guide-assistant/index').onLoad({ question: '成绩复核 & 学院' })
  assert.deepEqual(urls, [
    '/packages/campus-map/pages/campus-map/index?campusId=j&open3d=1&buildingId=a%20b%26c%2F%E4%B8%AD',
    '/packages/campus-map/pages/campus-map-3d/index?buildingId=osm-building-616829077',
    '/packages/guide-assistant/pages/guide-assistant/index?question=' + encodeURIComponent('成绩复核 & 学院')
  ])
})

test('a failed redirect explains itself and goes back, or to the Guides tab when there is nowhere to go back', t => {
  const calls = []
  let canGoBack = false
  installWx(t, {
    redirectTo: options => { calls.push(['redirectTo', options]); options.fail() },
    showToast: options => calls.push(['showToast', options]),
    navigateBack: options => { calls.push('navigateBack'); if (!canGoBack) options.fail() },
    switchTab: options => calls.push(['switchTab', options])
  })
  const names = () => calls.map(entry => Array.isArray(entry) ? entry[0] : entry)
  loadPage('pages/guide-assistant/index').onLoad({ question: '复学' })
  assert.deepEqual(names(), ['redirectTo', 'showToast', 'navigateBack', 'switchTab'])
  assert.match(calls[1][1].title, /打开失败/)
  assert.deepEqual(calls[3][1], { url: '/pages/guides/index' })

  // 有上一页就退回上一页，不再跳到 Tab。
  calls.length = 0; canGoBack = true
  loadPage('pages/campus-map-select/index').onLoad({})
  assert.deepEqual(names(), ['redirectTo', 'showToast', 'navigateBack'])
})

test('the map share paths point at the subpackage pages, not at the redirect stubs', () => {
  const links = require('../miniprogram/packages/campus-map/features/campus-map-3d/links')
  assert.equal(links.pagePath('osm-building-616829077'), '/packages/campus-map/pages/campus-map-3d/index?buildingId=osm-building-616829077')
  assert.equal(links.nativePath('', true), '/packages/campus-map/pages/campus-map/index?campusId=j&open3d=1')
  assert.match(read('packages/campus-map/pages/campus-map-select/index.js'), /path: '\/packages\/campus-map\/pages\/campus-map-select\/index'/)
})
