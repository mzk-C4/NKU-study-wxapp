# NKUStudy 轻动效 · 2026-11-20

## 参考与取舍

- [Tencent TDesign 小程序 Transition 源码](https://github.com/Tencent/tdesign-miniprogram/blob/develop/packages/components/transition/transition.less)：参考 opacity 过渡的呈现方式。
- [微信官方示例 common-skyline.wxss](https://github.com/wechat-miniprogram/miniprogram-demo/blob/master/miniprogram/common/common-skyline.wxss)：参考 fadeIn/fadeOut 的原生样式做法。此项目仍沿用当前渲染器，不启用 Skyline。

以上是设计与实现思路参考；本轮 WXSS 独立编写，未复制第三方实现、素材或引入运行时依赖。没有新增图片、GIF、Lottie 或 npm 包。

## 可体验位置

| 位置 | 效果 | 时长 |
|---|---|---|
| 资料课程卡片 | 按下轻压与透明度反馈 | 140ms |
| 评价 Tab | 前 6 张卡片轻微上移淡入，间隔 25ms；后续条目即时显示 | 240ms，最晚 365ms 完成 |
| 写评价入口、点赞按钮、个人中心菜单 | 按下轻压 | 140ms |
| 课程评价“有帮助” | 服务端成功后图标短暂放大、微倾 | 200ms |
| 写评价星级 | 新选中的星星短暂放大、微倾 | 200ms |
| 指南首页 AI 卡片 | 轻微上移淡入；入口按压反馈 | 240ms / 140ms |
| 个人中心头卡、快捷入口 | 分层淡入 | 240ms，入口延后 50ms |
| 编辑昵称弹层 | 遮罩淡入、面板轻微上移 | 160ms / 200ms |

入场效果绑定节点创建，不新增 onShow 轮播、计时器或滚动监听；列表仅限前 6 项。动画只改变 transform/opacity，不动画尺寸、位置流布局、滤镜或阴影，不设置永久 will-change。现有点击事件、登录门禁、原生按钮尺寸和提交流程保持。

所有新增动效都有 prefers-reduced-motion 降级；支持该媒体查询的设备选择减少动态效果时取消位移和入场，仍保留透明度按压提示。已有加载 spinner 也增加静态降级。平台不支持该媒体查询时仍为短时轻动效，真机系统偏好识别待验收。

## 验证

- 完整 npm test：426/426，30 页面/5 Tab/1 分包静态检查通过。
- WXML：41 份，0 错误。源码主包预算 1961.4 KiB/2048 KiB，指南分包 102.1 KiB；非微信实际编译大小。
- 官方 CLI 打开项目成功；iPhone 5 模拟器确认评价页内容、搜索和写评价按钮正常显示。截图只验证静态布局，未录制帧率或宣称所有动效已通过性能验收。
- 待手机核对：课程卡片按压、评分选择、点赞成功、昵称弹层、深色、系统减少动态效果和大字体。不要向生产提交测试评价或修改资料。
- 未上传、发布、提交或推送。
