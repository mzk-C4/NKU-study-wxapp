const fs = require('node:fs')
const path = require('node:path')
const childProcess = require('node:child_process')

const root = path.resolve(__dirname, '..')
const miniRoot = path.join(root, 'miniprogram')
const app = JSON.parse(fs.readFileSync(path.join(miniRoot, 'app.json'), 'utf8'))
const pages = [...app.pages, ...(app.subPackages || []).flatMap(group => group.pages.map(page => `${group.root}/${page}`))]
const failures = []

function fail(message) { failures.push(message) }
function walk(directory, skipGenerated = false) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    if (skipGenerated && entry.isDirectory() && ['.git', 'node_modules', 'dist', 'artifacts'].includes(entry.name)) return []
    const target = path.join(directory, entry.name)
    return entry.isDirectory() ? walk(target, skipGenerated) : [target]
  })
}

function checkComponentReferences(file) {
  const config = JSON.parse(fs.readFileSync(file, 'utf8'))
  for (const [name, reference] of Object.entries(config.usingComponents || {})) {
    if (reference.startsWith('/')) {
      fail(`组件 ${name} 使用了当前开发者工具无法解析的绝对路径：${path.relative(root, file)} -> ${reference}`)
      continue
    }
    const componentConfig = path.resolve(path.dirname(file), `${reference}.json`)
    if (!fs.existsSync(componentConfig)) {
      fail(`组件配置缺失：${path.relative(root, file)} -> ${path.relative(root, componentConfig)}`)
    }
  }
}

// 分包页面写成 <root>/<page>，与主包页面一起检查四个文件是否齐全。
const subPackages = app.subPackages || app.subpackages || []
const packageRoots = subPackages.map(item => String(item.root || '').replace(/\/$/, ''))
const subPages = subPackages.flatMap((item, index) => (item.pages || []).map(page => `${packageRoots[index]}/${page}`))
const registeredPages = [...app.pages, ...subPages]
if (new Set(registeredPages).size !== registeredPages.length) fail('页面重复注册')
for (const root of packageRoots) {
  if (!root || root.startsWith('/')) fail(`分包 root 必须是不以 / 开头的相对目录：${root}`)
  if (packageRoots.some(other => other !== root && root.startsWith(`${other}/`))) fail(`分包根目录不能嵌套在另一个分包里：${root}`)
}
for (const page of app.pages) {
  if (packageRoots.some(root => page.startsWith(`${root}/`))) fail(`主包页面不能放在分包目录内：${page}`)
}
for (const page of registeredPages) {
  for (const extension of ['json', 'js', 'wxml', 'wxss']) {
    const file = path.join(miniRoot, `${page}.${extension}`)
    if (!fs.existsSync(file)) fail(`页面文件缺失：${path.relative(root, file)}`)
  }
}

const tabPages = new Set((app.tabBar?.list || []).map(item => item.pagePath))
for (const page of tabPages) if (!app.pages.includes(page)) fail(`TabBar 页面未注册：${page}`)

