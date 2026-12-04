// 校园地图和指南针 AI 已拆到分包。这里给它们拆分前的页面路径各留一个转发页：
// 以前分享出去的卡片、收藏或外部链接还会打开旧路径，带上原参数原样转到分包页面，
// 并把转发页自己从页面栈里换掉，栈深与拆分前一致。正常入口直接打开分包页面，不经过这里。
const FALLBACK = '/pages/guides/index'

// onLoad 拿到的参数是什么样就原样传下去：这里编码一次，目标页解码后与转发页收到的一致。
function toQuery(options) {
  return Object.keys(options || {})
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(String(options[key]))}`)
    .join('&')
}

function legacyPage(target) {
  return {
    data: {},
    onLoad(options = {}) {
      const query = toQuery(options)
      wx.redirectTo({
        url: target + (query ? '?' + query : ''),
        fail: () => {
          wx.showToast({ title: '页面打开失败，请从「指南」重新进入', icon: 'none' })
          wx.navigateBack({ delta: 1, fail: () => wx.switchTab({ url: FALLBACK }) })
        }
      })
    }
  }
}

module.exports = { legacyPage }
