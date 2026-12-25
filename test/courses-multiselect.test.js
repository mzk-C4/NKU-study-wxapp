const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const projectRoot = path.resolve(__dirname, '..')
const publicApi = require('../miniprogram/services/public-api')

function capturePage(relativePath) {
  const modulePath = require.resolve(path.join(projectRoot, relativePath))
  const previousPage = global.Page
  let definition
  global.Page = value => { definition = value }
  delete require.cache[modulePath]
  try { require(modulePath) } finally {
    delete require.cache[modulePath]
    if (previousPage === undefined) delete global.Page
    else global.Page = previousPage
  }
  return definition
}

function createPage(definition) {
  const page = { ...definition, data: JSON.parse(JSON.stringify(definition.data)) }
  page.setData = function setData(patch, callback) {
    Object.assign(this.data, patch)
    if (callback) callback.call(this)
  }
  return page
}

function replace(t, object, key, implementation) {
  const original = object[key]
  object[key] = implementation
  t.after(() => { object[key] = original })
}

function course(id, group, tags, term = '大一上', assessment = '绩点制') {
  return { id, name: id, group, tags, term, assessment }
}

const pageDefinition = capturePage('miniprogram/pages/courses/index.js')
const previousPage = global.Page
global.Page = () => {}
const { COURSE_CARD_FIELDS, createOptions, filterCourses, toCourseCard, selectionLabel, calculateScrollbar } = require('../miniprogram/pages/courses/index.js')
delete require.cache[require.resolve('../miniprogram/pages/courses/index.js')]
if (previousPage === undefined) delete global.Page
else global.Page = previousPage

test('group and tag selections use OR within a dimension and AND across dimensions', () => {
  const catalog = [
    course('a', '通识选修课', ['文学院']),
    course('b', '专业必修课', ['计算机学院']),
    course('c', '公共必修课', ['文学院'])
  ]

  assert.deepEqual(filterCourses(catalog, { groups: ['通识选修课', '专业必修课'] }).map(item => item.id), ['a', 'b'])
  assert.deepEqual(filterCourses(catalog, { tags: ['文学院', '计算机学院'] }).map(item => item.id), ['a', 'b', 'c'])
  assert.deepEqual(filterCourses(catalog, { groups: ['通识选修课', '专业必修课'], tags: ['文学院'] }).map(item => item.id), ['a'])
  assert.deepEqual(filterCourses(catalog, { groups: ['通识选修课', '专业必修课'], tags: ['文学院', '计算机学院'], term: '大一下' }), [])
})

