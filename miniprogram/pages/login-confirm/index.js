const { registerPage: registerThemedPage } = require('../../utils/theme')
const { reportVisit } = require('../../utils/visit-report')
const theme = require('../../utils/theme')
const { publicApi } = require('../../services/public-api')
const authSession = require('../../utils/auth-session')

// 网页扫码登录确认页：由小程序码 scene=ticket 进入，或手动输入登录码
registerThemedPage({
  data: {
    ticket: '',
    manualInput: '',
    loggedIn: false,
    phoneChecked: false,
    phoneVerified: false,
    confirming: false,
    done: false,
    error: ''
  },

  onLoad(options) {
    reportVisit('/mp/login-confirm')
    let ticket = ''
    try {
      const scene = decodeURIComponent(String(options && options.scene || ''))
      // scene 只放票据本身；兼容 t=<ticket> 形态
      ticket = scene.startsWith('t=') ? scene.slice(2) : scene
    } catch (e) { ticket = '' }
    if (!ticket && options && options.ticket) ticket = String(options.ticket)
    this.setData({ ticket })
    this.refreshLoginState()
  },
  onShow() { theme.onPageShow(); this.refreshLoginState() },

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
      const code = await new Promise((resolve, reject) => {
        wx.login({ timeout: 10000, success: (r) => (r.code ? resolve(r.code) : reject(new Error('no code'))), fail: () => reject(new Error('wx.login failed')) })
      })
      authSession.saveSession(await publicApi.loginWechat(code))
      await this.refreshLoginState()
      return true
    } catch (e) {
      this.setData({ error: '登录失败，请在「我的」页先完成微信登录' })
      return false
    }
  },

  async confirmLogin() {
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
