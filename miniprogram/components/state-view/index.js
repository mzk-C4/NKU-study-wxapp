// state-view 直接持有 canvas。lottie-miniprogram 的 type=2d 节点查询放在二级嵌套
// 自定义组件里会拿不到节点（开发者工具实测），因此这里不再嵌套 lottie-player。
const lottie = require('../../lib/lottie/index')
const ANIMATIONS = {
  loading: require('../../assets/lottie/loading'),
  empty: require('../../assets/lottie/empty')
}
const MAX_NODE_ATTEMPTS = 10

Component({
  options: { styleIsolation: 'shared' },
  properties: {
    loading: Boolean,
    skeleton: Boolean,
    error: String,
    empty: Boolean,
    emptyText: { type: String, value: '暂时没有内容' }
  },
  data: {
    loadingCanvasStyle: '',
    emptyCanvasStyle: '',
    // Lottie 初始化失败（基础库过旧等）时回退到原有 CSS spinner / 纯文本空状态。
    lottieFailed: false
  },
  lifetimes: {
    attached() {
      const info = typeof wx.getWindowInfo === 'function' ? wx.getWindowInfo() : wx.getSystemInfoSync()
      this._dpr = info.pixelRatio || 2
      const width = info.windowWidth || 375
      this._sizes = { loading: Math.round(96 * width / 750), empty: Math.round(200 * width / 750) }
      this._generation = 0
      this.setData({
        loadingCanvasStyle: `width:${this._sizes.loading}px;height:${this._sizes.loading}px;`,
        emptyCanvasStyle: `width:${this._sizes.empty}px;height:${this._sizes.empty}px;`
      })
    },
    ready() {
      this._ready = true
      this.syncAnimation()
    },
    detached() {
      this._ready = false
      this.disposeAnimation()
    }
  },
  observers: {
    'loading, skeleton, error, empty': function () { this.syncAnimation() }
  },
  methods: {
    retry() { this.triggerEvent('retry') },

    syncAnimation() {
      if (!this._ready || this.data.lottieFailed) return
      let name = ''
      if (this.data.loading && !this.data.skeleton) name = 'loading'
      else if (!this.data.loading && !this.data.error && this.data.empty) name = 'empty'
      if (!name) {
        this._activeName = ''
        this.disposeAnimation()
        return
      }
      if (this._activeName === name && this._ani) return
      this.startAnimation(name)
    },

    startAnimation(name) {
      this._activeName = name
      this.disposeAnimation()
      const generation = ++this._generation
      wx.nextTick(() => this.initCanvas(name, generation, 0))
    },

    initCanvas(name, generation, attempt) {
      if (!this._ready || generation !== this._generation || this._activeName !== name) return
      this.createSelectorQuery().select(`#state-${name}-canvas`).fields({ node: true, size: true }).exec(res => {
        if (!this._ready || generation !== this._generation || this._activeName !== name) return
        const info = res && res[0]
        if (!info || !info.node) {
          if (attempt + 1 < MAX_NODE_ATTEMPTS) {
            setTimeout(() => this.initCanvas(name, generation, attempt + 1), 50)
            return
          }
          this.lottieError('canvas 节点不可用')
          return
        }
        const canvas = info.node
        const px = Math.max(1, this._sizes[name])
        canvas.width = px * this._dpr
        canvas.height = px * this._dpr
        try {
          lottie.setup(canvas)
          this._ani = lottie.loadAnimation({
            loop: true,
            autoplay: true,
            animationData: ANIMATIONS[name],
            rendererSettings: { context: canvas.getContext('2d'), progressiveLoad: true }
          })
        } catch (error) {
          this._ani = null
          this.lottieError((error && error.message) || 'lottie 初始化失败', error)
        }
      })
    },

    lottieError(message, error) {
      this.setData({ lottieFailed: true })
      console.error(`[state-view] ${message}`, error ? (error.stack || error.message || error) : '')
    },

    disposeAnimation() {
      this._generation = (this._generation || 0) + 1
      if (this._ani) {
        try { this._ani.destroy() } catch (_) { /* 页面退出时忽略销毁异常 */ }
        this._ani = null
      }
    }
  }
})
