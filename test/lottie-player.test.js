const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const read = file => fs.readFileSync(path.join(__dirname, '../miniprogram', file), 'utf8')

test('lottie-player component wraps the vendored lottie-miniprogram engine', () => {
  const script = read('components/lottie-player/index.js')
  assert.match(script, /require\('\.\.\/\.\.\/lib\/lottie\/index'\)/)
  for (const name of ['loading', 'success', 'empty', 'sparkle']) {
    assert.ok(script.includes(`${name}: require('../../assets/lottie/${name}')`), `built-in animation ${name} must be a literal require (static dependency scan)`)
  }
  assert.match(script, /lottie\.setup\(canvas\)/)
  assert.match(script, /rendererSettings:\s*\{\s*context:/)
  assert.match(read('components/lottie-player/index.wxml'), /<canvas[^>]*type="2d"/)
  const meta = JSON.parse(read('components/lottie-player/index.json'))
  assert.equal(meta.component, true)
  // 引擎来源可追溯：vendored 文件与 MIT 许可证必须同时存在。
  assert.ok(fs.statSync(path.join(__dirname, '../miniprogram/lib/lottie/index.js')).size > 100000)
  assert.match(read('lib/lottie/LOTTIE_LICENSE'), /MIT/)
})

test('built-in lottie assets are small valid lottie modules without expressions', () => {
  for (const name of ['loading', 'success', 'empty', 'sparkle']) {
    // 小程序运行时 require 只解析 .js，所以动画数据以 CommonJS 模块存放。
    const file = path.join(__dirname, '../miniprogram/assets/lottie', `${name}.js`)
    assert.ok(fs.statSync(file).size < 20 * 1024, `${name}.js should stay small`)
    const data = require(file)
    assert.equal(typeof data.v, 'string')
    assert.ok(data.fr > 0 && data.w > 0 && data.h > 0)
    assert.ok(Array.isArray(data.layers) && data.layers.length > 0)
    assert.ok(data.op > data.ip, `${name}: out-point must follow in-point`)
    assert.doesNotMatch(JSON.stringify(data), /"x"\s*:\s*"/, `${name}: expressions are unsupported in miniprogram`)
  }
})

test('lottie-player is registered locally and state-view owns canvases with fallbacks', () => {
  const app = JSON.parse(read('app.json'))
  assert.equal(app.usingComponents['lottie-player'], undefined)
  for (const page of ['course-overview', 'profile']) {
    const meta = JSON.parse(read(`pages/${page}/index.json`))
    assert.equal(meta.usingComponents['lottie-player'], '../../components/lottie-player/index')
  }

  // 二级嵌套组件中的 type=2d 节点查询在开发者工具里拿不到节点；
  // state-view 必须自己持有 canvas，不再嵌套 lottie-player。
  const stateMeta = JSON.parse(read('components/state-view/index.json'))
  assert.equal(stateMeta.usingComponents, undefined)
  const stateScript = read('components/state-view/index.js')
  assert.match(stateScript, /require\('\.\.\/\.\.\/lib\/lottie\/index'\)/)
  assert.match(stateScript, /loading:\s*require\('\.\.\/\.\.\/assets\/lottie\/loading'\)/)
  assert.match(stateScript, /empty:\s*require\('\.\.\/\.\.\/assets\/lottie\/empty'\)/)
  const stateMarkup = read('components/state-view/index.wxml')
  assert.match(stateMarkup, /<canvas[^>]*id="state-loading-canvas"[^>]*type="2d"/)
  assert.match(stateMarkup, /<canvas[^>]*id="state-empty-canvas"[^>]*type="2d"/)
  // 既有降级必须保留：骨架屏与 CSS spinner 仍然是 Lottie 失败时的退路。
  assert.match(stateMarkup, /class="spinner"/)
  assert.match(stateMarkup, /class="skeleton"/)
  assert.match(stateScript, /lottieFailed/)
})

test('favorite success burst only follows a successful favorite action', () => {
  const script = read('pages/course-overview/index.js')
  assert.match(script, /favoriteBurst:\s*false/)
  assert.match(script, /setData\(\{\s*favorite:\s*nextFavorite,\s*favoriteBurst:\s*nextFavorite\s*\}\)/)
  assert.match(script, /favoriteBurstDone\(\)/)
  assert.match(script, /favoriteBurstError\(\)/)
  assert.match(script, /Math\.max\(0, 900 - elapsed\)/)
  const markup = read('pages/course-overview/index.wxml')
  assert.match(markup, /<lottie-player[^>]*class="favorite-burst"[^>]*name="success"[^>]*loop="\{\{false\}\}"/)
  assert.match(markup, /<lottie-player wx:else class="favorite-burst"/)
  assert.match(markup, /bindcomplete="favoriteBurstDone"/)
  assert.match(markup, /binderror="favoriteBurstError"/)
  const styles = read('pages/course-overview/index.wxss')
  assert.match(styles, /\.favorite-burst\s*\{[^}]*pointer-events:\s*none/)
  assert.doesNotMatch(styles, /\.favorite-burst\s*\{[^}]*position:\s*absolute/)
})

test('course cards and profile keep motion subtle and respect reduced motion', () => {
  const cardStyles = read('components/course-card/index.wxss')
  assert.match(cardStyles, /animation:\s*nk-content-in\s+240ms/)
  assert.match(cardStyles, /prefers-reduced-motion:\s*reduce\)[^{]*\{[^}]*\.course\s*\{[^}]*animation:\s*none/)
  const profileMarkup = read('pages/profile/index.wxml')
  assert.match(profileMarkup, /<lottie-player[^>]*class="profile-sparkle"[^>]*name="sparkle"/)
  assert.match(read('pages/profile/index.js'), /sparkleError/)
})