// 分包里的文件要等分包下载后才有：主包不能引用分包的 JS 和资源，分包之间也不能互相引用。
// 分包页面的路由（navigateTo / redirectTo 的 url，都在 <root>/pages/ 下）不受这条限制。
const packageDirectories = packageRoots.map(root => ({ root, directory: path.join(miniRoot, root) }))
const packageOf = file => packageDirectories.find(item => file === item.directory || file.startsWith(item.directory + path.sep))
for (const file of walk(miniRoot)) {
  if (!/\.(?:js|wxml|wxss|json|wxs)$/.test(file)) continue
  const owner = packageOf(file)
  const source = fs.readFileSync(file, 'utf8')
  const requires = file.endsWith('.js')
    ? [...source.matchAll(/require\(\s*['"](\.[^'"]+)['"]\s*\)/g)].map(match => path.resolve(path.dirname(file), match[1]))
    : []
  // 相对 require 必须解析得到真实文件：页面搬进分包后目录变深，写错 ../ 在这里就能发现，不用等开发者工具编译。
  for (const target of requires) {
    if (![target, `${target}.js`, path.join(target, 'index.js')].some(candidate => fs.existsSync(candidate) && fs.statSync(candidate).isFile())) {
      fail(`require 的文件不存在：${path.relative(root, file)} -> ${path.relative(root, target)}`)
    }
  }
  for (const item of packageDirectories) {
    if (item === owner) continue
    const label = owner ? `分包 ${owner.root} 不能引用分包 ${item.root}` : '主包不能引用分包'
    if (requires.some(target => target === item.directory || target.startsWith(item.directory + path.sep))) fail(`${label}的 JS：${path.relative(root, file)}`)
    if (new RegExp(`/${item.root}/(?!pages/)`).test(source)) fail(`${label}的文件：${path.relative(root, file)}`)
  }
}

