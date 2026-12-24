const { registerPage: registerThemedPage } = require('../../utils/theme')
const { reportVisit } = require('../../utils/visit-report')
const theme = require('../../utils/theme')
const { publicApi } = require('../../services/public-api')
const authSession = require('../../utils/auth-session')

const STATUS_LABELS = { approved: '已公开', pending: '审核中', rejected: '未通过', hidden: '已隐藏', needs_changes: '待修改' }
const PAGE_SIZE = 20

function displayDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/** 一条评价在列表里的样子。被管理员隐藏的不能改（站点也不收），可以删；其余的都能改，改完是公开还是待审由站点规则定。 */
function presentReview(item) {
  const status = item.hidden ? 'hidden' : item.status
  const hint = status === 'hidden' ? '已被隐藏，不能修改，可以删除。'
    : status === 'rejected' ? '没有通过审核，可以修改后重新提交。'
      : status === 'pending' ? '等待审核，审核期间也可以修改。' : ''
  return {
    ...item,
    status,
    status_label: STATUS_LABELS[status] || '状态未知',
    status_class: `status--${status}`,
    created_date: displayDate(item.created_at),
    updated_date: item.updated_at && item.updated_at !== item.created_at ? displayDate(item.updated_at) : '',
    editable: status !== 'hidden',
    hint
  }
}

const LOGGED_OUT = { loading: false, error: '', reviews: [], total: 0, page: 1, hasMore: false, loadingMore: false, loggedIn: false }

registerThemedPage({
  data: { ...LOGGED_OUT, loading: true, busyId: '' },

  onLoad() { reportVisit('/mp/my-reviews') },
  onShow() { this.load() },
  onUnload() { this._isUnloaded = true; this._requestId = (this._requestId || 0) + 1 },
  onPullDownRefresh() { this.load().finally(() => wx.stopPullDownRefresh()) },

  async load() {
    const requestId = this._requestId = (this._requestId || 0) + 1
    const session = authSession.readSession()
    // 没登录：显示登录入口，不发请求（以前这里不发请求，但下拉刷新会因为没有可等待的结果而报错）。
    if (!session) {
      this.setData({ ...LOGGED_OUT })
      return
    }
    this.setData({ loading: true, error: '', reviews: [], total: 0, page: 1, hasMore: false, loadingMore: false, loggedIn: true })
    try {
      const result = await publicApi.getMyReviews({ page: 1, page_size: PAGE_SIZE })
      if (requestId !== this._requestId) return
      if (authSession.getToken() !== session.token) return this.load()
      this.setData({
        loading: false,
        reviews: result.items.map(presentReview),
        total: result.total,
        page: result.page || 1,
        hasMore: result.items.length > 0 && result.items.length < result.total
      })
    } catch (error) {
      if (requestId !== this._requestId) return
      if (this.handleAuthError(error)) return
      this.setData({ loading: false, error: error.message || '评价加载失败' })
    }
  },

  /** 历史评价多的时候往下接一页。 */
  async loadMore() {
    if (this.data.loading || this.data.loadingMore || !this.data.hasMore) return
    const session = authSession.readSession()
    if (!session) return this.load()
    const requestId = this._requestId
    const page = Number(this.data.page) + 1
    this.setData({ loadingMore: true })
    try {
      const result = await publicApi.getMyReviews({ page, page_size: PAGE_SIZE })
      if (requestId !== this._requestId) return
      if (authSession.getToken() !== session.token) return this.load()
      const known = new Set(this.data.reviews.map(item => item.id))
      const fresh = result.items.filter(item => !known.has(item.id)).map(presentReview)
      const reviews = this.data.reviews.concat(fresh)
      this.setData({
        loadingMore: false,
        reviews,
        total: result.total,
        page: result.page || page,
        hasMore: result.items.length > 0 && reviews.length < result.total
      })
    } catch (error) {
      if (requestId !== this._requestId) return
      if (this.handleAuthError(error)) return
      this.setData({ loadingMore: false })
      wx.showToast({ title: error.message || '加载失败，请稍后再试', icon: 'none' })
    }
  },

  /** 登录失效：清掉本机的登录态，回到未登录的样子。返回 true 表示已经处理。 */
  handleAuthError(error) {
    if (error.statusCode !== 401 && error.code !== 'AUTH_REQUIRED') return false
    authSession.clearSession()
    this.setData({ ...LOGGED_OUT, busyId: '' })
    return true
  },

  retry() { this.load() },
  goLogin() {
    wx.switchTab({
      url: '/pages/profile/index',
      fail: () => wx.showToast({ title: '无法打开登录页，请稍后重试', icon: 'none' })
    })
  },
  writeReview() {
    if (!authSession.readSession()) {
      wx.showModal({ title: '需要先登录', content: '写评价需要先登录，登录后即可提交评价。', confirmText: '去登录',
        success: result => { if (result.confirm) wx.switchTab({ url: '/pages/profile/index' }) } })
      return
    }
    wx.navigateTo({ url: '/pages/write-review/index' })
  },

  /** 修改：把这一条的编号交给写评价页，由它按编号读出内容、改完后保存。 */
  editReview(event) {
    const id = event.currentTarget.dataset.id
    const review = this.data.reviews.find(item => item.id === id)
    if (!review || !review.editable) return
    if (!authSession.readSession()) return this.goLogin()
    wx.navigateTo({ url: `/pages/write-review/index?review_id=${encodeURIComponent(id)}` })
  },

  /** 删除：先确认，再删。删掉的原文站点不留，所以确认框里写明无法恢复。 */
  deleteReview(event) {
    const id = event.currentTarget.dataset.id
    const review = this.data.reviews.find(item => item.id === id)
    if (!review || this.data.busyId) return
    if (!authSession.readSession()) return this.goLogin()
    const token = authSession.getToken()
    wx.showModal({
      title: '删除这条评价？',
      content: `「${review.course_title}」的这条评价删除后无法恢复。`,
      confirmText: '删除',
      confirmColor: '#dc2626',
      success: async result => {
        // 连点两下会弹两次确认框：已经在删了，第二次确认不再发请求。
        if (!result.confirm || this._isUnloaded || this.data.busyId || authSession.getToken() !== token) return
        this.setData({ busyId: id })
        try {
          await publicApi.deleteMyReview(id)
          if (this._isUnloaded || authSession.getToken() !== token) return
          wx.showToast({ title: '已删除', icon: 'none' })
          const total = Math.max(0, this.data.total - 1)
          // 后面还有没读出来的页：重新读一遍，接页时才不会漏掉一条。
          if (total > this.data.reviews.length - 1) { this.setData({ busyId: '' }); return this.load() }
          this.setData({ reviews: this.data.reviews.filter(item => item.id !== id), total, hasMore: false, busyId: '' })
        } catch (error) {
          if (this._isUnloaded) return
          this.setData({ busyId: '' })
          if (this.handleAuthError(error)) return
          if (error.statusCode === 404) {
            // 这一条已经不在了（在别处删过）：把列表刷新一下就好。
            wx.showToast({ title: '这条评价已经不在了', icon: 'none' })
            return this.load()
          }
          wx.showToast({ title: error.message || '删除失败，请稍后再试', icon: 'none' })
        }
      }
    })
  },

  presentReview
})
