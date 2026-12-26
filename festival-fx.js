/* ============================================================================
   PANCLOUD Studio · Shared Chinese & International Festival Atmosphere Engine
   1. 60fps Multi-Holiday Canvas Particles (10 Chinese & International Festivals)
   2. Interactive UI Component Holiday Accents (Composer Rim/Art, Search Glow,
      Card Top Sheen, Click Micro-Bursts) — Controlled via `festivalUiAccents`
   3. Titlebar Festive Micro-Emblem — Controlled via `festivalBadge`
   4. Master OFF Switch & Reduced-Motion Clean Shutdown across all 3 pages
   ============================================================================ */
(function () {
  var PREF_KEY = 'pancloud-studio-prefs';

  var FESTIVALS = [
    /* Chinese Traditional & National Holidays (5) */
    { id: 'spring',     region: 'cn',   name: '春节',     sub: '瑞雪红灯 · 柔光烟花', dates: '01.20 – 02.20', badge: '新春',   uiTag: '新春',   accentDark: '#F26457', accentLight: '#C93228', accent2: '#F2C96B', accent2Light: '#C98A1C', icon: 'lantern' },
    { id: 'dragonboat', region: 'cn',   name: '端午',     sub: '翠叶清风 · 艾草安康', dates: '05.25 – 06.20', badge: '端午',   uiTag: '端午',   accentDark: '#52C488', accentLight: '#1D7A4C', accent2: '#9BE0B6', accent2Light: '#288C64', icon: 'bamboo' },
    { id: 'qixi',       region: 'cn',   name: '七夕',     sub: '鹊桥星河 · 微光流星', dates: '08.05 – 08.28', badge: '七夕',   uiTag: '星河',   accentDark: '#D49BFF', accentLight: '#7D42C4', accent2: '#F5A9C9', accent2Light: '#C94D84', icon: 'stars' },
    { id: 'midautumn',  region: 'cn',   name: '中秋',     sub: '明月桂香 · 暖灯微升', dates: '09.10 – 10.05', badge: '中秋',   uiTag: '桂月',   accentDark: '#F2C36B', accentLight: '#B87212', accent2: '#F7DF9C', accent2Light: '#D18F2A', icon: 'moon' },
    { id: 'national',   region: 'cn',   name: '国庆',     sub: '金秋华彩 · 礼花轻绽', dates: '10.01 – 10.07', badge: '国庆',   uiTag: '华诞',   accentDark: '#EE5D52', accentLight: '#C42E24', accent2: '#F4C95D', accent2Light: '#C48A18', icon: 'ribbon' },
    /* International & Seasonal Holidays (5) */
    { id: 'christmas',  region: 'intl', name: '圣诞季',   sub: '冬夜初雪 · 冰晶视差', dates: '12.15 – 12.28', badge: '圣诞季', uiTag: '圣诞季', accentDark: '#9AD4FF', accentLight: '#2E72C9', accent2: '#7CD9A5', accent2Light: '#1E8254', icon: 'snow' },
    { id: 'newyear',    region: 'intl', name: '元旦跨年', sub: '流金香槟 · 焕新星芒', dates: '12.29 – 01.05', badge: '跨年',   uiTag: '跨年',   accentDark: '#F2C96B', accentLight: '#B07414', accent2: '#9EC5FF', accent2Light: '#306CE0', icon: 'spark' },
    { id: 'valentine',  region: 'intl', name: '情人节',   sub: '樱粉花瓣 · 轻柔漫舞', dates: '02.10 – 02.16', badge: '情人节', uiTag: '情人节', accentDark: '#F58FB1', accentLight: '#C83E6B', accent2: '#FFD1E0', accent2Light: '#DE688E', icon: 'heart' },
    { id: 'sakura',     region: 'intl', name: '樱花季',   sub: '春分吹雪 · 漫樱斜风', dates: '03.20 – 04.20', badge: '樱花季', uiTag: '樱花季', accentDark: '#FFB7CE', accentLight: '#C9567B', accent2: '#FFE3EC', accent2Light: '#DF7A9B', icon: 'sakura' },
    { id: 'halloween',  region: 'intl', name: '万圣夜',   sub: '暮光萤火 · 暖橙微芒', dates: '10.25 – 11.02', badge: '万圣夜', uiTag: '万圣夜', accentDark: '#F79A4A', accentLight: '#C25B12', accent2: '#B48EFF', accent2Light: '#7645C4', icon: 'pumpkin' }
  ];

  var FEST_MAP = {};
  FESTIVALS.forEach(function (f) { FEST_MAP[f.id] = f; });

  var ICONS_SVG = {
    lantern: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M8 1.5v2M5.5 3.5h5M4.5 5.5c0-1.1 1.6-2 3.5-2s3.5.9 3.5 2v4c0 1.1-1.6 2-3.5 2s-3.5-.9-3.5-2v-4Z"/><path d="M8 3.5v8M6 12.2h4M8 12.2v2.3"/></svg>',
    bamboo:  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 13C5 7 9.5 3.5 13.5 2.5c-.5 4-3.5 8.5-10.5 10.5Z"/><path d="M3.5 12.5 10 6"/></svg>',
    stars:   '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><path d="M6 2.5l1 2.7L9.7 6 7 7l-1 2.7L5 7 2.3 6 5 5.2 6 2.5Z"/><path d="M11.5 8.5l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6.6-1.7Z"/></svg>',
    moon:    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M12.5 9.8A5.4 5.4 0 0 1 6.2 3.5a5.8 5.8 0 1 0 6.3 6.3Z"/><circle cx="11.5" cy="4.2" r=".8" fill="currentColor" stroke="none"/></svg>',
    ribbon:  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2.2 1.6 3.3 3.6.5-2.6 2.5.6 3.6L8 10.4 4.8 12.1l.6-3.6L2.8 6l3.6-.5L8 2.2Z"/></svg>',
    snow:    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><path d="M8 2v12M2.8 5l10.4 6M13.2 5 2.8 11M6.6 3.4 8 4.8l1.4-1.4M6.6 12.6 8 11.2l1.4 1.4"/></svg>',
    spark:   '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M8 2v12M2 8h12M4.2 4.2l7.6 7.6M11.8 4.2 4.2 11.8"/></svg>',
    heart:   '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13.2S2.5 9.8 2.5 5.8A3 3 0 0 1 8 4.1a3 3 0 0 1 5.5 1.7c0 4-5.5 7.4-5.5 7.4Z"/></svg>',
    sakura:  '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><circle cx="8" cy="8" r="1.4"/><path d="M8 2.5c1.5 0 2 2.2 0 4.1-2-1.9-1.5-4.1 0-4.1ZM13.2 6.3c.5 1.4-1.4 2.6-3.8 1.3 1.2-2.5 3.3-2.7 3.8-1.3ZM11.2 12.5c-1.2.9-2.9-.5-2.4-3.2 2.7.4 3.6 2.3 2.4 3.2ZM4.8 12.5c-1.2-.9-.3-2.8 2.4-3.2.5 2.7-1.2 4.1-2.4 3.2ZM2.8 6.3c.5-1.4 2.6-1.2 3.8 1.3-2.4 1.3-4.3.1-3.8-1.3Z"/></svg>',
    pumpkin: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M8 3.5c0-1 .7-1.8 1.6-2"/><ellipse cx="8" cy="9" rx="5.2" ry="4"/><path d="M8 5v8"/></svg>'
  };

  function detectDateFestival(dateObj) {
    var d = dateObj || new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    var md = m * 100 + day;
    if (md >= 1229 || md <= 105) return 'newyear';
    if (md >= 1215 && md <= 1228) return 'christmas';
    if (md >= 120 && md <= 220) {
      if (md >= 210 && md <= 216) return 'valentine';
      return 'spring';
    }
    if (md >= 320 && md <= 420) return 'sakura';
    if (md >= 525 && md <= 620) return 'dragonboat';
    if (md >= 805 && md <= 828) return 'qixi';
    if (md >= 1001 && md <= 1007) return 'national';
    if (md >= 910 && md <= 1005) return 'midautumn';
    if (md >= 1025 && md <= 1102) return 'halloween';
    return 'christmas';
  }

  function readConfig() {
    var cfg = {
      festivalEnabled: false,
      festivalMode: 'auto',
      festivalIntensity: 'subtle',
      festivalBadge: true,
      festivalUiAccents: true
    };
    try {
      var raw = window.localStorage.getItem(PREF_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (typeof p.festivalEnabled === 'boolean') cfg.festivalEnabled = p.festivalEnabled;
        if (p.festivalMode && (p.festivalMode === 'auto' || FEST_MAP[p.festivalMode])) cfg.festivalMode = p.festivalMode;
        if (p.festivalIntensity && /^(subtle|medium|rich)$/.test(p.festivalIntensity)) cfg.festivalIntensity = p.festivalIntensity;
        if (typeof p.festivalBadge === 'boolean') cfg.festivalBadge = p.festivalBadge;
        if (typeof p.festivalUiAccents === 'boolean') cfg.festivalUiAccents = p.festivalUiAccents;
      }
    } catch (e) {}
    return cfg;
  }

  function writeConfig(patch) {
    var base = {};
    try { var raw = window.localStorage.getItem(PREF_KEY); if (raw) base = JSON.parse(raw); } catch (e) {}
    Object.keys(patch).forEach(function (k) { base[k] = patch[k]; });
    try { window.localStorage.setItem(PREF_KEY, JSON.stringify(base)); } catch (e) {}
    refresh();
  }

  function isLightScheme() { return document.documentElement.getAttribute('data-scheme') === 'light'; }
  function isReducedMotion() {
    return document.documentElement.getAttribute('data-motion') === 'reduced' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function resolveFestival(cfg) {
    var c = cfg || readConfig();
    var id = c.festivalMode === 'auto' ? detectDateFestival() : c.festivalMode;
    return FEST_MAP[id] || FEST_MAP.christmas;
  }
  function hexToRgba(hex, a) {
    var n = parseInt(hex.replace('#', ''), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  /* ========================================================================
     Inject Unified CSS for Canvas, Titlebar Chip & Interactive UI Component Accents
     ======================================================================== */
  function injectStyle() {
    if (document.getElementById('festival-fx-style')) return;
    var st = document.createElement('style');
    st.id = 'festival-fx-style';
    st.textContent =
      '#festival-canvas{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:25;opacity:1;transition:opacity .35s ease;}' +
      '#festival-canvas.is-off{opacity:0;display:none;}' +
      '.fest-chip{display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 8px 0 6px;border-radius:var(--r-sm,6px);' +
      'font-size:10.5px;font-weight:600;white-space:nowrap;border:1px solid var(--fest-bd);background:var(--fest-bg);color:var(--fest-fg);' +
      'transition:transform .14s ease,filter .14s ease,opacity .16s ease;text-decoration:none;cursor:pointer;}' +
      '.fest-chip:hover{transform:translateY(-0.5px);filter:brightness(1.08);}' +
      '.fest-chip svg{width:13px;height:13px;flex:none;transform-origin:50% 10%;}' +
      '.fest-chip.is-sway svg{animation:fest-sway 3.2s ease-in-out infinite;}' +
      '@keyframes fest-sway{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}' +
      '@media(max-width:1380px){.fest-chip span{display:none;}.fest-chip{padding:0 5.5px;}}' +
      '@media(max-width:768px){.fest-chip{height:26px;padding:0 5.5px;}.fest-composer-orn span{display:none;}.fest-composer-orn{padding:2px 5px;top:6px;right:8px;}html[data-fest-ui="on"] .composer-box .composer-chips{padding-right:34px;}}' +

      /* ---- Interactive UI Component Holiday Accents (Scoped to html[data-fest-ui="on"]) ---- */
      '@keyframes fest-edge-flow{0%{background-position:0% 50%}100%{background-position:220% 50%}}' +
      '@keyframes fest-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.5px)}}' +

      /* 1. Claude Code Agent Prompt Composer (.composer-box) + Settings Mini Composer */
      'html[data-fest-ui="on"] .composer-box,html[data-fest-ui="on"] .pv-composer{' +
      'position:relative;overflow:hidden;border-color:var(--fest-bd)!important;' +
      'box-shadow:inset 0 1px 0 var(--fest-glow),0 2px 14px -6px var(--fest-soft);' +
      'transition:border-color .18s ease,box-shadow .2s ease;}' +

      'html[data-fest-ui="on"] .composer-box::before,html[data-fest-ui="on"] .pv-composer::before{' +
      'content:"";position:absolute;top:0;left:0;right:0;height:2px;pointer-events:none;z-index:2;' +
      'background:linear-gradient(90deg,transparent 0%,var(--fest-c1) 24%,var(--fest-c2) 50%,var(--fest-c1) 76%,transparent 100%);' +
      'background-size:220% 100%;animation:fest-edge-flow 5.4s linear infinite;opacity:.92;}' +

      'html[data-fest-ui="on"] .composer-box::after{' +
      'content:"";position:absolute;top:-22px;right:-16px;width:180px;height:78px;pointer-events:none;z-index:0;' +
      'background:radial-gradient(ellipse at top right,var(--fest-soft),transparent 72%);opacity:.95;}' +

      'html[data-fest-ui="on"] .composer-box:focus-within{' +
      'border-color:var(--fest-c1)!important;' +
      'box-shadow:0 0 0 2.5px var(--fest-soft),0 10px 26px -10px var(--fest-soft)!important;}' +

      'html[data-fest-ui="on"] .composer-box .composer-chips{padding-right:80px;}' +

      '.fest-composer-orn{position:absolute;top:7px;right:10px;z-index:3;pointer-events:none;' +
      'display:inline-flex;align-items:center;gap:5px;padding:2px 8px 2px 6px;border-radius:99px;' +
      'background:var(--fest-bg);border:1px solid var(--fest-bd);color:var(--fest-c1);' +
      'font-size:10px;font-weight:600;letter-spacing:.01em;backdrop-filter:blur(4px);}' +
      '.fest-composer-orn svg{width:12.5px;height:12.5px;flex:none;transform-origin:50% 12%;}' +
      '.fest-composer-orn.is-sway svg{animation:fest-sway 3.2s ease-in-out infinite;}' +
      '.fest-composer-orn:not(.is-sway) svg{animation:fest-float 3s ease-in-out infinite;}' +

      /* Subtle festive halo on Claude Send button & Permission Gate */
      'html[data-fest-ui="on"] #send-btn:hover{box-shadow:0 0 0 2px var(--fest-soft),0 4px 14px -2px var(--fest-bd);}' +
      'html[data-fest-ui="on"] .composer-box .c-pill.is-on{border-color:var(--fest-bd);}' +

      /* 2. PanCloud Console & Settings Search Bars + Terminal Input + Active Tab + Telemetry Card */
      'html[data-fest-ui="on"] .search-everywhere,html[data-fest-ui="on"] .search-box,html[data-fest-ui="on"] .cmd-bar{' +
      'position:relative;overflow:hidden;}' +
      'html[data-fest-ui="on"] .search-everywhere::before,html[data-fest-ui="on"] .search-box::before,html[data-fest-ui="on"] .cmd-bar::before{' +
      'content:"";position:absolute;top:0;left:10%;right:10%;height:1.5px;pointer-events:none;' +
      'background:linear-gradient(90deg,transparent,var(--fest-c1),var(--fest-c2),transparent);opacity:.65;}' +
      'html[data-fest-ui="on"] .search-everywhere:hover,html[data-fest-ui="on"] .cmd-bar:hover,' +
      'html[data-fest-ui="on"] .search-box:focus-within{border-color:var(--fest-bd);box-shadow:0 0 0 2px var(--fest-soft);}' +

      'html[data-fest-ui="on"] .term-input-row:focus-within,html[data-fest-ui="on"] .shell-in:focus-within,' +
      'html[data-fest-ui="on"] .ag-input-row input:focus{' +
      'box-shadow:inset 0 1px 0 var(--fest-c1),0 0 0 1px var(--fest-bd);}' +

      'html[data-fest-ui="on"] .ed-tab.active::after{' +
      'background:linear-gradient(90deg,var(--fest-c1),var(--fest-c2))!important;}' +

      'html[data-fest-ui="on"] .fest-card-rim{position:relative;}' +
      'html[data-fest-ui="on"] .fest-card-rim::before{' +
      'content:"";position:absolute;top:0;left:0;right:0;height:2px;pointer-events:none;z-index:2;' +
      'background:linear-gradient(90deg,transparent 0%,var(--fest-c1) 30%,var(--fest-c2) 55%,transparent 100%);' +
      'background-size:220% 100%;animation:fest-edge-flow 6.5s linear infinite;opacity:.85;}' +

      'html[data-fest-ui="on"] .pv-composer-orn{display:inline-flex!important;align-items:center;gap:4px;' +
      'color:var(--fest-c1);font-size:9.5px;font-weight:600;}' +
      'html[data-fest-ui="on"] .pv-composer-orn svg{width:11px;height:11px;flex:none;}' +
      '.pv-composer-orn{display:none;}' +

      /* Reduced Motion Respect */
      ':root[data-motion="reduced"] .fest-chip svg,' +
      ':root[data-motion="reduced"] .fest-composer-orn svg,' +
      ':root[data-motion="reduced"] .composer-box::before,' +
      ':root[data-motion="reduced"] .pv-composer::before,' +
      ':root[data-motion="reduced"] .fest-card-rim::before{animation:none!important;}';
    document.head.appendChild(st);
  }

  function applyRootTokens(cfg, fest) {
    var root = document.documentElement;
    var light = isLightScheme();
    var c1 = light ? fest.accentLight : fest.accentDark;
    var c2 = light ? (fest.accent2Light || fest.accent2) : fest.accent2;
    if (!cfg.festivalEnabled) {
      root.removeAttribute('data-festival');
      root.removeAttribute('data-fest-ui');
      return;
    }
    root.setAttribute('data-festival', fest.id);
    if (cfg.festivalUiAccents) root.setAttribute('data-fest-ui', 'on');
    else root.removeAttribute('data-fest-ui');

    root.style.setProperty('--fest-c1', c1);
    root.style.setProperty('--fest-c2', c2);
    root.style.setProperty('--fest-fg', c1);
    root.style.setProperty('--fest-bg', hexToRgba(c1, light ? 0.10 : 0.14));
    root.style.setProperty('--fest-bd', hexToRgba(c1, light ? 0.34 : 0.42));
    root.style.setProperty('--fest-soft', hexToRgba(c1, light ? 0.13 : 0.18));
    root.style.setProperty('--fest-glow', hexToRgba(c2, light ? 0.25 : 0.28));
  }

  function updateTitlebarBadge(cfg, fest) {
    var tbLeft = document.querySelector('.titlebar .tb-left');
    var existing = document.getElementById('festival-tb-chip');
    if (!tbLeft || !cfg.festivalEnabled || !cfg.festivalBadge) {
      if (existing) existing.remove();
      return;
    }
    var isSettingsPage = /\/settings\/index\.html/i.test(window.location.pathname) || !!document.getElementById('pane-festival');
    if (!existing) {
      existing = document.createElement(isSettingsPage ? 'button' : 'a');
      existing.id = 'festival-tb-chip';
      existing.className = 'fest-chip';
      if (isSettingsPage) {
        existing.type = 'button';
        existing.addEventListener('click', function () {
          var navBtn = document.querySelector('#nav-tree [data-pane="festival"]');
          if (navBtn) navBtn.click();
        });
      } else {
        existing.href = '../settings/index.html#festival';
      }
      tbLeft.appendChild(existing);
    }
    var tt = function (s) { return window.StudioI18n ? window.StudioI18n.t(s) : s; };
    existing.classList.toggle('is-sway', fest.id === 'spring' || fest.id === 'midautumn');
    existing.title = tt('当前节日氛围：' + fest.name + '（' + fest.sub + '）· 点击配置或关闭');
    existing.innerHTML = (ICONS_SVG[fest.icon] || '') + '<span>' + tt(fest.badge) + '</span>';
  }

  function updateComponentOrnaments(cfg, fest) {
    var showUi = !!(cfg.festivalEnabled && cfg.festivalUiAccents);

    /* 1. Claude Code Agent Prompt Composer Ornament */
    var composerBox = document.querySelector('.composer-box');
    var orn = document.getElementById('fest-composer-orn');
    if (composerBox) {
      if (!showUi) {
        if (orn) orn.remove();
      } else {
        if (!orn) {
          orn = document.createElement('span');
          orn.id = 'fest-composer-orn';
          orn.className = 'fest-composer-orn';
          orn.setAttribute('aria-hidden', 'true');
          composerBox.appendChild(orn);
        }
        var tt2 = function (s) { return window.StudioI18n ? window.StudioI18n.t(s) : s; };
        orn.classList.toggle('is-sway', fest.id === 'spring' || fest.id === 'midautumn');
        orn.innerHTML = (ICONS_SVG[fest.icon] || '') + '<span>' + tt2(fest.uiTag) + '</span>';
      }
    }

    /* 2. PanCloud Console Main Telemetry Card Rim */
    var loadChart = document.getElementById('load-chart');
    if (loadChart) {
      var loadCard = loadChart.closest('.card');
      if (loadCard) loadCard.classList.toggle('fest-card-rim', showUi);
    }

    /* 3. Settings Live Preview Mini Composer Ornament */
    var pvOrn = document.getElementById('pv-composer-orn');
    if (pvOrn) {
      var tt3 = function (s) { return window.StudioI18n ? window.StudioI18n.t(s) : s; };
      pvOrn.innerHTML = showUi ? ((ICONS_SVG[fest.icon] || '') + '<span>' + tt3(fest.uiTag) + '</span>') : '';
    }
  }

  /* ========================================================================
     60fps Multi-Holiday Canvas Physics Engine + Interactive Click Micro-Bursts
     ======================================================================== */
  var canvas = null, ctx = null, rafId = 0;
  var particles = [], bursts = [], uiSparks = [];
  var W = 0, H = 0, DPR = 1;
  var curFestId = null, curIntensity = null;
  var burstTimer = 0;

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'festival-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.appendChild(canvas);
      ctx = canvas.getContext('2d');
      window.addEventListener('resize', resizeCanvas, { passive: true });
    }
    resizeCanvas();
  }

  function resizeCanvas() {
    if (!canvas) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function countFor(intensity, festId) {
    var base = { subtle: 22, medium: 40, rich: 64 }[intensity] || 22;
    if (festId === 'qixi' || festId === 'halloween') return Math.round(base * 0.9);
    if (festId === 'spring' || festId === 'national') return Math.round(base * 0.85);
    return base;
  }

  function makeParticle(festId, randomY) {
    var p = {
      x: rand(0, W), y: randomY ? rand(-20, H) : -18,
      r: rand(1.6, 4.4), vx: rand(-0.25, 0.25), vy: rand(0.35, 1.1),
      rot: rand(0, Math.PI * 2), vrot: rand(-0.025, 0.025),
      sway: rand(0.3, 1.1), phase: rand(0, Math.PI * 2),
      alpha: rand(0.32, 0.72), kind: 'dot', ci: Math.floor(Math.random() * 4)
    };
    if (festId === 'christmas') {
      var depth = Math.random();
      p.r = depth < 0.55 ? rand(1.4, 2.6) : (depth < 0.88 ? rand(2.8, 4.4) : rand(4.8, 6.8));
      p.vy = 0.3 + depth * 0.95; p.vx = rand(-0.18, 0.22);
      p.kind = depth > 0.82 ? 'crystal' : 'flake'; p.alpha = 0.36 + depth * 0.42;
    } else if (festId === 'spring' || festId === 'national') {
      p.kind = Math.random() < 0.68 ? 'foil' : 'spark';
      p.r = rand(2.4, 5.2); p.vy = rand(0.38, 0.92); p.vx = rand(-0.32, 0.32); p.alpha = rand(0.4, 0.78);
    } else if (festId === 'midautumn') {
      if (Math.random() < 0.16) {
        p.kind = 'lantern';
        p.x = Math.random() < 0.5 ? rand(18, W * 0.24) : rand(W * 0.76, W - 18);
        p.y = randomY ? rand(H * 0.15, H) : H + 20;
        p.r = rand(6, 9.5); p.vy = -rand(0.28, 0.58); p.vx = rand(-0.12, 0.12); p.alpha = rand(0.45, 0.74);
      } else {
        p.kind = 'osmanthus'; p.r = rand(2.2, 4.2); p.vy = rand(0.32, 0.78); p.vx = rand(-0.4, -0.05); p.alpha = rand(0.42, 0.76);
      }
    } else if (festId === 'dragonboat') {
      p.kind = 'leaf'; p.r = rand(5.5, 10.5); p.vy = rand(0.36, 0.85); p.vx = rand(0.12, 0.52); p.alpha = rand(0.34, 0.66);
    } else if (festId === 'qixi') {
      p.kind = 'star'; p.y = randomY ? rand(10, H * 0.48) : rand(10, H * 0.42);
      p.r = rand(1.1, 2.8); p.vy = 0; p.vx = 0; p.alpha = rand(0.25, 0.78);
    } else if (festId === 'newyear') {
      p.kind = Math.random() < 0.72 ? 'bubble' : 'star4';
      p.y = randomY ? rand(0, H) : H + 16; p.vy = -rand(0.42, 1.05); p.vx = rand(-0.16, 0.16);
      p.r = rand(2.2, 5.4); p.alpha = rand(0.32, 0.70);
    } else if (festId === 'valentine' || festId === 'sakura') {
      p.kind = festId === 'valentine' && Math.random() < 0.25 ? 'heart' : 'petal';
      p.r = rand(4.0, 7.6); p.vy = rand(0.42, 0.96);
      p.vx = festId === 'sakura' ? rand(0.35, 0.95) : rand(-0.3, 0.35); p.alpha = rand(0.38, 0.74);
    } else if (festId === 'halloween') {
      p.kind = 'wisp'; p.y = randomY ? rand(20, H - 20) : rand(40, H * 0.85);
      p.r = rand(2.2, 5.2); p.vy = -rand(0.14, 0.42); p.vx = rand(-0.28, 0.28); p.alpha = rand(0.35, 0.72);
    }
    return p;
  }

  function spawnBurst(festId) {
    if (festId === 'qixi') {
      bursts.push({ type: 'meteor', x: rand(W * 0.18, W * 0.88), y: rand(22, H * 0.26), vx: -rand(4.2, 6.4), vy: rand(1.6, 2.8), life: 1, decay: 0.024 });
      return;
    }
    var cx = rand(W * 0.14, W * 0.86), cy = rand(48, Math.min(210, H * 0.28)), rays = [];
    for (var i = 0; i < 14; i++) {
      var ang = (Math.PI * 2 * i) / 14 + rand(-0.12, 0.12), spd = rand(1.0, 2.4);
      rays.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd });
    }
    bursts.push({ type: 'firework', rays: rays, life: 1, decay: 0.018, ci: Math.floor(Math.random() * 3) });
  }

  /* Tactile UI Micro-Burst from Buttons (Send / Approve / Create / Pick Holiday) */
  function burstAt(x, y) {
    var cfg = readConfig();
    if (!cfg.festivalEnabled || !cfg.festivalUiAccents || isReducedMotion()) return;
    ensureCanvas();
    var fest = resolveFestival(cfg);
    var kindMap = {
      christmas: 'crystal', spring: 'spark', national: 'foil', midautumn: 'osmanthus',
      dragonboat: 'leaf', qixi: 'star4', newyear: 'star4', valentine: 'heart', sakura: 'petal', halloween: 'wisp'
    };
    var k = kindMap[fest.id] || 'spark';
    for (var i = 0; i < 12; i++) {
      var ang = -Math.PI * 0.88 + (Math.PI * 0.76 * i) / 11 + rand(-0.18, 0.18);
      var spd = rand(1.6, 4.2);
      uiSparks.push({
        x: x, y: y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - rand(0.4, 1.4),
        r: rand(2.6, 4.8), rot: rand(0, Math.PI * 2), vrot: rand(-0.1, 0.1),
        life: 1, decay: rand(0.024, 0.036), kind: k, ci: i % 4
      });
    }
    if (!rafId) { curFestId = fest.id; curIntensity = cfg.festivalIntensity; canvas.classList.remove('is-off'); rafId = window.requestAnimationFrame(step); }
  }

  function paletteFor(festId, light) {
    var P = {
      christmas:  light ? ['#6BA1E6', '#89B8F0', '#5B92D6', '#72C29E'] : ['#EBF5FF', '#B5DCFF', '#FFFFFF', '#9CE6C4'],
      spring:     light ? ['#CC3A2F', '#C98A1C', '#DF5E43', '#B87614'] : ['#FF6E5E', '#FFD374', '#FF9966', '#FFE6A3'],
      national:   light ? ['#C83228', '#C98E1A', '#E05744', '#D69E2E'] : ['#FF6557', '#FFD56B', '#FF8E63', '#FFE99E'],
      midautumn:  light ? ['#C98618', '#B86E12', '#D9A034', '#E0B24C'] : ['#FFD87A', '#F5BE58', '#FFF0B8', '#FFAE52'],
      dragonboat: light ? ['#1F8251', '#2B9A66', '#468E68', '#1A7C82'] : ['#6AD99D', '#9BEBC0', '#58C4B4', '#AEEFD0'],
      qixi:       light ? ['#7B47C9', '#C95A8C', '#4D7CE0', '#9866D6'] : ['#E4BFFF', '#FFB3D9', '#A8C8FF', '#FFF2CC'],
      newyear:    light ? ['#C28418', '#306CE0', '#D49E32', '#6F45D8'] : ['#FFE08A', '#B5D2FF', '#FFD166', '#FFFFFF'],
      valentine:  light ? ['#D44B78', '#E2749A', '#C43E68', '#E89AB6'] : ['#FFA8C8', '#FFD1E3', '#FF85B3', '#FFE8F0'],
      sakura:     light ? ['#D66B8E', '#E38EAA', '#C85A7F', '#EDAEC3'] : ['#FFC2D8', '#FFE0EC', '#FFA6C8', '#FFF0F6'],
      halloween:  light ? ['#C96114', '#7C45C9', '#B85012', '#9A63D8'] : ['#FF9D4D', '#C59EFF', '#FFB86B', '#E0A8FF']
    };
    return P[festId] || P.christmas;
  }

  function drawParticle(p, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    if (p.kind === 'flake' || p.kind === 'dot') {
      ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'crystal') {
      ctx.lineWidth = 1.15;
      for (var k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.lineTo(p.r, 0); ctx.stroke(); ctx.rotate(Math.PI / 3); }
    } else if (p.kind === 'foil') {
      ctx.fillRect(-p.r * 0.7, -p.r * 0.38, p.r * 1.4, p.r * 0.76);
    } else if (p.kind === 'spark' || p.kind === 'star' || p.kind === 'star4') {
      ctx.beginPath();
      ctx.moveTo(0, -p.r * 1.5); ctx.quadraticCurveTo(0, 0, p.r * 1.5, 0);
      ctx.quadraticCurveTo(0, 0, 0, p.r * 1.5); ctx.quadraticCurveTo(0, 0, -p.r * 1.5, 0);
      ctx.quadraticCurveTo(0, 0, 0, -p.r * 1.5); ctx.fill();
    } else if (p.kind === 'petal' || p.kind === 'osmanthus') {
      ctx.beginPath(); ctx.ellipse(0, 0, p.r * 0.95, p.r * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'leaf') {
      ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.quadraticCurveTo(0, -p.r * 0.58, p.r, 0); ctx.quadraticCurveTo(0, p.r * 0.58, -p.r, 0); ctx.fill();
    } else if (p.kind === 'heart') {
      var s = p.r * 0.65;
      ctx.beginPath(); ctx.moveTo(0, s * 0.8);
      ctx.bezierCurveTo(-s * 1.4, -s * 0.2, -s * 0.9, -s * 1.4, 0, -s * 0.45);
      ctx.bezierCurveTo(s * 0.9, -s * 1.4, s * 1.4, -s * 0.2, 0, s * 0.8); ctx.fill();
    } else if (p.kind === 'bubble') {
      ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = alpha * 0.25; ctx.fill();
    } else if (p.kind === 'lantern') {
      ctx.rotate(-p.rot);
      var grd = ctx.createRadialGradient(0, 0, 1, 0, 0, p.r * 2.1);
      grd.addColorStop(0, color); grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(0, 0, p.r * 2.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath();
      ctx.moveTo(-p.r * 0.55, -p.r * 0.7); ctx.quadraticCurveTo(0, -p.r * 1.05, p.r * 0.55, -p.r * 0.7);
      ctx.lineTo(p.r * 0.4, p.r * 0.6); ctx.lineTo(-p.r * 0.4, p.r * 0.6); ctx.closePath(); ctx.fill();
    } else if (p.kind === 'wisp') {
      var wg = ctx.createRadialGradient(0, 0, 0.5, 0, 0, p.r * 2.4);
      wg.addColorStop(0, color); wg.addColorStop(1, 'transparent');
      ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(0, 0, p.r * 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function step(ts) {
    if (!curFestId) return;
    if (document.hidden) { rafId = window.requestAnimationFrame(step); return; }
    var light = isLightScheme();
    var pal = paletteFor(curFestId, light);
    var alphaMul = { subtle: 0.72, medium: 0.92, rich: 1.0 }[curIntensity] || 0.72;
    if (light) alphaMul *= 0.88;

    ctx.clearRect(0, 0, W, H);
    var t = (ts || 0) * 0.001;

    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.rot += p.vrot;
      if (p.kind === 'star') {
        drawParticle(p, pal[p.ci % pal.length], p.alpha * (0.45 + 0.55 * Math.sin(t * 2.1 + p.phase)) * alphaMul);
        continue;
      }
      p.x += p.vx + Math.sin(t * p.sway + p.phase) * 0.38;
      p.y += p.vy;
      if (p.vy > 0 && p.y > H + 18) { p.y = -14; p.x = rand(0, W); }
      else if (p.vy < 0 && p.y < -22) { p.y = H + 18; p.x = rand(0, W); }
      if (p.x > W + 20) p.x = -16; else if (p.x < -20) p.x = W + 16;
      var edgeBoost = (p.y < 140 || p.x < 180 || p.x > W - 180) ? 1.0 : 0.62;
      drawParticle(p, pal[p.ci % pal.length], p.alpha * alphaMul * edgeBoost);
    }

    if (curFestId === 'spring' || curFestId === 'national' || curFestId === 'newyear' || curFestId === 'qixi') {
      burstTimer++;
      var interval = { subtle: 165, medium: 110, rich: 72 }[curIntensity] || 165;
      if (burstTimer >= interval) { burstTimer = 0; spawnBurst(curFestId); }
    }

    for (var b = bursts.length - 1; b >= 0; b--) {
      var br = bursts[b];
      br.life -= br.decay;
      if (br.life <= 0) { bursts.splice(b, 1); continue; }
      ctx.save();
      if (br.type === 'meteor') {
        br.x += br.vx; br.y += br.vy;
        var grad = ctx.createLinearGradient(br.x, br.y, br.x - br.vx * 11, br.y - br.vy * 11);
        grad.addColorStop(0, pal[0]); grad.addColorStop(1, 'transparent');
        ctx.strokeStyle = grad; ctx.lineWidth = 1.6; ctx.globalAlpha = br.life * alphaMul;
        ctx.beginPath(); ctx.moveTo(br.x, br.y); ctx.lineTo(br.x - br.vx * 11, br.y - br.vy * 11); ctx.stroke();
      } else if (br.type === 'firework') {
        ctx.fillStyle = pal[br.ci % pal.length]; ctx.globalAlpha = br.life * 0.72 * alphaMul;
        for (var r = 0; r < br.rays.length; r++) {
          var ray = br.rays[r]; ray.x += ray.vx; ray.y += ray.vy;
          ray.vx *= 0.975; ray.vy = ray.vy * 0.975 + 0.025;
          ctx.beginPath(); ctx.arc(ray.x, ray.y, 1.6 * br.life + 0.6, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }

    /* Interactive UI Micro-Bursts */
    for (var u = uiSparks.length - 1; u >= 0; u--) {
      var sp = uiSparks[u];
      sp.life -= sp.decay;
      if (sp.life <= 0) { uiSparks.splice(u, 1); continue; }
      sp.x += sp.vx; sp.y += sp.vy;
      sp.vx *= 0.96; sp.vy = sp.vy * 0.96 + 0.09;
      sp.rot += sp.vrot;
      drawParticle(sp, pal[sp.ci % pal.length], Math.min(0.92, sp.life * 1.1));
    }

    rafId = window.requestAnimationFrame(step);
  }

  function stopLoop() {
    if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
    curFestId = null;
    uiSparks = [];
    if (ctx && canvas) ctx.clearRect(0, 0, W, H);
    if (canvas) canvas.classList.add('is-off');
  }

  function startLoop(festId, intensity) {
    ensureCanvas();
    canvas.classList.remove('is-off');
    if (curFestId !== festId || curIntensity !== intensity) {
      curFestId = festId; curIntensity = intensity;
      particles = []; bursts = []; burstTimer = 45;
      var n = countFor(intensity, festId);
      for (var i = 0; i < n; i++) particles.push(makeParticle(festId, true));
    }
    if (!rafId) rafId = window.requestAnimationFrame(step);
  }

  function wireInteractiveBursts() {
    if (document._festBurstWired) return;
    document._festBurstWired = true;
    document.addEventListener('click', function (e) {
      var target = e.target.closest('#send-btn, #tb-create-btn, #rebalance-btn, #tb-quick-sync, [data-perm-act="once"], [data-perm-act="always"], [data-pick-fest]');
      if (!target) return;
      var r = target.getBoundingClientRect();
      burstAt(r.left + r.width / 2, r.top + r.height / 2);
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && e.target && e.target.id === 'composer-input') {
        var sb = document.getElementById('send-btn');
        if (sb) { var r = sb.getBoundingClientRect(); burstAt(r.left + r.width / 2, r.top + r.height / 2); }
      }
    }, true);
  }

  function refresh() {
    injectStyle();
    wireInteractiveBursts();
    var cfg = readConfig();
    var fest = resolveFestival(cfg);
    applyRootTokens(cfg, fest);
    updateTitlebarBadge(cfg, fest);
    updateComponentOrnaments(cfg, fest);
    if (!cfg.festivalEnabled || isReducedMotion()) {
      stopLoop();
      return;
    }
    startLoop(fest.id, cfg.festivalIntensity);
  }

  var mo = new MutationObserver(function () { refresh(); });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-scheme', 'data-motion', 'data-lang'] });
  window.addEventListener('storage', function (e) {
    if (e.key === PREF_KEY || e.key === 'pancloud-studio-theme') refresh();
  });
  window.addEventListener('message', function (e) {
    if (e.data && e.data.type === 'studio-sync') refresh();
  });

  window.PanCloudFestival = {
    LIST: FESTIVALS,
    MAP: FEST_MAP,
    ICONS: ICONS_SVG,
    detectDateFestival: detectDateFestival,
    getConfig: readConfig,
    setConfig: writeConfig,
    resolveFestival: resolveFestival,
    burstAt: burstAt,
    refresh: refresh
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh);
  else refresh();
})();
