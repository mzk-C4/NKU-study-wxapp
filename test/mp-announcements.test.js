const test = require('node:test')
const assert = require('node:assert/strict')
const { publicApi, createPublicApi, mapMpAnnouncements } = require('../miniprogram/services/public-api')

// 小程序公告：GET /mp/announcements → { code: 0, data: { revision, items: [{ id, title, content, popup, publishedAt }] } }。
// 客户端只保留公开字段；拿不到（404、断网）时错误原样抛出，由公告加载器决定退回缓存。

test('the announcement adapter requests the anonymous route and keeps only public fields', async () => {
  const calls = []
  const api = createPublicApi({
    get: async (...args) => {
      calls.push(args)
      return {
        revision: 'rev-1', internal: 'dropped',
        items: [
          { id: 'a-notice01', title: '公告', content: '正文', popup: true, publishedAt: '2026-12-01T08:00:00.000Z', editor: 'dropped' },
          null,
          { title: '没有 id', popup: 'yes' }
        ]
      }
    }
  }, { apiProfile: 'production' })
  assert.deepEqual(await api.getMpAnnouncements(), {
    revision: 'rev-1',
    items: [
      { id: 'a-notice01', title: '公告', content: '正文', popup: true, publishedAt: '2026-12-01T08:00:00.000Z' },
      { id: '', title: '', content: '', popup: false, publishedAt: '' },
      { id: '', title: '没有 id', content: '', popup: false, publishedAt: '' }
    ]
  })
  assert.equal(calls.length, 1)
  assert.equal(calls[0][0], '/mp/announcements')
  assert.equal(calls[0].length, 1, '匿名 GET：不带参数、不要求登录')
})

test('a missing route or a network failure surfaces the request error instead of an empty success', async () => {
  const missing = Object.assign(new Error('接口不存在。'), { statusCode: 404, code: 'NOT_FOUND' })
  const api = createPublicApi({ get: async () => { throw missing } }, { apiProfile: 'production' })
  await assert.rejects(api.getMpAnnouncements(), error => error === missing)
})

test('the reference profile has no mini-program announcements and never calls the network', async () => {
  const api = createPublicApi({ get: async () => { assert.fail('reference must not call the network') } }, { apiProfile: 'reference' })
  assert.deepEqual(await api.getMpAnnouncements(), { revision: '', items: [] })
})

test('the shipped adapter exposes the method and the mapper tolerates malformed payloads', () => {
  assert.equal(typeof publicApi.getMpAnnouncements, 'function')
  assert.deepEqual(mapMpAnnouncements(undefined), { revision: '', items: [] })
  assert.deepEqual(mapMpAnnouncements({ items: 'nope' }), { revision: '', items: [] })
})
