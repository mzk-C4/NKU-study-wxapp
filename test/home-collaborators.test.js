const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { publicApi, createPublicApi, mapMpCollaborators } = require('../miniprogram/services/public-api')
const { CACHE_KEY, MAX_ITEMS, collaboratorView, createCollaboratorsLoader } = require('../miniprogram/features/home-collaborators')

// 小程序主页底部的协作者名单：GET /mp/collaborators → { code: 0, data: { revision, title, subtitle, items: [{ id, name, identity, account }] } }。
// 名单由网站后台保存；客户端只保留公开字段，拿不到（404、断网）时由加载器退回本机缓存，没有缓存就不显示这一块。

const root = path.join(__dirname, '..')
const LIST = { revision: 'rev-1', title: '协作者', subtitle: '感谢共同参与建设', items: [
  { id: 'c1', name: '甲', identity: '251 级', account: 'a@example.com' },
  { id: 'c2', name: '乙', identity: '', account: '' }
] }
const VIEW = { title: '协作者', subtitle: '感谢共同参与建设', items: LIST.items }

function memoryStorage() {
  const store = new Map()
  return {
    store,
    getStorageSync: key => (store.has(key) ? store.get(key) : null),
    setStorageSync: (key, value) => { store.set(key, value) },
    removeStorageSync: key => { store.delete(key) }
  }
}

function loadHomePage() {
  let page
  const previous = global.Page
  global.Page = definition => { page = definition }
  const target = require.resolve('../miniprogram/pages/home/index')
  try { delete require.cache[target]; require(target) } finally { global.Page = previous }
  page.data = JSON.parse(JSON.stringify(page.data))
  page.setData = patch => Object.assign(page.data, patch)
  return page
}

test('the collaborator adapter requests the anonymous route and keeps only public fields', async () => {
  const calls = []
  const api = createPublicApi({
    get: async (...args) => {
      calls.push(args)
      return {
        revision: 'rev-1', internal: 'dropped', title: '协作者', subtitle: '感谢共同参与建设',
        items: [
          { id: 'c1', name: '甲', identity: '251 级', account: 'a@example.com', editor: 'dropped' },
          null,
          { id: 'c3', identity: '没有名称' }
        ]
      }
    }
  }, { apiProfile: 'production' })
  assert.deepEqual(await api.getMpCollaborators(), { revision: 'rev-1', title: '协作者', subtitle: '感谢共同参与建设', items: [
    { id: 'c1', name: '甲', identity: '251 级', account: 'a@example.com' }
  ] }, '没有名称的项不显示')
  assert.equal(calls.length, 1)
  assert.equal(calls[0][0], '/mp/collaborators')
  assert.equal(calls[0].length, 1, '匿名 GET：不带参数、不要求登录')
})

test('a missing route or a network failure surfaces the request error instead of an empty success', async () => {
  const missing = Object.assign(new Error('接口不存在。'), { statusCode: 404, code: 'NOT_FOUND' })
  const api = createPublicApi({ get: async () => { throw missing } }, { apiProfile: 'production' })
  await assert.rejects(api.getMpCollaborators(), error => error === missing)
})

test('the reference profile has no collaborator list and never calls the network', async () => {
  const api = createPublicApi({ get: async () => { assert.fail('reference must not call the network') } }, { apiProfile: 'reference' })
  assert.deepEqual(await api.getMpCollaborators(), { revision: '', title: '', subtitle: '', items: [] })
})

test('the shipped adapter exposes the method and the mapper tolerates malformed payloads', () => {
  assert.equal(typeof publicApi.getMpCollaborators, 'function')
  assert.deepEqual(mapMpCollaborators(undefined), { revision: '', title: '', subtitle: '', items: [] })
  assert.deepEqual(mapMpCollaborators({ items: 'nope' }), { revision: '', title: '', subtitle: '', items: [] })
})

test('collaborator view falls back to the default title, trims fields and fills missing ids', () => {
  assert.deepEqual(collaboratorView(undefined), { title: '协作者', subtitle: '', items: [] })
  assert.deepEqual(collaboratorView({ title: ' 开发者 ', subtitle: ' 感谢 ', items: [{ name: ' 甲 ' }, { name: '乙', identity: '学生' }, { name: '  ' }, null, 'x'] }), {
    title: '开发者', subtitle: '感谢', items: [
      { id: 'collaborator-0', name: '甲', identity: '', account: '' },
      { id: 'collaborator-1', name: '乙', identity: '学生', account: '' }
    ]
  })
  assert.equal(collaboratorView({ items: Array.from({ length: MAX_ITEMS + 5 }, (_, index) => ({ id: `c${index}`, name: `人${index}` })) }).items.length, MAX_ITEMS, '最多显示 50 位')
})

