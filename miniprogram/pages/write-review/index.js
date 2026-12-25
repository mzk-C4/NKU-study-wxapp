const { registerPage: registerThemedPage } = require('../../utils/theme')
const { reportVisit } = require('../../utils/visit-report')
const theme = require('../../utils/theme')
const { publicApi } = require('../../services/public-api')
const authSession = require('../../utils/auth-session')
const drafts = require('../../utils/form-draft')

const PICKER_LIMIT = 30
// 修改保存成功后，提示停留多久再返回上一页。
const EDIT_SAVED_BACK_DELAY_MS = 900

// 页面参数有两种可能：微信已经解码过，或者仍是 encodeURIComponent 之后的样子（各平台、各入口不一致）。
// 从历史评价组进入时 course_title 是编码后传进来的，不解码就会把「%E7%BD%91…」当作课程名显示，也匹配不到已有评价的老师。
// 只在看起来还是编码时解码一次；解不出来（比如课程名里本来就有 %）就原样使用。
function decodePageOption(value) {
  const text = typeof value === 'string' ? value : ''
  if (!/%[0-9A-Fa-f]{2}/.test(text)) return text
  try { return decodeURIComponent(text) } catch (_) { return text }
}

function aggregateReviewStats(groups) {
  const map = new Map()
  for (const group of groups) {
    const name = String(group && group.course_name || '').trim()
    if (!name) continue
    const count = Number(group.review_count) || 0
    const entry = map.get(name) || { total: 0, teachers: new Map() }
    entry.total += count
    const teacher = String(group.teacher_name || '').trim()
    if (teacher) entry.teachers.set(teacher, (entry.teachers.get(teacher) || 0) + count)
    map.set(name, entry)
  }
  return map
}

function statsSubLine(stats, fallbackCount = 0) {
  const total = stats ? stats.total : (fallbackCount || 0)
  if (!total) return '暂时没有评价'
  const teachers = stats
    ? [...stats.teachers.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name)
    : []
  if (!teachers.length) return `共${total}条评价`
  const shown = teachers.slice(0, 3).join('、')
  const more = teachers.length > 3 ? '等' : ''
  return `共${total}条评价，已有老师：${shown}${more}`
}

function buildPickerEntries(groupsResult, coursesResult, catalogResult) {
  const groups = Array.isArray(groupsResult && groupsResult.items) ? groupsResult.items : []
  const courses = Array.isArray(coursesResult && coursesResult.items) ? coursesResult.items : []
  const catalog = Array.isArray(catalogResult && catalogResult.items) ? catalogResult.items : []
  const stats = aggregateReviewStats(groups)
  const seen = new Set()
  const entries = []
  for (const course of courses) {
    if (!course || !course.id) continue
    const name = String(course.name || '').trim()
    if (!name || seen.has(name)) continue
    seen.add(name)
    const courseStats = stats.get(name)
    entries.push({
      key: `course-${course.id}`, type: 'course', id: course.id, name,
      group: course.group || '课程库', teachers: courseStats ? [...courseStats.teachers.keys()] : [],
      sub: statsSubLine(courseStats, course.review_count)
    })
  }
  for (const item of catalog) {
    if (!item || !item.id) continue
    const name = String(item.name || '').trim()
    if (!name || seen.has(name)) continue
    seen.add(name)
    const catalogStats = stats.get(name)
    entries.push({
      key: `catalog-${item.id}`, type: 'catalog', catalogCourseId: item.id, name,
      group: '课程目录', teachers: [...new Set(item.teachers || [])],
      sub: statsSubLine(catalogStats, 0)
    })
  }
  for (const [name, courseStats] of stats.entries()) {
    if (seen.has(name)) continue
    seen.add(name)
    const teachers = [...courseStats.teachers.keys()]
    entries.push({
      key: `group-${name}`, type: 'group', name, group: '历史评价', teachers,
      sub: statsSubLine(courseStats, 0, [])
    })
  }
  return entries
}