test('multi-select option models expose selected state through native checkbox groups', () => {
  assert.deepEqual(createOptions(['通识选修课', '专业必修课'], ['专业必修课']), [
    { value: '通识选修课', label: '通识选修课', selected: false },
    { value: '专业必修课', label: '专业必修课', selected: true }
  ])
  const template = fs.readFileSync(path.join(projectRoot, 'miniprogram/pages/courses/index.wxml'), 'utf8')
  assert.match(template, /<checkbox-group[^>]+bindchange="changeGroups"/)
  assert.match(template, /<checkbox-group[^>]+bindchange="changeTags"/)
  assert.match(template, /<scroll-view[^>]*class="filter-scroll[^"]*"/)
  assert.match(template, /bindscroll="handleFilterScroll"/)
  assert.match(template, /class="filter-scrollbar section"/)
  assert.match(template, /class="filter-scrollbar-thumb"/)
  assert.match(template, /data-panel="group"[^>]+bindtap="toggleFilterPanel"/)
  assert.match(template, /data-panel="tag"[^>]+bindtap="toggleFilterPanel"/)
  assert.match(template, /课程类别<\/view>/)
  assert.match(template, /课程标签<\/view>/)
  assert.match(template, /checked="\{\{item\.selected\}\}"/)
  assert.doesNotMatch(template, /filter-section section|tagPanelOpen|toggleTagPanel/)
  assert.doesNotMatch(template, /\.includes\s*\(/)
})

test('horizontal filter scrollbar reflects viewport and scroll progress', () => {
  assert.deepEqual(calculateScrollbar(0, 600, 300), { scrollable: true, thumbWidth: 50, thumbLeft: 0 })
  assert.deepEqual(calculateScrollbar(150, 600, 300), { scrollable: true, thumbWidth: 50, thumbLeft: 25 })
  assert.deepEqual(calculateScrollbar(300, 600, 300), { scrollable: true, thumbWidth: 50, thumbLeft: 50 })
  assert.deepEqual(calculateScrollbar(0, 300, 300), { scrollable: false, thumbWidth: 100, thumbLeft: 0 })
})

test('filter bar labels summarize selections and panels toggle independently', () => {
  assert.equal(selectionLabel([], '全部类别', '类别'), '全部类别')
  assert.equal(selectionLabel(['通识选修课'], '全部类别', '类别'), '通识选修课')
  assert.equal(selectionLabel(['通识选修课', '专业必修课'], '全部类别', '类别'), '已选 2 个类别')
  const page = createPage(pageDefinition)
  page.toggleFilterPanel({ currentTarget: { dataset: { panel: 'group' } } })
  assert.equal(page.data.filterPanel, 'group')
  page.toggleFilterPanel({ currentTarget: { dataset: { panel: 'tag' } } })
  assert.equal(page.data.filterPanel, 'tag')
  page.closeFilterPanel()
  assert.equal(page.data.filterPanel, '')
})

test('course catalog pagination loads once and later multi-select changes stay local', async t => {
  const calls = []
  const first = [course('a', '通识选修课', ['文学院']), course('b', '专业必修课', ['计算机学院'])]
  const second = [course('c', '通识选修课', ['计算机学院'])]
  replace(t, publicApi, 'getCourses', async query => {
    calls.push(query)
    return {
      items: query.page === 1 ? first : second,
      total: 3,
      page: query.page,
      page_size: 100,
      facets: {
        groups: ['通识选修课', '专业必修课'],
        terms: ['大一上'],
        tags: ['文学院', '计算机学院'],
        assessments: ['绩点制']
      }
    }
  })

  const page = createPage(pageDefinition)
  await page.loadCourses()
  assert.deepEqual(calls.map(call => call.page), [1, 2])
  assert.equal(page.data.total, 3)

  page.changeGroups({ detail: { value: ['通识选修课'] } })
  assert.deepEqual(page.data.selectedGroups, ['通识选修课'])
  page.changeGroups({ detail: { value: ['通识选修课', '专业必修课'] } })
  assert.deepEqual(page.data.selectedGroups, ['通识选修课', '专业必修课'])
  assert.equal(page.data.total, 3)

  page.changeTags({ detail: { value: ['文学院'] } })
  assert.deepEqual(page.data.selectedTags, ['文学院'])
  page.changeTags({ detail: { value: ['文学院', '计算机学院'] } })
  assert.deepEqual(page.data.selectedTags, ['文学院', '计算机学院'])
  assert.deepEqual(page.data.courses.map(item => item.id), ['a', 'b', 'c'])
  assert.equal(calls.length, 2)

  page.clearFilters()
  assert.equal(page.data.total, 3)
  assert.equal(page.data.hasFilters, false)
})

// 记录每次 setData 写了哪些键：用来说明全量课程不再经过 setData（上面的 createPage 不量体积）。
function recordingPage(definition) {
  const page = createPage(definition)
  page.writes = []
  page.setData = function setData(patch, callback) {
    page.writes.push(patch)
    Object.assign(this.data, patch)
    if (callback) callback.call(this)
  }
  return page
}

test('the full catalog stays out of setData; only the card fields of visible courses are sent', async t => {
  // 带 mapCourse 全部字段的课程：卡片只读其中一部分，简介、正文、教师等不应进入渲染层。
  const heavy = (index, extra = {}) => ({
    ...course(`c${index}`, index % 2 ? '专业必修课' : '通识选修课', ['文学院']),
    short_name: '简称', aliases: ['别名'], summary: '简介'.repeat(80), description: '正文'.repeat(400),
    category_name: index % 2 ? '专业必修课' : '通识选修课', teachers: ['张老师'],
    teacher_groups: [{ id: 'g1', group_key: 'g1', teacher_name: '张老师', teacher_name_short: '张', review_count: 3 }],
    resource_count: 12, review_count: 3, offering_count: 1,
    ratings: { average: '4.5', count: 3, show_aggregate: true, label: '4.5 分' }, updated: '2026-12-01',
    ...extra
  })
  // 60 门：首批 50 条，之后「显示更多」再补 10 条。只有偶数编号的课程带 view_count。
  const catalog = Array.from({ length: 60 }, (_, index) => heavy(index, index % 2 ? {} : { view_count: 1200 }))
  replace(t, publicApi, 'getCourses', async () => ({
    items: catalog, total: 60, page: 1, page_size: 100,
    facets: { groups: ['通识选修课', '专业必修课'], terms: ['大一上'], tags: ['文学院'], assessments: ['绩点制'] }
  }))

  const page = recordingPage(pageDefinition)
  await page.loadCourses()
  assert.equal(page.data.courses.length, 50)
  assert.equal(page.data.hasMore, true)
  page.showMore()
  assert.equal(page.data.courses.length, 60)
  assert.equal(page.data.hasMore, false)
  page.changeGroups({ detail: { value: ['通识选修课'] } })
  assert.deepEqual(page.data.courses.map(item => item.id), catalog.filter(item => item.group === '通识选修课').map(item => item.id))
  page.clearFilters()
  assert.equal(page.data.courses.length, 50)

  // 全量课程和筛选结果不再经过 setData，也不在页面数据里。
  const written = key => page.writes.some(patch => key in patch)
  assert.equal(written('allCourses'), false)
  assert.equal(written('filteredCourses'), false)
  assert.equal('allCourses' in page.data, false)
  assert.equal('filteredCourses' in page.data, false)
  // 逻辑层照常读得到它们：筛选、计数、「显示更多」都靠这两份。
  assert.deepEqual(page._allCourses.map(item => item.id), catalog.map(item => item.id))
  assert.equal(page._filteredCourses.length, 60)
  assert.equal(page.data.total, 60)
  assert.deepEqual(page._allCourses[0].teacher_groups.map(item => item.teacher_name), ['张老师'])

  // courses 只带卡片实际用到的字段；缺失的可选字段不写成 undefined。
  const allowed = [...COURSE_CARD_FIELDS].sort()
  for (const patch of page.writes) {
    for (const card of patch.courses || []) {
      assert.deepEqual(Object.keys(card).filter(key => !allowed.includes(key)), [])
      assert.equal(Object.values(card).includes(undefined), false)
    }
  }
  assert.deepEqual(Object.keys(page.data.courses[0]).sort(), allowed)
  assert.deepEqual(Object.keys(page.data.courses[1]).sort(), allowed.filter(key => key !== 'view_count'))
  assert.equal(page.data.courses[0].view_count, 1200)
  assert.equal(page.data.courses[0].id, 'c0')
  assert.deepEqual(toCourseCard({ id: 'x', name: 'X', view_count: undefined, summary: '不应出现' }), { id: 'x', name: 'X' })

  // 体积：整个过程中 setData 的总量小于一份全量课程（改动前仅 allCourses 与 filteredCourses 就是两份全量）。
  const size = value => JSON.stringify(value).length
  const sent = page.writes.reduce((sum, patch) => sum + size(patch), 0)
  assert.ok(sent < size(catalog), `setData 总量 ${sent} 应小于一份全量课程 ${size(catalog)}`)

  // 模板只渲染 courses。
  const template = fs.readFileSync(path.join(projectRoot, 'miniprogram/pages/courses/index.wxml'), 'utf8')
  assert.doesNotMatch(template, /allCourses|filteredCourses/)
  assert.match(template, /<course-card wx:for="\{\{courses\}\}" wx:key="id" course="\{\{item\}\}" bindselect="openCourse">/)
})

test('user-facing mini program copy no longer contains server wording', () => {
  // packages 是分包（校园地图、指南针 AI），其中的页面和主包页面遵守同一条用词规则。
  const roots = ['pages', 'components', 'utils', 'packages']
  const files = []
  function walk(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const target = path.join(directory, entry.name)
      if (entry.isDirectory()) walk(target)
      else if (/\.(?:js|wxml)$/.test(entry.name)) files.push(target)
    }
  }
  roots.forEach(root => walk(path.join(projectRoot, 'miniprogram', root)))
  const source = files.map(file => fs.readFileSync(file, 'utf8')).join('\n')
  assert.doesNotMatch(source, /服务器/)
  assert.doesNotMatch(source, /沿用服务器单一评分|服务器直链|服务器标签/)
})

test('resource and review cards retain their actions after copy cleanup', () => {
  const resources = fs.readFileSync(path.join(projectRoot, 'miniprogram/pages/course-resources/index.wxml'), 'utf8')
  const reviews = fs.readFileSync(path.join(projectRoot, 'miniprogram/pages/course-reviews/index.wxml'), 'utf8')
  assert.match(resources, /下载并打开/)
  assert.doesNotMatch(resources, /服务器直链/)
  assert.match(reviews, /基于 \{\{scoreCount\}\} 条评价/)
  assert.doesNotMatch(reviews, /沿用服务器单一评分/)
})