test('collaborator loader caches the last successful list and falls back to it when the request fails', async () => {
  const storage = memoryStorage()
  const failing = createCollaboratorsLoader({ getMpCollaborators: async () => { throw Object.assign(new Error('接口不存在。'), { statusCode: 404 }) } }, storage)
  assert.equal(await failing.load(), null, '没有缓存时拿不到名单就是没有')
  assert.deepEqual(await createCollaboratorsLoader({ getMpCollaborators: async () => LIST }, storage).load(), VIEW)
  assert.deepEqual(storage.store.get(CACHE_KEY), VIEW, '成功拿到名单后写入本机缓存')
  assert.deepEqual(await failing.load(), VIEW, '请求失败退回缓存')
  const empty = { title: '协作者', subtitle: '感谢共同参与建设', items: [] }
  assert.deepEqual(await createCollaboratorsLoader({ getMpCollaborators: async () => ({ ...LIST, items: [] }) }, storage).load(), empty, '空名单是有效结果')
  assert.equal(storage.store.has(CACHE_KEY), false, '空名单清掉缓存，不继续展示旧名单')
  const broken = createCollaboratorsLoader({ getMpCollaborators: async () => { throw new Error('断网') } }, { getStorageSync() { throw new Error('存储不可用') } })
  assert.equal(await broken.load(), null, '缓存读不了也不抛错')
  const noRemove = createCollaboratorsLoader({ getMpCollaborators: async () => ({ items: [] }) }, { getStorageSync: () => null, setStorageSync() {} })
  assert.deepEqual((await noRemove.load()).items, [], '旧基础库没有 removeStorageSync 也不报错')
})

test('the home page loads the collaborator list instead of hard-coding it', async () => {
  const template = fs.readFileSync(path.join(root, 'miniprogram/pages/home/index.wxml'), 'utf8')
  const source = fs.readFileSync(path.join(root, 'miniprogram/pages/home/index.js'), 'utf8')
  assert.match(template, /class="collaborators section" wx:if="\{\{collaborators\.length\}\}"/, '没有名单时整块不显示')
  assert.match(template, /\{\{collaboratorsTitle\}\}/)
  assert.match(template, /collaborators-subtitle" wx:if="\{\{collaboratorsSubtitle\}\}">\{\{collaboratorsSubtitle\}\}/, '说明留空时不占位')
  assert.doesNotMatch(source, /马兆坤|南开指南针|洪修睿|丁宇鑫|王绅右|sh465431276adas/, '名单不再写在小程序代码里')
  assert.match(source, /this\.collaboratorsLoader = createCollaboratorsLoader\(publicApi, wx\)/)
  assert.match(source, /if \(this\.homeStarted && !this\.collaboratorsRequest\) this\.loadCollaborators\(\)/, '回到首页时刷新')
  assert.match(source, /this\.loadAnnouncements\(\)\s*this\.loadCollaborators\(\)\s*this\.loadHome\(\)\.finally/, '下拉刷新时一起刷新')

  const page = loadHomePage()
  assert.deepEqual(page.data.collaborators, [])
  assert.equal(page.data.collaboratorsTitle, '协作者')
  let calls = 0
  page.collaboratorsLoader = { load: async () => { calls += 1; return { title: '开发者', subtitle: '', items: LIST.items } } }
  const first = page.loadCollaborators()
  assert.equal(page.loadCollaborators(), first, '同一次加载不重复请求')
  await first
  assert.deepEqual(page.data.collaborators, LIST.items)
  assert.equal(page.data.collaboratorsTitle, '开发者')
  assert.equal(page.data.collaboratorsSubtitle, '')
  assert.equal(calls, 1)
  page.collaboratorsLoader = { load: async () => null }
  await page.loadCollaborators()
  assert.deepEqual(page.data.collaborators, LIST.items, '拿不到名单（也没有缓存）时保持原样')
  page.unloaded = true
  page.collaboratorsLoader = { load: async () => ({ title: '离开后', subtitle: '', items: [] }) }
  await page.loadCollaborators()
  assert.deepEqual(page.data.collaborators, LIST.items, '页面卸载后不再写入')
  delete page.collaboratorsLoader
  await page.loadCollaborators()
})
