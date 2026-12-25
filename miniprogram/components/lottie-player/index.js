// 通用 Lottie 播放组件。引擎：lottie-miniprogram（源码与 MIT 许可证见 miniprogram/lib/lottie/）。
// 内置动画在 miniprogram/assets/lottie/*.js：手写的轻量 Lottie JSON，以 CommonJS 模块导出
// （小程序运行时 require 只解析 .js，不能直接 require .json），无表达式，适配小程序限制。
const lottie = require('../../lib/lottie/index')

// 必须写成字面量 require：小程序编译器靠静态扫描收集依赖，require(变量) 的模块不会被编进包。
const BUILT_INS = {
  loading: require('../../assets/lottie/loading'),
  success: require('../../assets/lottie/success'),
  empty: require('../../assets/lottie/empty'),
  sparkle: require('../../assets/lottie/sparkle')
}
const CANVAS_SELECTOR = '#lottie-player-canvas'
const MAX_NODE_ATTEMPTS = 10

Component({
  options: { styleIsolation: 'shared' },
  properties: {
    name: { type: String, value: '' }, // 内置动画名：loading / success / empty / sparkle
    animationData: { type: Object, value: null }, // 也可以直接传入 Lottie JSON 对象
    loop: { type: Boolean, value: true },
    autoplay: { type: Boolean, value: true },
    speed: { type: Number, value: 1 },
    size: { type: Number, value: 160 } // 正方形边长，单位 rpx
  },
  data: { canvasStyle: '', failed: false },
  lifetimes: {
    attached() {
      const info = typeof wx.getWindowInfo === 'function' ? wx.getWindowInfo() : wx.getSystemInfoSync()
      this._dpr = info.pixelRatio || 2
      this._px = Math.max(1, Math.round((this.data.size * (info.windowWidth || 375)) / 750))
      this._generation = 0
      this.setData({ canvasStyle: `width:${this._px}px;height:${this._px}px;` })
    },
    ready() {
      this._ready = true
      this.start()
    },
    detached() {
      this._ready = false
      this.dispose()
    }
  },
  observers: {
    'name, animationData, loop, autoplay': function () { if (this._ready) this.start() }
  },
  methods: {
    resolveData() {
      if (this.data.animationData && typeof this.data.animationData === 'object') return this.data.animationData
      return BUILT_INS[this.data.name] || null
    },

    start() {
      this.dispose()
      const generation = ++this._generation
      const animationData = this.resolveData()
      if (!animationData) {
        this.fail('缺少可用的动画数据')
        return
      }
      // attached 中的尺寸 setData 与 failed=false 都可能尚未提交到视图。
      // 等下一次渲染完成后，再在组件作用域内按静态 id 查询 type=2d canvas。
      const scheduleQuery = () => {
        wx.nextTick(() => this.initCanvas(generation, animationData, 0))
      }
      if (this.data.failed) this.setData({ failed: false }, scheduleQuery)
      else scheduleQuery()
    },

    initCanvas(generation, animationData, attempt) {
      if (!this._ready || generation !== this._generation) return
      this.createSelectorQuery().in(this).select(CANVAS_SELECTOR).fields({ node: true, size: true }).exec(res => {
        if (!this._ready || generation !== this._generation) return
        const info = res && res[0]
        if (!info || !info.node) {
          // 条件渲染/首次挂载时节点可能晚一拍出现；短暂重试，仍失败再走调用方降级。
          if (attempt + 1 < MAX_NODE_ATTEMPTS) {
            setTimeout(() => this.initCanvas(generation, animationData, attempt + 1), 50)
            return
          }
          this.fail('canvas 节点不可用')
          return
        }
        const canvas = info.node
        canvas.width = this._px * this._dpr
        canvas.height = this._px * this._dpr
        try {
          // lottie-miniprogram 的 setup 绑在全局单例上：多个组件并存时以最后一次 setup 的
          // canvas 驱动 rAF，其余实例靠库内的 setTimeout 兜底继续播放，因此不要并发依赖精确帧率。
          lottie.setup(canvas)
          this._ani = lottie.loadAnimation({
            loop: this.data.loop,
            autoplay: this.data.autoplay,
            animationData,
            rendererSettings: { context: canvas.getContext('2d'), progressiveLoad: true }
          })
          if (this.data.speed !== 1) this._ani.setSpeed(this.data.speed)
          this._onComplete = () => this.triggerEvent('complete')
          this._ani.addEventListener('complete', this._onComplete)
        } catch (error) {
          this._ani = null
          this.fail((error && error.message) || 'lottie 初始化失败', error)
        }
      })
    },

    fail(message, error) {
      if (this.data.failed !== true) this.setData({ failed: true })
      console.error(`[lottie-player] ${message}`, this.data.name, error ? (error.stack || error.message || error) : '')
      this.triggerEvent('error', { message })
    },

    play() { if (this._ani) this._ani.play() },
    stop() { if (this._ani) this._ani.stop() },

    dispose() {
      this._generation = (this._generation || 0) + 1
      if (this._ani) {
        try { this._ani.destroy() } catch (_) { /* 页面退出时忽略销毁异常 */ }
        this._ani = null
      }
    }
  }
})
