// 小程序主页底部的协作者名单：网站后台「内容管理 → 小程序公告」保存，小程序通过 GET /mp/collaborators 读取。
// 名单不再写在小程序代码里，改名单只要在网站后台保存一次，不用发版。
// 这里做两件事：把接口数据整理成首页那一块要显示的样子，以及在请求失败时退回上次成功拿到的名单（本机缓存）。
// 接口返回空名单（后台还没保存，或者特意清空）时清掉缓存，这一块不显示。
const CACHE_KEY = 'nkustudy_mp_collaborators_v1'
const DEFAULT_TITLE = '协作者'
const MAX_ITEMS = 50

function collaboratorView(payload) {
  const raw = payload && typeof payload === 'object' ? payload : {}
  const items = (Array.isArray(raw.items) ? raw.items : []).map((item, index) => {
    const source = item && typeof item === 'object' && !Array.isArray(item) ? item : {}
    return {
      // 列表渲染用 id 当 key：接口没有给 id 时按顺序补一个，保证不重复。
      id: String(source.id || `collaborator-${index}`),
      name: String(source.name == null ? '' : source.name).trim(),
      identity: String(source.identity == null ? '' : source.identity).trim(),
      account: String(source.account == null ? '' : source.account).trim()
    }
  }).filter(item => item.name).slice(0, MAX_ITEMS)
  return {
    title: String(raw.title || '').trim() || DEFAULT_TITLE,
    subtitle: String(raw.subtitle || '').trim(),
    items
  }
}

function cachedView(storage) {
  try {
    const cached = storage.getStorageSync(CACHE_KEY)
    return cached && typeof cached === 'object' && Array.isArray(cached.items) && cached.items.length ? cached : null
  } catch (_) { return null }
}

function createCollaboratorsLoader(api, storage) {
  return {
    // 返回名单（新拿到的，或失败时的缓存）；两样都没有时返回 null。从不抛错：名单拿不到不该影响首页的其他内容。
    async load() {
      try {
        const fresh = collaboratorView(await api.getMpCollaborators())
        try {
          if (fresh.items.length) storage.setStorageSync(CACHE_KEY, fresh)
          else if (typeof storage.removeStorageSync === 'function') storage.removeStorageSync(CACHE_KEY)
        } catch (_) { /* 缓存写不进去只影响离线时的展示 */ }
        return fresh
      } catch (_) {
        return cachedView(storage)
      }
    }
  }
}

module.exports = { CACHE_KEY, DEFAULT_TITLE, MAX_ITEMS, collaboratorView, createCollaboratorsLoader }
