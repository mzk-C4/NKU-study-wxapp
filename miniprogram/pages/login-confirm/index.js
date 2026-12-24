const { registerPage: registerThemedPage } = require('../../utils/theme')
const { reportVisit } = require('../../utils/visit-report')
const theme = require('../../utils/theme')
const { publicApi } = require('../../services/public-api')
const authSession = require('../../utils/auth-session')
const { parseWebLoginScene } = require('../../config')

// 网页扫码登录确认页：由小程序码的 scene 进入，或手动输入网页上显示的登录码。
// 两种二维码（2026-12-24）：
// - 主站的 scene 只有登录码：用本机的登录态，在主站确认（一直以来的流程，没有变）。
// - 测试站这类站点的 scene 是「s=站点代码&t=登录码」：小程序平时只连主站，所以要替那个站点临时登录、在它那边确认；
//   那边没验证过手机号的，当页验证（授权按钮拿到的 code 交给那个站点）。那个站点的令牌只留在页面的内存里，不写进本机的登录态。

function wxLoginCode() {
  return new Promise((resolve, reject) => {
    wx.login({ timeout: 10000, success: (r) => (r.code ? resolve(r.code) : reject(new Error('no code'))), fail: () => reject(new Error('wx.login failed')) })
  })
}

registerThemedPage({
  data: {
    ticket: '',
    manualInput: '',
    loggedIn: false,
    phoneChecked: false,
    phoneVerified: false,
    confirming: false,
    done: false,
    error: '',
    // 二维码指向测试站这类站点时用（见上）；主站的二维码这几项不动。
    site: '',
    siteName: '',
    siteKnown: false,
    siteBusy: '',
    siteReady: false,
    sitePhoneVerified: false
  },

  onLoad(options) {
    reportVisit('/mp/login-confirm')
    let scene = ''
    let parsed = { site: '', ticket: '' }
    try {
      scene = decodeURIComponent(String(options && options.scene || ''))
      parsed = parseWebLoginScene(scene)
      // 保险：万一微信把 scene 里的「&」当成了参数分隔符，站点代码留在 scene 里、登录码落在 t 上。
      if (!parsed.ticket && /^s=[a-z0-9]{1,6}$/.test(scene) && options && options.t) parsed = parseWebLoginScene(`${scene}&t=${options.t}`)
    } catch (e) { parsed = { site: '', ticket: '' } }
    let ticket = parsed.ticket
    if (!ticket && options && options.ticket) ticket = String(options.ticket)
    const site = parsed.site
    const siteApi = site ? publicApi.webLoginSite(site) : null
    // 那个站点的接口和令牌只留在页面的内存里。
    this._siteApi = siteApi
    this._siteToken = ''
    this.setData({ ticket, site, siteKnown: Boolean(siteApi), siteName: siteApi ? siteApi.name : site })
    if (site) {
      if (siteApi && ticket) void this.signInToSite()
      return
    }
    this.refreshLoginState()
  },
  onShow() {
    theme.onPageShow()
    if (!this.data.site) this.refreshLoginState()
  },

  // ——— 主站的二维码：本机的登录态 ———
  // 本机缓存里的用户信息是登录时的快照：手机号是否已验证以网站返回的最新结果为准，没查到之前不下结论。
  async refreshLoginState() {
    const token = authSession.getToken()
    this.setData({ loggedIn: Boolean(token), phoneChecked: false, phoneVerified: false })
    if (!token) return
    try {
      const me = await publicApi.getMe()
      if (authSession.getToken() !== token) return
      this.setData({ phoneChecked: true, phoneVerified: me.phone_verified === true })
    } catch (e) {
      this.setData({ loggedIn: Boolean(authSession.getToken()) })
    }
  },

  onManualInput(e) {
    this.setData({ manualInput: e.detail.value, error: '' })
  },

  useManualTicket() {
    const value = this.data.manualInput.trim()
    if (!value) { this.setData({ error: '请输入网页上显示的登录码' }); return }
    this.setData({ ticket: value, done: false, error: '' })
  },

  async ensureLogin() {
    if (authSession.getToken()) return true
    try {
      authSession.saveSession(await publicApi.loginWechat(await wxLoginCode()))
      await this.refreshLoginState()
      return true
    } catch (e) {
      this.setData({ error: '登录失败，请在「我的」页先完成微信登录' })
      return false
    }
  },

  // ——— 测试站这类站点的二维码：替那个站点登录、确认 ———
  /** 用微信登录换那个站点的令牌（只在内存里），再问它这个账号的手机号验证状态。 */
  async signInToSite() {
    const api = this._siteApi
    if (!api || this.data.siteBusy || this.data.done) return
    this.setData({ siteBusy: 'login', siteReady: false, error: '' })
    try {
      this._siteToken = await api.login(await wxLoginCode())
      await this.refreshSiteState()
    } catch (e) {
      this._siteToken = ''
      this.setData({ siteBusy: '', error: `登录${this.data.siteName}失败，请稍后再试。` })
    }
  },

  async refreshSiteState() {
    const token = this._siteToken
    const me = await this._siteApi.me(token)
    if (this._siteToken !== token) return
    this.setData({ siteBusy: '', siteReady: true, sitePhoneVerified: me.phone_verified === true })
  },

  /** 那个站点上还没验证手机号时，页面上的「验证手机号」按钮（open-type="getPhoneNumber"）。 */
  async onSitePhoneNumber(e) {
    const code = e && e.detail && e.detail.code
    if (!this._siteApi || !this._siteToken || this.data.siteBusy || this.data.done) return
    if (!code) { this.setData({ error: '没有拿到手机号授权，暂时不能确认这个站点的登录。' }); return }
    this.setData({ siteBusy: 'phone', error: '' })
    try {
      await this._siteApi.verifyPhone(this._siteToken, code)
      await this.refreshSiteState()
    } catch (err) {
      this.setData({ siteBusy: '', error: (err && err.message) || '手机号验证失败，请稍后再试。' })
    }
  },

  async confirmForSite() {
    if (this.data.confirming || this.data.done || this.data.siteBusy || !this.data.siteReady) return
    if (!this.data.sitePhoneVerified) { this.setData({ error: `请先点上面的按钮验证手机号，再确认登录${this.data.siteName}。` }); return }
    this.setData({ confirming: true, error: '' })
    try {
      const result = await this._siteApi.confirm(this._siteToken, this.data.ticket)
      if (!result || !result.confirmed) throw new Error('确认未生效，请重试')
      this.setData({ done: true, confirming: false, ticket: this.data.ticket })
    } catch (e) {
      const message = e && (e.message || e.errMsg) || '确认失败'
      this.setData({ confirming: false, error: message.includes('手机号') ? `需先在${this.data.siteName}验证手机号：点上面的按钮验证后再确认。` : message })
    }
  },

  async confirmLogin() {
    if (this.data.site) return this.confirmForSite()
    if (this.data.confirming || this.data.done) return
    const ticket = this.data.ticket || this.data.manualInput.trim()
    if (!ticket) { this.setData({ error: '请输入网页上显示的登录码' }); return }
    if (!(await this.ensureLogin())) return
    this.setData({ confirming: true, error: '' })
    try {
      const result = await publicApi.confirmWebLogin(ticket)
      if (!result || !result.confirmed) throw new Error('确认未生效，请重试')
      this.setData({ done: true, confirming: false, ticket })
    } catch (e) {
      const message = e && (e.message || e.errMsg) || '确认失败'
      this.setData({ confirming: false, error: message.includes('手机号') ? '需先在「我的」页完成手机号验证' : message })
    }
  }
})
