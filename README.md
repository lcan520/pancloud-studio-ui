# PanCloud Studio UI

一套以 IntelliJ IDEA 紧凑桌面布局为基础的交互原型。左侧工具带和项目树用于导航，中间标签页承载当前任务，右侧面板显示详情或预览，底部状态栏保留常用信息。窄屏按可用空间收起侧栏，手机端使用底部导航与抽屉。

项目使用原生 HTML、CSS 和 JavaScript，无需安装依赖或构建。云资源、终端命令和 Agent 审批均为前端模拟，操作不会修改真实资源。

## 本地运行

在仓库根目录执行以下命令，然后在浏览器打开 [本地工作台](http://127.0.0.1:3000/)。

```bash
python3 -m http.server 3000 --bind 127.0.0.1
```

也可用其他静态服务器托管整个目录。建议所有页面共用一个 HTTP 源，以便共享本地偏好、同步标签页并加载内嵌预览。部分浏览器会限制 `file://` 直开或为不同文件分配独立存储。

## 页面入口

| 页面 | 主要功能 |
| --- | --- |
| [原型工作台](./index.html#workspace) | 从项目树或常用页面直达子页面，按名称搜索，切换网格和列表 |
| [设计规范](./index.html#design) | 查看实时色板、文字层级、间距、圆角和控件尺寸，复制单个色值或整套 CSS 变量 |
| [磐云控制台](./pancloud-console/index.html#overview) | [20 个视图](./pancloud-console/README.md)，包含资源总览、实时监控、实例对比、告警回放、成本分析、运维工具和账号管理 |
| [Claude Code Agent](./claude-code-agent/index.html#diff) | 会话、文件引用、命令审批、代码差异审阅、执行计划与 MCP 工具 |
| [偏好设置](./settings/index.html#appearance) | 8 个设置面板，可同时预览控制台和 Agent 的外观 |
| [移动体验台](./mobile/index.html) | 单屏预览、三屏对比与全屏画布，支持 375 × 812、390 × 844、430 × 932 |

## 试用交互流程

从首页展开「磐云控制台」下的「账号与团队」或「平台资源与治理」，也可以按 `Ctrl + K` 搜索子页面名称，按 `Enter` 打开首条结果。

- [告警回放](./pancloud-console/index.html#replay)　选中「温度越过阈值」并添加标记，再点「对比同池实例」。对比页左上角的告警编号可以回到这次回放。提交工单会带入当前读数和标记，打开工单可以回到提交时的采样点。
- [实例对比](./pancloud-console/index.html#compare)　在计算实例中勾选 2 至 4 台，比较负载、温度、延迟和月费。拖动曲线上的时间线，选择另一台作为基准，或导出当前采样的 JSON。
- [用户管理](./pancloud-console/index.html#users)　按部门、角色和状态筛选，勾选成员批量分配角色。打开[角色与权限](./pancloud-console/index.html#roles)，选择角色后点「查看成员」回到筛选后的列表。
- [个人中心](./pancloud-console/index.html#profile)　点击控制台右上角头像进入。修改显示名称、头像颜色、通知偏好，或在[账号安全](./pancloud-console/index.html#security)管理模拟登录设备和二步验证。
- [日志检索](./pancloud-console/index.html#logs)　选择时间范围和日志等级，点选时间柱，在右侧查看调用链。点「提交工单」可带入服务名、追踪 ID 和日志原文。
- [工单中心](./pancloud-console/index.html#tickets)　选择待审批工单，填写意见后通过或驳回。处理中的工单可添加备注、关闭和重新打开。打开[配额与审计](./pancloud-console/index.html#audit)并选择新事件，可以回到对应资源。
- [变更审阅](./claude-code-agent/index.html#diff)　在右侧点「提交变更」，点击文件名预览差异，勾选要提交的文件并填写说明。取消后保留草稿，确认后可以在「提交记录」展开每个文件。快捷键为 `Ctrl + Enter` 或 `⌘ + Enter`。

以上操作只修改内存里的示例数据。同一控制台标签页内各地域和环境共用账号资料，实例、告警、排查标记、工单和审计记录按地域和环境区分。邀请、角色与安全设置只用于演示。Agent 按会话区分草稿和提交历史。刷新页面后这些记录恢复到初始状态，外观偏好仍保留。

首页的「常用页面」可以自定义。点右侧「自定义」勾选目标，保存后在当前浏览器生效。可以随时恢复默认列表。列表来自左侧项目树，搜索结果仍覆盖所有页面。

## 复用工作台外观

首次访问默认使用 Islands Dark 和紧凑密度。已有用户沿用本地偏好。在「设计规范」中调整密度或主题，检查实际控件后即可复制 CSS 变量。

| 基准 | 紧凑桌面默认值 | 变量 |
| --- | --- | --- |
| 基准字号 | 13 px | `--base-font-size` |
| 顶栏高度 / 工具带宽度 | 40 / 40 px | `--titlebar-h`、`--stripe-w` |
| 控件高度 / 状态栏高度 | 28 / 25 px | `--control-h`、`--statusbar-h` |
| 面板内边距 / 面板间距 | 12 / 8 px | `--density-pad`、`--density-gap` |
| 表格行上下内边距 | 6 px | `--row-py` |

桌面顶栏用 `.tb-left` 放当前工作区和环境，`.tb-center` 放搜索，`.tb-right` 放操作。搜索框保持居中，两侧按各自可用宽度收起文字。紧凑模式下主要按钮的点击高度至少为 30 px。

新增页面时可沿用以下做法。

1. 在样式之前加载 [studio.js](./studio.js)，首屏即可恢复已保存的外观。`PanCloudStudio` 提供主题切换、分栏拖动、列表选择和命令搜索。`themeCSS()` 导出当前样式变量，`copyText(text, onCopied)` 在剪贴板受限时提供手动复制窗口。
2. 引入 [studio.css](./studio.css) 获取主题、排版与基础控件，再使用 [workbench.css](./workbench.css) 的顶栏、工具带和状态栏样式。页面专用规则限定在各自的容器内。首页示例见 [portal.css](./portal.css) 和 [portal.js](./portal.js)。
3. 用 `--bg-frame`、`--bg-island`、`--ink-1`、`--ink-2` 和 `--primary` 区分页面、面板、正文、辅助文字和主操作。间距按 4 px 递增，控件高度和行距跟随密度变量。
4. 让可伸缩的网格或弹性布局子项使用 `min-width: 0`，按容器可用宽度调整分栏。检查长标题、16 px 字号和手机触控区域。新增操作使用原生按钮或链接，并保留键盘焦点提示。
5. 在 [i18n.js](./i18n.js) 中补齐简体中文、英语和日语文案。用同源标签页检查语言、主题与布局同步。

## 快捷操作

| 范围 | 按键或手势 | 功能 |
| --- | --- | --- |
| 首页 | `?`、`1` 到 `4` | 查看快捷键，依次打开控制台、Agent、设置或移动体验台 |
| 首页、控制台、Agent、设置 | `Ctrl + K` 或 `⌘ + K` | 搜索当前工作台的原型、命令或设置，按 `Esc` 退出 |
| 首页、控制台、Agent | `Ctrl + ,` 或 `⌘ + ,` | 打开偏好设置 |
| 首页、控制台、Agent、设置 | `Alt + 1` | 展开或收起左侧导航 |
| 告警回放、实例对比 | 焦点在曲线上时按 `←` / `→`、`Home` / `End` | 前后移动一个采样点，或定位首尾采样 |
| 告警回放 | 标记输入框中按 `Ctrl + Enter` 或 `⌘ + Enter` | 给当前采样点添加标记 |
| 控制台、Agent | `Alt + T` | 切换终端 |
| Agent 输入框 | `@`、`/`、`Shift + Enter` | 引用文件、选择命令、插入换行 |
| 偏好设置 | `Ctrl + F`、`Alt + 2` | 搜索设置、切换右侧预览 |
| 分栏分隔线 | 拖动或聚焦后按 `←` / `→` | 调整宽度，`Home` / `End` 取最小或最大宽度，双击或按 `Enter` 复位 |

## 个性化

- 提供紧凑、标准、舒展三档密度，以及圆角、字号、等宽字体和减少动效选项。
- 首页应用插图响应鼠标悬停和键盘聚焦。标签切换、趋势图更新和添加排查标记时有短暂的过渡。系统开启「减少动态效果」或在[偏好设置](./settings/index.html#appearance)中启用「减弱过渡动效」后，界面跳过这些动画，手动播放告警时按采样点逐步显示。直接通过 `file://` 打开时首页使用静态插图。
- 五套深色主题为 Islands Dark、Claude Obsidian、Tokyo Night、Nord Frost、Catppuccin Mocha。三套浅色主题为 Islands Light、Warm Paper、Everforest Paper。
- [背景设置](./settings/index.html#background) 提供 [8 张风景壁纸](./wallpapers/)、8 套渐变和本地图片或 MP4 / WebM 视频。可调节透明度、磨砂模糊和遮罩，效果由 [background-fx.js](./background-fx.js) 实现。
- [节日特效](./settings/index.html#festival) 默认关闭。启用后可按日历匹配或手动预览 [10 种节日效果](./festival-fx.js)。

## 字体与插图

英文和数字使用 Inter，代码与命令默认使用 JetBrains Mono，中文沿用系统字体。项目包含 Fontsource 提供的拉丁字符可变字体，均采用 SIL Open Font License 1.1。发布时请保留 [Inter 许可](./assets/fonts/inter-OFL.txt) 和 [JetBrains Mono 许可](./assets/fonts/jetbrains-mono-OFL.txt)。首页的四幅器件图均为本地 SVG，位于 [assets](./assets/)。