for (const file of walk(miniRoot)) {
  const relative = path.relative(root, file)
  if (file.endsWith('.json')) checkComponentReferences(file)
  if (file.endsWith('.js')) {
    const result = childProcess.spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' })
    if (result.status !== 0) fail(`JavaScript 语法错误：${relative}\n${result.stderr}`)
  }
  if (file.endsWith('.wxml')) {
    const source = fs.readFileSync(file, 'utf8')
    if (/\.includes\s*\(/.test(source)) fail(`WXML 不支持方法调用：${relative}`)
    if (/wx:for="\{\{\s*\[/.test(source)) fail(`WXML 中不应使用数组字面量：${relative}`)
    if (/wx:key="[^"]*[+][^"]*"/.test(source)) fail(`wx:key 不应使用表达式：${relative}`)
    if (/<br\s*\/?\s*>/i.test(source)) fail(`请用 view 控制换行：${relative}`)
  }
}

const miniJavaScript = walk(miniRoot).filter(file => file.endsWith('.js')).map(file => fs.readFileSync(file, 'utf8')).join('\n')
const unsupportedEndpointPatterns = [
  /['"`]\/auth\/phone['"`]/,
  /['"`]\/resource-submissions/,
  /['"`]\/resources\/\$\{/,
  /\/courses\/\$\{[^}]+\}\/reviews/,
  /admin-api/
]
for (const pattern of unsupportedEndpointPatterns) {
  if (pattern.test(miniJavaScript)) fail(`小程序仍包含未开放或管理端点：${pattern}`)
}
if (/page_size\s*:\s*(?:10[1-9]|1[1-9]\d|[2-9]\d{2,})/.test(miniJavaScript)) fail('课程 page_size 不得超过 100')

const runtimeJavaScript = walk(miniRoot).filter(file => file.endsWith('.js'))
const publicApiOwner = path.join(miniRoot, 'services', 'public-api.js')
const learningCompassApiOwner = path.join(miniRoot, 'features', 'learning-compass', 'api.js')
const publicApiOwners = new Set([publicApiOwner, learningCompassApiOwner])
const adapterOnlyEndpoints = [
  ['指南AI', /['"`]\/guide-assistant\/answers(?:['"`?#])/],
  ['搜索索引', /['"`]\/search-index(?:['"`?#])/],
  ['指南读取', /['"`]\/guides(?:\/|\?|['"`])/],
  ['微信登录', /['"`]\/auth\/(?:wechat|logout)(?:['"`?#])/],
  ['个人数据', /['"`]\/me(?:\/|\?|['"`])/],
  ['收藏', /['"`]\/favorites(?:\/|\?|['"`])/],
  ['评价', /['"`]\/reviews(?:\/|\?|['"`])/]
]
for (const file of runtimeJavaScript) {
  if (publicApiOwners.has(file)) continue
  const source = fs.readFileSync(file, 'utf8')
  for (const [name, pattern] of adapterOnlyEndpoints) {
    if (pattern.test(source)) fail(`${name}路径只能由 public-api adapter 持有：${path.relative(root, file)}`)
  }
}

// 页面目录包括分包里的页面：页面或组件不得直接请求这条规则对分包页面同样成立。
const pageJavaScript = ['pages', 'components', 'packages'].map(name => path.join(miniRoot, name)).filter(file => fs.existsSync(file))
  .flatMap(walk).filter(file => file.endsWith('.js'))
const directPublicPath = /['"`]\/(?:health|home|search-index(?:\/|['"`])|guides(?:\/|['"`])|courses(?:\/|['"`])|review-groups(?:\/|['"`])|reviews(?:\/|['"`])|auth(?:\/|['"`])|me(?:\/|['"`])|favorites(?:\/|['"`]))/
for (const file of pageJavaScript) {
  const source = fs.readFileSync(file, 'utf8')
  if (directPublicPath.test(source)) fail(`页面或组件不得直接拼接生产公开路径：${path.relative(root, file)}`)
  if (/utils[\\/]request(?:['"`]|$)/.test(source)) fail(`页面或组件必须通过 public-api adapter 请求：${path.relative(root, file)}`)
  if (/\bwx\.request\s*\(/.test(source)) fail(`页面或组件不得直接调用 wx.request：${path.relative(root, file)}`)
}

if (!fs.existsSync(path.join(miniRoot, 'lib', 'fuse.js'))) fail('缺少本地 Fuse.js 搜索库')

const miniConfig = require(path.join(miniRoot, 'config.js'))
const developApiBaseUrl = miniConfig.resolveApiBaseUrl('develop')
const trialApiBaseUrl = miniConfig.resolveApiBaseUrl('trial')
const releaseApiBaseUrl = miniConfig.resolveApiBaseUrl('release')
const apiBaseUrls = [developApiBaseUrl, trialApiBaseUrl, releaseApiBaseUrl]
if (apiBaseUrls.some(url => !url.startsWith('https://'))) fail('开发版、体验版和正式版 API 必须使用 HTTPS')
if (new Set(apiBaseUrls).size !== 1) fail('开发版、体验版和正式版必须使用同一个生产 API')
if (/127\.0\.0\.1|localhost|\d+\.\d+\.\d+\.\d+/.test(apiBaseUrls.join(''))) {
  fail('所有小程序环境均不得使用 localhost 或服务器 IP')
}

const projectConfig = JSON.parse(fs.readFileSync(path.join(root, 'project.config.json'), 'utf8'))
if (projectConfig.setting?.urlCheck !== true) fail('微信开发者工具必须开启合法域名校验')

const trackedText = walk(root, true).filter(file => !/\.(png|jpg|jpeg|gif|ico)$/i.test(file) && !file.endsWith('runtime.json'))
const secretPatterns = [
  { name: '服务器明文密码', pattern: /pwd\s*[:=]\s*\S+/i },
  { name: '私钥', pattern: /BEGIN (?:RSA |OPENSSH )?PRIVATE KEY/ },
  { name: '微信密钥赋值', pattern: /WECHAT_SECRET\s*=\s*[^\s#][^\r\n]*/ }
]
for (const file of trackedText) {
  const source = fs.readFileSync(file, 'utf8')
  for (const check of secretPatterns) {
    if (check.pattern.test(source) && !file.endsWith('.env.example') && !file.endsWith('check-miniprogram.js')) fail(`${check.name}疑似写入：${path.relative(root, file)}`)
  }
}

if (failures.length) {
  console.error(failures.map(item => `- ${item}`).join('\n'))
  process.exit(1)
}
console.log(`NKUStudy 小程序静态检查通过：主包 ${app.pages.length} 个页面，${subPackages.length} 个分包共 ${subPages.length} 个页面，${tabPages.size} 个 Tab。`)
