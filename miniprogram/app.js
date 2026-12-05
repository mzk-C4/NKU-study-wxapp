const { publicApi } = require('./services/public-api')
const { homeAnnouncementView, announcementText, createAnnouncementReader, createAnnouncementLoader } = require('./features/home-announcement')
const { createLaunchIntroGate } = require('./features/launch-intro')

function createApp(api = publicApi) {
  return {
    launchIntro: createLaunchIntroGate(),
    onLaunch(options) { this.launchIntro.launch(options) },
    onHide() {
      this.launchIntro.cancel()
      this.noticeForeground = false
      this.noticeEpoch = (this.noticeEpoch || 0) + 1
      if (this.noticeRouteTimer) clearTimeout(this.noticeRouteTimer)
      this.noticeRouteTimer = null
    },
    async onShow(options = {}) {
      this.noticeForeground = true
      const epoch = this.noticeEpoch = (this.noticeEpoch || 0) + 1
      if (this.noticeRouteTimer) clearTimeout(this.noticeRouteTimer)
      this.noticeRouteTimer = null
      // Home owns its richer, linked dialog. A warm resume on another page
      // still gets a notice, without forcibly losing that page or its draft.
      const current = () => {
        const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : []
        return pages.length ? pages[pages.length - 1].route : ''
      }
      const entry = current() || String(options.path || '').replace(/^\//, '')
      if (!entry || entry === 'pages/home/index' || this.noticeModal) return
      try {
        // 加载器自己处理失败（退回本机缓存），这里不会再因为接口缺失或断网走到 catch。
        this.noticeReader = this.noticeReader || createAnnouncementReader(wx)
        this.noticeLoader = this.noticeLoader || createAnnouncementLoader(api, wx)
        this.presentNoticeWhenReady(homeAnnouncementView(await this.noticeLoader.load()), epoch, 0)
      } catch (_) {
        if (!this.noticeForeground || this.noticeEpoch !== epoch) return
        this.noticeReader = this.noticeReader || createAnnouncementReader(wx)
        this.presentNoticeWhenReady(homeAnnouncementView(null), epoch, 0)
      }
    },
    presentNoticeWhenReady(notice, epoch, attempts) {
      if (!this.noticeForeground || this.noticeEpoch !== epoch || this.noticeModal) return
      const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : []
      if (!pages.length) {
        // Cold entry through a shared detail-page link can precede page mount.
        // Bound the retry, cancel on hide, and never poll the network here.
        if (attempts < 20) this.noticeRouteTimer = setTimeout(() => {
          this.noticeRouteTimer = null
          this.presentNoticeWhenReady(notice, epoch, attempts + 1)
        }, 100)
        return
      }
      if (pages[pages.length - 1].route === 'pages/home/index' || !this.noticeReader.isUnread(notice)) return
      this.noticeModal = true
      try {
        wx.showModal({
          // 只能显示纯文字：带上要弹出的那条公告的标题和正文（图片、表格只留文字）。
          title: 'NKUStudy 新公告', content: announcementText(notice).slice(0, 1200),
          confirmText: '查看全文', cancelText: '知道了',
          success: result => {
            if (result.confirm) wx.switchTab({ url: '/pages/home/index' })
            else if (result.cancel) this.noticeReader.dismiss(notice)
          },
          complete: () => { this.noticeModal = false }
        })
      } catch (_) { this.noticeModal = false }
    }
  }
}

App(createApp())
module.exports = { createApp }
