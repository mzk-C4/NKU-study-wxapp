const DOWNLOAD_ORIGIN = 'https://resources.nkustudy.top'
const DOCUMENT_TYPES = new Set(['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'])
const MAX_DOWNLOAD_BYTES = 200 * 1024 * 1024
const communitySupport = require('../features/community-support/index')
const auth = require('./auth-session')
let downloading = false
// 校园网限制的弹窗：标题与正文都取网站后台的配置（见 campusNotice），这里是网站没有给出标题时的兜底。
const DEFAULT_CAMPUS_TITLE = '仅校园网可以下载'
const NETWORK_PAGE = '/pages/network/index'

function validDownloadUrl(value) {
  return typeof value === 'string' && !/[\s\\]/.test(value) && /^https:\/\/resources\.nkustudy\.top(?:\/|$)/i.test(value)
}

function copyToClipboard(text, title, content) {
  wx.setClipboardData({
    data: text,
    success: () => wx.showModal({ title, content, showCancel: false }),
    fail: () => wx.showToast({ title: '复制失败，请重试', icon: 'none' })
  })
}

/**
 * 换取临时下载链接。页面通过 options.resolveDownloadUrl 调用 download-url 接口：网站开启下载限制后，
 * 它返回同一域名下 10 分钟内有效的签名链接；接口不可用时拒绝，由调用方决定怎样提示。
 */
function requestDownloadUrl(resource, options = {}) {
  return Promise.resolve().then(() => options.resolveDownloadUrl(resource)).then(result => {
    const url = validDownloadUrl(result?.url) ? result.url : ''
    // 网站给出的地址不在资源域名下时退回公开直链，由随后的下载结果说话。
    return { url: url || (validDownloadUrl(resource?.download_url) ? resource.download_url : '') }
  })
}

function copyDownloadLink(resource, options = {}) {
  const fallback = validDownloadUrl(resource?.download_url) ? resource.download_url : ''
  if (!fallback) return Promise.resolve(false)
  if (typeof options.resolveDownloadUrl !== 'function') {
    copyToClipboard(fallback, '下载链接已复制', '请粘贴到手机或电脑浏览器下载该文件。')
    return Promise.resolve(true)
  }
  // 能换取时复制 10 分钟内有效的签名链接；换不到（例如不在校园网）时退回公开直链并说明。
  return requestDownloadUrl(resource, options).then(
    result => {
      copyToClipboard(result.url, '下载链接已复制', '链接 10 分钟内有效，请尽快粘贴到手机或电脑浏览器下载该文件。')
      return true
    },
    error => {
      const reason = error?.statusCode === 403 ? '需要校园网' : (error?.message || `HTTP ${error?.statusCode || '未知'}`)
      copyToClipboard(fallback, '已复制原始链接', `没能换取临时下载链接（${reason}）。这个链接在校园网外或下载限制生效后可能打不开。`)
      return false
    }
  )
}

function offerBrowserDownload(resource, title, content, options = {}) {
  wx.showModal({
    title, content, confirmText: '复制链接', cancelText: '取消',
    success: result => { if (result.confirm) copyDownloadLink(resource, options) }
  })
}

