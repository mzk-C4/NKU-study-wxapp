const { registerPage: registerThemedPage } = require('../../utils/theme')
const { reportVisit } = require('../../utils/visit-report')
const { publicApi } = require('../../services/public-api')

// 网络检测页：显示当前出口 IP、是否校园网、网站是否开启了下载限制。
// 提示文字（标题与正文）取网站后台的配置，与资料页的下载弹窗同源（GET /api/v1/network/access）；页面上不写政策说明。
function pad(value) {
  return String(value).padStart(2, '0')
}

function formatTime(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function describe(access, checkedLabel) {
  const campus = access.campus === true
  const enforced = access.mode === 'enforced'
  return {
    ip: access.ip || '未能获取',
    campus,
    mode: enforced ? 'enforced' : 'off',
    campusLabel: campus ? '是' : '否',
    modeLabel: enforced ? '已开启：仅校园网可以下载' : '未开启：任何网络都可以下载',
    headline: enforced ? (campus ? '当前网络可以下载课程资料' : (access.title || '仅校园网可以下载')) : '下载限制未开启',
    headlineSub: enforced ? (campus ? '当前出口属于校园网' : '当前出口不属于校园网') : '任何网络都可以下载课程资料',
    // 网站没有开启限制时不展示提示文字；开启后原样显示后台配置的标题与正文。
    title: enforced ? access.title : '',
    message: enforced ? access.message : '',
    checkedLabel
  }
}

registerThemedPage({
  data: {
    loading: true,
    error: '',
    result: null
  },

  onLoad() {
    reportVisit('/mp/network')
    this.checkedOnce = false
    this.check()
  },
  onShow() {
    // 从系统设置或别的页面回到这里时网络可能已经变了：自动重新检测一次（首次进入由 onLoad 负责）。
    if (this.checkedOnce) this.check()
    else this.checkedOnce = true
  },
  onPullDownRefresh() {
    this.check().finally(() => wx.stopPullDownRefresh())
  },

  async check() {
    this.setData({ loading: true, error: '' })
    try {
      const access = await publicApi.getNetworkAccess()
      this.setData({ loading: false, result: describe(access, formatTime(new Date())) })
    } catch (error) {
      this.setData({ loading: false, error: error.message || '网络检测失败，请稍后重试' })
    }
  },

  copyResult() {
    const result = this.data.result
    if (!result) return
    const text = `NKUStudy 网络检测：出口 IP ${result.ip}；${result.campus ? '校园网' : '非校园网'}；下载限制${result.mode === 'enforced' ? '已开启' : '未开启'}；${result.checkedLabel}`
    wx.setClipboardData({ data: text })
  }
})
