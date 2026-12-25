// 图片只作插画背景；可读文字由 WXML 渲染，便于无障碍阅读与后续修改。
const HOME_SLIDES = [
  { id: 'resources', image: '/assets/home/resources.jpg', kicker: '同学共建 · 课程资料', title: '资料随手查', description: '按课程查找学习资料', action: '进入资料库', url: '/pages/courses/index' },
  { id: 'reviews', image: '/assets/home/reviews.jpg', kicker: '选课之前 · 多一份参考', title: '听听同学怎么说', description: '查看课程与教师评价', action: '查看评价', url: '/pages/reviews-tab/index' },
  { id: 'guides', image: '/assets/home/guides.jpg', kicker: '学习生活 · 找到方向', title: '下一步，有指南', description: '查流程、读经验、找原文', action: '浏览指南', url: '/pages/guides/index' },
  { id: 'hinku', image: '/assets/home/hinku-banner.jpg', kicker: 'NKUStudy × HiNKU · 合作上线', title: '校园日常，一站查询', description: '课表 · 班车 · 校园卡余额 · 电费', action: '前往 HiNKU', kind: 'miniProgram' },
  { id: 'community', image: '/assets/support/community-haitang-purple-banner.jpg', kicker: '海棠寄情 · 同学共建', title: '一朵花，一枚币', description: '下载与评价，汇成社区支持', action: '了解花币规则', kind: 'community' },
  { id: 'user', image: '/assets/home/resources.jpg', qrImage: '/assets/home/user-group.png', kicker: '同学交流 · 一起改进', title: '加入用户交流群', description: '飞书用户交流群 · 仅限组织内部成员', action: '查看入群二维码', url: '/pages/user-group/index', kind: 'page' }
]

module.exports = { HOME_SLIDES }
