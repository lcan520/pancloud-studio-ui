/* ============================================================================
   PanCloud Studio · Personal Blog Public Visitor Engine (墨屿志 · 游客访问页)
   Shares catalog & localStorage state seamlessly with blog/index.html Workbench
   ============================================================================ */
(function () {
  'use strict';

  var studio = window.PanCloudStudio;
  var cat = window.BlogCatalog;
  var $ = function (id) { return document.getElementById(id); };
  var esc = cat.esc;

  var CATEGORIES = cat.CATEGORIES;
  var CAT_MAP = cat.CAT_MAP;
  var SERIES = cat.SERIES;
  var DEFAULT_POSTS = cat.DEFAULT_POSTS;
  var TECH_NOTES = cat.TECH_NOTES;
  var PROJECTS = cat.PROJECTS;
  var FRIENDS = cat.FRIENDS;
  var STORAGE_KEY = cat.STORAGE_KEY;
  var GUESTBOOK_KEY = cat.GUESTBOOK_KEY;

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return fallback;
  }

  function saveState() {
    var existing = loadJson(STORAGE_KEY, {});
    existing.savedIds = state.savedIds;
    existing.likedIds = state.likedIds;
    existing.extraLikes = state.extraLikes;
    existing.commentsByPost = state.commentsByPost;
    existing.readerFont = state.readerFont;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(existing)); } catch (e) {}
  }

  function saveGuestbook() {
    try { localStorage.setItem(GUESTBOOK_KEY, JSON.stringify(state.customGuestbook)); } catch (e) {}
  }

  var persisted = loadJson(STORAGE_KEY, {});
  var state = {
    view: 'home',
    homeCat: 'all',
    artCat: 'all',
    artTag: '',
    artSort: 'latest',
    artLayout: 'grid',
    activePostId: 'islands-design-system',
    readerFont: persisted.readerFont || 'md',
    savedIds: Array.isArray(persisted.savedIds) ? persisted.savedIds : ['islands-design-system'],
    likedIds: Array.isArray(persisted.likedIds) ? persisted.likedIds : [],
    extraLikes: persisted.extraLikes || {},
    commentsByPost: persisted.commentsByPost || {},
    customPosts: Array.isArray(persisted.customPosts) ? persisted.customPosts : [],
    customGuestbook: loadJson(GUESTBOOK_KEY, [])
  };

  function allPosts() { return state.customPosts.concat(DEFAULT_POSTS); }
  function postById(id) { return allPosts().find(function (p) { return p.id === id; }) || allPosts()[0]; }
  function likesOf(post) { return (post.likes || 0) + (state.extraLikes[post.id] || 0); }
  function commentsOf(post) { return (post.comments || []).concat(state.commentsByPost[post.id] || []); }
  function guestbookEntries() { return state.customGuestbook.concat(cat.DEFAULT_GUESTBOOK); }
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

  function renderPostCard(p) {
    var c = CAT_MAP[p.category] || CATEGORIES[0];
    return '<article class="v-card" data-open-post="' + p.id + '">' +
      '<div class="v-card-cover"><img src="' + p.cover + '" alt="' + esc(p.title) + '" loading="lazy"><span class="v-cover-stamp">' + p.readMin + ' 分钟 · ' + p.date + '</span></div>' +
      '<div class="v-card-body">' +
        '<div class="v-meta-row"><span class="cat-pill ' + c.tone + '">' + c.name + '</span><span>' + p.words + ' 字</span></div>' +
        '<h3 class="v-card-title">' + esc(p.title) + '</h3>' +
        '<p class="v-card-excerpt">' + esc(p.excerpt) + '</p>' +
        '<div class="v-tags">' + (p.tags || []).map(function (t) { return '<span>#' + esc(t) + '</span>'; }).join('') + '</div>' +
      '</div>' +
      '<div class="v-card-foot">' +
        '<span>' + commentsOf(p).length + ' 条讨论</span>' +
        '<div class="v-card-acts">' +
          '<button class="v-act-btn' + (isLiked(p.id) ? ' is-on' : '') + '" type="button" data-like-post="' + p.id + '" aria-label="赞赏"><svg class="icon"><use href="#i-heart"/></svg><span>' + likesOf(p) + '</span></button>' +
          '<button class="v-act-btn' + (isSaved(p.id) ? ' is-on' : '') + '" type="button" data-save-post="' + p.id + '" aria-label="收藏"><svg class="icon"><use href="#i-bookmark"/></svg></button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderSeriesCards(targetEl) {
    targetEl.innerHTML = SERIES.map(function (s) {
      var chapters = s.postIds.map(function (pid, idx) {
        var p = postById(pid);
        return '<button class="v-chapter-btn" type="button" data-open-post="' + p.id + '"><b>0' + (idx + 1) + '</b><span>' + esc(p.title) + '</span></button>';
      }).join('');
      return '<article class="v-series-card">' +
        '<div class="v-series-top"><span class="v-series-ico"><svg class="icon"><use href="#i-layers"/></svg></span><span class="cat-pill ' + s.tone + '">' + s.badge + '</span></div>' +
        '<h3>' + s.title + '</h3>' +
        '<p>' + s.desc + '</p>' +
        '<div class="v-chapters">' + chapters + '</div>' +
      '</article>';
    }).join('');
  }

  /* ---------- VIEW 1: Editorial Home ---------- */
  function renderHome() {
    var posts = allPosts().slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    var totalWords = posts.reduce(function (acc, p) { return acc + (p.words || 0); }, 0);
    $('vh-stat-posts').textContent = posts.length;
    if ($('vh-stat-series')) $('vh-stat-series').textContent = SERIES.length;
    $('vh-stat-words').textContent = (totalWords / 10000).toFixed(1) + ' 万';

    var hero = posts[0];
    var hc = CAT_MAP[hero.category] || CATEGORIES[0];
    $('v-featured-slot').innerHTML =
      '<article class="v-featured" data-open-post="' + hero.id + '">' +
        '<div class="v-featured-media">' +
          '<img src="' + hero.cover + '" alt="' + esc(hero.title) + '">' +
          '<div class="v-media-badges">' +
            '<span class="v-glass-pill"><i></i><span>置顶推荐</span></span>' +
            '<span class="v-glass-pill">' + hero.readMin + ' 分钟阅读</span>' +
          '</div>' +
        '</div>' +
        '<div class="v-featured-body">' +
          '<div class="v-meta-row"><span class="cat-pill ' + hc.tone + '">' + hc.name + '</span><span class="v-meta-line"><span>' + hero.date + '</span><span>·</span><span>' + hero.words + ' 字</span></span></div>' +
          '<h2>' + esc(hero.title) + '</h2>' +
          '<p>' + esc(hero.excerpt) + '</p>' +
          '<div class="v-featured-foot">' +
            '<div class="v-tags">' + (hero.tags || []).map(function (t) { return '<span>#' + esc(t) + '</span>'; }).join('') + '</div>' +
            '<span class="v-read-cta"><span>立即阅读</span><svg class="icon"><use href="#i-arrow-right"/></svg></span>' +
          '</div>' +
        '</div>' +
      '</article>';

    $('v-home-cats').innerHTML = CATEGORIES.map(function (c) {
      var lbl = c.id === 'all' ? '全部' : c.name;
      return '<button class="v-cat-btn' + (state.homeCat === c.id ? ' active' : '') + '" type="button" data-home-cat="' + c.id + '">' + lbl + '</button>';
    }).join('');

    var list = state.homeCat === 'all'
      ? posts.slice(1, 7)
      : posts.filter(function (p) { return p.category === state.homeCat; }).slice(0, 6);
    $('v-home-grid').innerHTML = list.map(renderPostCard).join('');

    renderSeriesCards($('v-home-series'));

    $('v-home-notes').innerHTML = TECH_NOTES.slice(0, 3).map(function (n) {
      return '<button class="v-mini-note" type="button" data-v-nav="notes">' +
        '<div class="v-mini-note-top"><strong>' + esc(n.title) + '</strong><time>' + n.date.slice(5) + '</time></div>' +
        '<p>' + esc(n.body) + '</p>' +
      '</button>';
    }).join('');

    $('v-home-guestbook').innerHTML = guestbookEntries().slice(0, 3).map(function (g) {
      var ini = esc((g.author || '访').trim().slice(0, 1).toUpperCase());
      return '<div class="v-gb-mini-item">' +
        '<div class="v-gb-mini-head"><div class="v-gb-author"><span class="v-gb-avatar">' + ini + '</span><strong>' + esc(g.author) + '</strong></div><span>' + esc(g.role || '访客') + ' · ' + esc(g.time) + '</span></div>' +
        '<p>' + esc(g.text) + '</p>' +
      '</div>';
    }).join('');
  }

  /* ---------- VIEW 2: All Articles & Archive ---------- */
  function renderArticles() {
    var posts = allPosts().slice();
    $('v-articles-sub').textContent = '共收录 ' + posts.length + ' 篇原创技术与设计长文，支持按分类、标签或收藏快速筛选。';

    $('v-art-cats').innerHTML = CATEGORIES.map(function (c) {
      var cnt = c.id === 'all' ? posts.length : posts.filter(function (p) { return p.category === c.id; }).length;
      return '<button class="v-cat-btn' + (state.artCat === c.id ? ' active' : '') + '" type="button" data-art-cat="' + c.id + '">' + c.name + ' (' + cnt + ')</button>';
    }).join('');

    var tagMap = {};
    posts.forEach(function (p) { (p.tags || []).forEach(function (t) { tagMap[t] = (tagMap[t] || 0) + 1; }); });
    var topTags = Object.keys(tagMap).sort(function (a, b) { return tagMap[b] - tagMap[a]; }).slice(0, 9);
    if (state.artTag && topTags.indexOf(state.artTag) === -1) topTags.push(state.artTag);
    $('v-art-tags').innerHTML =
      '<button class="v-tag-btn' + (!state.artTag ? ' active' : '') + '" type="button" data-art-tag="">全部标签</button>' +
      topTags.map(function (t) {
        return '<button class="v-tag-btn' + (state.artTag === t ? ' active' : '') + '" type="button" data-art-tag="' + esc(t) + '">#' + esc(t) + '</button>';
      }).join('');

    var list = posts;
    if (state.artCat !== 'all') list = list.filter(function (p) { return p.category === state.artCat; });
    if (state.artTag) list = list.filter(function (p) { return (p.tags || []).indexOf(state.artTag) !== -1; });
    if (state.artSort === 'saved') list = list.filter(function (p) { return isSaved(p.id); });
    if (state.artSort === 'popular') list.sort(function (a, b) { return likesOf(b) - likesOf(a); });
    else list.sort(function (a, b) { return b.date.localeCompare(a.date); });

    var host = $('v-articles-list');
    if (!list.length) {
      host.innerHTML = '<div class="v-panel" style="text-align:center;padding:36px;color:var(--ink-3)">暂无匹配的文章，试试切换分类或清除筛选。</div>';
      return;
    }

    if (state.artLayout === 'timeline') {
      var groups = {};
      list.forEach(function (p) {
        var ym = p.date.slice(0, 7);
        (groups[ym] = groups[ym] || []).push(p);
      });
      host.innerHTML = '<div class="v-timeline-list">' + Object.keys(groups).map(function (ym) {
        var rows = groups[ym];
        return '<section class="v-archive-group">' +
          '<header class="v-archive-head"><span>' + ym + '</span><small>' + rows.length + ' 篇</small></header>' +
          rows.map(function (p) {
            var c = CAT_MAP[p.category] || CATEGORIES[0];
            return '<button class="v-archive-row" type="button" data-open-post="' + p.id + '">' +
              '<time>' + p.date.slice(5) + '</time>' +
              '<strong>' + esc(p.title) + '</strong>' +
              '<span class="cat-pill ' + c.tone + '">' + c.name + '</span>' +
              '<span class="v-arch-min">' + p.readMin + ' 分钟</span>' +
            '</button>';
          }).join('') +
        '</section>';
      }).join('') + '</div>';
    } else {
      host.innerHTML = '<div class="v-post-grid">' + list.map(renderPostCard).join('') + '</div>';
    }
  }

  /* ---------- VIEW 3 & 4: Series & Tech Notes ---------- */
  function renderSeriesView() { renderSeriesCards($('v-series-full')); }

  function renderNotesView() {
    $('v-notes-full').innerHTML = TECH_NOTES.map(function (n) {
      return '<article class="v-note-card">' +
        '<div class="v-note-head"><div style="display:flex;align-items:center;gap:9px"><span class="cat-pill cyan">' + n.tag + '</span><strong>' + esc(n.title) + '</strong></div><time>' + n.date + '</time></div>' +
        '<p>' + esc(n.body) + '</p>' +
        '<div class="code-block"><div class="code-head"><span>' + n.tag + ' snippet</span><button class="code-copy-btn" type="button" data-copy-code>复制代码</button></div><pre><code>' + esc(n.code) + '</code></pre></div>' +
      '</article>';
    }).join('');
  }

  /* ---------- VIEW 5: About & Visitor Guestbook ---------- */
  function renderAbout() {
    $('v-about-cards').innerHTML =
      '<section class="v-list-card"><h3><span>开源作品与原型</span><small>PROJECTS</small></h3>' +
        PROJECTS.map(function (pr) {
          return '<a class="v-sub-item" href="' + pr.href + '"><div><strong>' + esc(pr.name) + '</strong><span>' + esc(pr.desc) + '</span></div><span class="v-star">' + pr.star + '</span></a>';
        }).join('') +
      '</section>' +
      '<section class="v-list-card"><h3><span>友情链接</span><small>BLOGROLL</small></h3>' +
        FRIENDS.map(function (fr) {
          return '<div class="v-sub-item"><div><strong>' + esc(fr.name) + '</strong><span>' + esc(fr.desc) + '</span></div><span class="v-badge">' + fr.tag + '</span></div>';
        }).join('') +
      '</section>';

    var entries = guestbookEntries();
    $('v-gb-count').textContent = entries.length + ' 条留言';
    $('v-gb-list').innerHTML = entries.map(function (g) {
      var ini = esc((g.author || '访').trim().slice(0, 1).toUpperCase());
      return '<article class="v-gb-entry">' +
        '<div class="v-gb-entry-head"><div class="v-gb-author"><span class="v-gb-avatar">' + ini + '</span><strong>' + esc(g.author) + '</strong><span>' + esc(g.role || '路过的访客') + '</span></div><time>' + esc(g.time) + '</time></div>' +
        '<p>' + esc(g.text) + '</p>' +
      '</article>';
    }).join('');
  }

  /* ---------- VIEW 6: Immersive Distraction-Free Reader ---------- */
  function renderReader() {
    var post = postById(state.activePostId);
    var c = CAT_MAP[post.category] || CATEGORIES[0];
    var posts = allPosts();
    var idx = posts.findIndex(function (p) { return p.id === post.id; });
    var prev = idx > 0 ? posts[idx - 1] : null;
    var next = idx < posts.length - 1 ? posts[idx + 1] : null;
    var cmts = commentsOf(post);
    var related = posts.filter(function (p) { return p.id !== post.id; }).slice(0, 3);
    var isPaper = studio && studio.currentThemeId() === 'paper';

    $('v-reader-layout').dataset.font = state.readerFont;

    $('v-reader-rail').innerHTML =
      '<button class="v-rail-btn' + (isLiked(post.id) ? ' is-on' : '') + '" type="button" data-like-post="' + post.id + '" title="赞赏这篇文章"><svg class="icon"><use href="#i-heart"/></svg><span>' + likesOf(post) + '</span></button>' +
      '<button class="v-rail-btn' + (isSaved(post.id) ? ' is-on' : '') + '" type="button" data-save-post="' + post.id + '" title="加入收藏"><svg class="icon"><use href="#i-bookmark"/></svg><span>' + (isSaved(post.id) ? '已藏' : '收藏') + '</span></button>' +
      '<div class="v-rail-sep"></div>' +
      '<button class="v-rail-btn" type="button" id="v-font-cycle" title="切换正文字号"><svg class="icon"><use href="#i-type"/></svg><span>' + (state.readerFont === 'sm' ? '小' : state.readerFont === 'lg' ? '大' : '中') + '</span></button>' +
      '<button class="v-rail-btn' + (isPaper ? ' is-on' : '') + '" type="button" id="v-paper-toggle" title="切换暖纸/暗色阅读"><svg class="icon"><use href="#i-sun"/></svg><span>' + (isPaper ? '暖纸' : '暗色') + '</span></button>' +
      '<button class="v-rail-btn" type="button" id="v-copy-link" title="复制文章链接"><svg class="icon"><use href="#i-share"/></svg><span>分享</span></button>';

    $('v-reader-article').innerHTML =
      '<button class="v-reader-back" type="button" data-v-nav="articles"><svg class="icon"><use href="#i-arrow-left"/></svg><span>返回全部文章</span></button>' +
      '<header class="v-reader-header">' +
        '<div class="v-meta-row"><span class="cat-pill ' + c.tone + '">' + c.name + '</span><span class="v-meta-line"><span>' + post.date + '</span><span>·</span><span>' + post.readMin + ' 分钟阅读</span><span>·</span><span>' + post.words + ' 字</span></span></div>' +
        '<h1>' + esc(post.title) + '</h1>' +
        '<p class="v-reader-lead">' + esc(post.excerpt) + '</p>' +
        '<div class="v-reader-author-row">' +
          '<div class="v-author-pill"><span class="v-logo sm">LY</span><strong>林砚 · Lcan</strong><span>架构师 &amp; 界面设计师</span></div>' +
          '<div class="v-tags">' + (post.tags || []).map(function (t) { return '<button class="v-tag-btn" style="height:22px" type="button" data-jump-tag="' + esc(t) + '">#' + esc(t) + '</button>'; }).join('') + '</div>' +
        '</div>' +
      '</header>' +
      '<figure class="v-reader-banner"><img src="' + post.cover + '" alt="' + esc(post.title) + '"><figcaption>' + esc(post.coverCaption || post.title) + '</figcaption></figure>' +
      '<div class="v-prose-card"><div class="prose" id="v-article-prose">' + post.bodyHtml + '</div></div>' +
      '<div class="v-engage-card">' +
        '<p>觉得这篇内容有启发？点个赞或收藏，欢迎在下方继续讨论。</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="v-btn' + (isLiked(post.id) ? ' primary' : '') + '" type="button" data-like-post="' + post.id + '"><svg class="icon"><use href="#i-heart"/></svg><span>赞赏 ' + likesOf(post) + '</span></button>' +
          '<button class="v-btn" type="button" data-save-post="' + post.id + '"><svg class="icon"><use href="#i-bookmark"/></svg><span>' + (isSaved(post.id) ? '已收藏' : '加入收藏') + '</span></button>' +
        '</div>' +
      '</div>' +
      '<div class="v-pn-grid">' +
        (prev ? '<button class="v-pn-card" type="button" data-open-post="' + prev.id + '"><small>← 上一篇</small><strong>' + esc(prev.title) + '</strong></button>' : '<div></div>') +
        (next ? '<button class="v-pn-card is-next" type="button" data-open-post="' + next.id + '"><small>下一篇 →</small><strong>' + esc(next.title) + '</strong></button>' : '<div></div>') +
      '</div>' +
      '<section class="v-comments-card">' +
        '<h3><span>读者讨论</span> <span class="v-count-pill">' + cmts.length + '</span></h3>' +
        '<form class="v-cmt-form" id="v-cmt-form" autocomplete="off">' +
          '<div class="v-cmt-row">' +
            '<input class="v-input" id="v-cmt-name" type="text" placeholder="你的称呼（默认：访客）">' +
            '<input class="v-input" id="v-cmt-text" type="text" placeholder="写下你的想法、补充或提问…">' +
          '</div>' +
          '<div style="display:flex;justify-content:flex-end"><button class="v-btn sm primary" type="submit">发表评论</button></div>' +
        '</form>' +
        '<div class="v-gb-list">' +
          (cmts.length ? cmts.map(function (cm) {
            return '<div class="v-gb-entry"><div class="v-gb-entry-head"><div class="v-gb-author"><strong>' + esc(cm.author) + '</strong></div><time>' + esc(cm.time) + '</time></div><p>' + esc(cm.text) + '</p></div>';
          }).join('') : '<div style="font-size:13px;color:var(--ink-4)">还没有讨论，来发表第一条评论吧。</div>') +
        '</div>' +
      '</section>';

    var tocHtml = (post.toc && post.toc.length)
      ? post.toc.map(function (h, i) {
          return '<button class="v-toc-btn' + (i === 0 ? ' active' : '') + '" type="button" data-toc-id="' + h.id + '">' + esc(h.text) + '</button>';
        }).join('')
      : '<div style="font-size:12px;color:var(--ink-4)">本文无分节目录</div>';

    $('v-reader-toc').innerHTML =
      '<div class="v-toc-card">' +
        '<div class="v-toc-head"><span>文章目录</span><small id="v-toc-pct">0%</small></div>' +
        '<div class="v-toc-list" id="v-toc-list">' + tocHtml + '</div>' +
      '</div>' +
      '<div class="v-toc-card">' +
        '<div class="v-toc-head"><span>延伸阅读</span></div>' +
        related.map(function (p) {
          return '<button class="v-rel-btn" type="button" data-open-post="' + p.id + '"><strong>' + esc(p.title) + '</strong><span>' + p.date + ' · ' + p.readMin + ' 分钟</span></button>';
        }).join('') +
      '</div>';

    $('v-mob-toc-body').innerHTML = '<div class="v-toc-list">' + tocHtml + '</div>';
    $('v-mob-reader-bar').innerHTML =
      '<button class="v-mob-act" type="button" data-v-nav="home"><svg class="icon"><use href="#i-arrow-left"/></svg><span>返回</span></button>' +
      '<button class="v-mob-act' + (isLiked(post.id) ? ' is-on' : '') + '" type="button" data-like-post="' + post.id + '"><svg class="icon"><use href="#i-heart"/></svg><span>' + likesOf(post) + '</span></button>' +
      '<button class="v-mob-act' + (isSaved(post.id) ? ' is-on' : '') + '" type="button" data-save-post="' + post.id + '"><svg class="icon"><use href="#i-bookmark"/></svg><span>' + (isSaved(post.id) ? '已藏' : '收藏') + '</span></button>' +
      '<button class="v-mob-act" type="button" id="v-mob-toc-open"><svg class="icon"><use href="#i-toc"/></svg><span>目录</span></button>' +
      '<button class="v-mob-act" type="button" id="v-mob-share"><svg class="icon"><use href="#i-share"/></svg><span>分享</span></button>';

    $('v-cmt-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var text = ($('v-cmt-text').value || '').trim();
      if (!text) return;
      var author = ($('v-cmt-name').value || '').trim() || '访客';
      var now = new Date();
      var stamp = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0') + ' ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      state.commentsByPost[post.id] = (state.commentsByPost[post.id] || []).concat([{ author: author, time: stamp, text: text }]);
      saveState();
      renderReader();
      showToast('评论已发布并保存在本地', true);
    });
  }

  /* ---------- Navigation & Scroll Spy ---------- */
  function closeMobMenu() {
    $('v-mob-drawer').hidden = true;
    $('v-mob-menu-btn').setAttribute('aria-expanded', 'false');
  }
  function closeTocSheet() { $('v-app').classList.remove('toc-open'); }

  function switchView(viewId, skipScroll) {
    var allowed = { home: 1, articles: 1, series: 1, notes: 1, about: 1, reader: 1 };
    if (!allowed[viewId]) viewId = 'home';
    state.view = viewId;
    closeMobMenu();
    closeTocSheet();

    document.querySelectorAll('.v-view').forEach(function (v) {
      v.classList.toggle('active', v.id === 'view-' + viewId);
    });
    document.querySelectorAll('[data-v-nav]').forEach(function (el) {
      if (el.classList.contains('v-nav-link') || el.classList.contains('v-mob-link')) {
        var target = el.getAttribute('data-v-nav');
        el.classList.toggle('active', target === viewId || (target === 'articles' && viewId === 'reader'));
      }
    });

    $('v-app').classList.toggle('in-reader', viewId === 'reader');
    $('v-progress').classList.toggle('is-active', viewId === 'reader');
    if (viewId !== 'reader') $('v-progress-fill').style.width = '0%';

    if (viewId === 'home') renderHome();
    if (viewId === 'articles') renderArticles();
    if (viewId === 'series') renderSeriesView();
    if (viewId === 'notes') renderNotesView();
    if (viewId === 'about') renderAbout();
    if (viewId === 'reader') renderReader();

    if (!skipScroll) window.scrollTo({ top: 0, behavior: 'auto' });
    updateScrollProgress();
  }

  function openPost(id) {
    state.activePostId = id;
    switchView('reader');
  }

  function updateScrollProgress() {
    if (state.view !== 'reader') return;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var pct = Math.max(0, Math.min(100, Math.round((window.scrollY / max) * 100)));
    $('v-progress-fill').style.width = pct + '%';
    if ($('v-toc-pct')) $('v-toc-pct').textContent = pct + '%';

    var headings = Array.from(document.querySelectorAll('#v-article-prose h2[id], #v-article-prose h3[id]'));
    var activeId = headings[0]?.id || '';
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top <= 120) activeId = headings[i].id;
    }
    document.querySelectorAll('#v-toc-list .v-toc-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-toc-id') === activeId);
    });
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });

  /* ---------- Theme Popover & Command Search ---------- */
  var pop = $('popover'), popAnchor = null;
  function closePop() {
    pop.classList.remove('open');
    if (popAnchor) { popAnchor.setAttribute('aria-expanded', 'false'); popAnchor = null; }
  }
  $('theme-toggle').addEventListener('click', function () {
    if (popAnchor === this && pop.classList.contains('open')) { closePop(); return; }
    closePop();
    popAnchor = this;
    this.setAttribute('aria-expanded', 'true');
    pop.innerHTML = studio ? studio.themeMenu() : '';
    pop.classList.add('open');
    var r = this.getBoundingClientRect(), pw = pop.offsetWidth || 248;
    pop.style.left = Math.max(8, Math.min(r.right - pw, window.innerWidth - pw - 8)) + 'px';
    pop.style.top = (r.bottom + 8) + 'px';
  });

  var cmdItems = [];
  var cmdPalette = studio && studio.commandPalette ? studio.commandPalette($('cmd-list'), function () {
    var q = ($('cmd-input').value || '').trim().toLowerCase();
    var items = allPosts().map(function (p) {
      return { label: p.title, tag: (CAT_MAP[p.category]?.name || '文章'), run: function () { openPost(p.id); } };
    }).concat(SERIES.map(function (s) {
      return { label: '专栏 · ' + s.title, tag: '专栏', run: function () { switchView('series'); } };
    })).concat((studio.themes || []).map(function (t) {
      return { label: '切换主题 · ' + t.name, tag: 'Theme', run: function () { studio.applyTheme(t.id, true); syncThemeName(); showToast('主题已切换至 ' + t.name, true); } };
    })).concat([
      { label: '打开访客留言板', tag: '留言', run: function () { switchView('about'); } },
      { label: '切换到作者工作台', tag: 'Studio', run: function () { window.location.href = './index.html'; } }
    ]);
    cmdItems = items.filter(function (it) {
      return studio.matchesQuery ? studio.matchesQuery(q, it.label + ' ' + it.tag) : (!q || (it.label + it.tag).toLowerCase().indexOf(q) !== -1);
    });
    $('cmd-list').innerHTML = cmdItems.length
      ? cmdItems.map(function (it, idx) { return '<button class="cmd-row" type="button" data-ci="' + idx + '"><span>' + esc(it.label) + '</span><span class="tag">' + esc(it.tag) + '</span></button>'; }).join('')
      : '<div class="no-matches">没有找到匹配的文章或主题</div>';
  }) : null;

  $('v-search-btn').addEventListener('click', function () { if (cmdPalette) cmdPalette.open(); });
  $('cmd-list').addEventListener('click', function (e) {
    var row = e.target.closest('[data-ci]');
    if (!row) return;
    $('cmd-modal').close();
    var item = cmdItems[Number(row.getAttribute('data-ci'))];
    if (item) item.run();
  });

  /* ---------- Forms & Button Wiring ---------- */
  $('v-mob-menu-btn').addEventListener('click', function () {
    var willOpen = $('v-mob-drawer').hidden;
    $('v-mob-drawer').hidden = !willOpen;
    this.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  });
  $('v-mob-toc-close').addEventListener('click', closeTocSheet);
  $('v-toc-backdrop').addEventListener('click', closeTocSheet);

  $('vh-read-featured').addEventListener('click', function () { openPost(allPosts()[0].id); });
  $('vh-sub-jump').addEventListener('click', function () {
    $('v-footer').scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(function () { $('v-footer-email').focus(); }, 350);
  });
  $('v-about-rss').addEventListener('click', function () { showToast('RSS 订阅源已就绪 (/blog/rss.xml)', true); });
  $('v-about-email').addEventListener('click', function () {
    if (studio && studio.copyText) studio.copyText('lcan@pancloud.studio', function () { showToast('已复制邮箱 lcan@pancloud.studio', true); });
  });

  $('v-footer-sub-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = ($('v-footer-email').value || '').trim();
    if (!v) { showToast('请输入有效的邮箱地址'); return; }
    $('v-footer-email').value = '';
    showToast('订阅成功！每月精选长文将发送至 ' + v, true);
  });

  $('v-gb-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = ($('v-gb-name').value || '').trim();
    var role = ($('v-gb-role').value || '').trim();
    var text = ($('v-gb-text').value || '').trim();
    if (!name || !text) { showToast('请填写称呼和留言内容'); return; }
    var now = new Date();
    var stamp = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    state.customGuestbook.unshift({ author: name, role: role || '路过的访客', time: stamp, text: text });
    saveGuestbook();
    $('v-gb-name').value = '';
    $('v-gb-role').value = '';
    $('v-gb-text').value = '';
    renderAbout();
    showToast('留言已发布，感谢来访！', true);
  });

  $('v-art-sort').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sort]'); if (!b) return;
    state.artSort = b.getAttribute('data-sort');
    this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x === b); });
    renderArticles();
  });
  $('v-art-layout').addEventListener('click', function (e) {
    var b = e.target.closest('[data-layout]'); if (!b) return;
    state.artLayout = b.getAttribute('data-layout');
    this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('active', x === b); });
    renderArticles();
  });

  /* ---------- Delegated Click Handlers ---------- */
  document.addEventListener('click', function (e) {
    if (pop.classList.contains('open') && !pop.contains(e.target) && !(popAnchor && popAnchor.contains(e.target))) closePop();

    var pt = e.target.closest('[data-pick-theme]');
    if (pt && studio) {
      studio.applyTheme(pt.getAttribute('data-pick-theme'), true);
      syncThemeName();
      closePop();
      if (state.view === 'reader') renderReader();
      showToast('外观主题已同步切换', true);
      return;
    }

    var copyCode = e.target.closest('[data-copy-code]');
    if (copyCode) {
      var code = copyCode.closest('.code-block')?.querySelector('pre code')?.textContent || '';
      if (studio && studio.copyText) studio.copyText(code, function () { showToast('代码已复制到剪贴板', true); });
      return;
    }

    if (e.target.closest('#v-copy-link') || e.target.closest('#v-mob-share')) {
      var url = location.href.split('#')[0] + '#post/' + state.activePostId;
      if (studio && studio.copyText) studio.copyText(url, function () { showToast('文章链接已复制，欢迎分享', true); });
      return;
    }

    if (e.target.closest('#v-font-cycle')) {
      var order = ['sm', 'md', 'lg'];
      var next = order[(order.indexOf(state.readerFont) + 1) % order.length];
      state.readerFont = next;
      saveState();
      renderReader();
      showToast('正文字号已切换为：' + (next === 'sm' ? '紧凑小号' : next === 'lg' ? '舒展大号' : '标准中号'));
      return;
    }

    if (e.target.closest('#v-paper-toggle') && studio) {
      var targetTheme = studio.currentThemeId() === 'paper' ? 'dark' : 'paper';
      studio.applyTheme(targetTheme, true);
      syncThemeName();
      renderReader();
      showToast(targetTheme === 'paper' ? '已切换至 Warm Paper 暖纸护眼模式' : '已切换至 Islands Dark 暗色阅读模式', true);
      return;
    }

    if (e.target.closest('#v-mob-toc-open')) {
      $('v-app').classList.add('toc-open');
      return;
    }

    var likeBtn = e.target.closest('[data-like-post]');
    if (likeBtn) {
      e.stopPropagation();
      var lid = likeBtn.getAttribute('data-like-post');
      var pos = state.likedIds.indexOf(lid);
      if (pos === -1) { state.likedIds.push(lid); state.extraLikes[lid] = (state.extraLikes[lid] || 0) + 1; showToast('感谢赞赏 ♥', true); }
      else { state.likedIds.splice(pos, 1); state.extraLikes[lid] = Math.max(0, (state.extraLikes[lid] || 1) - 1); }
      saveState();
      if (state.view === 'home') renderHome();
      if (state.view === 'articles') renderArticles();
      if (state.view === 'reader') renderReader();
      return;
    }

    var saveBtn = e.target.closest('[data-save-post]');
    if (saveBtn) {
      e.stopPropagation();
      var sid = saveBtn.getAttribute('data-save-post');
      var sp = state.savedIds.indexOf(sid);
      if (sp === -1) { state.savedIds.push(sid); showToast('已加入本地收藏夹', true); }
      else { state.savedIds.splice(sp, 1); showToast('已移出收藏夹'); }
      saveState();
      if (state.view === 'home') renderHome();
      if (state.view === 'articles') renderArticles();
      if (state.view === 'reader') renderReader();
      return;
    }

    var hCat = e.target.closest('[data-home-cat]');
    if (hCat) { state.homeCat = hCat.getAttribute('data-home-cat'); renderHome(); return; }

    var aCat = e.target.closest('[data-art-cat]');
    if (aCat) { state.artCat = aCat.getAttribute('data-art-cat'); renderArticles(); return; }

    var aTag = e.target.closest('[data-art-tag]');
    if (aTag) { state.artTag = aTag.getAttribute('data-art-tag'); renderArticles(); return; }

    var jTag = e.target.closest('[data-jump-tag]');
    if (jTag) {
      state.artCat = 'all';
      state.artTag = jTag.getAttribute('data-jump-tag');
      switchView('articles');
      return;
    }

    var tocBtn = e.target.closest('[data-toc-id]');
    if (tocBtn) {
      var target = document.getElementById(tocBtn.getAttribute('data-toc-id'));
      if (target) { closeTocSheet(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      return;
    }

    var postEl = e.target.closest('[data-open-post]');
    if (postEl) { openPost(postEl.getAttribute('data-open-post')); return; }

    var navEl = e.target.closest('[data-v-nav]');
    if (navEl) {
      e.preventDefault();
      switchView(navEl.getAttribute('data-v-nav'));
      return;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closePop(); closeMobMenu(); closeTocSheet(); }
  });

  function syncThemeName() {
    if (!studio) return;
    var cur = studio.themeMap[studio.currentThemeId()];
    if (cur && $('theme-pill-name')) $('theme-pill-name').textContent = cur.short;
  }

  function applyHash() {
    var h = (location.hash || '').replace(/^#/, '');
    if (h.indexOf('post/') === 0) { openPost(h.slice(5)); return; }
    if (h && /^(home|articles|series|notes|about)$/.test(h)) { switchView(h); return; }
    switchView('home');
  }

  window.addEventListener('hashchange', applyHash);
  syncThemeName();
  applyHash();
  window.addEventListener('DOMContentLoaded', function () {
    if (window.StudioI18n) window.StudioI18n.onChange(function () { switchView(state.view, true); });
  });
})();
