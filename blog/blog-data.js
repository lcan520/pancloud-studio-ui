/* ============================================================================
   PanCloud Studio · Personal Blog (墨屿志) Shared Catalog & Markdown Utilities
   Shared between Workbench Author Studio (blog/index.html) and Public Visitor Site (blog/visitor.html)
   ============================================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'pancloud-blog-state-v1';
  var GUESTBOOK_KEY = 'pancloud-blog-guestbook-v1';

  var CATEGORIES = [
    { id: 'all',    name: '全部文章',     tone: '' },
    { id: 'design', name: '界面与设计系统', tone: 'cyan' },
    { id: 'arch',   name: '架构与分布式',   tone: 'orange' },
    { id: 'ai',     name: 'AI 工程实践',   tone: 'purple' },
    { id: 'notes',  name: '工具与随笔',     tone: 'green' }
  ];
  var CAT_MAP = {};
  CATEGORIES.forEach(function (c) { CAT_MAP[c.id] = c; });

  var SERIES = [
    {
      id: 'design-system',
      title: '构建桌面级 Web 设计系统',
      desc: '拆解 Islands 浮岛层次、8 套语义令牌、亚克力磨砂模糊曲线与 60fps 动效克制美学。',
      badge: '3 篇已完结',
      tone: 'cyan',
      postIds: ['islands-design-system', 'acrylic-frost-blur', 'scenic-canvas-60fps']
    },
    {
      id: 'ai-infra',
      title: 'GPU 集群与 AI 基础设施实战',
      desc: '从多可用区算力热迁移防抖到 AI 编码代理权限门禁，沉淀生产级可观测与安全架构。',
      badge: '连载中 · 2 篇',
      tone: 'orange',
      postIds: ['gpu-hysteresis-scheduler', 'agent-permission-ux']
    },
    {
      id: 'craft-tools',
      title: '独立开发者工具箱',
      desc: '零框架依赖的三语言国际化引擎、信息密度排版标尺与本地离线优先工作流复盘。',
      badge: '2 篇精选',
      tone: 'green',
      postIds: ['offline-i18n-engine', 'compact-workbench-craft']
    }
  ];

  var DEFAULT_POSTS = [
    {
      id: 'islands-design-system',
      featured: true,
      title: '从 JetBrains Islands 到 Web 桌面工作台：构建 8 套主题的设计令牌体系',
      excerpt: '为什么绝大多数暗色界面看起来「脏而发灰」？本文复盘我们如何用四层表面阶梯、语义状态色与零硬编码令牌，让 8 套明暗主题在 5 个页面间毫秒级无缝切换。',
      category: 'design',
      seriesId: 'design-system',
      date: '2026-12-26',
      readMin: 12,
      words: 3680,
      likes: 148,
      cover: '../wallpapers/floating-isles.jpg',
      coverCaption: 'Floating Isles · PanCloud Studio 浮岛层次灵感图',
      tags: ['Islands UI', '设计令牌', 'CSS'],
      toc: [
        { id: 'sec-surfaces', level: 2, text: '一、四层表面阶梯：告别一锅炖的深灰色' },
        { id: 'sec-elevation', level: 2, text: '二、用边框与微高光替代厚重阴影' },
        { id: 'sec-tokens', level: 2, text: '三、8 套主题共享同一套语义契约' },
        { id: 'sec-summary', level: 2, text: '四、落地清单与性能收益' }
      ],
      bodyHtml:
        '<h2 id="sec-surfaces">一、四层表面阶梯：告别一锅炖的深灰色</h2>' +
        '<p>在桌面级生产力工具中，界面需要同时容纳导航树、主工作区、检查器与状态栏。如果所有容器都依赖纯阴影来区分前后景，在深色模式下会迅速变成模糊的一团。<strong>Islands 浮岛模型</strong> 的核心非常简单：明确区分画布底色 <code>--bg-frame</code>、主浮岛 <code>--bg-island</code>、凹陷输入槽 <code>--bg-well</code> 与悬停抬升层 <code>--bg-elev</code>。</p>' +
        '<blockquote>好的暗色主题不是把白色反相成纯黑，而是用 4%–8% 的明度差与 1px 柔和描边，在视网膜上雕刻出安静的物理层次。</blockquote>' +
        '<h2 id="sec-elevation">二、用边框与微高光替代厚重阴影</h2>' +
        '<p>我们对 5 套深色与 3 套浅色主题进行了对比测试，发现将桌面侧栏融回画布框架、仅让核心内容浮岛抬起，能够显著降低长时间阅读时的视觉噪声：</p>' +
        '<div class="prose-table-wrap"><table class="prose-table"><thead><tr><th>表面角色</th><th>CSS 令牌</th><th>Islands Dark</th><th>Warm Paper</th></tr></thead><tbody>' +
        '<tr><td>外框底色</td><td><code>--bg-frame</code></td><td><code>#24262B</code></td><td><code>#EAE5DC</code></td></tr>' +
        '<tr><td>主内容浮岛</td><td><code>--bg-island</code></td><td><code>#1F2126</code></td><td><code>#FDFCF9</code></td></tr>' +
        '<tr><td>凹陷代码/输入槽</td><td><code>--bg-well</code></td><td><code>#191B1F</code></td><td><code>#EFECE4</code></td></tr>' +
        '<tr><td>品牌主强调</td><td><code>--primary</code></td><td><code>#336CE3</code></td><td><code>#B95736</code></td></tr>' +
        '</tbody></table></div>' +
        '<h2 id="sec-tokens">三、8 套主题共享同一套语义契约</h2>' +
        '<p>组件样式绝不直接写死色值，全部消费语义变量。结合 <code>color-mix(in srgb, ...)</code>，连毛玻璃浮岛透明度与选中态柔和底色都能自动适配任意主题：</p>' +
        '<div class="code-block"><div class="code-head"><span>tokens.css</span><button class="code-copy-btn" type="button" data-copy-code>复制代码</button></div><pre><code><span class="syn-com">/* 任意主题均可无痛叠加亚克力磨砂层次 */</span>\n' +
        '<span class="syn-kw">html</span>[data-bg-active=<span class="syn-str">"on"</span>] <span class="syn-fn">.island</span> {\n' +
        '  background: <span class="syn-fn">color-mix</span>(in srgb, <span class="syn-fn">var</span>(--bg-island) <span class="syn-fn">var</span>(--bg-glass-pct, <span class="syn-num">86%</span>), transparent);\n' +
        '  backdrop-filter: <span class="syn-fn">blur</span>(<span class="syn-fn">var</span>(--bg-frost-island, <span class="syn-num">16px</span>)) <span class="syn-fn">saturate</span>(<span class="syn-fn">var</span>(--bg-frost-sat, <span class="syn-num">132%</span>));\n' +
        '}</code></pre></div>' +
        '<div class="callout"><strong>DESIGN TIP · 首屏零闪烁</strong><span>在 &lt;head&gt; 中以同步小脚本读取 localStorage 写入 data-theme 与 data-scheme，确保切换或刷新页面时绝对不会出现暗/亮色闪屏。</span></div>' +
        '<h2 id="sec-summary">四、落地清单与性能收益</h2>' +
        '<ul><li>全部 8 套主题统一收敛在单一 <code>studio.css</code> 中，新增第 9 套主题只需 35 行变量声明。</li><li>主题切换无需重排 DOM，仅更新根属性即可在 1 帧内完成全部 SVG、图表与代码高亮色切换。</li><li>内置 <code>prefers-reduced-motion</code> 与桌面密度标尺（紧凑 / 标准 / 舒展），兼顾专业效率与可读性。</li></ul>',
      comments: [
        { author: '陈默', time: '2026-12-27 09:42', text: '四层表面阶梯总结得太精准了，我们把凹陷槽从和卡片同色改成深一档的 --bg-well 后，整个仪表盘立刻立体起来。' },
        { author: 'Sora', time: '2026-12-27 16:15', text: 'Warm Paper 配合高行高看长文章真的非常护眼，赞一个！' }
      ]
    },
    {
      id: 'gpu-hysteresis-scheduler',
      featured: false,
      title: 'GPU 训练集群热迁移防抖实践：180 秒冷却窗口如何消除 91% 水位抖动',
      excerpt: '在大规模多可用区 GPU 算力池中，单次瞬时峰值极易触发雪崩式乒乓迁移。分享我们如何用迟滞防抖守卫与预留节点热迁移，将抖动降为零。',
      category: 'arch',
      seriesId: 'ai-infra',
      date: '2026-12-19',
      readMin: 10,
      words: 2940,
      likes: 112,
      cover: '../wallpapers/aurora-fjord.jpg',
      coverCaption: 'Aurora Fjord · 极光与热力波形的视觉呼应',
      tags: ['GPU 调度', '分布式', 'TypeScript'],
      toc: [
        { id: 'sec-pingpong', level: 2, text: '一、凌晨三点的乒乓迁移事故' },
        { id: 'sec-guard', level: 2, text: '二、180s 迟滞守卫与单调时钟实现' },
        { id: 'sec-result', level: 2, text: '三、上线 14 天可观测指标对比' }
      ],
      bodyHtml:
        '<h2 id="sec-pingpong">一、凌晨三点的乒乓迁移事故</h2>' +
        '<p>华东一区 <code>GN8</code> 训练池在批处理与在线推理混部高峰时，水位常在 88%–92% 间短时震荡。旧版均衡器只要检测到任意可用区超过 85% 就立即迁移 4 个抢占式 Pod，结果 30 秒后目标区短暂尖峰又把任务迁回，造成显存冷启动抖动。</p>' +
        '<h2 id="sec-guard">二、180s 迟滞守卫与单调时钟实现</h2>' +
        '<p>核心改造只有两条原则：<strong>连续两个采样窗确认高水位</strong> + <strong>每个算力池绑定 180 秒冷却锁</strong>，并采用单调时钟避免 NTP 校时回拨影响：</p>' +
        '<div class="code-block"><div class="code-head"><span>src/scheduler/rebalancer.ts</span><button class="code-copy-btn" type="button" data-copy-code>复制代码</button></div><pre><code><span class="syn-kw">export function</span> <span class="syn-fn">evaluateRebalance</span>(pool: PoolState, nowMs: <span class="syn-kw">number</span>) {\n' +
        '  <span class="syn-kw">const</span> elapsedSec = (nowMs - pool.lastMigratedAt) / <span class="syn-num">1000</span>;\n' +
        '  <span class="syn-com">// 180s hysteresis guard prevents ping-pong oscillation</span>\n' +
        '  <span class="syn-kw">if</span> (elapsedSec &lt; <span class="syn-num">180</span>) <span class="syn-kw">return</span> { action: <span class="syn-str">"hold"</span>, reason: <span class="syn-str">"cooldown"</span> };\n' +
        '  <span class="syn-kw">if</span> (pool.p95Util &gt;= <span class="syn-num">0.85</span> &amp;&amp; pool.sustainedTicks &gt;= <span class="syn-num">2</span>) {\n' +
        '    <span class="syn-kw">return</span> { action: <span class="syn-str">"migrate"</span>, targetZone: <span class="syn-str">"AZ-C"</span>, batch: <span class="syn-num">4</span> };\n' +
        '  }\n' +
        '  <span class="syn-kw">return</span> { action: <span class="syn-str">"noop"</span> };\n' +
        '}</code></pre></div>' +
        '<h2 id="sec-result">三、上线 14 天可观测指标对比</h2>' +
        '<ul><li>无效跨区热迁移次数从日均 <strong>37 次降至 0 次</strong>。</li><li>GN8 训练池高峰 P95 水位平稳控制在 <strong>78.2%</strong>，单卡温控降频告警彻底消失。</li></ul>',
      comments: [
        { author: '周远', time: '2026-12-20 11:08', text: '把 NTP 时钟回拨的坑提前用单调时钟规避掉，非常扎实！' }
      ]
    },
    {
      id: 'acrylic-frost-blur',
      featured: false,
      title: 'Web 亚克力磨砂玻璃的层次工学：0px 清透到 36px 缎面雾化调优',
      excerpt: '单纯加一行 backdrop-filter: blur(16px) 往往会导致正文对比度崩塌。拆解分级模糊曲线、饱和度补偿与 0%–100% 不透明度解耦方案。',
      category: 'design',
      seriesId: 'design-system',
      date: '2026-12-12',
      readMin: 8,
      words: 2210,
      likes: 96,
      cover: '../wallpapers/crystal-glacier.jpg',
      coverCaption: 'Crystal Glacier · 冰晶折射与多级磨砂试验',
      tags: ['磨砂玻璃', 'CSS', '设计令牌'],
      toc: [
        { id: 'sec-decouple', level: 2, text: '一、壁纸模糊与浮岛磨砂必须彻底解耦' },
        { id: 'sec-curve', level: 2, text: '二、四层递进模糊比例公式' },
        { id: 'sec-zero', level: 2, text: '三、0px 清透玻璃的饱和度归位细节' }
      ],
      bodyHtml:
        '<h2 id="sec-decouple">一、壁纸模糊与浮岛磨砂必须彻底解耦</h2>' +
        '<p>用户希望在浮岛缝隙间依然能看到锐利的山脊与星光，同时让文字下方的玻璃足够柔滑易读。因此壁纸层的 <code>filter: blur()</code> 与浮岛容器的 <code>backdrop-filter: blur()</code> 必须拆成两个独立参数。</p>' +
        '<h2 id="sec-curve">二、四层递进模糊比例公式</h2>' +
        '<p>以浮岛基准值 <code>gb</code>（0px–36px）为锚点，按视觉层级自动派生四组变量：侧边条取 <code>0.55 × gb</code>，主浮岛取 <code>gb</code>，顶栏取 <code>min(40, gb + 2)</code>，而悬浮弹窗与 Toast 取 <code>min(42, gb + 6)</code>，让弹窗天然具备更高景深。</p>' +
        '<h2 id="sec-zero">三、0px 清透玻璃的饱和度归位细节</h2>' +
        '<p>当滑块拉至 <code>0px</code> 时，必须把 <code>saturate()</code> 同步回落至 <code>100%</code>，否则清透玻璃区域会比缝隙色彩过饱和一圈，破坏建筑玻璃般的通透感。</p>',
      comments: []
    },
    {
      id: 'agent-permission-ux',
      featured: false,
      title: '给 AI 编程助手设计「最小惊奇」权限门禁与 Diff 审阅流',
      excerpt: '全自动执行让人不安，步步确认又拖垮效率。如何通过分级权限模式、隔离 Worktree 与行级 Diff 审阅，把控制感还给工程师。',
      category: 'ai',
      seriesId: 'ai-infra',
      date: '2026-12-04',
      readMin: 9,
      words: 2650,
      likes: 89,
      cover: '../wallpapers/biolum-forest.jpg',
      coverCaption: 'Bioluminescent Forest · 智能体工具链协同隐喻',
      tags: ['Agent', '人机交互', 'Diff'],
      toc: [
        { id: 'sec-modes', level: 2, text: '一、三种权限档位的心理边界' },
        { id: 'sec-gate', level: 2, text: '二、Bash 审批卡的信息层级' }
      ],
      bodyHtml:
        '<h2 id="sec-modes">一、三种权限档位的心理边界</h2>' +
        '<p>我们把智能体执行权限收敛为三档：<code>Plan Mode</code>（严格只读分析）、<code>Ask on Bash</code>（写代码自动放行，涉及 Shell 与生产命令必审）、<code>Auto-Accept Edits</code>（受控沙盒内连续迭代）。</p>' +
        '<h2 id="sec-gate">二、Bash 审批卡的信息层级</h2>' +
        '<p>审批卡片必须在 2 秒内回答工程师的三个问题：<strong>要跑什么命令</strong>（等宽代码块 + 一键复制）、<strong>影响面是什么</strong>（风险提示行）、<strong>能否一键拒绝或本次放行</strong>（移动端将主操作按钮全宽置底，降低误触率）。</p>',
      comments: []
    },
    {
      id: 'offline-i18n-engine',
      featured: false,
      title: '零框架依赖的三语言国际化引擎：MutationObserver 实时翻译实践',
      excerpt: '在纯静态 HTML 原型中如何优雅支持中/英/日实时切换且往返零损？复盘词典映射、动态正则模板与属性过滤器的工程细节。',
      category: 'notes',
      seriesId: 'craft-tools',
      date: '2026-11-24',
      readMin: 7,
      words: 1980,
      likes: 74,
      cover: '../wallpapers/misty-bamboo.jpg',
      coverCaption: 'Misty Bamboo · 轻量无依赖引擎哲学',
      tags: ['i18n', 'JavaScript', '无框架'],
      toc: [
        { id: 'sec-source', level: 2, text: '一、把原始中文文本缓存为真值源' },
        { id: 'sec-observer', level: 2, text: '二、微任务合批与零死循环防护' }
      ],
      bodyHtml:
        '<h2 id="sec-source">一、把原始中文文本缓存为真值源</h2>' +
        '<p>首次遍历文本节点时用 <code>WeakMap</code> 记录原始中文字符串。无论用户在 <code>zh-CN → en-US → ja-JP → zh-CN</code> 之间反复切换多少次，始终以原始文本为键进行查表，杜绝二次翻译导致的语义漂移。</p>' +
        '<h2 id="sec-observer">二、微任务合批与零死循环防护</h2>' +
        '<p>配合 <code>MutationObserver</code> 监听异步渲染的新卡片，通过 <code>isApplying</code> 标志位屏蔽自身写回触发的重入，并将同帧新增节点合并在一次 <code>setTimeout(0)</code> 中统一翻译，实测单次全页切换耗时低于 6ms。</p>',
      comments: []
    },
    {
      id: 'scenic-canvas-60fps',
      featured: false,
      title: '用原生 Canvas 2D 为静态壁纸注入 60fps 呼吸感与鼠标视差',
      excerpt: '无需重型 WebGL 库，仅 180 行 Canvas 2D 代码如何让极光波带、荧光萤火、流星倒影与微雨竹叶低功耗自然流动。',
      category: 'design',
      seriesId: 'design-system',
      date: '2026-11-15',
      readMin: 9,
      words: 2430,
      likes: 83,
      cover: '../wallpapers/starlight-tide.jpg',
      coverCaption: 'Starlight Tide · 星海流星与潮汐倒影动效',
      tags: ['Canvas', '动效工程', '性能优化'],
      toc: [
        { id: 'sec-dpr', level: 2, text: '一、把 DPR 封顶在 1.5 的功耗红利' },
        { id: 'sec-hidden', level: 2, text: '二、后台零耗电与减弱动效尊重' }
      ],
      bodyHtml:
        '<h2 id="sec-dpr">一、把 DPR 封顶在 1.5 的功耗红利</h2>' +
        '<p>背景光影与粒子大多带有径向渐变柔边，将离屏画布分辨率限制在 <code>Math.min(devicePixelRatio, 1.5)</code> 即可在 4K 屏上节省超过 55% 的像素填充带宽，肉眼几乎零损失。</p>' +
        '<h2 id="sec-hidden">二、后台零耗电与减弱动效尊重</h2>' +
        '<p>当 <code>document.hidden</code> 为真时直接跳过绘制，当系统开启 <code>prefers-reduced-motion: reduce</code> 时彻底停止 <code>requestAnimationFrame</code> 循环，让精致动效绝不以风扇狂转为代价。</p>',
      comments: []
    },
    {
      id: 'compact-workbench-craft',
      featured: false,
      title: '高信息密度桌面应用的视觉呼吸感：字号、行高与间距标尺复盘',
      excerpt: '为什么 13px 正文配合 CSS Container Queries 能在 1440px 宽屏与 390px 手机之间保持同样优雅的秩序感？',
      category: 'notes',
      seriesId: 'craft-tools',
      date: '2026-11-02',
      readMin: 6,
      words: 1620,
      likes: 65,
      cover: '../wallpapers/autumn-valley.jpg',
      coverCaption: 'Autumn Valley · 暖金枫谷与克制留白',
      tags: ['排版', 'CSS', '响应式'],
      toc: [
        { id: 'sec-cq', level: 2, text: '一、用容器查询替代脆弱的全局断点' },
        { id: 'sec-rhythm', level: 2, text: '二、阅读视图与工具视图的双重标尺' }
      ],
      bodyHtml:
        '<h2 id="sec-cq">一、用容器查询替代脆弱的全局断点</h2>' +
        '<p>顶栏左右工具组一旦切换为英文或日文，文字宽度会瞬间扩张 25%。通过 <code>container: bar-end / inline-size</code> 逐级折叠次要文字标签，可以彻底告别顶栏折行与横向溢出。</p>' +
        '<h2 id="sec-rhythm">二、阅读视图与工具视图的双重标尺</h2>' +
        '<p>工具栏保持紧凑的 <code>12–13px</code> 提升效率，而进入博客正文区则平滑放宽至 <code>15px / 1.82</code> 行高与 <code>72ch</code> 最佳行宽，做到「操作高效、阅读舒展」。</p>',
      comments: []
    }
  ];

  var TECH_NOTES = [
    {
      date: '2026-12-27',
      tag: 'CSS',
      title: '用 :has() 实现移动端设置行智能双行折行',
      body: '纯开关行保持左右单行对齐，而包含滑块、分段器或下拉框的设置行用 .setting-row:has(.seg, .slider-kit) 自动折到缩进第二行并拉伸为全宽触控条，无需任何 JS 类名判断。',
      code: '.setting-row:has(.seg, .slider-kit) .sr-ctrl {\n  flex: 1 0 100%;\n  padding-left: 38px;\n}'
    },
    {
      date: '2026-12-22',
      tag: 'HTML',
      title: '原生 <dialog> 的 showModal() 焦点隔离技巧',
      body: '使用原生 dialog.showModal() 替代手写 div 遮罩后，浏览器原生接管 Top Layer 堆叠、Esc 退出与焦点回返，彻底告别 z-index 军备竞赛。',
      code: 'dialog.showModal();\ndialog.addEventListener("click", e => {\n  if (e.target === dialog) dialog.close();\n});'
    },
    {
      date: '2026-12-16',
      tag: 'Git',
      title: '双远端仓库无强推同步同一主分支历史',
      body: '当自建 Gitea 与 GitHub 各自带有独立初始化 LICENSE 提交时，使用 git merge github/main --allow-unrelated-histories -X ours 可无损合流历史，后续双端始终快进推送。',
      code: 'git merge github/main --allow-unrelated-histories -X ours\ngit push origin main && git push github main'
    },
    {
      date: '2026-12-08',
      tag: 'UI',
      title: '解决 position: fixed 抽屉被父容器 z-index 截断',
      body: '如果 .workbench 在桌面端有 position: relative; z-index: 1，它内部的所有 fixed 移动端抽屉都会被锁在 z-index: 1 层级里，移动端断点下将 .workbench 重置为 position: static; z-index: auto 即可根治。',
      code: '@media (max-width: 768px) {\n  .workbench { position: static; z-index: auto; }\n}'
    },
    {
      date: '2026-11-29',
      tag: 'Canvas',
      title: '静态背景叠加 Ken Burns 呼吸缩放的防露边计算',
      body: '背景层使用 inset: -32px 预留出血边距，同时基础缩放取 1.032 ± 0.02，确保鼠标视差偏移 ±12px 时四角绝对不会露出空白底边。',
      code: 'transform: translate3d(panX, panY, 0) scale(1.032 + sin(t) * 0.02);'
    }
  ];

  var PROJECTS = [
    { name: 'PanCloud Studio UI', desc: '桌面端与移动端一体化云控制台、编码工作台与个人博客套件', star: '★ 1.4k', href: '../index.html' },
    { name: 'gpu-rebalancer', desc: '多可用区 GPU 算力池迟滞防抖与零停机热迁移调度器', star: '★ 620', href: '../pancloud-console/index.html' },
    { name: 'islands-tokens', desc: '8 套明暗主题与亚克力磨砂层次零依赖 CSS 设计令牌库', star: '★ 480', href: '../settings/index.html' },
    { name: 'studio-i18n', desc: '基于 MutationObserver 的轻量无框架三语言 DOM 翻译引擎', star: '★ 310', href: '../index.html#design' }
  ];

  var FRIENDS = [
    { name: '星屿手札 · StarIsle', desc: '前端工程与图形渲染深度笔记', tag: 'Graphics' },
    { name: '云舟日志 · CloudArk', desc: 'Kubernetes 调度器与内核网络调优', tag: 'Infra' },
    { name: '纸墨实验室 · PaperLab', desc: '数字排版、微交互与字体美学研究', tag: 'Design' },
    { name: '零延迟周刊 · ZeroRTT', desc: '每周精选系统工程与开源工具', tag: 'Weekly' }
  ];

  var DEFAULT_GUESTBOOK = [
    { author: '陈默', role: '杭州 · 前端工程师', time: '2026-12-27', text: '很喜欢这个游客版博客的留白与质感，Warm Paper 主题读长文像在翻一本精心装帧的技术杂志！' },
    { author: 'Sora', role: '东京 · 产品设计师', time: '2026-12-24', text: '从 GPU 调度那篇一路看到设计令牌体系，暗色磨砂与排版节奏非常克制，已订阅 RSS。' },
    { author: '陆川', role: '上海 · Infra', time: '2026-12-18', text: '路过留个脚印！180 秒迟滞守卫的思路刚好解决了我们线上弹性扩容抖动的问题。' }
  ];

  var DRAFT_TEMPLATE =
    '## 写在前面\n\n' +
    '在构建高密度的桌面 Web 应用时，我们常常需要在「信息效率」与「阅读呼吸感」之间找到平衡。\n\n' +
    '> 真正耐看的界面，不是靠装饰堆砌，而是让每一个像素都有明确的层级归属。\n\n' +
    '## 核心实践\n\n' +
    '- 使用共享语义变量，确保 8 套明暗主题无缝联动\n' +
    '- 通过容器查询处理多语言顶栏自适应\n' +
    '- 为长文阅读保留 72ch 最佳行宽与目录大纲\n\n' +
    '```css\n.article-card {\n  background: var(--bg-island);\n  border: 1px solid var(--border-island);\n  border-radius: var(--r-lg);\n}\n```\n';

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function inlineMd(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  function renderMarkdown(md) {
    var lines = String(md || '').replace(/\r/g, '').split('\n');
    var html = [], inCode = false, codeLang = '', codeBuf = [], inList = false, toc = [];
    function closeList() { if (inList) { html.push('</ul>'); inList = false; } }
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      if (ln.trim().indexOf('```') === 0) {
        closeList();
        if (!inCode) { inCode = true; codeLang = ln.trim().slice(3) || 'text'; codeBuf = []; }
        else {
          html.push('<div class="code-block"><div class="code-head"><span>' + esc(codeLang) + '</span><button class="code-copy-btn" type="button" data-copy-code>复制代码</button></div><pre><code>' + esc(codeBuf.join('\n')) + '</code></pre></div>');
          inCode = false;
        }
        continue;
      }
      if (inCode) { codeBuf.push(ln); continue; }
      if (!ln.trim()) { closeList(); continue; }
      if (ln.indexOf('## ') === 0) {
        closeList();
        var t2 = ln.slice(3).trim(), id2 = 'sec-' + i;
        toc.push({ id: id2, level: 2, text: t2 });
        html.push('<h2 id="' + id2 + '">' + esc(t2) + '</h2>');
      } else if (ln.indexOf('### ') === 0) {
        closeList();
        var t3 = ln.slice(4).trim(), id3 = 'sec-' + i;
        toc.push({ id: id3, level: 3, text: t3 });
        html.push('<h3 id="' + id3 + '">' + esc(t3) + '</h3>');
      } else if (ln.indexOf('> ') === 0) {
        closeList();
        html.push('<blockquote>' + esc(ln.slice(2).trim()) + '</blockquote>');
      } else if (ln.indexOf('- ') === 0 || ln.indexOf('* ') === 0) {
        if (!inList) { html.push('<ul>'); inList = true; }
        html.push('<li>' + inlineMd(ln.slice(2).trim()) + '</li>');
      } else {
        closeList();
        html.push('<p>' + inlineMd(ln.trim()) + '</p>');
      }
    }
    closeList();
    if (inCode) html.push('<pre><code>' + esc(codeBuf.join('\n')) + '</code></pre>');
    return { html: html.join(''), toc: toc };
  }

  window.BlogCatalog = {
    STORAGE_KEY: STORAGE_KEY,
    GUESTBOOK_KEY: GUESTBOOK_KEY,
    CATEGORIES: CATEGORIES,
    CAT_MAP: CAT_MAP,
    SERIES: SERIES,
    DEFAULT_POSTS: DEFAULT_POSTS,
    TECH_NOTES: TECH_NOTES,
    PROJECTS: PROJECTS,
    FRIENDS: FRIENDS,
    DEFAULT_GUESTBOOK: DEFAULT_GUESTBOOK,
    DRAFT_TEMPLATE: DRAFT_TEMPLATE,
    esc: esc,
    renderMarkdown: renderMarkdown
  };
})();
