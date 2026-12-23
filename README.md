# PanCloud Studio UI Prototypes

JetBrains New UI (Islands) × Claude Code 风格桌面端 & 移动端交互原型套件（纯原生 HTML / CSS / JavaScript，零依赖，支持 `file://` 直接打开或静态托管部署）。

## 页面入口

| 模块 | 入口文件 | 说明 |
| :--- | :--- | :--- |
| **导航门户** | [`index.html`](./index.html) | 4 端原型统一入口页，自动同步当前主题 |
| **磐云云控制台** | [`pancloud-console/index.html`](./pancloud-console/index.html) | 桌面浮岛云控制台（12 视图、实时 SVG 遥测、告警中心、`panctl` 终端、移动端适配） |
| **Claude Code Agent** | [`claude-code-agent/index.html`](./claude-code-agent/index.html) | 桌面编程 Agent 工作台（推理链、Bash 审批门禁、代码 Diff 审阅、MCP 管理、移动端适配） |
| **偏好设置中心** | [`settings/index.html`](./settings/index.html) | 统一设置中心（8 套主题、16 套壁纸、磨砂透明/模糊调节、10 大节日特效、实时双端预览） |
| **Mobile Studio** | [`mobile/index.html`](./mobile/index.html) | 移动端体验工作室（钛金属 iPhone 真机壳单机沉浸、三屏同览对比墙、全屏画布与一键美学预设） |

## 核心特性

- **8 套跨端同步主题（5 暗 + 3 亮）**：Islands Dark、Claude Obsidian、Tokyo Night、Nord Frost、Catppuccin Mocha、Islands Light、Warm Paper、Everforest Paper。
- **动态背景与亚克力磨砂引擎（[`background-fx.js`](./background-fx.js)）**：
  - 8 套 AI 原画风景壁纸（[`wallpapers/`](./wallpapers)）+ 8 套轻量渐变预设 + 自定义本地图片 / MP4 & WebM 视频壁纸。
  - 60fps 场景化动态光影与镜头视差（极光、云海、萤火、流星、细雨、落叶等）。
  - 支持独立调节 **浮岛磨砂不透明度（0%–100%）**、**浮岛磨砂模糊度（0px–36px）**、**所有组件 UI 不透明度（0%–100%）**、壁纸高斯模糊与对比度遮罩。
- **中外 10 大节假日特效（[`festival-fx.js`](./festival-fx.js)）**：自动日历匹配或手动预览，包含粒子氛围与核心交互组件（如 Agent 输入框）节日流光挂件，可随时关闭。
- **三语言国际化（[`i18n.js`](./i18n.js)）**：简体中文（`zh-CN`）、English（`en-US`）、日本語（`ja-JP`）实时无刷新切换，跨页面持久化同步。
- **原生级响应式移动端适配**：三端页面在 `<= 768px` 下自动切换为精简玻璃顶栏、拇指区 5 键毛玻璃底栏与侧滑浮岛抽屉，兼容 375px / 390px / 430px 视口。

## 本地预览

直接用浏览器打开 [`index.html`](./index.html) 或任一子目录页面即可体验，也可启动任意静态服务器：

```bash
npx serve .
```
