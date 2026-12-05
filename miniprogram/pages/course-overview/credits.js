const { validHttpsUrl } = require('../../utils/markdown')
const { guideIdForHandbookUrl } = require('../../utils/navigation')
const { guideIdForHandbookSource, isImportedHandbook } = require('../../features/learning-compass/handbook-links')

// This is the collection-wide byline of the 15 imported guides, not a course contributor.
const HANDBOOK_BYLINE = '手册整理：崔迪及各篇署名贡献者'

function sourceFor(run) {
  const href = validHttpsUrl(run.href)
  if (!href || href.includes('\\')) return null
  const title = run.text.replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '').trim()
  const localId = guideIdForHandbookUrl(href)
  const originalId = guideIdForHandbookSource(href)
  if (localId || originalId) {
    const imported = isImportedHandbook(localId || originalId)
    const genericTitle = title === '飞书原文' || title === '手册原文（小程序内）'
    return {
      href, title: !title || genericTitle ? '学生共建生存手册' : title,
      platform: imported ? '飞书手册' : '指南针',
      detail: imported ? HANDBOOK_BYLINE : '',
      action: '小程序内阅读', localId, originalId
    }
  }
  if (/^https:\/\/(?:[a-z0-9-]+\.)*feishu\.cn(?=[/?#]|$)/i.test(href)) {
    return { href, title: title || '飞书文档链接', platform: '飞书文档', detail: '', action: '复制链接' }
  }
  if (/^https:\/\/(?:www\.|gist\.)?github\.com(?=[/?#]|$)/i.test(href)) {
    const repo = /^https:\/\/(?:www\.)?github\.com\/([a-z0-9_-]+\/[a-z0-9_.-]+)(?=[/?#]|$)/i.exec(href)
    return { href, title: title || 'GitHub 链接', platform: 'GitHub', detail: repo ? repo[1] : '', action: '复制链接' }
  }
  return null
}

function collectCourseSources(blocks) {
  const sources = new Map()
  for (const block of blocks) {
    const runs = block.type === 'table'
      ? block.headers.concat(...block.rows.map(row => row.cells)).flatMap(cell => cell.runs)
      : (block.runs || [])
    for (const run of runs) {
      if (run.kind !== 'link' || typeof run.text !== 'string') continue
      const source = sourceFor(run)
      if (source && !sources.has(source.href)) sources.set(source.href, source)
    }
  }
  const entries = [...sources.values()]
  const localIds = new Set(entries.map(source => source.localId).filter(Boolean))
  return entries.filter(source => !localIds.has(source.originalId) || source.href.includes('#'))
}

module.exports = { collectCourseSources }