// 课程搜索仅匹配课程名，分级：0=前缀连续 1=中间连续 2=按序全字(子序列，覆盖"高数/马原"式缩写)
// 3=部分字符(命中≥2字且≥2/3)兜底且封顶20条；评价组条目额外支持老师连续子串。
// 级内再按 start(命中起点越靠前越优)、span(跨度越小越紧凑)排序，缩写目标排在松散命中前。
function entryRank(entry, query) {
  if (!query) return { rank: 0, start: 0, span: 0 }
  const name = entry.name.toLowerCase()
  const at = name.indexOf(query)
  if (at >= 0) return { rank: at === 0 ? 0 : 1, start: at, span: query.length }
  if (query.length >= 2) {
    let ki = 0
    let first = -1
    let last = -1
    for (let i = 0; i < name.length && ki < query.length; i += 1) {
      if (name[i] === query[ki]) {
        if (first < 0) first = i
        last = i
        ki += 1
      }
    }
    if (ki === query.length) return { rank: 2, start: first, span: last - first }
    let present = 0
    const unique = new Set(query)
    for (const ch of unique) {
      if (name.includes(ch)) present += 1
    }
    if (present >= 2 && present * 3 >= unique.size * 2) return { rank: 3, start: 0, span: 0 }
  }
  if (entry.type === 'group' && entry.teachers.some(teacher => teacher.toLowerCase().includes(query))) return { rank: 1, start: 0, span: 0 }
  return null
}

function filterEntries(entries, keyword) {
  const query = String(keyword || '').trim().toLowerCase()
  if (!query) return entries.slice(0, PICKER_LIMIT)
  const ranked = entries
    .map((entry, index) => ({ entry, index, score: entryRank(entry, query) }))
    .filter(item => item.score !== null)
  let partialShown = 0
  return ranked
    .filter(item => item.score.rank < 3 || partialShown++ < 20)
    .sort((a, b) => a.score.rank - b.score.rank || a.score.start - b.score.start || a.score.span - b.score.span || a.index - b.index)
    .map(item => item.entry)
    .slice(0, PICKER_LIMIT)
}

// searchData 体积约百KB(gzip后)，按 api 实例缓存 10 分钟：同会话重复打开选课器零请求
const searchDataCache = new WeakMap()
const SEARCH_DATA_TTL = 10 * 60 * 1000

async function loadSearchData(api) {
  if (typeof api.getSearchData !== 'function') return { courses: [], catalog: [] }
  const cached = searchDataCache.get(api)
  if (cached && Date.now() - cached.at < SEARCH_DATA_TTL) return cached.data
  const data = await api.getSearchData().catch(() => ({ courses: [], catalog: [] }))
  searchDataCache.set(api, { at: Date.now(), data })
  return data
}

const communitySupport = require('../../features/community-support/index')

