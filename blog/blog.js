/* ============================================================================
   PanCloud Studio · Personal Blog (墨屿志) Interactive Engine
   Integrates natively with PanCloudStudio (studio.js), StudioI18n, BackgroundFX & FestivalFX
   ============================================================================ */
(function () {
  'use strict';

  var studio = window.PanCloudStudio;
  var cat = window.BlogCatalog;
  var $ = function (id) { return document.getElementById(id); };
  var STORAGE_KEY = cat.STORAGE_KEY;
  var CATEGORIES = cat.CATEGORIES;
  var CAT_MAP = cat.CAT_MAP;
  var SERIES = cat.SERIES;
  var DEFAULT_POSTS = cat.DEFAULT_POSTS;
  var TECH_NOTES = cat.TECH_NOTES;
  var PROJECTS = cat.PROJECTS;
  var FRIENDS = cat.FRIENDS;
  var DRAFT_TEMPLATE = cat.DRAFT_TEMPLATE;
  var esc = cat.esc;
  var renderMarkdown = cat.renderMarkdown;

  function loadPersisted() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {};
  }
  function savePersisted() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        savedIds: state.savedIds,
        likedIds: state.likedIds,
        extraLikes: state.extraLikes,
        commentsByPost: state.commentsByPost,
        customPosts: state.customPosts,
        draft: state.draft,
        readerFont: state.readerFont,
        readerWide: state.readerWide
      }));
    } catch (e) {}
  }

  var persisted = loadPersisted();
  var state = {
    view: 'home',
    category: 'all',
    tag: '',
    sort: 'latest',
    layout: 'grid',
    activePostId: 'islands-design-system',
    readerOpen: false,
    focusMode: false,
    readerFont: persisted.readerFont || 'md',
    readerWide: !!persisted.readerWide,
    savedIds: Array.isArray(persisted.savedIds) ? persisted.savedIds : ['islands-design-system'],
    likedIds: Array.isArray(persisted.likedIds) ? persisted.likedIds : [],
    extraLikes: persisted.extraLikes || {},
    commentsByPost: persisted.commentsByPost || {},
    customPosts: Array.isArray(persisted.customPosts) ? persisted.customPosts : [],
    draft: persisted.draft || { title: '', category: 'design', tags: '设计系统, 随笔', body: DRAFT_TEMPLATE }
  };

  function allPosts() {
    return state.customPosts.concat(DEFAULT_POSTS);
  }
  function postById(id) {
    return allPosts().find(function (p) { return p.id === id; }) || allPosts()[0];
  }
  function likesOf(post) {
    return (post.likes || 0) + (state.extraLikes[post.id] || 0);
  }
  function commentsOf(post) {
    return (post.comments || []).concat(state.commentsByPost[post.id] || []);
  }
  function isSaved(id) { return state.savedIds.indexOf(id) !== -1; }
  function isLiked(id) { return state.likedIds.indexOf(id) !== -1; }

  function showToast(msg, ok) {
    var stack = $('toast-stack');
    if (!stack) return;
    var el = document.createElement('div');
    el.className = 'toast' + (ok ? ' ok' : '');
    el.textContent = msg;
    stack.appendChild(el);
    window.setTimeout(function () { if (el.parentNode) el.remove(); }, 2400);
  }

  /* ---------- Left Explorer Render ---------- */
  function renderSidebar() {
    var posts = allPosts();
    $('nav-post-total').textContent = posts.length + ' 篇';
    $('stat-posts').textContent = posts.length;
    if ($('stat-series')) $('stat-series').textContent = SERIES.length;
    if ($('nav-series-badge')) $('nav-series-badge').textContent = SERIES.length;
    if ($('series-count-label')) $('series-count-label').textContent = SERIES.length + ' 套深度连载';
    $('stat-saved').textContent = state.savedIds.length;
    $('sb-counts').textContent = posts.length + ' 篇文章';

    $('nav-cats').innerHTML = CATEGORIES.map(function (c) {
      var cnt = c.id === 'all' ? posts.length : posts.filter(function (p) { return p.category === c.id; }).length;
      return '<button class="nav-item' + (state.view === 'home' && state.category === c.id && !state.tag ? ' active' : '') + '" type="button" data-cat="' + c.id + '">' +
        '<span class="lbl">' + c.name + '</span><span class="nav-badge">' + cnt + '</span></button>';
    }).join('');

    var tagMap = {};
    posts.forEach(function (p) { (p.tags || []).forEach(function (t) { tagMap[t] = (tagMap[t] || 0) + 1; }); });
    var topTags = Object.keys(tagMap).sort(function (a, b) { return tagMap[b] - tagMap[a]; }).slice(0, 9);
    if (state.tag && topTags.indexOf(state.tag) === -1) topTags.push(state.tag);
    $('nav-tags').innerHTML = topTags.map(function (t) {
      return '<button class="tag-chip' + (state.tag === t ? ' active' : '') + '" type="button" data-tag="' + esc(t) + '">#' + esc(t) + '</button>';
    }).join('');

    /* 12x3 deterministic contribution heatmap */
    var levels = [0,1,2,1,0,3,2,1,2,3,1,2, 1,2,0,2,3,2,1,0,2,1,3,3, 2,1,3,1,2,0,2,3,1,2,2,3];
    $('heatmap').innerHTML = levels.map(function (lv) {
      return '<i' + (lv ? ' class="l' + lv + '"' : '') + '></i>';
    }).join('');
  }

  /* ---------- View 1: Editorial Home ---------- */
  function filteredPosts() {
    var list = allPosts().slice();
    if (state.category !== 'all') list = list.filter(function (p) { return p.category === state.category; });
    if (state.tag) list = list.filter(function (p) { return (p.tags || []).indexOf(state.tag) !== -1; });
    if (state.sort === 'saved') list = list.filter(function (p) { return isSaved(p.id); });
    if (state.sort === 'popular') list.sort(function (a, b) { return likesOf(b) - likesOf(a); });
    else list.sort(function (a, b) { return b.date.localeCompare(a.date); });
    return list;
  }

  function renderHome() {
    var list = filteredPosts();
    var hasFilter = state.category !== 'all' || !!state.tag || state.sort === 'saved';
    var bar = $('active-filter-bar');
    bar.classList.toggle('visible', hasFilter);
    if (hasFilter) {
      var parts = [];
      if (state.category !== 'all') parts.push('分类：' + (CAT_MAP[state.category]?.name || state.category));
      if (state.tag) parts.push('标签：#' + state.tag);
      if (state.sort === 'saved') parts.push('仅看已收藏');
      $('active-filter-text').textContent = '当前筛选 · ' + parts.join(' / ') + '（' + list.length + ' 篇）';
    }

    var hero = (!hasFilter && state.sort === 'latest') ? list[0] : null;
    if (hero) {
      var hc = CAT_MAP[hero.category] || CATEGORIES[0];
      $('hero-slot').innerHTML =
        '<article class="hero-post" data-open-post="' + hero.id + '">' +
          '<div class="hero-media">' +
            '<img src="' + hero.cover + '" alt="' + esc(hero.title) + '">' +
            '<div class="hero-media-badges">' +
              '<span class="pill-glass"><i></i><span>置顶精选</span></span>' +
              '<span class="pill-glass">' + hero.readMin + ' 分钟阅读</span>' +
            '</div>' +
          '</div>' +
          '<div class="hero-body">' +
            '<div class="post-kicker"><span class="cat-pill ' + hc.tone + '">' + hc.name + '</span><span>' + hero.date + '</span><span>·</span><span>' + hero.words + ' 字</span></div>' +
            '<h1>' + esc(hero.title) + '</h1>' +
            '<p>' + esc(hero.excerpt) + '</p>' +
            '<div class="hero-foot">' +
              '<div class="post-tags">' + (hero.tags || []).map(function (t) { return '<span>#' + esc(t) + '</span>'; }).join('') + '</div>' +
              '<span class="hero-cta"><span>开始阅读</span><svg class="icon"><use href="#i-arrow-right"/></svg></span>' +
            '</div>' +
          '</div>' +
        '</article>';
    } else {
      $('hero-slot').innerHTML = '';
    }

    var rest = hero ? list.slice(1) : list;
    $('feed-heading').textContent = state.sort === 'saved' ? '我的收藏' : (state.sort === 'popular' ? '热门文章' : '最新文章');
    $('feed-count').textContent = list.length + ' 篇';

    var grid = $('post-grid');
    grid.classList.toggle('is-list', state.layout === 'list');
    if (!rest.length) {
      grid.innerHTML = '<div class="side-card" style="grid-column:1/-1;text-align:center;padding:28px;color:var(--ink-3)">暂无匹配的文章，试试清除筛选或写一篇新文章。</div>';
      return;
    }
    grid.innerHTML = rest.map(function (p) {
      var c = CAT_MAP[p.category] || CATEGORIES[0];
      return '<article class="post-card" data-open-post="' + p.id + '">' +
        '<div class="post-cover"><img src="' + p.cover + '" alt="' + esc(p.title) + '" loading="lazy"><span class="post-cover-tag">' + p.readMin + ' 分钟 · ' + p.date + '</span></div>' +
        '<div class="post-card-right">' +
          '<div class="post-body">' +
            '<div class="post-kicker"><span class="cat-pill ' + c.tone + '">' + c.name + '</span><span>' + p.words + ' 字</span></div>' +
            '<h3 class="post-title">' + esc(p.title) + '</h3>' +
            '<p class="post-excerpt">' + esc(p.excerpt) + '</p>' +
            '<div class="post-tags">' + (p.tags || []).map(function (t) { return '<span>#' + esc(t) + '</span>'; }).join('') + '</div>' +
          '</div>' +
          '<div class="post-foot">' +
            '<span>' + commentsOf(p).length + ' 条讨论</span>' +
            '<div class="post-metrics">' +
              '<button class="post-act-btn' + (isLiked(p.id) ? ' is-on' : '') + '" type="button" data-like-post="' + p.id + '" aria-label="点赞"><svg class="icon"><use href="#i-heart"/></svg><span>' + likesOf(p) + '</span></button>' +
              '<button class="post-act-btn' + (isSaved(p.id) ? ' is-on' : '') + '" type="button" data-save-post="' + p.id + '" aria-label="收藏"><svg class="icon"><use href="#i-bookmark"/></svg></button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  /* ---------- View 2: Immersive Article Reader ---------- */
  function renderReader() {
    var post = postById(state.activePostId);
    var cat = CAT_MAP[post.category] || CATEGORIES[0];
    var posts = allPosts();
    var idx = posts.findIndex(function (p) { return p.id === post.id; });
    var prev = idx > 0 ? posts[idx - 1] : null;
    var next = idx < posts.length - 1 ? posts[idx + 1] : null;
    var cmts = commentsOf(post);

    $('reader-tab').hidden = false;
    $('reader-tab-title').textContent = post.title;

    var shell = $('reader-shell');
    shell.dataset.font = state.readerFont;
    shell.classList.toggle('is-wide', state.readerWide);
    shell.innerHTML =
      '<div class="reader-top-bar">' +
        '<div class="reader-crumb"><button type="button" data-view="home">精选首页</button><span>›</span><button type="button" data-cat="' + post.category + '">' + cat.name + '</button></div>' +
        '<div class="reader-actions">' +
          '<button class="btn sm' + (isSaved(post.id) ? ' primary' : '') + '" type="button" data-save-post="' + post.id + '"><svg class="icon"><use href="#i-bookmark"/></svg><span>' + (isSaved(post.id) ? '已收藏' : '收藏') + '</span></button>' +
          '<button class="btn sm" type="button" id="copy-post-link"><svg class="icon"><use href="#i-copy"/></svg><span>复制链接</span></button>' +
        '</div>' +
      '</div>' +
      '<header class="article-header">' +
        '<div class="post-kicker"><span class="cat-pill ' + cat.tone + '">' + cat.name + '</span><span class="post-meta-line"><span>' + post.date + '</span><span>·</span><span>' + post.readMin + ' 分钟阅读</span><span>·</span><span>' + post.words + ' 字</span></span></div>' +
        '<h1>' + esc(post.title) + '</h1>' +
        '<p class="article-lead">' + esc(post.excerpt) + '</p>' +
        '<div class="article-meta-row">' +
          '<div style="display:flex;align-items:center;gap:8px"><span class="author-avatar" style="width:24px;height:24px;font-size:10px;border-radius:6px">LY</span><strong>林砚 · Lcan</strong></div>' +
          '<div class="post-tags">' + (post.tags || []).map(function (t) { return '<button class="tag-chip" style="height:21px" type="button" data-tag="' + esc(t) + '">#' + esc(t) + '</button>'; }).join('') + '</div>' +
        '</div>' +
      '</header>' +
      '<figure class="article-banner"><img src="' + post.cover + '" alt="' + esc(post.title) + '"><figcaption>' + esc(post.coverCaption || post.title) + '</figcaption></figure>' +
      '<article class="prose-card"><div class="prose" id="article-prose">' + post.bodyHtml + '</div></article>' +
      '<div class="reader-engage">' +
        '<div style="font-size:var(--type-small);color:var(--ink-2)">觉得这篇内容有启发？欢迎点个赞或留下一句讨论。</div>' +
        '<div class="engage-btns">' +
          '<button class="btn' + (isLiked(post.id) ? ' primary' : '') + '" type="button" data-like-post="' + post.id + '"><svg class="icon"><use href="#i-heart"/></svg><span>赞赏 ' + likesOf(post) + '</span></button>' +
          '<button class="btn" type="button" data-save-post="' + post.id + '"><svg class="icon"><use href="#i-bookmark"/></svg><span>' + (isSaved(post.id) ? '已收藏' : '加入收藏') + '</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="prev-next-grid">' +
        (prev ? '<button class="pn-card" type="button" data-open-post="' + prev.id + '"><small>← 上一篇</small><strong>' + esc(prev.title) + '</strong></button>' : '<div></div>') +
        (next ? '<button class="pn-card is-next" type="button" data-open-post="' + next.id + '"><small>下一篇 →</small><strong>' + esc(next.title) + '</strong></button>' : '<div></div>') +
      '</div>' +
      '<section class="comments-card">' +
        '<h3><span>读者讨论</span> <span class="nav-badge">' + cmts.length + '</span></h3>' +
        '<form class="comment-form" id="comment-form" autocomplete="off">' +
          '<div class="comment-form-row">' +
            '<input class="field-input" id="cmt-name" type="text" placeholder="你的昵称（默认：访客）">' +
            '<input class="field-input" id="cmt-text" type="text" placeholder="写下你的想法、补充或提问…">' +
          '</div>' +
          '<div style="display:flex;justify-content:flex-end"><button class="btn sm primary" type="submit">发表评论</button></div>' +
        '</form>' +
        '<div class="comment-list">' +
          (cmts.length ? cmts.map(function (c) {
            return '<div class="comment-item"><div class="comment-head"><strong>' + esc(c.author) + '</strong><time>' + esc(c.time) + '</time></div><p>' + esc(c.text) + '</p></div>';
          }).join('') : '<div style="font-size:var(--type-small);color:var(--ink-4)">还没有讨论，来抢第一个沙发吧。</div>') +
        '</div>' +
      '</section>';

    $('comment-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var text = ($('cmt-text').value || '').trim();
      if (!text) return;
      var author = ($('cmt-name').value || '').trim() || '访客';
      var now = new Date();
      var stamp = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0') + ' ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      state.commentsByPost[post.id] = (state.commentsByPost[post.id] || []).concat([{ author: author, time: stamp, text: text }]);
      savePersisted();
      renderReader();
      renderHome();
      showToast('评论已发布并保存在本地', true);
    });
  }

  /* ---------- View 3: Series ---------- */
  function renderSeries() {
    $('series-grid').innerHTML = SERIES.map(function (s) {
      var chapters = s.postIds.map(function (pid, idx) {
        var p = postById(pid);
        return '<button class="chapter-btn" type="button" data-open-post="' + p.id + '"><b>0' + (idx + 1) + '</b><span>' + esc(p.title) + '</span></button>';
      }).join('');
      return '<article class="series-card">' +
        '<div class="series-top"><span class="series-ico"><svg class="icon"><use href="#i-layers"/></svg></span><span class="cat-pill ' + s.tone + '">' + s.badge + '</span></div>' +
        '<h3>' + s.title + '</h3>' +
        '<p>' + s.desc + '</p>' +
        '<div class="series-chapters">' + chapters + '</div>' +
      '</article>';
    }).join('');
  }

  /* ---------- View 4: Technical Notes ---------- */
  function renderNotes() {
    $('notes-list').innerHTML = TECH_NOTES.map(function (n) {
      return '<article class="note-card">' +
        '<div class="note-head"><div style="display:flex;align-items:center;gap:8px"><span class="cat-pill cyan">' + n.tag + '</span><strong>' + esc(n.title) + '</strong></div><time>' + n.date + '</time></div>' +
        '<p>' + esc(n.body) + '</p>' +
        '<div class="code-block"><div class="code-head"><span>' + n.tag + ' snippet</span><button class="code-copy-btn" type="button" data-copy-code>复制代码</button></div><pre><code>' + esc(n.code) + '</code></pre></div>' +
      '</article>';
    }).join('');
  }

  /* ---------- View 5: Archive ---------- */
  function renderArchive() {
    var groups = {};
    allPosts().slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).forEach(function (p) {
      var ym = p.date.slice(0, 7);
      (groups[ym] = groups[ym] || []).push(p);
    });
    $('archive-total').textContent = allPosts().length + ' 篇归档';
    $('archive-list').innerHTML = Object.keys(groups).map(function (ym) {
      var list = groups[ym];
      return '<section class="archive-group">' +
        '<header class="archive-head"><span>' + ym + '</span><small>' + list.length + ' 篇</small></header>' +
        list.map(function (p) {
          var c = CAT_MAP[p.category] || CATEGORIES[0];
          return '<button class="archive-row" type="button" data-open-post="' + p.id + '">' +
            '<time>' + p.date.slice(5) + '</time>' +
            '<strong>' + esc(p.title) + '</strong>' +
            '<span class="cat-pill ' + c.tone + '">' + c.name + '</span>' +
            '<span class="arch-meta">' + p.readMin + ' 分钟</span>' +
          '</button>';
        }).join('') +
      '</section>';
    }).join('');
  }

  /* ---------- View 6: About & Projects & Blogroll ---------- */
  function renderAbout() {
    $('about-grid').innerHTML =
      '<section class="about-panel"><h3><span>开源作品与原型</span><small>PROJECTS</small></h3>' +
        PROJECTS.map(function (pr) {
          return '<a class="proj-item" href="' + pr.href + '"><div><strong>' + esc(pr.name) + '</strong><span>' + esc(pr.desc) + '</span></div><span class="proj-star">' + pr.star + '</span></a>';
        }).join('') +
      '</section>' +
      '<section class="about-panel"><h3><span>友情链接</span><small>BLOGROLL</small></h3>' +
        FRIENDS.map(function (fr) {
          return '<div class="friend-item"><div><strong>' + esc(fr.name) + '</strong><span>' + esc(fr.desc) + '</span></div><span class="nav-badge">' + fr.tag + '</span></div>';
        }).join('') +
      '</section>';
  }

  /* ---------- View 7: Draft Studio ---------- */
  function syncDraftPreview() {
    var body = $('draft-body').value;
    state.draft = {
      title: $('draft-title').value,
      category: $('draft-cat').value,
      tags: $('draft-tags').value,
      body: body
    };
    var words = body.replace(/\s+/g, '').length;
    var parsed = renderMarkdown(body);
    $('draft-wc').textContent = words + ' 字 · 约 ' + Math.max(1, Math.round(words / 320)) + ' 分钟';
    $('draft-preview').innerHTML = parsed.html || '<p style="color:var(--ink-4)">在左侧输入 Markdown 即可实时预览…</p>';
    if (state.view === 'write') renderRightPanel();
  }

  /* ---------- Right Contextual Inspector ---------- */
  function renderRightPanel() {
    var box = $('right-scroll');
    if (state.view === 'write') {
      var body = $('draft-body') ? $('draft-body').value : (state.draft.body || '');
      var words = body.replace(/\s+/g, '').length;
      var parsed = renderMarkdown(body);
      var codeCount = Math.floor((body.match(/```/g) || []).length / 2);
      $('right-head-title').innerHTML = '写作大纲 <small>LIVE</small>';
      box.innerHTML =
        '<section class="side-card">' +
          '<div class="side-card-head"><span>实时章节</span><small>' + parsed.toc.length + ' 节</small></div>' +
          '<div class="toc-list">' +
            (parsed.toc.length ? parsed.toc.map(function (h, i) {
              return '<div class="toc-btn' + (h.level === 3 ? ' is-h3' : '') + (i === 0 ? ' active' : '') + '">' + esc(h.text) + '</div>';
            }).join('') : '<div style="font-size:var(--type-caption);color:var(--ink-4)">使用 ## 标题 自动生成章节目录</div>') +
          '</div>' +
        '</section>' +
        '<section class="side-card">' +
          '<div class="side-card-head"><span>写作统计</span><small>METRICS</small></div>' +
          '<div class="now-list">' +
            '<div class="now-row"><span>当前字数</span><b class="mono">' + words + ' 字</b></div>' +
            '<div class="now-row"><span>预计阅读</span><b class="mono">' + Math.max(1, Math.round(words / 320)) + ' 分钟</b></div>' +
            '<div class="now-row"><span>代码块</span><b class="mono">' + codeCount + ' 段</b></div>' +
            '<div class="now-row"><span>草稿同步</span><b style="color:var(--green-text)">本地已就绪</b></div>' +
          '</div>' +
        '</section>' +
        '<section class="side-card">' +
          '<div class="side-card-head"><span>常用语法</span><small>MARKDOWN</small></div>' +
          '<div class="syntax-list">' +
            '<div class="syntax-row"><span>二级标题</span><code>## 标题</code></div>' +
            '<div class="syntax-row"><span>引用高亮</span><code>&gt; 摘录</code></div>' +
            '<div class="syntax-row"><span>行内代码</span><code>`token`</code></div>' +
            '<div class="syntax-row"><span>代码块</span><code>```css</code></div>' +
            '<div class="syntax-row"><span>要点列表</span><code>- 条目</code></div>' +
          '</div>' +
        '</section>';
    } else if (state.view === 'reader') {
      var post = postById(state.activePostId);
      $('right-head-title').innerHTML = '文章大纲 <small>OUTLINE</small>';
      var related = allPosts().filter(function (p) { return p.id !== post.id; }).slice(0, 3);
      box.innerHTML =
        '<section class="side-card">' +
          '<div class="side-card-head"><span>目录跳转</span><small id="toc-pct">0%</small></div>' +
          '<div class="toc-list" id="toc-list">' +
            (post.toc && post.toc.length ? post.toc.map(function (h, i) {
              return '<button class="toc-btn' + (h.level === 3 ? ' is-h3' : '') + (i === 0 ? ' active' : '') + '" type="button" data-toc-id="' + h.id + '">' + esc(h.text) + '</button>';
            }).join('') : '<div style="font-size:var(--type-caption);color:var(--ink-4)">本文无二级目录</div>') +
          '</div>' +
        '</section>' +
        '<section class="side-card">' +
          '<div class="side-card-head"><span>阅读排版</span><small>READER</small></div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:var(--type-caption);color:var(--ink-3)">' +
            '<span>正文字号</span>' +
            '<div class="seg sm" data-reader-font>' +
              '<button type="button" data-rf="sm"' + (state.readerFont === 'sm' ? ' class="active"' : '') + '>小</button>' +
              '<button type="button" data-rf="md"' + (state.readerFont === 'md' ? ' class="active"' : '') + '>中</button>' +
              '<button type="button" data-rf="lg"' + (state.readerFont === 'lg' ? ' class="active"' : '') + '>大</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:var(--type-caption);color:var(--ink-3)">' +
            '<span>栏宽模式</span>' +
            '<div class="seg sm" data-reader-width>' +
              '<button type="button" data-rw="std"' + (!state.readerWide ? ' class="active"' : '') + '>标准</button>' +
              '<button type="button" data-rw="wide"' + (state.readerWide ? ' class="active"' : '') + '>宽幅</button>' +
            '</div>' +
          '</div>' +
        '</section>' +
        '<section class="side-card">' +
          '<div class="side-card-head"><span>延伸阅读</span><small>RELATED</small></div>' +
          related.map(function (p) {
            return '<button class="mini-post-row" type="button" data-open-post="' + p.id + '"><strong>' + esc(p.title) + '</strong><span>' + p.date + ' · ' + p.readMin + ' 分钟</span></button>';
          }).join('') +
        '</section>';
    } else {
      $('right-head-title').innerHTML = '阅读辅助 <small>DIGEST</small>';
      var popular = allPosts().slice().sort(function (a, b) { return likesOf(b) - likesOf(a); }).slice(0, 4);
      box.innerHTML =
        '<section class="side-card">' +
          '<div class="side-card-head"><span>近期动态</span><small>NOW</small></div>' +
          '<div class="now-list">' +
            '<div class="now-row"><span>正在构建</span><b>PanCloud Studio v5</b></div>' +
            '<div class="now-row"><span>近期阅读</span><b>《DDIA》数据密集型设计</b></div>' +
            '<div class="now-row"><span>常驻城市</span><b>中国 · 重庆</b></div>' +
          '</div>' +
        '</section>' +
        '<section class="side-card">' +
          '<div class="side-card-head"><span>热门精选</span><small>TOP 4</small></div>' +
          popular.map(function (p) {
            return '<button class="mini-post-row" type="button" data-open-post="' + p.id + '"><strong>' + esc(p.title) + '</strong><span>♥ ' + likesOf(p) + ' · ' + p.readMin + ' 分钟</span></button>';
          }).join('') +
        '</section>' +
        '<section class="side-card">' +
          '<div class="side-card-head"><span>邮件订阅 &amp; RSS</span><small>WEEKLY</small></div>' +
          '<p style="font-size:var(--type-caption);color:var(--ink-3);line-height:1.5">每月精选 2 篇架构与设计长文，零广告直达。</p>' +
          '<form class="sub-form" id="sub-form" autocomplete="off">' +
            '<input class="field-input" id="sub-email" type="email" placeholder="you@domain.com">' +
            '<button class="btn sm primary" type="submit">订阅</button>' +
          '</form>' +
        '</section>';
      $('sub-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var v = ($('sub-email').value || '').trim();
        if (!v) { showToast('请输入有效的邮箱地址'); return; }
        $('sub-email').value = '';
        showToast('已订阅「墨屿志」月度长文推送', true);
      });
    }
  }

  /* ---------- Navigation & View Switching ---------- */
  var VIEW_TITLES = { home: '精选首页', reader: '文章阅读', series: '专栏系列', notes: '技术手记', archive: '时间归档', about: '关于与友链', write: '写作草稿台' };

  function closeMobSheets() {
    $('app').classList.remove('mob-nav-open', 'mob-right-open');
  }

  function switchView(viewId, skipScroll) {
    if (!VIEW_TITLES[viewId]) viewId = 'home';
    var prevTab = $('editor-tabs').querySelector('.ed-tab.active');
    state.view = viewId;
    $('app').classList.toggle('in-reader', viewId === 'reader');
    closeMobSheets();

    document.querySelectorAll('.view-pane').forEach(function (el) {
      el.classList.toggle('active', el.id === 'view-' + viewId);
    });
    document.querySelectorAll('[data-view]').forEach(function (el) {
      if (el.classList.contains('ed-tab') || el.classList.contains('nav-item') || el.classList.contains('stripe-btn')) {
        el.classList.toggle('active', el.getAttribute('data-view') === viewId);
      }
    });
    document.querySelectorAll('#mob-tabbar [data-mob-view]').forEach(function (el) {
      var mv = el.getAttribute('data-mob-view');
      el.classList.toggle('active', mv === viewId || (mv === 'home' && viewId === 'reader'));
    });

    var nextTab = $('editor-tabs').querySelector('.ed-tab.active');
    if (studio && studio.slideTab) studio.slideTab(prevTab, nextTab);

    $('read-progress').classList.toggle('is-active', viewId === 'reader');
    $('sb-path').textContent = viewId === 'reader' ? postById(state.activePostId).title : VIEW_TITLES[viewId];
    if (viewId !== 'reader') $('sb-read-pct').textContent = '就绪';

    renderSidebar();
    if (viewId === 'home') renderHome();
    if (viewId === 'reader') renderReader();
    if (viewId === 'series') renderSeries();
    if (viewId === 'notes') renderNotes();
    if (viewId === 'archive') renderArchive();
    if (viewId === 'about') renderAbout();
    if (viewId === 'write') syncDraftPreview();
    renderRightPanel();

    if (!skipScroll) $('blog-scroll').scrollTop = 0;
  }

  function openPost(id) {
    state.activePostId = id;
    state.readerOpen = true;
    switchView('reader');
    updateScrollProgress();
  }

  function toggleFocus(force) {
    state.focusMode = typeof force === 'boolean' ? force : !state.focusMode;
    $('app').classList.toggle('focus-mode', state.focusMode);
    $('focus-toggle').classList.toggle('active', state.focusMode);
    showToast(state.focusMode ? '已进入专注阅读模式 (Alt+F 退出)' : '已恢复双侧栏工作区');
  }

  /* Live Reading Progress & TOC Active Spy */
  function updateScrollProgress() {
    if (state.view !== 'reader') return;
    var sc = $('blog-scroll');
    var max = Math.max(1, sc.scrollHeight - sc.clientHeight);
    var pct = Math.max(0, Math.min(100, Math.round((sc.scrollTop / max) * 100)));
    $('read-progress-fill').style.width = pct + '%';
    $('sb-read-pct').textContent = '阅读 ' + pct + '%';
    if ($('toc-pct')) $('toc-pct').textContent = pct + '%';

    var headings = Array.from(document.querySelectorAll('#article-prose h2[id], #article-prose h3[id]'));
    var activeId = headings[0]?.id || '';
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top <= 130) activeId = headings[i].id;
    }
    document.querySelectorAll('#toc-list .toc-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-toc-id') === activeId);
    });
  }
  $('blog-scroll').addEventListener('scroll', updateScrollProgress, { passive: true });

  /* ---------- Popovers (Theme & Author Quick Card) ---------- */
  var pop = $('popover'), popAnchor = null;
  function closePop() {
    pop.classList.remove('open');
    if (popAnchor) { popAnchor.setAttribute('aria-expanded', 'false'); popAnchor = null; }
  }
  function openPop(anchor, html, alignRight) {
    if (popAnchor === anchor && pop.classList.contains('open')) { closePop(); return; }
    closePop();
    popAnchor = anchor;
    anchor.setAttribute('aria-expanded', 'true');
    pop.innerHTML = html;
    pop.classList.add('open');
    var r = anchor.getBoundingClientRect(), pw = pop.offsetWidth || 244;
    pop.style.left = Math.max(8, Math.min(alignRight ? r.right - pw : r.left, window.innerWidth - pw - 8)) + 'px';
    pop.style.top = (r.bottom + 6) + 'px';
  }
  $('theme-toggle').addEventListener('click', function () {
    openPop(this, studio ? studio.themeMenu() : '', true);
  });
  $('site-btn').addEventListener('click', function () {
    openPop(this,
      '<div class="theme-pop-grp">墨屿志 · PERSONAL BLOG</div>' +
      '<button class="theme-opt" type="button" data-pop-view="home"><span class="to-copy"><strong>精选首页</strong><span>浏览全部技术长文</span></span></button>' +
      '<button class="theme-opt" type="button" data-pop-view="write"><span class="to-copy"><strong>写作草稿台</strong><span>Markdown 实时预览并发布</span></span></button>' +
      '<a class="theme-opt" href="./visitor.html"><span class="to-copy"><strong>预览游客访问页</strong><span>以外部访客视角浏览公开主页</span></span></a>' +
      '<button class="theme-opt" type="button" data-pop-view="about"><span class="to-copy"><strong>关于林砚与友链</strong><span>项目经历、联系方式与博客圈</span></span></button>' +
      '<div class="theme-pop-foot"><a href="../index.html">返回原型工作台 →</a></div>',
      false);
  });

  /* ---------- Command Palette (Ctrl+K) ---------- */
  var cmdItems = [];
  var cmdPalette = studio && studio.commandPalette ? studio.commandPalette($('cmd-list'), function () {
    var q = ($('cmd-input').value || '').trim().toLowerCase();
    var all = allPosts().map(function (p) {
      return { label: p.title, tag: (CAT_MAP[p.category]?.name || '文章'), run: function () { openPost(p.id); } };
    }).concat(SERIES.map(function (s) {
      return { label: '专栏 · ' + s.title, tag: '专栏', run: function () { switchView('series'); } };
    })).concat((studio.themes || []).map(function (t) {
      return { label: '切换主题 · ' + t.name, tag: 'Theme', run: function () { studio.applyTheme(t.id, true); showToast('主题已切换至 ' + t.name, true); } };
    })).concat([
      { label: '新建文章草稿 (Markdown 写作台)', tag: 'Write', run: function () { switchView('write'); } },
      { label: '预览游客访问页 (公开主页)', tag: 'Visitor', run: function () { window.location.href = './visitor.html'; } },
      { label: '切换专注阅读模式', tag: 'Alt+F', run: function () { toggleFocus(); } },
      { label: '打开偏好设置中心', tag: 'Settings', run: function () { window.location.href = '../settings/index.html'; } }
    ]);
    cmdItems = all.filter(function (it) {
      return studio.matchesQuery ? studio.matchesQuery(q, it.label + ' ' + it.tag) : (!q || (it.label + it.tag).toLowerCase().indexOf(q) !== -1);
    });
    $('cmd-list').innerHTML = cmdItems.length
      ? cmdItems.map(function (it, idx) { return '<button class="cmd-row" type="button" data-ci="' + idx + '"><span>' + esc(it.label) + '</span><span class="tag">' + esc(it.tag) + '</span></button>'; }).join('')
      : '<div class="no-matches">没有找到匹配的文章或命令</div>';
  }) : null;

  $('cmd-btn').addEventListener('click', function () { if (cmdPalette) cmdPalette.open(); });
  $('mob-search-btn').addEventListener('click', function () { if (cmdPalette) cmdPalette.open(); });
  $('cmd-list').addEventListener('click', function (e) {
    var row = e.target.closest('[data-ci]');
    if (!row) return;
    $('cmd-modal').close();
    var item = cmdItems[Number(row.getAttribute('data-ci'))];
    if (item) item.run();
  });

  /* ---------- Draft Studio Wiring ---------- */
  $('draft-title').value = state.draft.title || '';
  $('draft-cat').value = state.draft.category || 'design';
  $('draft-tags').value = state.draft.tags || '';
  $('draft-body').value = state.draft.body || DRAFT_TEMPLATE;
  ['draft-title', 'draft-cat', 'draft-tags', 'draft-body'].forEach(function (id) {
    $(id).addEventListener('input', syncDraftPreview);
  });
  $('draft-save-btn').addEventListener('click', function () {
    syncDraftPreview(); savePersisted(); showToast('草稿已保存至本地浏览器', true);
  });
  $('draft-reset-btn').addEventListener('click', function () {
    $('draft-title').value = '在浏览器里打造一台安静的写作工作台';
    $('draft-tags').value = '设计系统, Markdown, 随笔';
    $('draft-body').value = DRAFT_TEMPLATE;
    syncDraftPreview();
  });
  $('draft-publish-btn').addEventListener('click', function () {
    syncDraftPreview();
    var title = ($('draft-title').value || '').trim();
    var body = ($('draft-body').value || '').trim();
    if (!title || !body) { showToast('请先填写文章标题与正文内容'); return; }
    var parsed = renderMarkdown(body);
    var now = new Date();
    var date = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    var words = body.replace(/\s+/g, '').length;
    var tags = ($('draft-tags').value || '').split(/[,，]/).map(function (t) { return t.trim(); }).filter(Boolean);
    var newPost = {
      id: 'post-' + Date.now(),
      featured: false,
      title: title,
      excerpt: body.replace(/[#>`*\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 96) + '…',
      category: $('draft-cat').value || 'design',
      date: date,
      readMin: Math.max(1, Math.round(words / 320)),
      words: words,
      likes: 1,
      cover: '../wallpapers/alpine-mirror.jpg',
      coverCaption: 'Alpine Mirror · 原创发布封面',
      tags: tags.length ? tags : ['原创'],
      toc: parsed.toc,
      bodyHtml: parsed.html,
      comments: []
    };
    state.customPosts.unshift(newPost);
    state.draft = { title: '', category: 'design', tags: '', body: DRAFT_TEMPLATE };
    $('draft-title').value = '';
    $('draft-tags').value = '';
    $('draft-body').value = DRAFT_TEMPLATE;
    savePersisted();
    showToast('新文章已发布到博客首页！', true);
    openPost(newPost.id);
  });

  /* ---------- Delegated Click Events ---------- */
  document.addEventListener('click', function (e) {
    if (pop.classList.contains('open') && !pop.contains(e.target) && !(popAnchor && popAnchor.contains(e.target))) closePop();

    var pt = e.target.closest('[data-pick-theme]');
    if (pt && studio) {
      studio.applyTheme(pt.getAttribute('data-pick-theme'), true);
      closePop();
      showToast('外观主题已同步切换', true);
      return;
    }
    var pv = e.target.closest('[data-pop-view]');
    if (pv) { closePop(); switchView(pv.getAttribute('data-pop-view')); return; }

    var copyCode = e.target.closest('[data-copy-code]');
    if (copyCode) {
      var code = copyCode.closest('.code-block')?.querySelector('pre code')?.textContent || '';
      if (studio && studio.copyText) studio.copyText(code, function () { showToast('代码已复制到剪贴板', true); });
      return;
    }
    if (e.target.closest('#copy-post-link')) {
      var url = location.href.split('#')[0] + '#post/' + state.activePostId;
      if (studio && studio.copyText) studio.copyText(url, function () { showToast('文章链接已复制', true); });
      return;
    }
    if (e.target.closest('#reader-tab-close')) {
      e.stopPropagation();
      state.readerOpen = false;
      $('reader-tab').hidden = true;
      if (state.view === 'reader') switchView('home');
      return;
    }
    var likeBtn = e.target.closest('[data-like-post]');
    if (likeBtn) {
      e.stopPropagation();
      var lid = likeBtn.getAttribute('data-like-post');
      var pos = state.likedIds.indexOf(lid);
      if (pos === -1) { state.likedIds.push(lid); state.extraLikes[lid] = (state.extraLikes[lid] || 0) + 1; showToast('感谢赞赏 ♥', true); }
      else { state.likedIds.splice(pos, 1); state.extraLikes[lid] = Math.max(0, (state.extraLikes[lid] || 1) - 1); }
      savePersisted();
      if (state.view === 'home') renderHome();
      if (state.view === 'reader') renderReader();
      renderRightPanel();
      return;
    }
    var saveBtn = e.target.closest('[data-save-post]');
    if (saveBtn) {
      e.stopPropagation();
      var sid = saveBtn.getAttribute('data-save-post');
      var sp = state.savedIds.indexOf(sid);
      if (sp === -1) { state.savedIds.push(sid); showToast('已加入本地收藏夹', true); }
      else { state.savedIds.splice(sp, 1); showToast('已移出收藏夹'); }
      savePersisted();
      renderSidebar();
      if (state.view === 'home') renderHome();
      if (state.view === 'reader') renderReader();
      return;
    }
    var catBtn = e.target.closest('[data-cat]');
    if (catBtn) {
      state.category = catBtn.getAttribute('data-cat');
      state.tag = '';
      switchView('home');
      return;
    }
    var tagBtn = e.target.closest('[data-tag]');
    if (tagBtn) {
      var tg = tagBtn.getAttribute('data-tag');
      state.tag = state.tag === tg ? '' : tg;
      switchView('home');
      return;
    }
    var postCard = e.target.closest('[data-open-post]');
    if (postCard) { openPost(postCard.getAttribute('data-open-post')); return; }

    var vw = e.target.closest('[data-view]');
    if (vw) { switchView(vw.getAttribute('data-view')); return; }

    var mvw = e.target.closest('[data-mob-view]');
    if (mvw) { switchView(mvw.getAttribute('data-mob-view')); return; }

    var tocBtn = e.target.closest('[data-toc-id]');
    if (tocBtn) {
      var target = document.getElementById(tocBtn.getAttribute('data-toc-id'));
      if (target) { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); closeMobSheets(); }
      return;
    }
    var rf = e.target.closest('[data-rf]');
    if (rf) { state.readerFont = rf.getAttribute('data-rf'); savePersisted(); renderReader(); renderRightPanel(); return; }

    var rw = e.target.closest('[data-rw]');
    if (rw) { state.readerWide = rw.getAttribute('data-rw') === 'wide'; savePersisted(); renderReader(); renderRightPanel(); return; }
  });

  $('sort-seg').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sort]'); if (!b) return;
    state.sort = b.getAttribute('data-sort');
    this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x === b); });
    renderHome();
  });
  $('layout-seg').addEventListener('click', function (e) {
    var b = e.target.closest('[data-layout]'); if (!b) return;
    state.layout = b.getAttribute('data-layout');
    this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x === b); });
    renderHome();
  });
  $('clear-filter-btn').addEventListener('click', function () {
    state.category = 'all'; state.tag = ''; state.sort = 'latest';
    $('sort-seg').querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-sort') === 'latest'); });
    renderSidebar(); renderHome();
  });

  $('open-write-btn').addEventListener('click', function () { switchView('write'); });
  $('focus-toggle').addEventListener('click', function () { toggleFocus(); });
  $('sb-focus-btn').addEventListener('click', function () { toggleFocus(); });
  $('about-rss-btn').addEventListener('click', function () { showToast('RSS 订阅源已就绪 (/blog/rss.xml)', true); });
  $('about-email-btn').addEventListener('click', function () {
    if (studio && studio.copyText) studio.copyText('lcan@pancloud.studio', function () { showToast('已复制邮箱 lcan@pancloud.studio', true); });
  });

  /* Desktop Splitters & Panel Toggles */
  $('st-nav-toggle').addEventListener('click', function () {
    this.classList.toggle('is-open', !$('app').classList.toggle('nav-hidden'));
  });
  $('st-right-toggle').addEventListener('click', function () {
    this.classList.toggle('is-open', !$('app').classList.toggle('right-hidden'));
  });
  if (studio && studio.splitter) {
    studio.splitter('nav-resizer', '--nav-w', 196, 320, false);
    studio.splitter('right-resizer', '--right-w', 240, 380, true);
  }

  /* Mobile Sheets */
  $('mob-nav-btn').addEventListener('click', function () {
    var open = !$('app').classList.contains('mob-nav-open');
    closeMobSheets();
    if (open) $('app').classList.add('mob-nav-open');
  });
  $('mob-toc-btn').addEventListener('click', function () {
    var open = !$('app').classList.contains('mob-right-open');
    closeMobSheets();
    if (open) $('app').classList.add('mob-right-open');
  });
  $('mob-nav-close').addEventListener('click', closeMobSheets);
  $('mob-right-close').addEventListener('click', closeMobSheets);
  $('mob-backdrop').addEventListener('click', closeMobSheets);

  /* Keyboard Shortcuts */
  document.addEventListener('keydown', function (e) {
    if (e.altKey && e.key === '1') { e.preventDefault(); $('st-nav-toggle').click(); }
    else if (e.altKey && e.key === '2') { e.preventDefault(); $('st-right-toggle').click(); }
    else if (e.altKey && e.key.toLowerCase() === 'f') { e.preventDefault(); toggleFocus(); }
    else if (e.key === 'Escape') { closePop(); closeMobSheets(); }
  });

  /* Hash Routing & Initialization */
  function applyHash() {
    var h = (location.hash || '').replace(/^#/, '');
    if (h.indexOf('post/') === 0) { openPost(h.slice(5)); return; }
    if (h && VIEW_TITLES[h]) { switchView(h); return; }
    switchView('home');
  }
  window.addEventListener('hashchange', applyHash);
  if (studio) {
    var cur = studio.themeMap[studio.currentThemeId()];
    if (cur && $('theme-pill-name')) $('theme-pill-name').textContent = cur.short;
  }
  applyHash();
  window.addEventListener('DOMContentLoaded', function () {
    if (window.StudioI18n) window.StudioI18n.onChange(function () { switchView(state.view, true); });
  });
})();
