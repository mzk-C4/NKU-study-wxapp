const request = require('../utils/request')
const config = require('../config')
const authSession = require('../utils/auth-session')
const { validateAvatarFile } = require('../utils/avatar-file')
const { formatBrowseCount } = require('../utils/list-card-presentation')
const supportContract = require('../features/community-support/contract')

const RESOURCE_DOWNLOAD_HOST = 'resources.nkustudy.top'
const COURSE_QUERY_KEYS = Object.freeze(['q', 'term', 'group', 'tag', 'assessment', 'page', 'page_size'])
const GUIDE_QUERY_KEYS = Object.freeze(['category', 'page', 'page_size'])
const GUIDE_CATEGORIES = Object.freeze(['course-selection', 'training-program', 'add-drop', 'exam-grade'])
const SEARCH_INDEX_TYPES = new Set(['course', 'teacher', 'resource', 'guide'])

function toText(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function toTextArray(value) {
  return Array.isArray(value) ? value.map(toText).filter(Boolean) : []
}

function toCount(value) {
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? Math.floor(number) : 0
}

function toNullableNumber(value) {
  if (value === null || value === undefined || value === '') return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function publicBrowseFields(raw) {
  if (!Number.isSafeInteger(raw.view_count) || raw.view_count < 0) return {}
  return { view_count: raw.view_count, browse_count_label: formatBrowseCount(raw.view_count) }
}

function mapReviewTagCounts(value, reviewCount) {
  if (!Array.isArray(value)) return []
  const counts = new Map()
  value.forEach(item => {
    if (!item || typeof item !== 'object') return
    const tag = toText(item.tag).slice(0, 40)
    if (!tag || !Number.isSafeInteger(item.count) || item.count < 1 || item.count > reviewCount) return
    counts.set(tag, Math.max(counts.get(tag) || 0, item.count))
  })
  return [...counts].map(([tag, count]) => ({ tag, count }))
    .sort((left, right) => right.count - left.count).slice(0, 2)
}

function toPositiveInteger(value, fallback, maximum) {
  const number = Number(value)
  if (!Number.isInteger(number) || number < 1) return fallback
  return Math.min(number, maximum)
}

function boundedQueryText(value, maximum) {
  return toText(value).slice(0, maximum)
}

function buildCourseQuery(input = {}) {
  const query = {
    page: toPositiveInteger(input.page, 1, 1000000),
    page_size: toPositiveInteger(input.page_size, 20, 100)
  }
  const q = boundedQueryText(input.q, 200)
  if (q) query.q = q
  for (const key of ['term', 'group', 'tag', 'assessment']) {
    const value = boundedQueryText(input[key], 120)
    if (value) query[key] = value
  }
  return query
}

function buildDevelopCourseQuery(input = {}) {
  const publicQuery = buildCourseQuery(input)
  const query = { page: publicQuery.page, page_size: publicQuery.page_size }
  if (publicQuery.q) query.query = publicQuery.q
  return query
}

function buildGuidesQuery(input = {}) {
  const query = {
    page: toPositiveInteger(input.page, 1, 1000000),
    page_size: toPositiveInteger(input.page_size, 20, 100)
  }
  const category = toText(input.category)
  if (GUIDE_CATEGORIES.includes(category)) query.category = category
  return query
}

function encodePathSegment(value) {
  return encodeURIComponent(String(value == null ? '' : value))
}

function validateResourceDownloadUrl(value) {
  const url = toText(value)
  if (!url || /[\s\\]/.test(url)) return ''
  const match = /^https:\/\/([^/:?#]+)(?=\/|\?|#|$)/i.exec(url)
  if (!match || match[1].toLowerCase() !== RESOURCE_DOWNLOAD_HOST) return ''
  return url
}

function validatePublicHttpsUrl(value) {
  if (typeof value !== 'string' || !value || value !== value.trim() || /[\s\\]/.test(value)) return ''
  const match = /^https:\/\/([^/?#]+)(?:[/?#]|$)/i.exec(value)
  if (!match || match[1].includes('@')) return ''
  const authority = match[1]
  const validAuthority = /^(?:\[[0-9a-f:.]+\]|[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?)(?::\d{1,5})?$/i
  return validAuthority.test(authority) ? value : ''
}

function validateAvatarUrl(value) {
  // The backend generates base64url IDs and accepts 16–64 characters, not a fixed 32-character ID.
  return typeof value === 'string' && /^https:\/\/resources\.nkustudy\.top\/avatars\/[A-Za-z0-9_-]{16,64}\.jpg$/.test(value) ? value : ''
}

function mapRatings(rawRatings, reviewCount) {
  const raw = rawRatings && typeof rawRatings === 'object' ? rawRatings : {}
  const average = toNullableNumber(raw.average)
  const count = toCount(raw.count == null ? reviewCount : raw.count)
  const showAggregate = raw.show_aggregate === true && average !== null
  return {
    average: average === null ? null : average.toFixed(1),
    count,
    show_aggregate: showAggregate,
    label: showAggregate ? `${average.toFixed(1)} 分` : '暂无评分'
  }
}

function mapTeacherGroup(rawGroup) {
  const raw = rawGroup && typeof rawGroup === 'object' ? rawGroup : {}
  const groupKey = toText(raw.group_key || raw.id)
  const teacherName = toText(raw.teacher_name)
  return {
    id: groupKey,
    group_key: groupKey,
    teacher_name: teacherName,
    teacher_name_short: toText(raw.teacher_name_short) || teacherName.slice(0, 1),
    review_count: toCount(raw.review_count)
  }
}

function mapCourse(rawCourse) {
  const raw = rawCourse && typeof rawCourse === 'object' ? rawCourse : {}
  const reviewCount = toCount(raw.review_count)
  const rawTeacherGroups = Array.isArray(raw.teacher_groups)
    ? raw.teacher_groups
    : (Array.isArray(raw.offerings) ? raw.offerings : [])
  const teacherGroups = rawTeacherGroups.map(mapTeacherGroup).filter(item => item.group_key || item.teacher_name)
  const declaredTeachers = toTextArray(raw.teachers)
  const teachers = declaredTeachers.length ? declaredTeachers : [...new Set(teacherGroups.map(item => item.teacher_name).filter(Boolean))]
  const group = toText(raw.group || raw.category_name || raw.requirement_type)
  const term = toText(raw.term || raw.recommended_stage)
  const assessment = toText(raw.assessment)
  return {
    id: toText(raw.id),
    name: toText(raw.name),
    short_name: toText(raw.short_name),
    aliases: toTextArray(raw.aliases),
    summary: toText(raw.summary || raw.description),
    description: toText(raw.description || raw.summary),
    term,
    group,
    category_name: toText(raw.category_name || raw.group || raw.requirement_type),
    tags: toTextArray(raw.tags),
    assessment,
    teachers,
    teacher_groups: teacherGroups,
    resource_count: toCount(raw.resource_count),
    review_count: reviewCount,
    offering_count: toCount(raw.offering_count == null ? teacherGroups.length : raw.offering_count),
    ratings: mapRatings(raw.ratings, reviewCount),
    ...publicBrowseFields(raw),
    updated: toText(raw.updated || raw.updated_at)
  }
}

function mapSearchIndexItem(rawItem) {
  const raw = rawItem && typeof rawItem === 'object' ? rawItem : {}
  const id = toText(raw.id)
  const type = toText(raw.type)
  const name = toText(raw.name)
  if (!id || !name || !SEARCH_INDEX_TYPES.has(type)) return null
  const mapped = {
    id,
    type,
    type_label: toText(raw.type_label),
    badge: toText(raw.badge),
    name,
    short_name: toText(raw.short_name),
    aliases: toTextArray(raw.aliases),
    tags: toTextArray(raw.tags),
    teachers: toTextArray(raw.teachers),
    search_text: toText(raw.search_text),
    subtitle: toText(raw.subtitle)
  }
  if (type === 'resource') {
    mapped.course_id = toText(raw.course_id)
    mapped.course_name = toText(raw.course_name)
    mapped.resource_type = toText(raw.resource_type)
    mapped.term_label = toText(raw.term_label)
  }
  if (type === 'guide') {
    const category = toText(raw.category)
    mapped.category = GUIDE_CATEGORIES.includes(category) ? category : ''
    mapped.updated_at = toText(raw.updated_at)
  }
  return mapped
}

function mapSearchIndex(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  const items = Array.isArray(raw.items) ? raw.items.map(mapSearchIndexItem).filter(Boolean) : []
  return {
    version: toText(raw.version),
    generated_at: toText(raw.generated_at),
    items,
    total: toCount(raw.total == null ? items.length : raw.total)
  }
}

function mapGuideSummary(rawGuide) {
  const raw = rawGuide && typeof rawGuide === 'object' ? rawGuide : {}
  const category = toText(raw.category)
  return {
    id: toText(raw.id),
    title: toText(raw.title),
    summary: toText(raw.summary),
    category: GUIDE_CATEGORIES.includes(category) ? category : '',
    updated_at: toText(raw.updated_at),
    applicable_scope: toText(raw.applicable_scope),
    related_course_ids: toTextArray(raw.related_course_ids)
  }
}

function mapGuideList(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  const items = Array.isArray(raw.items)
    ? raw.items.map(mapGuideSummary).filter(item => item.id && item.title)
    : []
  const rawFacets = raw.facets && typeof raw.facets === 'object' ? raw.facets : {}
  const categories = [...new Set(toTextArray(rawFacets.categories).filter(item => GUIDE_CATEGORIES.includes(item)))]
  return {
    items,
    total: toCount(raw.total == null ? items.length : raw.total),
    page: toPositiveInteger(raw.page, 1, 1000000),
    page_size: toPositiveInteger(raw.page_size, items.length || 20, 100),
    facets: { categories },
    data_updated_at: toText(raw.data_updated_at)
  }
}

function mapGuideStep(rawStep) {
  const raw = rawStep && typeof rawStep === 'object' ? rawStep : {}
  return { title: toText(raw.title), body: toText(raw.body) }
}

function mapRelatedCourse(rawCourse) {
  const raw = rawCourse && typeof rawCourse === 'object' ? rawCourse : {}
  return { id: toText(raw.id), name: toText(raw.name) }
}

function mapGuide(rawGuide) {
  const raw = rawGuide && typeof rawGuide === 'object' ? rawGuide : {}
  const category = toText(raw.category)
  return {
    id: toText(raw.id),
    title: toText(raw.title),
    summary: toText(raw.summary),
    category: GUIDE_CATEGORIES.includes(category) ? category : '',
    updated_at: toText(raw.updated_at),
    applicable_scope: toText(raw.applicable_scope),
    steps: Array.isArray(raw.steps)
      ? raw.steps.map(mapGuideStep).filter(item => item.title || item.body)
      : [],
    related_courses: Array.isArray(raw.related_courses)
      ? raw.related_courses.map(mapRelatedCourse).filter(item => item.id && item.name)
      : [],
    source_title: toText(raw.source_title),
    source_url: validatePublicHttpsUrl(raw.source_url),
    correction_url: validatePublicHttpsUrl(raw.correction_url)
  }
}

function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((left, right) => left.localeCompare(right, 'zh-CN'))
}

function mapFacets(rawFacets, courses) {
  const raw = rawFacets && typeof rawFacets === 'object' ? rawFacets : {}
  const mapped = {
    groups: toTextArray(raw.groups),
    terms: toTextArray(raw.terms),
    tags: toTextArray(raw.tags),
    assessments: toTextArray(raw.assessments)
  }
  return {
    groups: mapped.groups.length ? mapped.groups : uniqueSorted(courses.map(item => item.group)),
    terms: mapped.terms.length ? mapped.terms : uniqueSorted(courses.map(item => item.term)),
    tags: mapped.tags.length ? mapped.tags : uniqueSorted(courses.flatMap(item => item.tags)),
    assessments: mapped.assessments.length ? mapped.assessments : uniqueSorted(courses.map(item => item.assessment))
  }
}

function mapCourseList(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  const courses = Array.isArray(raw.items) ? raw.items.map(mapCourse) : []
  return {
    items: courses,
    total: toCount(raw.total == null ? courses.length : raw.total),
    page: toPositiveInteger(raw.page, 1, 1000000),
    page_size: toPositiveInteger(raw.page_size, courses.length || 20, 100),
    facets: mapFacets(raw.facets, courses)
  }
}

function mapHome(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  const submission = raw.review_submission && typeof raw.review_submission === 'object' ? raw.review_submission : {}
  return {
    community_support: supportContract.publicStats(raw.community_support),
    announcement: toText(raw.announcement),
    hot_courses: Array.isArray(raw.hot_courses) ? raw.hot_courses.map(mapCourse) : [],
    latest_updates: Array.isArray(raw.latest_updates) ? raw.latest_updates.map(item => ({
      id: toText(item && item.id),
      title: toText(item && item.title),
      summary: toText(item && item.summary),
      updated: toText(item && (item.updated || item.updated_at)),
      tags: toTextArray(item && item.tags)
    })) : [],
    review_submission: {
      min_length: Math.max(1, Number(submission.min_length) || 12),
      moderation_required: submission.moderation_required === true,
      submission_open: submission.submission_open !== false
    }
  }
}

// 小程序公告：与 /home 的 announcement（网站首页公告栏）是两份数据，只保留公开字段。
function mapMpAnnouncements(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  return {
    revision: toText(raw.revision),
    items: (Array.isArray(raw.items) ? raw.items : []).map(item => ({
      id: toText(item && item.id),
      title: toText(item && item.title),
      content: toText(item && item.content),
      popup: Boolean(item && item.popup === true),
      publishedAt: toText(item && item.publishedAt)
    }))
  }
}

// 小程序主页底部的协作者名单：网站后台保存的内容，只保留公开字段；名称为空的项不显示。
function mapMpCollaborators(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  const items = (Array.isArray(raw.items) ? raw.items : []).map(item => ({
    id: toText(item && item.id),
    name: toText(item && item.name),
    identity: toText(item && item.identity),
    account: toText(item && item.account)
  })).filter(item => item.name)
  return { revision: toText(raw.revision), title: toText(raw.title), subtitle: toText(raw.subtitle), items }
}

function mapResource(rawResource) {
  const raw = rawResource && typeof rawResource === 'object' ? rawResource : {}
  const downloadUrl = validateResourceDownloadUrl(raw.download_url)
  return {
    id: toText(raw.id),
    course_id: toText(raw.course_id),
    course_name: toText(raw.course_name),
    title: toText(raw.title),
    size: toCount(raw.size),
    size_label: toText(raw.size_label),
    description: toText(raw.description),
    section: toText(raw.section),
    type: toText(raw.type || raw.section),
    term_label: toText(raw.term_label),
    extension: toText(raw.extension).toUpperCase(),
    download_url: downloadUrl,
    download_available: Boolean(downloadUrl)
  }
}

function mapCourseResources(rawData, courseId) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  const resources = Array.isArray(raw.items) ? raw.items.map(item => mapResource({ ...item, course_id: toText(item && item.course_id) || toText(raw.course_id) || toText(courseId) })) : []
  return {
    course_id: toText(raw.course_id) || toText(courseId),
    items: resources,
    total: toCount(raw.total == null ? resources.length : raw.total)
  }
}

/**
 * download-url 接口的结果。服务器开启下载限制后，url 是同一域名下 10 分钟内有效的签名链接；
 * 未开启限制时（unrestricted）url 就是列表里的公开直链。地址不在资源域名下时视为不可用。
 */
function mapDownloadUrl(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  const url = validateResourceDownloadUrl(raw.url)
  return {
    url,
    expires_in_seconds: toCount(raw.expiresInSeconds),
    unrestricted: raw.unrestricted === true,
    available: Boolean(url)
  }
}

/**
 * GET /network/access 的结果：当前出口是否校园网、网站是否开启下载限制。
 * 网站开启限制时带后台配置的提示标题 title 与正文 message，页面原样展示，不再拼接写死的说明。
 */
function mapNetworkAccess(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  return {
    ip: toText(raw.ip),
    campus: raw.campus === true,
    mode: raw.mode === 'enforced' ? 'enforced' : 'off',
    title: toText(raw.title),
    message: toText(raw.message)
  }
}

function mapReviewItem(rawItem, groupKey) {
  const raw = rawItem && typeof rawItem === 'object' ? rawItem : {}
  return {
    id: toText(raw.id),
    group_key: toText(groupKey),
    teacher_name: toText(raw.teacher_name),
    rating: toNullableNumber(raw.rating),
    tags: toTextArray(raw.tags),
    body: toText(raw.body),
    helpful_count: toCount(raw.helpful_count),
    unhelpful_count: toCount(raw.unhelpful_count),
    viewer_reaction: raw.viewer_reaction === 'up' || raw.viewer_reaction === 'down' ? raw.viewer_reaction : null,
    created_at: toText(raw.created_at)
  }
}

function mapReviewGroup(rawGroup, includeItems = false) {
  const raw = rawGroup && typeof rawGroup === 'object' ? rawGroup : {}
  const groupKey = toText(raw.group_key)
  const ratingAverage = toNullableNumber(raw.rating_average)
  const mapped = {
    group_key: groupKey,
    course_id: toText(raw.course_id),
    course_name: toText(raw.course_name),
    teacher_name: toText(raw.teacher_name),
    matched: raw.matched === true,
    submittable: raw.submittable !== false,
    catalog_course_id: toText(raw.catalog_course_id),
    review_count: toCount(raw.review_count),
    rating_average: ratingAverage === null ? null : ratingAverage.toFixed(1),
    ...publicBrowseFields(raw)
  }
  if (Array.isArray(raw.tag_counts)) mapped.tag_counts = mapReviewTagCounts(raw.tag_counts, mapped.review_count)
  if (includeItems) mapped.items = Array.isArray(raw.items) ? raw.items.map(item => mapReviewItem(item, groupKey)) : []
  return mapped
}

function mapReviewGroupList(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  const groups = Array.isArray(raw.items) ? raw.items.map(item => mapReviewGroup(item)) : []
  return { items: groups, total: toCount(raw.total == null ? groups.length : raw.total), available: true }
}

function mapUser(rawUser) {
  const raw = rawUser && typeof rawUser === 'object' ? rawUser : {}
  const id = Number(raw.id)
  return {
    id: Number.isSafeInteger(id) && id > 0 ? id : 0,
    nickname: toText(raw.nickname).slice(0, 32),
    avatar_url: validatePublicHttpsUrl(raw.avatar_url),
    has_web_password: raw.has_web_password === true,
    // 服务器用它决定能否确认网页登录、发布公开内容：「我的」页和登录确认页都要显示真实状态。
    phone_verified: raw.phone_verified === true,
    created_at: raw.created_at || null,
    last_login_at: raw.last_login_at || null
  }
}

function mapAuthResult(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  return {
    token: toText(raw.token),
    expires_in: toPositiveInteger(raw.expires_in, 0, 60 * 60 * 24 * 365),
    user: mapUser(raw.user)
  }
}

function mapFavoriteItem(rawItem) {
  const raw = rawItem && typeof rawItem === 'object' ? rawItem : {}
  return {
    course_id: toText(raw.course_id),
    favorited_at: raw.favorited_at || null,
    name: toText(raw.name),
    term: toText(raw.term),
    group: toText(raw.group),
    resource_count: toCount(raw.resource_count),
    review_count: toCount(raw.review_count)
  }
}

function mapFavoriteList(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  const items = Array.isArray(raw.items) ? raw.items.map(mapFavoriteItem).filter(item => item.course_id) : []
  return {
    items,
    total: toCount(raw.total == null ? items.length : raw.total),
    page: toPositiveInteger(raw.page, 1, 1000000),
    page_size: toPositiveInteger(raw.page_size, items.length || 20, 100)
  }
}

function mapMyReview(rawItem) {
  const raw = rawItem && typeof rawItem === 'object' ? rawItem : {}
  return {
    id: toText(raw.id),
    course_title: toText(raw.course_title),
    teacher_name: toText(raw.teacher_name),
    rating: toCount(raw.rating),
    tags: toTextArray(raw.tags),
    body: toText(raw.body),
    status: toText(raw.status) || 'pending',
    hidden: raw.hidden === true,
    created_at: raw.created_at || '',
    updated_at: raw.updated_at || ''
  }
}

function mapMyReviewList(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  const items = Array.isArray(raw.items) ? raw.items.map(mapMyReview).filter(item => item.id) : []
  return {
    items,
    total: toCount(raw.total == null ? items.length : raw.total),
    page: toPositiveInteger(raw.page, 1, 1000000),
    page_size: toPositiveInteger(raw.page_size, items.length || 20, 100)
  }
}

function mapMyFeedback(rawItem) {
  const raw = rawItem && typeof rawItem === 'object' ? rawItem : {}
  return {
    id: toText(raw.id),
    title: toText(raw.title),
    content: toText(raw.content),
    type: toText(raw.type),
    status: toText(raw.status) || 'open',
    hidden: raw.hidden === true,
    resourceRef: toText(raw.resourceRef),
    reply: toText(raw.reply),
    repliedAt: raw.repliedAt || '',
    createdAt: raw.createdAt || '',
    updatedAt: raw.updatedAt || ''
  }
}

function mapMyFeedbackList(rawData) {
  const raw = rawData && typeof rawData === 'object' ? rawData : {}
  const items = Array.isArray(raw.items) ? raw.items.map(mapMyFeedback).filter(item => item.id) : []
  return {
    items,
    total: toCount(raw.total == null ? items.length : raw.total),
    page: toPositiveInteger(raw.page, 1, 1000000),
    page_size: toPositiveInteger(raw.page_size, items.length || 20, 100)
  }
}

function authenticatedFeatureUnavailable() {
  const error = new Error('本地参考服务未提供微信登录和个人数据。')
  error.code = 'REFERENCE_MOCK_UNAVAILABLE'
  throw error
}

function mapCourseSearchItem(course) {
  const subtitle = [course.group, course.term, course.assessment].filter(Boolean).join(' · ')
  return {
    id: course.id,
    type: 'course',
    type_label: '课',
    badge: '课',
    name: course.name,
    short_name: course.short_name,
    aliases: course.aliases,
    tags: course.tags,
    teachers: course.teachers,
    search_text: [course.name, course.summary, course.term, course.group, course.assessment, ...course.tags, ...course.teachers].filter(Boolean).join(' '),
    subtitle
  }
}

function unavailableReferenceResult() {
  return { items: [], total: 0, available: false }
}

function createPublicApi(client = request, options = {}) {
  const apiProfile = Object.hasOwn(options, 'apiProfile')
    ? (options.apiProfile === 'reference' ? 'reference' : 'production')
    : config.apiProfile
  const isReference = apiProfile === 'reference'
  const courseQuery = input => isReference ? buildDevelopCourseQuery(input) : buildCourseQuery(input)

  return {
    async getHealth() {
      const data = await client.get('/health')
      return { status: toText(data && data.status) }
    },
    async getHome() {
      return mapHome(await client.get('/home'))
    },
    async getMpAnnouncements() {
      if (isReference) return { revision: '', items: [] }
      return mapMpAnnouncements(await client.get('/mp/announcements'))
    },
    async getMpCollaborators() {
      if (isReference) return { revision: '', title: '', subtitle: '', items: [] }
      return mapMpCollaborators(await client.get('/mp/collaborators'))
    },
    async getSearchIndex() {
      return mapSearchIndex(await client.get('/search-index'))
    },
    async getGuides(query) {
      return mapGuideList(await client.get('/guides', buildGuidesQuery(query)))
    },
    async getGuide(guideId) {
      return mapGuide(await client.get(`/guides/${encodePathSegment(guideId)}`))
    },
    async getCatalog(query = {}) {
      if (isReference) return { items: [], total: 0 }
      const params = []
      const keyword = String(query.q || '').trim()
      if (keyword) params.push(`q=${encodeURIComponent(keyword)}`)
      params.push(`page_size=${Math.min(100, Math.max(1, Number(query.page_size) || 30))}`)
      const data = await client.get(`/catalog?${params.join('&')}`)
      const raw = data && typeof data === 'object' ? data : {}
      return {
        items: (Array.isArray(raw.items) ? raw.items : []).map(item => ({
          id: toText(item.id),
          name: toText(item.name),
          categories: toTextArray(item.categories),
          teachers: toTextArray(item.teachers)
        })),
        total: toCount(raw.total)
      }
    },
    async getCourses(query) {
      return mapCourseList(await client.get('/courses', courseQuery(query)))
    },
    async getCourse(courseUid) {
      const raw = await client.get(`/courses/${encodePathSegment(courseUid)}`)
      const contributors = [...new Set(toTextArray(raw && raw.contributors).map(name => name.slice(0, 40)))].slice(0, 20)
      return { ...mapCourse(raw), contributors }
    },
    async getCourseResources(courseUid) {
      const data = await client.get(`/courses/${encodePathSegment(courseUid)}/resources`)
      return mapCourseResources(data, courseUid)
    },
    // path 原样传列表里的公开直链；wx.request 负责整体编码一次，不要在这里先编码。
    async getDownloadUrl(courseUid, downloadUrl) {
      return mapDownloadUrl(await client.get('/resources/download-url', { course: courseUid, path: downloadUrl }, { timeout: 10000 }))
    },
    async getNetworkAccess() {
      return mapNetworkAccess(await client.get('/network/access'))
    },
    async getReviewGroups() {
      if (isReference) return unavailableReferenceResult()
      return mapReviewGroupList(await client.get('/review-groups'))
    },
    async getReviewGroup(groupKey) {
      if (isReference) {
        const error = new Error('本地参考服务未提供公开评价分组。')
        error.code = 'REFERENCE_MOCK_UNAVAILABLE'
        throw error
      }
      return mapReviewGroup(await client.get(`/review-groups/${encodePathSegment(groupKey)}`, undefined, { auth: 'optional' }), true)
    },
    async getCourseReviewGroups(course = {}) {
      if (isReference) return []
      const groups = Array.isArray(course.teacher_groups) ? course.teacher_groups : []
      return Promise.all(groups.filter(group => group && group.group_key).map(async group => (
        mapReviewGroup(await client.get(`/review-groups/${encodePathSegment(group.group_key)}`, undefined, { auth: 'optional' }), true)
      )))
    },
    async verifyPhone(code) {
      if (isReference) {
        const error = new Error('本地参考环境不支持手机号验证。')
        error.code = 'REFERENCE_MOCK_UNAVAILABLE'
        throw error
      }
      return client.post('/auth/phone-verify', { code: String(code || '') }, { auth: 'required' })
    },
    async confirmWebLogin(ticket) {
      if (isReference) {
        const error = new Error('本地参考环境不支持网页登录确认。')
        error.code = 'REFERENCE_MOCK_UNAVAILABLE'
        throw error
      }
      const data = await client.post('/auth/web-login/confirm', { ticket: String(ticket || '') }, { auth: 'required' })
      return { confirmed: data && data.confirmed === true }
    },
    // 替别的站点确认网页登录（2026-12-24）：测试站的二维码里带着站点代码。那个站点的令牌只在返回对象的方法之间传递，
    // 不写进本机的登录态。不认识的站点代码返回 null（页面据此提示更新小程序）。
    webLoginSite(siteCode) {
      const site = isReference ? null : (config.WEB_LOGIN_SITES || {})[String(siteCode || '')]
      if (!site) return null
      const call = token => ({ baseUrl: site.baseUrl, token })
      return Object.freeze({
        name: site.name,
        login: async code => toText((await client.post('/auth/wechat', { code: toText(code) }, call(''))).token),
        me: async token => mapUser((await client.get('/me', undefined, call(token))).user),
        verifyPhone: async (token, code) => client.post('/auth/phone-verify', { code: String(code || '') }, call(token)),
        confirm: async (token, ticket) => {
          const data = await client.post('/auth/web-login/confirm', { ticket: String(ticket || '') }, call(token))
          return { confirmed: data && data.confirmed === true }
        }
      })
    },
    async getAbout() {
      if (isReference) return { title: '关于', content: '' }
      const data = await client.get('/about')
      const raw = data && typeof data === 'object' ? data : {}
      return {
        title: toText(raw.title) || '关于',
        content: toText(raw.content),
        updated: toText(raw.updated)
      }
    },
    async getSearchData() {
      if (isReference) return { courses: [], catalog: [], groups: [] }
      const data = await client.get('/search-data')
      const raw = data && typeof data === 'object' ? data : {}
      const toSlimList = (value) => (Array.isArray(value) ? value : []).map(item => ({
        id: toText(item && item.id),
        name: toText(item && item.name),
        teachers: toTextArray(item && item.teachers)
      }))
      return {
        courses: toSlimList(raw.courses),
        catalog: toSlimList(raw.catalog),
        groups: (Array.isArray(raw.groups) ? raw.groups : []).map(item => ({
          name: toText(item && item.name),
          teacher: toText(item && item.teacher)
        }))
      }
    },
    async setReviewReaction(reviewId, reaction) {
      if (isReference) return authenticatedFeatureUnavailable()
      const normalized = reaction === 'up' ? 'up' : null
      const data = await client.put(`/reviews/${encodePathSegment(reviewId)}/reaction`, { reaction: normalized }, { auth: 'required' })
      return {
        review_id: toText(data && data.review_id),
        helpful_count: toCount(data && data.helpful_count),
        viewer_reaction: data && data.viewer_reaction === 'up' ? 'up' : null
      }
    },
    async searchCourses(keyword, options = {}) {
      const result = mapCourseList(await client.get('/courses', courseQuery({ ...options, q: keyword })))
      return { ...result, items: result.items.map(mapCourseSearchItem) }
    },
    async loginWechat(code) {
      if (isReference) return authenticatedFeatureUnavailable()
      return mapAuthResult(await client.post('/auth/wechat', { code: toText(code) }))
    },
    async getMe() {
      if (isReference) return authenticatedFeatureUnavailable()
      const data = await client.get('/me', undefined, { auth: 'required' })
      return mapUser(data && data.user)
    },
    isAvatarUploadAvailable() { return !isReference },
    async uploadAvatar(filePath) {
      if (isReference) throw Object.assign(new Error('当前环境暂不支持头像上传。'), { code: 'AVATAR_UPLOAD_UNAVAILABLE' })
      const token = authSession.getToken()
      if (!token) throw Object.assign(new Error('请先登录后再选择头像。'), { statusCode: 401, code: 'AUTH_REQUIRED' })
      await validateAvatarFile(filePath)
      // File inspection is asynchronous; never upload an old selection under a replacement login.
      if (authSession.getToken() !== token) throw Object.assign(new Error('登录状态已变化，请重新选择头像。'), { code: 'AVATAR_SESSION_CHANGED' })
      const result = await client.upload('/me/avatar', filePath, { name: 'file', auth: 'required', timeout: 60000 })
      const avatarUrl = validateAvatarUrl(result?.avatar_url)
      if (!avatarUrl) throw Object.assign(new Error('头像上传结果无效，请稍后重试。'), { code: 'INVALID_AVATAR_URL' })
      return { avatar_url: avatarUrl }
    },
    async updateProfile(input = {}) {
      if (isReference) return authenticatedFeatureUnavailable()
      const avatarUrl = input.avatar_url === undefined ? undefined : validateAvatarUrl(input.avatar_url)
      if (input.avatar_url !== undefined && !avatarUrl) {
        throw Object.assign(new Error('头像地址无效，请重新选择。'), { code: 'INVALID_AVATAR_URL' })
      }
      const data = await client.post('/me/profile', {
        ...(input.nickname === undefined ? {} : { nickname: toText(input.nickname).slice(0, 32) }),
        ...(avatarUrl === undefined ? {} : { avatar_url: avatarUrl })
      }, { auth: 'required' })
      return mapUser(data && data.user)
    },
    async setWebPassword(password) {
      if (isReference) return authenticatedFeatureUnavailable()
      const value = password == null ? '' : String(password)
      const data = await client.post('/me/web-password', { password: value }, { auth: 'required' })
      return { ok: data && data.ok === true }
    },
    async deleteMyAccount() {
      if (isReference) return authenticatedFeatureUnavailable()
      const data = await client.post('/me/delete-account', undefined, { auth: 'required' })
      // pending: true 表示服务端已停用账号、资料清理仍在排队（HTTP 202），不是删除完成；note 是给用户看的说明。
      return { deleted: data && data.deleted === true, pending: data && data.pending === true, note: toText(data && data.note) }
    },
    async logout() {
      if (isReference) return authenticatedFeatureUnavailable()
      const data = await client.post('/auth/logout', undefined, { auth: 'required' })
      return { revoked: data && data.revoked === true }
    },
    async getFavorites(query = {}) {
      if (isReference) return authenticatedFeatureUnavailable()
      return mapFavoriteList(await client.get('/me/favorites', {
        page: toPositiveInteger(query.page, 1, 1000000),
        page_size: toPositiveInteger(query.page_size, 20, 100)
      }, { auth: 'required' }))
    },
    async addFavorite(courseId) {
      if (isReference) return authenticatedFeatureUnavailable()
      const data = await client.post('/favorites', { course_id: toText(courseId) }, { auth: 'required' })
      return { favorited: data && data.favorited === true, created: data && data.created === true, total: toCount(data && data.total) }
    },
    async removeFavorite(courseId) {
      if (isReference) return authenticatedFeatureUnavailable()
      const data = await client.delete(`/favorites/${encodePathSegment(courseId)}`, undefined, { auth: 'required' })
      return { favorited: false, removed: data && data.removed === true, total: toCount(data && data.total) }
    },
    async getMyReviews(query = {}) {
      if (isReference) return authenticatedFeatureUnavailable()
      return mapMyReviewList(await client.get('/me/reviews', {
        page: toPositiveInteger(query.page, 1, 1000000),
        page_size: toPositiveInteger(query.page_size, 20, 100)
      }, { auth: 'required' }))
    },
    async getMyFeedback(query = {}) {
      if (isReference) return authenticatedFeatureUnavailable()
      return mapMyFeedbackList(await client.get('/me/feedback', {
        page: toPositiveInteger(query.page, 1, 1000000),
        page_size: toPositiveInteger(query.page_size, 20, 100)
      }, { auth: 'required' }))
    },
    async recordCommunityDownload(input) {
      const event = supportContract.downloadEvent(input)
      if (isReference || !event) throw new Error('支持计数暂不可用')
      const data = await client.post('/community-support/downloads', event, { auth: event.attribution === 'account' ? 'required' : 'none', timeout: 6000 })
      return { event_id: toText(data && data.event_id), recorded: data && data.recorded === true,
        community_support: supportContract.publicStats(data && data.community_support) }
    },
    async getMyCommunitySupport() {
      if (isReference) return null
      return supportContract.counts(await client.get('/me/community-support', undefined, { auth: 'required', timeout: 6000 }))
    },
    async submitReview(input = {}) {
      if (isReference) {
        const error = new Error('本地参考服务未提供评价提交。')
        error.code = 'REFERENCE_MOCK_UNAVAILABLE'
        throw error
      }
      return client.post('/reviews', {
        course_id: toText(input.course_id),
        catalog_course_id: toText(input.catalog_course_id),
        course_title: toText(input.course_title),
        teacher: toText(input.teacher),
        rating: toCount(input.rating),
        tags: toTextArray(input.tags),
        body: toText(input.body),
        anonymous: false
      }, { auth: 'required' })
    },
    async getMyReview(reviewId) {
      if (isReference) return authenticatedFeatureUnavailable()
      const review = mapMyReview(await client.get(`/me/reviews/${encodePathSegment(reviewId)}`, undefined, { auth: 'required' }))
      return review.id ? review : null
    },
    async updateMyReview(reviewId, input = {}) {
      if (isReference) return authenticatedFeatureUnavailable()
      // 只带要改的评分和内容。标签没给就不带：小程序的写评价页没有标签输入，带上空的会把网页上填的标签清掉。
      const data = await client.put(`/reviews/${encodePathSegment(reviewId)}`, {
        rating: toCount(input.rating),
        body: toText(input.body),
        ...(input.tags === undefined ? {} : { tags: toTextArray(input.tags) })
      }, { auth: 'required' })
      return { review: mapMyReview(data && data.review), pending: Boolean(data && data.pending) }
    },
    async deleteMyReview(reviewId) {
      if (isReference) return authenticatedFeatureUnavailable()
      const data = await client.delete(`/reviews/${encodePathSegment(reviewId)}`, undefined, { auth: 'required' })
      return { deleted: Boolean(data && data.deleted), id: toText(data && data.id) }
    },
    validateResourceDownloadUrl,
    isAllowedResourceDownloadUrl(value) { return Boolean(validateResourceDownloadUrl(value)) },
    validatePublicHttpsUrl,
    isAllowedPublicHttpsUrl(value) { return Boolean(validatePublicHttpsUrl(value)) }
  }
}

const publicApi = createPublicApi()

module.exports = Object.assign(publicApi, {
  publicApi,
  RESOURCE_DOWNLOAD_HOST,
  COURSE_QUERY_KEYS,
  GUIDE_QUERY_KEYS,
  GUIDE_CATEGORIES,
  buildCourseQuery,
  buildDevelopCourseQuery,
  buildGuidesQuery,
  encodePathSegment,
  validateResourceDownloadUrl,
  validatePublicHttpsUrl,
  validateAvatarUrl,
  mapCourse,
  mapCourseList,
  mapHome,
  mapMpAnnouncements,
  mapMpCollaborators,
  mapSearchIndexItem,
  mapSearchIndex,
  mapGuideSummary,
  mapGuideList,
  mapGuide,
  mapResource,
  mapCourseResources,
  mapDownloadUrl,
  mapReviewGroup,
  mapReviewGroupList,
  mapUser,
  mapAuthResult,
  mapFavoriteItem,
  mapFavoriteList,
  mapMyReview,
  mapMyReviewList,
  mapMyFeedback,
  mapMyFeedbackList,
  mapCourseSearchItem,
  createPublicApi,
  adaptCourse: mapCourse,
  adaptCourseList: mapCourseList,
  adaptHome: mapHome,
  adaptResourceList: mapCourseResources,
  adaptReviewGroup: mapReviewGroup,
  allowedCourseQuery: buildCourseQuery
})
