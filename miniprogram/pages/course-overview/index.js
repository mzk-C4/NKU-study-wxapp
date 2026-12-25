const { registerPage: registerThemedPage } = require('../../utils/theme')
const { reportVisit } = require('../../utils/visit-report')
const theme = require('../../utils/theme')
const { publicApi } = require('../../services/public-api')
const { parseMarkdown, validHttpsUrl } = require('../../utils/markdown')
const { guideIdForHandbookSource } = require('../../features/learning-compass/handbook-links')
const { collectCourseSources } = require('./credits')
const navigation = require('../../utils/navigation')
const authSession = require('../../utils/auth-session')

function descriptionBlocksForCourse(description) {
  const blocks = parseMarkdown(description)
  for (const block of blocks) {
    for (const run of block.runs || []) {
      if (run.kind === 'link' && run.text === '飞书原文' && guideIdForHandbookSource(run.href)) {
        run.text = '手册原文（小程序内）'
      }
    }
  }
  return blocks
}

registerThemedPage({
  onShareAppMessage() {
    return {
      title: `「${this.data.course?.name || 'NKUStudy 课程'}」- NKUStudy`,
      path: `/pages/course-overview/index?id=${encodeURIComponent(this.data.id)}`
    }
  },
  onShareTimeline() {
    return { title: `${this.data.course?.name || '南开课程'} · NKUStudy` }
  },
  data: {
 id: '', loading: true, error: '', course: null, favorite: false, favoriteLoading: false, favoriteSaving: false, favoriteBurst: false, descriptionBlocks: [], courseSources: [], teacherCards: [] },
  onLoad(options) { reportVisit('/mp/course-overview'); this.setData({ id: options.id || '' }); this.loadCourse() },
  onShow() { if (this.data.course) this.loadFavoriteState() ; },
  onUnload() { clearTimeout(this._favoriteBurstTimer) },

  async loadCourse() {
    if (!this.data.id) return this.setData({ loading: false, error: '缺少课程编号' })
    this.setData({ loading: true, error: '' })
    try {
      const course = await publicApi.getCourse(this.data.id)
      const { contributors, ...visitedCourse } = course
      const history = wx.getStorageSync('browse_history') || []
      const next = [visitedCourse, ...history.filter(item => item.id !== course.id)].slice(0, 20)
      wx.setStorageSync('browse_history', next)
      const teacherGroups = new Map((course.teacher_groups || [])
        .filter(group => group.teacher_name)
        .map(group => [group.teacher_name, group]))
      const teacherNames = new Set([...(course.teachers || []), ...teacherGroups.keys()])
      const teacherCards = Array.from(teacherNames, name => {
        const group = teacherGroups.get(name)
        return {
          name,
          initial: group?.teacher_name_short || Array.from(name)[0],
          reviewCount: group?.review_count || 0
        }
      })
      const descriptionBlocks = descriptionBlocksForCourse(course.description)
      this.setData({ course, descriptionBlocks, courseSources: collectCourseSources(descriptionBlocks), teacherCards, loading: false })
      wx.setNavigationBarTitle({ title: course.name })
      this.loadFavoriteState()
    } catch (error) { this.setData({ loading: false, error: error.message }) }
  },

  async loadFavoriteState() {
    if (!this.data.course || !authSession.readSession()) {
      this.setData({ favorite: false, favoriteLoading: false })
      return
    }
    this.setData({ favoriteLoading: true })
    try {
      const result = await publicApi.getFavorites({ page: 1, page_size: 100 })
      this.setData({ favorite: result.items.some(item => item.course_id === this.data.course.id) })
    } catch (error) {
      if (error.statusCode === 401 || error.code === 'AUTH_REQUIRED') {
        authSession.clearSession()
        this.setData({ favorite: false })
      }
    } finally {
      this.setData({ favoriteLoading: false })
    }
  },

  openDescriptionLink(event) {
    const href = validHttpsUrl(event?.currentTarget?.dataset?.href)
    if (!href || navigation.openHandbookLink(href)) return
    const guideId = guideIdForHandbookSource(href)
    if (guideId) return navigation.openGuide(guideId)
    wx.setClipboardData({
      data: href,
      success() { wx.showToast({ title: '链接已复制，请在浏览器打开', icon: 'none' }) }
    })
  },

  openTab(event) {
    const tab = event.currentTarget.dataset.tab
    if (tab === 'resources') wx.redirectTo({ url: `/pages/course-resources/index?id=${this.data.id}` })
    if (tab === 'reviews') wx.redirectTo({ url: `/pages/course-reviews/index?id=${this.data.id}` })
  },

  async toggleFavorite() {
    if (this.data.favoriteSaving || !this.data.course) return
    if (!authSession.readSession()) {
      wx.showModal({
        title: '登录后收藏',
        content: '使用微信账号登录后，可在不同设备同步收藏课程。',
        confirmText: '去登录',
        success(result) { if (result.confirm) wx.switchTab({ url: '/pages/profile/index' }) }
      })
      return
    }
    const nextFavorite = !this.data.favorite
    this.setData({ favoriteSaving: true })
    try {
      if (nextFavorite) await publicApi.addFavorite(this.data.course.id)
      else await publicApi.removeFavorite(this.data.course.id)
      if (nextFavorite) this._favoriteBurstShownAt = Date.now()
      this.setData({ favorite: nextFavorite, favoriteBurst: nextFavorite })
      if (!nextFavorite) wx.showToast({ title: '已取消收藏', icon: 'success' })
    } catch (error) {
      if (error.statusCode === 401 || error.code === 'AUTH_REQUIRED') {
        authSession.clearSession()
        this.setData({ favorite: false })
        wx.showToast({ title: '登录已过期，请重新登录', icon: 'none' })
      } else {
        wx.showToast({ title: error.message || '收藏操作失败。', icon: 'none' })
      }
    } finally {
      this.setData({ favoriteSaving: false })
    }
  },

  // lottie-miniprogram 在模拟器里可能过早发 complete；成功打勾至少留屏 900ms，
  // 否则用户只能看到一闪甚至看不到。初始化失败则立即收起，不留空白遮层。
  favoriteBurstDone() {
    clearTimeout(this._favoriteBurstTimer)
    const elapsed = Date.now() - (this._favoriteBurstShownAt || 0)
    this._favoriteBurstTimer = setTimeout(() => {
      if (this.data.favoriteBurst) this.setData({ favoriteBurst: false })
    }, Math.max(0, 900 - elapsed))
  },

  favoriteBurstError() {
    clearTimeout(this._favoriteBurstTimer)
    if (this.data.favoriteBurst) this.setData({ favoriteBurst: false })
  }
})
