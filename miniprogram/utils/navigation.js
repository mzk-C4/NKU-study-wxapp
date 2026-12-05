function openCourse(courseId) {
  if (!courseId) return
  wx.navigateTo({ url: `/pages/course-overview/index?id=${encodeURIComponent(courseId)}` })
}

function openSearch(query = '') {
  wx.navigateTo({ url: `/pages/search/index?q=${encodeURIComponent(query)}` })
}

function openCourseResources(courseId) {
  if (!courseId) return
  wx.navigateTo({ url: `/pages/course-resources/index?id=${encodeURIComponent(courseId)}` })
}

function openGuide(guideId) {
  if (!guideId) return
  wx.navigateTo({ url: `/pages/guide-detail/index?id=${encodeURIComponent(guideId)}` })
}

function guideIdForHandbookUrl(href) {
  const guide = /^https:\/\/nkustudy\.top\/guides\/(handbook-[a-z0-9]+(?:-[a-z0-9]+)*)\/?(?:[?#][^\s<>]*)?$/.exec(href)
  return guide ? guide[1] : ''
}

function openHandbookLink(href) {
  const id = guideIdForHandbookUrl(href)
  if (!id) return false
  openGuide(id)
  return true
}

function openGuideCategory(category = '') {
  const normalized = String(category == null ? '' : category).trim().slice(0, 40)
  const suffix = normalized ? `?category=${encodeURIComponent(normalized)}` : ''
  wx.navigateTo({ url: `/pages/guide-category/index${suffix}` })
}

function openGuideSearch(query = '') {
  wx.navigateTo({ url: '/pages/guide-search/index?q=' + encodeURIComponent(String(query).slice(0, 80)) })
}

function openGuideDocuments() {
  wx.navigateTo({ url: '/pages/guide-documents/index' })
}

function openGuideAssistant(question = '') {
  const value = Array.from(String(question == null ? '' : question).trim()).slice(0, 1000).join('')
  wx.navigateTo({ url: '/packages/guide-assistant/pages/guide-assistant/index' + (value ? '?question=' + encodeURIComponent(value) : '') })
}

function openCampusMap() {
  wx.navigateTo({ url: '/packages/campus-map/pages/campus-map-select/index' })
}

module.exports = {
  openCampusMap,
  openCourse,
  openSearch,
  openCourseResources,
  openGuide,
  guideIdForHandbookUrl,
  openHandbookLink,
  openGuideCategory,
  openGuideSearch,
  openGuideDocuments,
  openGuideAssistant
}
