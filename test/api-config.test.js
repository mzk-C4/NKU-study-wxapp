const test = require('node:test')
const assert = require('node:assert/strict')

const config = require('../miniprogram/config')

function loadConfigWithWx(wxApi) {
  const modulePath = require.resolve('../miniprogram/config')
  const hadWx = Object.hasOwn(global, 'wx')
  const previousWx = global.wx
  global.wx = wxApi
  delete require.cache[modulePath]
  try {
    return require(modulePath)
  } finally {
    delete require.cache[modulePath]
    if (hadWx) global.wx = previousWx
    else delete global.wx
  }
}

test('develop defaults to production and only the fixed reference profile opts in', () => {
  assert.equal(config.resolveApiProfile('develop'), 'production')
  assert.equal(config.resolveApiProfile('develop', ''), 'production')
  assert.equal(config.resolveApiProfile('develop', 'reference'), 'reference')
  assert.equal(config.resolveApiProfile('develop', 'https://attacker.example/api'), 'production')
})

test('trial release unknown and failed environment values always use production', () => {
  for (const envVersion of ['trial', 'release', 'unknown', '', undefined, null]) {
    assert.equal(config.resolveApiProfile(envVersion, 'reference'), 'production')
    assert.equal(config.resolveApiBaseUrl(envVersion, 'reference'), 'https://nkustudy.top/api/v1')
  }
})

test('API bases are fixed and release preflight compatibility remains HTTPS', () => {
  assert.deepEqual(config.API_PROFILES, {
    production: 'https://nkustudy.top/api/v1',
    reference: 'http://127.0.0.1:3000/api/v1'
  })
  assert.equal(config.resolveApiBaseUrl('develop', 'reference'), 'http://127.0.0.1:3000/api/v1')
  assert.equal(config.resolveApiBaseUrl('trial'), 'https://nkustudy.top/api/v1')
  assert.equal(config.resolveApiBaseUrl('release', 'reference'), 'https://nkustudy.top/api/v1')
  assert.equal(config.apiProfile, 'production')
  assert.equal(config.apiBaseUrl, 'https://nkustudy.top/api/v1')
})

test('runtime storage opts only develop into reference and cannot override trial', () => {
  const develop = loadConfigWithWx({
    getAccountInfoSync() { return { miniProgram: { envVersion: 'develop' } } },
    getStorageSync(key) {
      assert.equal(key, 'nkustudy_api_profile')
      return 'reference'
    }
  })
  let trialStorageReads = 0
  const trial = loadConfigWithWx({
    getAccountInfoSync() { return { miniProgram: { envVersion: 'trial' } } },
    getStorageSync() {
      trialStorageReads += 1
      return 'reference'
    }
  })

  assert.equal(develop.apiProfile, 'reference')
  assert.equal(develop.apiBaseUrl, 'http://127.0.0.1:3000/api/v1')
  assert.equal(trial.apiProfile, 'production')
  assert.equal(trial.apiBaseUrl, 'https://nkustudy.top/api/v1')
  assert.equal(trialStorageReads, 0)
})

test('runtime environment and storage read failures fall back to production', () => {
  const accountFailure = loadConfigWithWx({
    getAccountInfoSync() { throw new Error('unavailable') },
    getStorageSync() { return 'reference' }
  })
  const storageFailure = loadConfigWithWx({
    getAccountInfoSync() { return { miniProgram: { envVersion: 'develop' } } },
    getStorageSync() { throw new Error('unavailable') }
  })

  assert.equal(accountFailure.apiProfile, 'production')
  assert.equal(storageFailure.apiProfile, 'production')
})

test('web-login scenes: a bare or t= ticket is the main site; s=<code>&t=<ticket> names a site; the site table never changes the API base', () => {
  const { parseWebLoginScene, WEB_LOGIN_SITES } = config
  assert.deepEqual(parseWebLoginScene(''), { site: '', ticket: '' })
  assert.deepEqual(parseWebLoginScene(undefined), { site: '', ticket: '' })
  assert.deepEqual(parseWebLoginScene('Ab3xY_z-9'), { site: '', ticket: 'Ab3xY_z-9' })
  assert.deepEqual(parseWebLoginScene('t=TICKET-1'), { site: '', ticket: 'TICKET-1' })
  assert.deepEqual(parseWebLoginScene('s=stg&t=abcdefghijklmnopqrst'), { site: 'stg', ticket: 'abcdefghijklmnopqrst' })
  // 带着站点代码但登录码读不出来：站点留下、登录码算空，页面留在站点分支里让人重新扫，不拿到主站去试。
  for (const unreadable of ['s=stg&t=', 's=stg&t=abcdefghijklmnopqrst&x=1', 's=stg&t=短码', 's=stg&t=%E7%9F%AD']) {
    assert.deepEqual(parseWebLoginScene(unreadable), { site: 'stg', ticket: '' }, unreadable)
  }
  // 站点代码本身就不对：什么都读不出来。
  for (const bad of ['s=STG&t=abcdefghijklmnopqrst', 's=stg', 's=', 's=waytoolong&t=abcdefghijklmnopqrst']) {
    assert.deepEqual(parseWebLoginScene(bad), { site: '', ticket: '' }, bad)
  }
  assert.deepEqual(WEB_LOGIN_SITES, { stg: { name: 'NKUStudy 测试站', baseUrl: 'https://new.nkustudy.top/api/v1' } })
  assert.equal(Object.isFrozen(WEB_LOGIN_SITES), true)
  assert.equal(Object.isFrozen(WEB_LOGIN_SITES.stg), true)
  assert.equal(config.apiBaseUrl, 'https://nkustudy.top/api/v1', '小程序自己仍然只连主站')
  for (const envVersion of ['release', 'trial', 'develop']) assert.equal(config.resolveApiBaseUrl(envVersion), 'https://nkustudy.top/api/v1')
})
