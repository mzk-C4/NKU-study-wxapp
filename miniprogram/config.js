const API_PROFILE_STORAGE_KEY = 'nkustudy_api_profile'
const API_PROFILES = Object.freeze({
  production: 'https://nkustudy.top/api/v1',
  reference: 'http://127.0.0.1:3000/api/v1'
})

// 网页扫码登录（2026-12-24）：测试站这类小程序平时连不到的站点，二维码里带着站点代码（scene 形如 s=<代码>&t=<登录码>）。
// 这里列出认识的站点。它们只为「替那个站点确认网页登录」而被临时调用：不改 apiBaseUrl，也不改本机的登录态。
// 测试站的域名要在小程序后台的 request 合法域名里，否则体验版和正式版调不通。
const WEB_LOGIN_SITES = Object.freeze({
  stg: Object.freeze({ name: 'NKUStudy 测试站', baseUrl: 'https://new.nkustudy.top/api/v1' })
})

/** 从小程序码的 scene 里取出站点代码和登录码。主站的二维码只有登录码（或早期的 t=<登录码>）；读不出登录码的就是空串。 */
function parseWebLoginScene(scene) {
  const text = String(scene || '').trim()
  const coded = text.match(/^s=([a-z0-9]{1,6})&t=([A-Za-z0-9_-]{10,64})$/)
  if (coded) return { site: coded[1], ticket: coded[2] }
  // 带着站点代码，但登录码读不出来：站点留下、登录码算空，页面留在站点分支里让人重新扫，不拿到主站去试。
  const siteOnly = text.match(/^s=([a-z0-9]{1,6})&t=(.*)$/)
  if (siteOnly) return { site: siteOnly[1], ticket: '' }
  if (/^s=/.test(text)) return { site: '', ticket: '' }
  const plain = text.match(/^(?:t=)?(.+)$/)
  return { site: '', ticket: plain ? plain[1] : '' }
}

function resolveApiProfile(envVersion, storedProfile) {
  if (envVersion !== 'develop') return 'production'
  return storedProfile === 'reference' ? 'reference' : 'production'
}

function resolveApiBaseUrl(envVersion, storedProfile) {
  return API_PROFILES[resolveApiProfile(envVersion, storedProfile)]
}

function getEnvironmentVersion() {
  try {
    if (typeof wx !== 'undefined' && typeof wx.getAccountInfoSync === 'function') {
      const value = wx.getAccountInfoSync()?.miniProgram?.envVersion
      return ['develop', 'trial', 'release'].includes(value) ? value : ''
    }
  } catch (_) {
    // 读取失败时保持生产 profile；不要把未知运行环境当成本地 reference。
  }
  return ''
}

function getStoredApiProfile(envVersion) {
  if (envVersion !== 'develop') return ''
  try {
    if (typeof wx !== 'undefined' && typeof wx.getStorageSync === 'function') {
      return wx.getStorageSync(API_PROFILE_STORAGE_KEY)
    }
  } catch (_) {
    // 本地设置读取失败时安全回退 production。
  }
  return ''
}

const envVersion = getEnvironmentVersion()
const apiProfile = resolveApiProfile(envVersion, getStoredApiProfile(envVersion))

module.exports = {
  apiBaseUrl: API_PROFILES[apiProfile],
  requestTimeout: 10000,
  envVersion,
  apiProfile,
  API_PROFILE_STORAGE_KEY,
  API_PROFILES,
  resolveApiProfile,
  resolveApiBaseUrl,
  getEnvironmentVersion,
  getStoredApiProfile,
  WEB_LOGIN_SITES,
  parseWebLoginScene
}
