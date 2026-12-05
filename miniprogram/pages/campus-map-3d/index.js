const { registerPage: registerThemedPage } = require('../../utils/theme')
const { legacyPage } = require('../../utils/subpackage-redirect')

// 2D / 3D 校园地图页已拆到分包，这里只为旧的分享卡片和收藏路径转发；正常入口直接打开分包页面。
registerThemedPage(legacyPage('/packages/campus-map/pages/campus-map-3d/index'))