function resourceFileType(resource) {
  const extension = String(resource.extension || '').trim().replace(/^\./, '').toLowerCase()
  if (/^[a-z0-9]+$/.test(extension)) return extension
  const title = String(resource.title || '').match(/\.([a-z0-9]+)$/i)
  const url = resource.download_url.split(/[?#]/)[0].match(/\.([a-z0-9]+)$/i)
  return (title?.[1] || url?.[1] || '').toLowerCase()
}

function offerFileTransfer(resource, filePath, options = {}) {
  if (typeof wx.shareFileMessage !== 'function') {
    offerBrowserDownload(resource, '当前微信无法打开', '可以更新微信，或复制链接到浏览器下载。', options)
    return
  }
  wx.showModal({
    title: '文件已下载，未能预览',
    content: '此格式或文件暂时无法在微信中预览。可转发给自己或文件传输助手，再用支持该格式的软件打开；也可复制链接到浏览器下载。',
    confirmText: '转发文件', cancelText: '复制链接',
    success(result) {
      if (result.cancel) { copyDownloadLink(resource, options); return }
      if (!result.confirm) return
      const type = resourceFileType(resource)
      let fileName = String(resource.title || '学习资料').replace(/[\\/:*?"<>|\x00-\x1f]/g, '_')
      if (type && !fileName.toLowerCase().endsWith(`.${type}`)) fileName += `.${type}`
      wx.shareFileMessage({
        filePath, fileName,
        fail(error) {
          if (/cancel/i.test(error?.errMsg || '')) return
          offerBrowserDownload(resource, '文件转发失败', '可以复制链接到浏览器下载，或稍后重试。', options)
        }
      })
    }
  })
}

function showDownloadFailure(resource, options, detail) {
  const canReport = typeof options.onReport === 'function'
  wx.showModal({
    title: '下载失败',
    content: `${detail}\n\n可重试，或在更多操作中复制链接到浏览器下载${canReport ? '、反馈失效' : ''}。`,
    confirmText: '重试',
    cancelText: '更多操作',
    success(result) {
      if (result.confirm) downloadResource(resource, options)
      else if (result.cancel) wx.showActionSheet({
        itemList: canReport ? ['复制下载链接', '反馈链接失效'] : ['复制下载链接'],
        success(action) {
          if (action.tapIndex === 0) copyDownloadLink(resource, options)
          else if (action.tapIndex === 1 && canReport) options.onReport()
        }
      })
    }
  })
}

function isCampusRequired(error) {
  return error?.statusCode === 403 && error?.code === 'CAMPUS_NETWORK_REQUIRED'
}

/**
 * 校园网限制的弹窗文字：标题与正文都取网站后台的配置（GET /api/v1/network/access，由页面通过 options.networkAccess 提供），
 * 取不到时用 403 响应里的正文和默认标题。这里不再追加写死的说明：以后网站后台怎么写，小程序就怎么显示。
 */
async function campusNotice(error, options) {
  let access = null
  if (typeof options.networkAccess === 'function') {
    try {
      access = await options.networkAccess()
    } catch (_) {
      access = null
    }
  }
  return {
    title: access?.title || DEFAULT_CAMPUS_TITLE,
    content: access?.message || error?.message || '没能获取下载链接。'
  }
}

function openNetworkPage() {
  wx.navigateTo({
    url: NETWORK_PAGE,
    fail() { wx.showToast({ title: '网络检测页打开失败，请重试', icon: 'none' }) }
  })
}

/** 换取下载链接失败时需要单独说明的情况；其它情况走通用的「下载失败」对话框。 */
function resolveFailureNotice(error) {
  if (error?.statusCode === 429) {
    return { title: '操作太频繁', content: `${error.message}\n\n请稍等片刻再重试。`, confirmText: '重试', cancelText: '取消' }
  }
  return null
}

function resolveFailureDetail(error) {
  const reason = error?.code === 'NETWORK_ERROR' ? error.message : (error?.message || `请求失败（${error?.statusCode || '未知状态'}）`)
  return `没能获取下载链接：${reason}`
}

function startDownload(resource, options, url, downloadAccount) {
  wx.showLoading({ title: '正在下载', mask: true })
  return new Promise(resolve => {
    let finished = false
    const finish = () => {
      finished = true
      downloading = false
      wx.hideLoading()
    }
    const task = wx.downloadFile({
      url,
      timeout: 120000,
      success(result) {
        if (finished) return
        finish()
        if (result.statusCode !== 200 || !result.tempFilePath) {
          showDownloadFailure(resource, options, `下载请求返回 ${result.statusCode || '异常状态'}。`)
          resolve(false)
          return
        }
        // File transfer succeeded even when WeChat cannot preview its format.
        // Accounting runs independently and must never delay document opening.
        communitySupport.downloaded(resource, 'resource', downloadAccount).catch(() => {})
        const fileType = resourceFileType(resource)
        if (!DOCUMENT_TYPES.has(fileType)) {
          offerFileTransfer(resource, result.tempFilePath, options)
          resolve(false)
          return
        }
        wx.openDocument({
          filePath: result.tempFilePath,
          fileType,
          showMenu: true,
          success: () => resolve(true),
          fail: () => { offerFileTransfer(resource, result.tempFilePath, options); resolve(false) }
        })
      },
      fail(error) {
        if (finished) return
        finish()
        const message = error?.errMsg || ''
        if (/domain|合法域名/i.test(message)) {
          offerBrowserDownload(resource, '下载域名未配置', '请维护者在微信公众平台的 downloadFile 合法域名中配置 https://resources.nkustudy.top；不是业务域名。配置完成前可复制链接到浏览器下载。', options)
        } else {
          const detail = /timeout|timed out/i.test(message) ? '下载超时，请检查网络或使用浏览器下载大文件。' : '下载未完成，请检查网络和手机可用空间。'
          showDownloadFailure(resource, options, detail)
        }
        resolve(false)
      }
    })
    if (task?.onProgressUpdate) task.onProgressUpdate(progress => {
      if (!finished && Number.isFinite(progress.progress)) {
        wx.showLoading({ title: `下载中 ${Math.min(100, Math.max(0, Math.floor(progress.progress)))}%`, mask: true })
      }
    })
  })
}

function downloadResource(resource, options = {}) {
  if (!validDownloadUrl(resource?.download_url)) {
    wx.showModal({ title: '下载地址不可用', content: '暂时没有可用的 NKUStudy 资源地址。', showCancel: false })
    return Promise.resolve(false)
  }
  if (Number(resource.size) > MAX_DOWNLOAD_BYTES) {
    offerBrowserDownload(resource, '文件超过微信下载上限', '微信单次下载上限为 200MB，请复制链接到浏览器下载此文件。', options)
    return Promise.resolve(false)
  }
  if (downloading) return Promise.resolve(false)
  downloading = true
  const downloadAccount = auth.getToken()
  // 页面提供了换取函数时，每次下载都先换一条新的临时链接（重试也不例外）；没有提供时沿用公开直链。
  if (typeof options.resolveDownloadUrl !== 'function') return startDownload(resource, options, resource.download_url, downloadAccount)
  wx.showLoading({ title: '正在获取链接', mask: true })
  return requestDownloadUrl(resource, options).then(
    resolved => startDownload(resource, options, resolved.url, downloadAccount),
    error => {
      downloading = false
      wx.hideLoading()
      if (isCampusRequired(error)) return showCampusNotice(error, options)
      const notice = resolveFailureNotice(error)
      if (notice) {
        wx.showModal({ ...notice, success(result) { if (result.confirm) downloadResource(resource, options) } })
      } else {
        showDownloadFailure(resource, options, resolveFailureDetail(error))
      }
      return false
    }
  )
}

/**
 * 不在校园网时的弹窗。网络没变时重试只会再弹一次，所以这里不重试：
 * 「网络检测」进入检测页看当前出口与网站的限制说明，「取消」关闭。
 */
async function showCampusNotice(error, options) {
  const notice = await campusNotice(error, options)
  wx.showModal({
    title: notice.title,
    content: notice.content,
    confirmText: '网络检测',
    cancelText: '取消',
    success(result) { if (result.confirm) openNetworkPage() }
  })
  return false
}

module.exports = { DOWNLOAD_ORIGIN, downloadResource, validDownloadUrl, showDownloadFailure, copyDownloadLink }
