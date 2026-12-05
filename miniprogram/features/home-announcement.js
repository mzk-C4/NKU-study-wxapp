const { parseMarkdown } = require('../utils/markdown')

// 小程序公告：网站后台「内容管理 → 小程序公告」保存，小程序通过 GET /mp/announcements 读取；
// 与网站公告、网站首页公告栏（/home 的 announcement）是不同的内容。
// 这里只做三件事：把接口数据整理成首页弹窗的结构、记住用户看过的那条弹出公告、
// 以及在请求失败时退回上次成功拿到的内容（本机缓存）。
const SEEN_KEY = 'nkustudy_mp_announcement_seen_v1'
const CACHE_KEY = 'nkustudy_mp_announcements_v1'
// 缓存最多留 7 天、20 条：太久或太多的公告不该在离线时继续顶着展示。
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000
const MAX_ITEMS = 20
const NKUCS_URL = 'https://nkucs.icu/#/?id=nkucsicu'

function localDate(timestamp) {
  const date = new Date(timestamp)
  const pad = value => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function toItems(payload) {
  const raw = payload && Array.isArray(payload.items) ? payload.items : []
  return raw.slice(0, MAX_ITEMS).map((item, index) => {
    const source = item && typeof item === 'object' && !Array.isArray(item) ? item : {}
    const publishedAt = Date.parse(source.publishedAt)
    return {
      id: String(source.id || `announcement-${index}`),
      title: String(source.title == null ? '' : source.title).trim(),
      blocks: parseMarkdown(String(source.content == null ? '' : source.content), { allowImages: true }),
      popup: source.popup === true,
      date: Number.isNaN(publishedAt) ? '' : localDate(publishedAt)
    }
  }).filter(item => item.title || item.blocks.length)
}

function homeAnnouncementView(payload) {
  const items = toItems(payload)
  if (!items.length) return null
  // 与网站同一条规则：只自动弹最新一条勾选了「弹出提示」的公告，看过一次（按 id 记住）就不再自动弹。
  const popup = items.find(item => item.popup) || null
  return {
    revision: String(payload && payload.revision || '') || JSON.stringify(items.map(item => [item.id, item.title, item.popup])),
    items,
    popup,
    popupId: popup ? popup.id : '',
    preview: items[0].title,
    count: items.length
  }
}

function runsText(runs) {
  return (runs || []).map(run => run.kind === 'link' ? run.text : String(run.html || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')).join('')
}

function blockText(block) {
  if (block.type === 'table') return [block.headers, ...block.rows.map(row => row.cells)].map(cells => cells.map(runsText).join(' ')).join('\n')
  return block.type === 'image' ? '' : runsText(block.runs)
}

// 非首页的提醒弹窗只能显示纯文字：取要弹出的那条（没有就取最新一条）的标题和正文。
function announcementText(notice) {
  const item = notice && (notice.popup || notice.items[0])
  if (!item) return ''
  return [item.title, ...item.blocks.map(blockText)].filter(Boolean).join('\n')
}

function createAnnouncementReader(storage) {
  const dismissed = new Map()
  const failedWrites = new Set()
  const revisions = notice => notice && notice.popupId ? [[SEEN_KEY, notice.popupId]] : []
  return {
    isUnread(notice) {
      if (!notice) return false
      return revisions(notice).some(([key, revision]) => {
        if (failedWrites.has(key) && dismissed.get(key) === revision) return false
        try { return storage.getStorageSync(key) !== revision }
        catch (_) { return dismissed.get(key) !== revision }
      })
    },
    dismiss(notice) {
      if (!notice) return
      for (const [key, revision] of revisions(notice)) {
        dismissed.set(key, revision)
        try { storage.setStorageSync(key, revision); failedWrites.delete(key) }
        catch (_) { failedWrites.add(key) }
      }
    }
  }
}

function cachedPayload(storage, currentTime) {
  try {
    const cached = storage.getStorageSync(CACHE_KEY)
    if (!cached || typeof cached !== 'object' || typeof cached.savedAt !== 'number' || currentTime - cached.savedAt > CACHE_TTL_MS) return null
    return cached.payload
  } catch (_) { return null }
}

function createAnnouncementLoader(api, storage, now = () => Date.now()) {
  return {
    // 返回接口数据（新拿到的，或过期前的缓存）；两者都没有时返回 null。从不抛错：
    // 公告拿不到不该在首页留下错误状态。
    async load() {
      try {
        const payload = await api.getMpAnnouncements()
        const fresh = {
          revision: String(payload && payload.revision || ''),
          items: payload && Array.isArray(payload.items) ? payload.items.slice(0, MAX_ITEMS) : []
        }
        try {
          if (fresh.items.length) storage.setStorageSync(CACHE_KEY, { savedAt: now(), payload: fresh })
          else if (typeof storage.removeStorageSync === 'function') storage.removeStorageSync(CACHE_KEY)
        } catch (_) { /* 缓存写不进去只影响离线时的展示 */ }
        return fresh
      } catch (_) {
        return cachedPayload(storage, now())
      }
    }
  }
}

module.exports = { SEEN_KEY, CACHE_KEY, MAX_ITEMS, NKUCS_URL, homeAnnouncementView, announcementText, createAnnouncementReader, createAnnouncementLoader }