function createWriteReviewPage(api = publicApi) {
  return {
    onShow() {
      const changedAccount = this._draft && drafts.owner(false) && this._draft.account !== drafts.owner(false)
      if (changedAccount) this._reviewSubmitted = false
      this.startDraft()
      const wasLoggedIn = this.data.isLoggedIn
      if (this.checkLogin() && (changedAccount || (!wasLoggedIn && !this.data.loading && !this.data.course))) this.prepare()
    },
  data: {
    courseId: '', loading: true, submitting: false, course: null,
    error: '',
    teacher: '', scoreOptions: [1, 2, 3, 4, 5], rating: 0,
    body: '', isLoggedIn: false, hasDraft: false, draftNotice: '',
    loginMessage: '发表评价必须先使用微信登录，浏览评价无需登录。',
    minLength: 12, moderationRequired: true,
    pickerMode: false, pickerKeyword: '', pickerEntries: [], pickerFiltered: [],
    isGroupMode: false, isCatalogMode: false, groupCourseTitle: '', catalogCourseId: '', teacherOptions: [],
    // 修改模式（2026-12-23）：带着评价编号进来，按编号读出自己那一条，改完只保存评分和内容。
    editMode: false, reviewId: ''
  },
  onLoad(options = {}) {
    this._reviewSubmitted = false
    this._isUnloaded = false
    reportVisit('/mp/write-review')
    const courseTitle = decodePageOption(options.course_title)
    const reviewId = decodePageOption(options.review_id)
    this.setData({
      courseId: decodePageOption(options.course_id),
      groupCourseTitle: courseTitle,
      isGroupMode: Boolean(courseTitle) && !options.course_id,
      editMode: Boolean(reviewId),
      reviewId
    })
    if (reviewId && typeof wx.setNavigationBarTitle === 'function') wx.setNavigationBarTitle({ title: '修改评价', fail() {} })
    this.startDraft()
    this.prepare()
  },
  onHide() { if (this._draft) this._draft.flush() },
  onUnload() { clearTimeout(this._editBackTimer); if (this._draft) this._draft.flush(); this._isUnloaded = true; this._prepareId = (this._prepareId || 0) + 1 },
  startDraft() {
    // 修改的时候不用本机草稿：原来的内容在站点上，改完直接保存。
    if (this.data.editMode) return
    const context = this.data.courseId ? `course:${this.data.courseId}` : this.data.catalogCourseId ? `catalog:${this.data.catalogCourseId}` : this.data.groupCourseTitle ? `group:${this.data.groupCourseTitle}` : ''
    const account = drafts.owner(false)
    // Logging out hides the form but does not discard its in-memory draft.
    // A different authenticated account is restored independently below.
    if (!account) return
    if (this._draft && this._draft.account === account && this._draft.context === context) return
    if (this._draft) { if (this._draft.context === context) this._draft.flush(); this._draft.stop(); this.setData({ teacher: '', rating: 0, body: '' }) }
    this._draft = drafts.createFormDraft(this, { kind: 'review', context })
    this._draft.restore()
  },
  discardDraft() {
    if (this.data.submitting || !this._draft) return
    const draft = this._draft
    wx.showModal({ title: '清除这门课程的草稿？', content: '只清除本机未提交内容，不影响已发表的评价。', success: result => {
      if (!result.confirm || this._isUnloaded || draft !== this._draft || this.data.submitting) return
      if (!draft.clear()) { this.setData({ draftNotice: '清除失败，草稿仍保留，请稍后重试。' }); return }
      this.setData({ teacher: '', rating: 0, body: '', hasDraft: false, draftNotice: '已清除本机草稿。' })
    } })
  },
  checkLogin() {
    const isLoggedIn = Boolean(authSession.getToken())
    this.setData(isLoggedIn ? { isLoggedIn: true } : { isLoggedIn: false, loading: false, error: '' })
    return isLoggedIn
  },
  goLogin() {
    wx.switchTab({
      url: '/pages/profile/index',
      fail: () => wx.showToast({ title: '无法打开登录页，请稍后重试', icon: 'none' })
    })
  },
  async prepare() {
    this.startDraft()
    if (!this.checkLogin()) return
    const requestId = this._prepareId = (this._prepareId || 0) + 1
    const token = authSession.getToken()
    const stale = () => this._isUnloaded || requestId !== this._prepareId || token !== authSession.getToken()
    this.setData({ loading: true, error: '' })
    try {
      const home = await (typeof api.getHome === 'function' ? api.getHome().catch(() => null) : Promise.resolve(null))
      if (stale()) return
      const submission = home && home.review_submission ? home.review_submission : null
      const rules = {
        minLength: submission ? submission.min_length : 12,
        moderationRequired: submission ? submission.moderation_required : true
      }
      if (this.data.editMode) {
        const own = await api.getMyReview(this.data.reviewId)
        if (stale()) return
        if (!own) throw new Error('这条评价不存在，可能已经被删除。')
        if (own.hidden) {
          this.setData({ loading: false, error: '这条评价已被隐藏，不能修改；可以在「我的评价」里删除它。', ...rules })
          return
        }
        // 课程和老师只读：带进来只是为了显示。能改的只有评分和内容。
        this.setData({
          course: { id: '', name: own.course_title, group: '', teacher_groups: [] },
          teacher: own.teacher_name, teacherOptions: [],
          rating: Number(own.rating) || 0, body: String(own.body || ''), tags: own.tags || [],
          pickerMode: false, isGroupMode: false, isCatalogMode: false, loading: false, error: '', ...rules
        })
        return
      }
      if (this.data.catalogCourseId && this.data.course) {
        this.setData({ pickerMode: false, isGroupMode: false, isCatalogMode: true, loading: false, error: '', ...rules })
      } else if (this.data.courseId) {
        const course = await api.getCourse(this.data.courseId)
        if (stale()) return
        const reviewedTeachers = (course.teacher_groups || []).map(item => item && item.teacher_name).filter(Boolean)
        const teacherOptions = [...new Set([...(course.teachers || []), ...reviewedTeachers])]
        this.setData({ course, teacherOptions, pickerMode: false, isGroupMode: false, isCatalogMode: false, loading: false, error: '', ...rules })
      } else if (this.data.groupCourseTitle) {
        // 从历史评价组进入：course_title 精确命中已有评价组
        const groupsResult = await api.getReviewGroups().catch(() => ({ items: [] }))
        if (stale()) return
        const teachers = (groupsResult.items || [])
          .filter(group => String(group.course_name || '').trim() === this.data.groupCourseTitle.trim())
          .map(group => String(group.teacher_name || '').trim())
          .filter(Boolean)
        const uniqueTeachers = [...new Set(teachers)]
        this.setData({
          course: { id: '', name: this.data.groupCourseTitle, group: '历史评价', teacher_groups: uniqueTeachers.map(teacher => ({ teacher_name: teacher })) },
          teacherOptions: uniqueTeachers,
          isGroupMode: true, isCatalogMode: false, pickerMode: false, loading: false, error: '', ...rules
        })
      } else {
        this.setData({ pickerMode: true, course: null, loading: false, error: '', ...rules })
        const [groupsResult, searchData] = await Promise.all([
          api.getReviewGroups().catch(() => ({ items: [] })),
          loadSearchData(api)
        ])
        if (stale()) return
        this._pickerGroups = groupsResult.items || []
        const entries = buildPickerEntries(groupsResult, { items: searchData.courses }, { items: searchData.catalog })
        this.setData({ pickerEntries: entries, pickerFiltered: filterEntries(entries, '') })
      }
    } catch (error) {
      if (stale()) return
      this.setData({ loading: false, error: error.message || '暂时无法加载评价页面' })
    }
  },
  inputPickerKeyword(event) {
    const keyword = event.detail.value
    this.setData({ pickerKeyword: keyword, pickerFiltered: filterEntries(this.data.pickerEntries, keyword) })
  },
  tapPickerEntry(event) {
    if (this.data.submitting) return
    const index = Number(event.currentTarget.dataset.index)
    const entry = this.data.pickerFiltered[index]
    if (!entry) return
    if (this._draft) this._draft.flush()
    if (entry.type === 'course') {
      this.setData({ courseId: entry.id, groupCourseTitle: '', catalogCourseId: '', pickerMode: false, teacher: '', rating: 0, body: '' })
      this.startDraft()
      this.prepare()
      return
    }
    if (entry.type === 'catalog') {
      const teachers = [...new Set(entry.teachers || [])]
      this.setData({
        catalogCourseId: entry.catalogCourseId,
        courseId: '',
        groupCourseTitle: '',
        pickerMode: false,
        teacher: '',
        rating: 0,
        body: '',
        course: { id: '', name: entry.name, group: entry.group || '课程目录', teacher_groups: teachers.map(teacher => ({ teacher_name: teacher })) },
        teacherOptions: teachers,
        isGroupMode: false,
        isCatalogMode: true
      })
      this.startDraft()
      return
    }
    this.setData({ groupCourseTitle: entry.name, courseId: '', catalogCourseId: '', pickerMode: false, teacher: '', rating: 0, body: '' })
    this.startDraft()
    this.prepare()
  },
  reselectCourse() {
    if (this.data.submitting) return
    this._reviewSubmitted = false
    if (this._draft) this._draft.flush()
    this.setData({ courseId: '', groupCourseTitle: '', catalogCourseId: '', course: null, pickerMode: true })
    this.startDraft()
    this.prepare()
  },
  reportMissingCourse() {
    const keyword = String(this.data.pickerKeyword || '').trim()
    const title = keyword ? `课程缺失：${keyword}` : '课程缺失反馈'
    const content = keyword
      ? `我想评价的课程「${keyword}」在列表中找不到，请补充收录。课程信息（学院/教师/学期）：`
      : '我想评价的课程在列表中找不到，请补充收录。课程名称与信息：'
    wx.navigateTo({ url: `/pages/feedback/index?prefill_title=${encodeURIComponent(title)}&prefill_content=${encodeURIComponent(content)}` })
  },
  updateDraftField(patch) { if (this.data.submitting) return; this.setData(patch); if (this._draft) this._draft.changed() },
  inputTeacher(event) { this.updateDraftField({ teacher: String(event.detail.value || '').slice(0, 100) }) },
  chooseTeacher(event) { this.updateDraftField({ teacher: String(event.currentTarget.dataset.teacher || '').slice(0, 100) }) },
  setRating(event) { const rating = Number(event.currentTarget.dataset.score); if (rating >= 1 && rating <= 5 && Number.isInteger(rating)) this.updateDraftField({ rating }) },
  inputBody(event) { this.updateDraftField({ body: String(event.detail.value || '').slice(0, 800) }) },
  async submit() {
    if (this.data.submitting || this._reviewSubmitted) return
    if (!this.checkLogin()) return
    if (this.data.loading || this.data.error || !this.data.course) return
    if (this.data.editMode) return this.saveEdit()
    if (this._draft && this._draft.account !== drafts.owner(false)) { this.startDraft(); return }
    const { course, isGroupMode, groupCourseTitle, teacher, rating, body, minLength } = this.data
    if (!teacher.trim() || !Number.isInteger(rating) || rating < 1 || rating > 5 || body.trim().length < minLength) {
      wx.showToast({ title: `请填写教师、完成评分并填写至少 ${minLength} 字`, icon: 'none' })
      return
    }
    this.setData({ submitting: true })
    const token = authSession.getToken()
    const draft = this._draft
    if (draft) draft.flush()
    try {
      const base = { teacher: teacher.trim(), rating, body: body.trim(), anonymous: false }
      const payload = this.data.isCatalogMode && this.data.catalogCourseId
        ? { catalog_course_id: this.data.catalogCourseId, ...base }
        : isGroupMode
          ? { course_title: groupCourseTitle, ...base }
          : { course_id: course.id, ...base }
      const receipt = await api.submitReview(payload)
      const cleared = !draft || draft.submitted()
      if (this._isUnloaded || authSession.getToken() !== token || draft !== this._draft) return
      this._reviewSubmitted = true
      this.setData({ hasDraft: !cleared, draftNotice: cleared ? '提交成功，已清除本机草稿。' : '提交成功，但旧草稿清除失败，请手动清除，勿重复提交。' })
      const resultMessage = this.data.moderationRequired
        ? '评价已进入审核，通过后将公开展示。可在“我的评价”查看处理状态。'
        : '评价已提交。可在“我的评价”查看处理状态。'
      const content = resultMessage + (cleared ? '' : ' 本机旧草稿清除失败，再次进入时请先核对“我的评价”，勿重复提交。')
      communitySupport.reviewSubmitted(receipt, () => {
        if (this._isUnloaded || authSession.getToken() !== token) return
        const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : []
        if (!pages.length || pages[pages.length - 1] === this) wx.navigateBack()
      }, ' ' + content)
    } catch (error) {
      if (this._isUnloaded || authSession.getToken() !== token || draft !== this._draft) return
      if (error.statusCode === 401 || error.code === 'AUTH_REQUIRED') {
        authSession.clearSession()
        this.checkLogin()
        this.setData({ loginMessage: '登录状态已失效，请重新微信登录后再提交评价。' })
        return
      }
      wx.showToast({ title: error.message, icon: 'none' })
    } finally {
      if (!this._isUnloaded) this.setData({ submitting: false })
    }
  },
  /** 修改模式的保存：只查评分和字数（老师不能改）。要不要再审由站点规则定，提示语跟着结果走。 */
  async saveEdit() {
    const { reviewId, rating, body, minLength } = this.data
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || body.trim().length < minLength) {
      wx.showToast({ title: `请完成评分并填写至少 ${minLength} 字`, icon: 'none' })
      return
    }
    this.setData({ submitting: true })
    const token = authSession.getToken()
    try {
      const result = await api.updateMyReview(reviewId, { rating, body: body.trim() })
      if (this._isUnloaded || authSession.getToken() !== token) return
      this._reviewSubmitted = true
      wx.showToast({ title: result.pending ? '已保存，等待审核' : '已保存', icon: 'none' })
      // 「我的评价」页会在重新显示时读一遍列表。停留一下让提示看得见再返回。
      clearTimeout(this._editBackTimer)
      this._editBackTimer = setTimeout(() => this.backAfterEdit(), EDIT_SAVED_BACK_DELAY_MS)
    } catch (error) {
      if (this._isUnloaded || authSession.getToken() !== token) return
      if (error.statusCode === 401 || error.code === 'AUTH_REQUIRED') {
        authSession.clearSession()
        this.checkLogin()
        this.setData({ loginMessage: '登录状态已失效，请重新微信登录后再保存。' })
        return
      }
      // 这一条已经不在了，或者被隐藏、提交关闭了：页面上说明原因，不再让人接着改。
      if (error.statusCode === 404 || error.statusCode === 409) { this.setData({ error: error.message }); return }
      wx.showToast({ title: error.message, icon: 'none' })
    } finally {
      if (!this._isUnloaded) this.setData({ submitting: false })
    }
  },
  backAfterEdit() {
    if (this._isUnloaded) return
    const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : []
    if (!pages.length || pages[pages.length - 1] === this) wx.navigateBack()
  }
  }
}

registerThemedPage(createWriteReviewPage())

module.exports = { createWriteReviewPage, buildPickerEntries, filterEntries, aggregateReviewStats, statsSubLine, EDIT_SAVED_BACK_DELAY_MS }
