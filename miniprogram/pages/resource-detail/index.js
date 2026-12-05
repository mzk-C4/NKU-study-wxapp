const { registerPage: registerThemedPage } = require('../../utils/theme')
const { reportVisit } = require('../../utils/visit-report')
const theme = require('../../utils/theme')
const { publicApi } = require('../../services/public-api')
const { downloadResource } = require('../../utils/resource-download')
const { reportDeadLink } = require('../../utils/resource-report')

registerThemedPage({
    onShow() { },
  data: {
    courseId: '',
    resourceId: '',
    resource: null,
    related: [],
    loading: true,
    error: ''
  },

  onLoad(options) {
    reportVisit('/mp/resource-detail')
    this.setData({
      courseId: options.courseId || '',
      resourceId: options.resourceId || ''
    })
    this.loadDetail()
  },

  async loadDetail() {
    this.setData({ loading: true, error: '' })
    try {
      const data = await publicApi.getCourseResources(this.data.courseId)
      const items = data.items || []
      const resource = items.find(item => item.id === this.data.resourceId)
      if (!resource) {
        this.setData({ loading: false, error: '资源不存在或已被删除' })
        return
      }
      const related = items.filter(item => item.id !== this.data.resourceId).slice(0, 5)
      this.setData({ resource, related, loading: false })
      wx.setNavigationBarTitle({ title: resource.title || '资料详情' })
    } catch (error) {
      this.setData({ loading: false, error: error.message })
    }
  },

  // 网站开启下载限制后，公开直链打不开：每次下载或复制前，先向网站换一条 10 分钟内有效的链接。
  downloadLinkFor(resource) {
    return publicApi.getDownloadUrl(resource.course_id || this.data.courseId, resource.download_url)
  },

  // 被拦截时弹窗的标题与正文取网站的配置（标题、提示文案都在网站后台改）。
  networkAccess() {
    return publicApi.getNetworkAccess()
  },

  async copyLink() {
    const res = this.data.resource
    if (!res || !res.download_url) {
      wx.showToast({ title: '暂无下载链接', icon: 'none' })
      return
    }
    let link = null
    try {
      link = await this.downloadLinkFor(res)
    } catch (error) {
      link = null
    }
    wx.setClipboardData({
      // 换不到临时链接（例如不在校园网）时退回原始链接，并在提示里说明。
      data: link?.url || res.download_url,
      success: () => wx.showToast({ title: link?.url ? '链接已复制，10 分钟内有效' : '已复制原始链接', icon: 'none' })
    })
  },

  download() {
    if (this.data.resource) {
      downloadResource(this.data.resource, {
        onReport: () => this.reportExpired(),
        resolveDownloadUrl: resource => this.downloadLinkFor(resource),
        networkAccess: () => this.networkAccess()
      })
    }
  },

  reportExpired() {
    const resource = this.data.resource
    if (resource) reportDeadLink(resource.course_name, resource)
  },

  openRelated(event) {
    const id = event.currentTarget.dataset.id
    wx.redirectTo({
      url: `/pages/resource-detail/index?courseId=${encodeURIComponent(this.data.courseId)}&resourceId=${encodeURIComponent(id)}`,
      fail: () => wx.showModal({
        title: '资料详情打开失败',
        content: '请重试；若仍无法打开，请在“我的 → 意见反馈”中告知课程和资料名称。',
        showCancel: false
      })
    })
  }
})
