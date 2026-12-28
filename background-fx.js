/* ============================================================================
   PANCLOUD Studio · Shared Desktop Wallpaper & Frosted Glass Islands Engine
   Zero-dependency, file:// compatible, 8 built-in artistic presets + Local Upload/URL
   Syncs live across Settings Studio, PanCloud Console & Code Agent
   ============================================================================ */
(function () {
  var PREF_KEY = 'pancloud-studio-prefs';
  var CUSTOM_BG_KEY = 'pancloud-studio-custom-bg';

  function svgData(svg) {
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg).replace(/'/g, '%27').replace(/"/g, '%22') + '")';
  }

  var SVG_GRID_DARK = svgData('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><path d="M44 0H0v44" fill="none" stroke="#7AA2F7" stroke-opacity="0.16" stroke-width="1"/><circle cx="0" cy="0" r="1.4" fill="#73DACA" fill-opacity="0.38"/></svg>');
  var SVG_GRID_LIGHT = svgData('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><path d="M44 0H0v44" fill="none" stroke="#306CE0" stroke-opacity="0.13" stroke-width="1"/><circle cx="0" cy="0" r="1.4" fill="#306CE0" fill-opacity="0.28"/></svg>');

  var SVG_WAVES_DARK = svgData('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="none"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0B182E"/><stop offset="55%" stop-color="#112A48"/><stop offset="100%" stop-color="#0C2438"/></linearGradient><linearGradient id="w1" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#3574F0" stop-opacity="0.28"/><stop offset="50%" stop-color="#3FC4D8" stop-opacity="0.34"/><stop offset="100%" stop-color="#7AA2F7" stop-opacity="0.2"/></linearGradient></defs><rect width="1440" height="900" fill="url(#g1)"/><path d="M0 540C260 440 520 650 840 520C1100 410 1280 480 1440 430V900H0Z" fill="url(#w1)"/><path d="M0 660C320 570 610 740 960 630C1210 550 1350 610 1440 580V900H0Z" fill="#3FC4D8" fill-opacity="0.16"/><path d="M0 240C360 150 740 320 1120 200C1280 150 1380 175 1440 165" fill="none" stroke="#73DACA" stroke-opacity="0.24" stroke-width="2"/></svg>');
  var SVG_WAVES_LIGHT = svgData('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="none"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#DCE9FA"/><stop offset="55%" stop-color="#E7F3F8"/><stop offset="100%" stop-color="#D7E6F7"/></linearGradient></defs><rect width="1440" height="900" fill="url(#g1)"/><path d="M0 520C280 430 560 630 880 510C1140 410 1310 470 1440 420V900H0Z" fill="#306CE0" fill-opacity="0.12"/><path d="M0 660C340 580 650 740 980 640C1230 560 1360 620 1440 590V900H0Z" fill="#0D8397" fill-opacity="0.12"/></svg>');

  var SVG_MOUNTAIN_DARK = svgData('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="none"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#122126"/><stop offset="55%" stop-color="#1B3135"/><stop offset="100%" stop-color="#111C20"/></linearGradient><radialGradient id="glow" cx="76%" cy="22%" r="36%"><stop offset="0%" stop-color="#7CD9A5" stop-opacity="0.28"/><stop offset="100%" stop-color="#7CD9A5" stop-opacity="0"/></radialGradient></defs><rect width="1440" height="900" fill="url(#sky)"/><rect width="1440" height="900" fill="url(#glow)"/><path d="M0 620L220 470L450 560L760 390L1060 530L1280 420L1440 490V900H0Z" fill="#1D3A3C" fill-opacity="0.65"/><path d="M0 710L310 560L590 650L920 510L1220 630L1440 560V900H0Z" fill="#162D30" fill-opacity="0.82"/><path d="M0 790L380 680L780 750L1160 660L1440 720V900H0Z" fill="#0E1E22"/></svg>');
  var SVG_MOUNTAIN_LIGHT = svgData('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="none"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#E7EFE5"/><stop offset="58%" stop-color="#F2EFE4"/><stop offset="100%" stop-color="#DCE6D8"/></linearGradient><radialGradient id="sun" cx="78%" cy="20%" r="34%"><stop offset="0%" stop-color="#F5D799" stop-opacity="0.45"/><stop offset="100%" stop-color="#F5D799" stop-opacity="0"/></radialGradient></defs><rect width="1440" height="900" fill="url(#sky)"/><rect width="1440" height="900" fill="url(#sun)"/><path d="M0 610L230 470L480 560L780 400L1080 540L1300 430L1440 500V900H0Z" fill="#8AB89B" fill-opacity="0.34"/><path d="M0 710L320 570L610 660L940 520L1230 640L1440 570V900H0Z" fill="#5D9676" fill-opacity="0.28"/><path d="M0 800L390 690L800 760L1180 670L1440 730V900H0Z" fill="#2F855A" fill-opacity="0.20"/></svg>');

  var SVG_PRISM_DARK = svgData('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="none"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#141524"/><stop offset="50%" stop-color="#1B1D34"/><stop offset="100%" stop-color="#121828"/></linearGradient><linearGradient id="ray1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#CBA6F7" stop-opacity="0.24"/><stop offset="100%" stop-color="#7AA2F7" stop-opacity="0"/></linearGradient><linearGradient id="ray2" x1="1" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#73DACA" stop-opacity="0.22"/><stop offset="100%" stop-color="#3574F0" stop-opacity="0"/></linearGradient></defs><rect width="1440" height="900" fill="url(#bg)"/><polygon points="0,0 640,0 320,900 0,900" fill="url(#ray1)"/><polygon points="920,0 1440,0 1440,900 580,900" fill="url(#ray2)"/><polygon points="520,0 1080,0 740,900 220,900" fill="#FFFFFF" fill-opacity="0.025"/></svg>');
  var SVG_PRISM_LIGHT = svgData('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="none"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#E9EEF8"/><stop offset="50%" stop-color="#F1ECF8"/><stop offset="100%" stop-color="#E5F1F6"/></linearGradient></defs><rect width="1440" height="900" fill="url(#bg)"/><polygon points="0,0 660,0 340,900 0,900" fill="#6F45D8" fill-opacity="0.09"/><polygon points="900,0 1440,0 1440,900 560,900" fill="#306CE0" fill-opacity="0.10"/><polygon points="520,0 1080,0 740,900 220,900" fill="#FFFFFF" fill-opacity="0.45"/></svg>');

  var PRESETS = [
    /* Curated AI-Generated Natural Landscapes (4) */
    {
      id: 'alpine-mirror', group: 'nature', name: '雪山镜湖', sub: '晨霞雪峰 · 冰川倒影', tag: '自然',
      img: '../wallpapers/alpine-mirror.jpg', focus: [39, 16],
      thumb: "url('../wallpapers/alpine-mirror.jpg') center/cover no-repeat"
    },
    {
      id: 'aurora-fjord', group: 'nature', name: '极光峡湾', sub: '北欧极夜 · 翡绿极光', tag: '自然',
      img: '../wallpapers/aurora-fjord.jpg', focus: [50, 52],
      thumb: "url('../wallpapers/aurora-fjord.jpg') center/cover no-repeat"
    },
    {
      id: 'misty-bamboo', group: 'nature', name: '烟雨竹林', sub: '苍翠竹海 · 远山云雾', tag: '自然',
      img: '../wallpapers/misty-bamboo.jpg', focus: [10, 45],
      thumb: "url('../wallpapers/misty-bamboo.jpg') center/cover no-repeat"
    },
    {
      id: 'autumn-valley', group: 'nature', name: '金秋秘谷', sub: '暖金枫林 · 幽蓝溪谷', tag: '自然',
      img: '../wallpapers/autumn-valley.jpg', focus: [50, 50],
      thumb: "url('../wallpapers/autumn-valley.jpg') center/cover no-repeat"
    },
    /* Curated AI-Generated Fantasy-Natural Landscapes (4) */
    {
      id: 'floating-isles', group: 'fantasy', name: '云端浮岛', sub: '悬浮绿洲 · 云海飞瀑', tag: '奇幻',
      img: '../wallpapers/floating-isles.jpg', focus: [64, 40],
      thumb: "url('../wallpapers/floating-isles.jpg') center/cover no-repeat"
    },
    {
      id: 'biolum-forest', group: 'fantasy', name: '荧光秘林', sub: '夜光蕨影 · 萤火星溪', tag: '奇幻',
      img: '../wallpapers/biolum-forest.jpg', focus: [77, 67],
      thumb: "url('../wallpapers/biolum-forest.jpg') center/cover no-repeat"
    },
    {
      id: 'starlight-tide', group: 'fantasy', name: '星海镜滩', sub: '银河倒影 · 蓝眼泪汐', tag: '奇幻',
      img: '../wallpapers/starlight-tide.jpg', focus: [48, 59],
      thumb: "url('../wallpapers/starlight-tide.jpg') center/cover no-repeat"
    },
    {
      id: 'crystal-glacier', group: 'fantasy', name: '晶辉冰谷', sub: '蓝晶冰塔 · 极光薄暮', tag: '奇幻',
      img: '../wallpapers/crystal-glacier.jpg', focus: [29, 52],
      thumb: "url('../wallpapers/crystal-glacier.jpg') center/cover no-repeat"
    },
    /* Lightweight Offline Artistic & Gradient Presets (8) */
    {
      id: 'none', group: 'art', name: '纯净默认', sub: '实色浮岛 · 经典聚焦', tag: 'OFF',
      thumb: 'linear-gradient(135deg, var(--bg-frame) 0%, var(--bg-island-alt) 100%)',
      cssDark: 'none', cssLight: 'none'
    },
    {
      id: 'aurora', group: 'art', name: '极光星云', sub: '靛蓝极光 · 梦幻景深', tag: '推荐',
      thumb: 'radial-gradient(circle at 22% 24%, #6C9EF8 0%, transparent 56%), radial-gradient(circle at 80% 72%, #73DACA 0%, transparent 56%), radial-gradient(circle at 65% 20%, #B48EFF 0%, transparent 52%), #111524',
      cssDark: 'radial-gradient(760px 520px at 16% 14%, rgba(108, 158, 248, 0.44), transparent 68%), radial-gradient(740px 500px at 84% 78%, rgba(115, 218, 202, 0.36), transparent 68%), radial-gradient(620px 440px at 66% 18%, rgba(187, 154, 247, 0.38), transparent 66%), linear-gradient(135deg, #0E1220 0%, #161B30 52%, #0F1A28 100%)',
      cssLight: 'radial-gradient(760px 520px at 16% 14%, rgba(48, 108, 224, 0.22), transparent 68%), radial-gradient(740px 500px at 84% 78%, rgba(13, 165, 165, 0.22), transparent 68%), radial-gradient(620px 440px at 66% 18%, rgba(138, 99, 226, 0.22), transparent 66%), linear-gradient(135deg, #E3ECFA 0%, #EDF0FA 52%, #E2F2F4 100%)'
    },
    {
      id: 'cybergrid', group: 'art', name: '赛博微网格', sub: '精密坐标 · 工程矩阵', tag: 'IDE',
      thumb: 'radial-gradient(circle at 50% 0%, rgba(122,162,247,0.55), transparent 72%), repeating-linear-gradient(0deg, rgba(122,162,247,0.22) 0 1px, transparent 1px 12px), repeating-linear-gradient(90deg, rgba(122,162,247,0.22) 0 1px, transparent 1px 12px), #111522',
      cssDark: SVG_GRID_DARK + ', radial-gradient(880px 460px at 50% -60px, rgba(53, 116, 240, 0.36), transparent 72%), radial-gradient(680px 420px at 85% 95%, rgba(63, 196, 216, 0.24), transparent 70%), linear-gradient(180deg, #0F1320 0%, #151B2C 100%)',
      cssLight: SVG_GRID_LIGHT + ', radial-gradient(880px 460px at 50% -60px, rgba(48, 108, 224, 0.20), transparent 72%), linear-gradient(180deg, #E4EBF7 0%, #EFF3FA 100%)',
      size: '44px 44px, cover, cover, cover'
    },
    {
      id: 'sunset', group: 'art', name: '琥珀暮光', sub: '暖陶落日 · 丝绒余晖', tag: '暖调',
      thumb: 'radial-gradient(circle at 25% 28%, #F28B54 0%, transparent 58%), radial-gradient(circle at 82% 76%, #B47AE6 0%, transparent 56%), #1D1518',
      cssDark: 'radial-gradient(760px 520px at 18% 22%, rgba(242, 123, 53, 0.42), transparent 68%), radial-gradient(720px 520px at 82% 80%, rgba(180, 122, 230, 0.34), transparent 68%), radial-gradient(540px 400px at 55% 48%, rgba(229, 169, 59, 0.22), transparent 68%), linear-gradient(135deg, #1A1415 0%, #24191B 52%, #191522 100%)',
      cssLight: 'radial-gradient(760px 520px at 18% 22%, rgba(217, 119, 87, 0.26), transparent 68%), radial-gradient(720px 520px at 82% 80%, rgba(154, 104, 214, 0.20), transparent 68%), linear-gradient(135deg, #F5E9DE 0%, #F7EFE5 52%, #EDE7F4 100%)'
    },
    {
      id: 'ocean', group: 'art', name: '深海流光', sub: '冰海丝浪 · 静谧深蓝', tag: '冷调',
      thumb: 'linear-gradient(150deg, #0D203B 0%, #15436B 52%, #237A8C 100%)',
      cssDark: SVG_WAVES_DARK,
      cssLight: SVG_WAVES_LIGHT
    },
    {
      id: 'forest', group: 'art', name: '翠谷薄雾', sub: '松林远山 · 护眼森系', tag: '护眼',
      thumb: 'linear-gradient(180deg, #1E3A3C 0%, #2F6E56 58%, #15282B 100%)',
      cssDark: SVG_MOUNTAIN_DARK,
      cssLight: SVG_MOUNTAIN_LIGHT
    },
    {
      id: 'geometric', group: 'art', name: '棱镜折面', sub: '建筑光束 · 极简几何', tag: '现代',
      thumb: 'linear-gradient(120deg, #1D1E34 0%, #3E366B 48%, #1D3E54 100%)',
      cssDark: SVG_PRISM_DARK,
      cssLight: SVG_PRISM_LIGHT
    },
    {
      id: 'sakura-mist', group: 'art', name: '暮樱柔雾', sub: '粉晶云雾 · 温柔光感', tag: '柔和',
      thumb: 'radial-gradient(circle at 26% 30%, #F59BB8 0%, transparent 58%), radial-gradient(circle at 78% 74%, #B99FF7 0%, transparent 58%), #1E1724',
      cssDark: 'radial-gradient(760px 520px at 20% 24%, rgba(245, 143, 177, 0.36), transparent 68%), radial-gradient(720px 520px at 82% 76%, rgba(187, 154, 247, 0.34), transparent 68%), radial-gradient(560px 420px at 62% 18%, rgba(250, 179, 135, 0.22), transparent 66%), linear-gradient(135deg, #191420 0%, #231A29 52%, #191828 100%)',
      cssLight: 'radial-gradient(760px 520px at 20% 24%, rgba(235, 128, 164, 0.24), transparent 68%), radial-gradient(720px 520px at 82% 76%, rgba(154, 114, 224, 0.20), transparent 68%), linear-gradient(135deg, #F6E9F0 0%, #F4ECF7 52%, #EBEFF9 100%)'
    }
  ];

  var previewId = null;
  var PRESET_MAP = {};
  PRESETS.forEach(function (p) { PRESET_MAP[p.id] = p; });

  function readConfig() {
    var cfg = {
      bgEnabled: false,
      bgPreset: 'aurora',
      bgLive: true,          /* 60fps Live Scenic FX + Ken Burns + Parallax / Video playback */
      bgLiveSpeed: 'normal', /* gentle | normal | cinematic */
      bgGlass: 86,     /* Island frosted opacity % (0..100) */
      bgGlassBlur: 16, /* Island frosted backdrop blur px (0..36) */
      bgUiOpacity: 86, /* All UI component surface opacity % (0..100) */
      bgBlur: 4,       /* Wallpaper blur px (0..24) */
      bgDim: 18,       /* Protective contrast veil % (0..70) */
      bgFit: 'cover',  /* cover | contain | repeat */
      bgCustomUrl: ''
    };
    try {
      var raw = window.localStorage.getItem(PREF_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (typeof p.bgEnabled === 'boolean') cfg.bgEnabled = p.bgEnabled;
        if (p.bgPreset && (p.bgPreset === 'custom' || PRESET_MAP[p.bgPreset])) cfg.bgPreset = p.bgPreset;
        if (typeof p.bgLive === 'boolean') cfg.bgLive = p.bgLive;
        if (p.bgLiveSpeed && /^(gentle|normal|cinematic)$/.test(p.bgLiveSpeed)) cfg.bgLiveSpeed = p.bgLiveSpeed;
        if (typeof p.bgGlass === 'number') cfg.bgGlass = Math.max(0, Math.min(100, p.bgGlass));
        if (typeof p.bgGlassBlur === 'number') cfg.bgGlassBlur = Math.max(0, Math.min(36, p.bgGlassBlur));
        if (typeof p.bgUiOpacity === 'number') cfg.bgUiOpacity = Math.max(0, Math.min(100, p.bgUiOpacity));
        if (typeof p.bgBlur === 'number') cfg.bgBlur = Math.max(0, Math.min(24, p.bgBlur));
        if (typeof p.bgDim === 'number') cfg.bgDim = Math.max(0, Math.min(70, p.bgDim));
        if (p.bgFit && /^(cover|contain|repeat)$/.test(p.bgFit)) cfg.bgFit = p.bgFit;
        if (typeof p.bgCustomUrl === 'string') cfg.bgCustomUrl = p.bgCustomUrl;
      }
    } catch (e) {}
    return cfg;
  }

  function getCustomImage() {
    try { return window.localStorage.getItem(CUSTOM_BG_KEY) || ''; } catch (e) { return ''; }
  }
  function setCustomImage(dataUrl) {
    try {
      if (dataUrl) window.localStorage.setItem(CUSTOM_BG_KEY, dataUrl);
      else window.localStorage.removeItem(CUSTOM_BG_KEY);
      return true;
    } catch (e) { return false; }
  }

  function isLightScheme() { return document.documentElement.getAttribute('data-scheme') === 'light'; }

  function injectStyle() {
    if (document.getElementById('studio-bg-style')) return;
    var st = document.createElement('style');
    st.id = 'studio-bg-style';
    st.textContent =
      '#studio-wallpaper{position:fixed;inset:-32px;z-index:0;pointer-events:none;background-position:center;transition:opacity .32s ease,filter .2s ease;opacity:0;display:none;will-change:transform;}' +
      '#studio-wallpaper-video{position:fixed;inset:-24px;width:calc(100vw + 48px);height:calc(100vh + 48px);z-index:0;pointer-events:none;object-fit:cover;display:none;opacity:0;transition:opacity .32s ease,filter .2s ease;}' +
      '#studio-wallpaper-video.is-on{display:block;opacity:1;}' +
      '#studio-wallpaper-live{position:fixed;inset:0;width:100vw;height:100vh;z-index:0;pointer-events:none;display:none;opacity:0;transition:opacity .35s ease;}' +
      '#studio-wallpaper-live.is-on{display:block;opacity:1;}' +
      '#studio-wallpaper-dim{position:fixed;inset:0;z-index:0;pointer-events:none;transition:opacity .24s ease,background .24s ease;display:none;}' +
      'html[data-bg-active="on"] body{background:transparent!important;}' +
      'html[data-bg-active="on"] #studio-wallpaper,html[data-bg-active="on"] #studio-wallpaper-dim{display:block;opacity:1;}' +
      'html[data-bg-active="on"] .desktop-app,html[data-bg-active="on"] .agent-app,html[data-bg-active="on"] .settings-app,html[data-bg-active="on"] .blog-app,html[data-bg-active="on"] .visitor-app{background:transparent!important;}' +
      'html[data-bg-active="on"] .desktop-app::before,html[data-bg-active="on"] .agent-app::before,html[data-bg-active="on"] .settings-app::before,html[data-bg-active="on"] .blog-app::before,html[data-bg-active="on"] .visitor-app::before{opacity:0!important;}' +
      'html[data-bg-active="on"] .stripe{background:transparent!important;}' +

      'html[data-bg-active="on"] .titlebar,html[data-bg-active="on"] .statusbar,html[data-bg-active="on"] .mob-tabbar,html[data-bg-active="on"] .mob-cat-rail,html[data-bg-active="on"] .mob-stage-bar,html[data-bg-active="on"] .v-header{' +
      'background:color-mix(in srgb,var(--bg-titlebar) var(--bg-glass-bar,84%),transparent)!important;' +
      'backdrop-filter:blur(var(--bg-frost-bar,18px)) saturate(var(--bg-frost-sat,132%));-webkit-backdrop-filter:blur(var(--bg-frost-bar,18px)) saturate(var(--bg-frost-sat,132%));}' +
      'html[data-bg-active="on"] .stripe{' +
      'background:color-mix(in srgb,var(--bg-frame) var(--bg-glass-stripe,44%),transparent)!important;' +
      'backdrop-filter:blur(var(--bg-frost-stripe,8px));-webkit-backdrop-filter:blur(var(--bg-frost-stripe,8px));}' +

      'html[data-bg-active="on"] .island,html[data-bg-active="on"] .editor-island,html[data-bg-active="on"] .tool-tree,html[data-bg-active="on"] .bottom-dock,html[data-bg-active="on"] .mob-side-card{' +
      'background:color-mix(in srgb,var(--bg-island) var(--bg-glass-pct,86%),transparent)!important;' +
      'backdrop-filter:blur(var(--bg-frost-island,16px)) saturate(var(--bg-frost-sat,132%));-webkit-backdrop-filter:blur(var(--bg-frost-island,16px)) saturate(var(--bg-frost-sat,132%));}' +

      'html[data-bg-active="on"] .view-scroll,html[data-bg-active="on"] .blog-scroll{background:color-mix(in srgb,var(--bg-well) var(--bg-glass-scroll,62%),transparent)!important;}' +
      'html[data-bg-active="on"] .stream-scroll{background:transparent!important;}' +
      'html[data-bg-active="on"] .card{background:color-mix(in srgb,var(--bg-island) var(--bg-glass-card,88%),transparent)!important;}' +

      /* ---- All UI Component Surfaces (controlled by --bg-ui-pct: 0%..100%) ---- */
      /* 1. --bg-island base components */
      'html[data-bg-active="on"] .kpi-card,' +
      'html[data-bg-active="on"] .card-head,' +
      'html[data-bg-active="on"] .theme-card,' +
      'html[data-bg-active="on"] .bg-card,' +
      'html[data-bg-active="on"] .fest-card,' +
      'html[data-bg-active="on"] .svc-card,' +
      'html[data-bg-active="on"] .vault-card,' +
      'html[data-bg-active="on"] .choice-card,' +
      'html[data-bg-active="on"] .editor-specimen,' +
      'html[data-bg-active="on"] .json-box,' +
      'html[data-bg-active="on"] .pv-kpi,' +
      'html[data-bg-active="on"] .pv-chart-box,' +
      'html[data-bg-active="on"] .pv-composer,' +
      'html[data-bg-active="on"] .pv-diff,' +
      'html[data-bg-active="on"] .tok-chip,' +
      'html[data-bg-active="on"] .seg,' +
      'html[data-bg-active="on"] .d-select,' +
      'html[data-bg-active="on"] .input-group,' +
      'html[data-bg-active="on"] .slider-val,' +
      'html[data-bg-active="on"] .step-btn,' +
      'html[data-bg-active="on"] .switch:not([aria-checked="true"]),' +
      'html[data-bg-active="on"] .df-tab.active,' +
      'html[data-bg-active="on"] .diff-hunk-bar,' +
      'html[data-bg-active="on"] .diff-overview-list,' +
      'html[data-bg-active="on"] .hero-post,' +
      'html[data-bg-active="on"] .post-card,' +
      'html[data-bg-active="on"] .article-header,' +
      'html[data-bg-active="on"] .prose-card,' +
      'html[data-bg-active="on"] .series-card,' +
      'html[data-bg-active="on"] .note-card,' +
      'html[data-bg-active="on"] .archive-group,' +
      'html[data-bg-active="on"] .about-hero,' +
      'html[data-bg-active="on"] .about-panel,' +
      'html[data-bg-active="on"] .writer-card,' +
      'html[data-bg-active="on"] .reader-engage,' +
      'html[data-bg-active="on"] .comments-card,' +
      'html[data-bg-active="on"] .author-card,' +
      'html[data-bg-active="on"] .activity-card,' +
      'html[data-bg-active="on"] .pn-card,' +
      'html[data-bg-active="on"] .shell-in{' +
      'background:color-mix(in srgb,var(--bg-island) var(--bg-ui-pct,86%),transparent)!important;}' +

      /* 1b. Public Visitor Blog top-level cards sit directly over wallpaper & get island frost */
      'html[data-bg-active="on"] .v-hero-intro,' +
      'html[data-bg-active="on"] .v-featured,' +
      'html[data-bg-active="on"] .v-card,' +
      'html[data-bg-active="on"] .v-series-card,' +
      'html[data-bg-active="on"] .v-panel,' +
      'html[data-bg-active="on"] .v-filter-panel,' +
      'html[data-bg-active="on"] .v-archive-group,' +
      'html[data-bg-active="on"] .v-note-card,' +
      'html[data-bg-active="on"] .v-about-card,' +
      'html[data-bg-active="on"] .v-list-card,' +
      'html[data-bg-active="on"] .v-guestbook-card,' +
      'html[data-bg-active="on"] .v-reader-header,' +
      'html[data-bg-active="on"] .v-prose-card,' +
      'html[data-bg-active="on"] .v-engage-card,' +
      'html[data-bg-active="on"] .v-pn-card,' +
      'html[data-bg-active="on"] .v-comments-card,' +
      'html[data-bg-active="on"] .v-toc-card,' +
      'html[data-bg-active="on"] .v-footer-card,' +
      'html[data-bg-active="on"] .v-rail-btn{' +
      'background:color-mix(in srgb,var(--bg-island) var(--bg-glass-pct,86%),transparent)!important;' +
      'backdrop-filter:blur(var(--bg-frost-island,16px)) saturate(var(--bg-frost-sat,132%));-webkit-backdrop-filter:blur(var(--bg-frost-island,16px)) saturate(var(--bg-frost-sat,132%));}' +

      /* 2. --bg-island-alt headers, footers, buttons, pills, tabs */
      'html[data-bg-active="on"] .card-foot,' +
      'html[data-bg-active="on"] .island-head,' +
      'html[data-bg-active="on"] .island-tabs,' +
      'html[data-bg-active="on"] .chat-head,' +
      'html[data-bg-active="on"] .right-foot,' +
      'html[data-bg-active="on"] .main-bar,' +
      'html[data-bg-active="on"] .tw-head,' +
      'html[data-bg-active="on"] .editor-tabs-bar,' +
      'html[data-bg-active="on"] .dock-head,' +
      'html[data-bg-active="on"] .shell-head,' +
      'html[data-bg-active="on"] .pool-rail,' +
      'html[data-bg-active="on"] .card-group-head,' +
      'html[data-bg-active="on"] .ed-tabs,' +
      'html[data-bg-active="on"] .data-tbl th,' +
      'html[data-bg-active="on"] .pv-card-head,' +
      'html[data-bg-active="on"] .pv-diff-head,' +
      'html[data-bg-active="on"] .input-prefix,' +
      'html[data-bg-active="on"] .data-table thead th,' +
      'html[data-bg-active="on"] .table-wrap thead th,' +
      'html[data-bg-active="on"] .ag-tool-h,' +
      'html[data-bg-active="on"] .ag-composer,' +
      'html[data-bg-active="on"] .tool-card,' +
      'html[data-bg-active="on"] .tool-head,' +
      'html[data-bg-active="on"] .thinking-box,' +
      'html[data-bg-active="on"] .diff-actions,' +
      'html[data-bg-active="on"] .composer-wrap,' +
      'html[data-bg-active="on"] .ws-mcp-pill,' +
      'html[data-bg-active="on"] .compact-btn,' +
      'html[data-bg-active="on"] .ctx-chip,' +
      'html[data-bg-active="on"] .c-pill:not(.is-on),' +
      'html[data-bg-active="on"] .cross-link,' +
      'html[data-bg-active="on"] .kbd,' +
      'html[data-bg-active="on"] .btn:not(.primary):not(.accent):not(.danger):not(.ok):not(.ghost):not(.warn-ghost):not(.agent-cta),' +
      'html[data-bg-active="on"] .icon-btn{' +
      'background:color-mix(in srgb,var(--bg-island-alt) var(--bg-ui-pct,86%),transparent)!important;}' +

      /* 3. --bg-well recessed boxes, inputs, bars, diffs, logs, cards */
      'html[data-bg-active="on"] .card-group,' +
      'html[data-bg-active="on"] .side-card,' +
      'html[data-bg-active="on"] .comment-item,' +
      'html[data-bg-active="on"] .proj-item,' +
      'html[data-bg-active="on"] .friend-item,' +
      'html[data-bg-active="on"] .v-mini-note,' +
      'html[data-bg-active="on"] .v-gb-mini-item,' +
      'html[data-bg-active="on"] .v-gb-entry,' +
      'html[data-bg-active="on"] .v-sub-item,' +
      'html[data-bg-active="on"] .v-about-meta,' +
      'html[data-bg-active="on"] .v-search-btn,' +
      'html[data-bg-active="on"] .v-theme-btn,' +
      'html[data-bg-active="on"] .v-seg,' +
      'html[data-bg-active="on"] .pv-card,' +
      'html[data-bg-active="on"] .sync-card,' +
      'html[data-bg-active="on"] .search-box,' +
      'html[data-bg-active="on"] .search-everywhere,' +
      'html[data-bg-active="on"] .cmd-bar,' +
      'html[data-bg-active="on"] .run-widget,' +
      'html[data-bg-active="on"] .theme-pill,' +
      'html[data-bg-active="on"] .lang-pill,' +
      'html[data-bg-active="on"] .pill-select:not(.is-mode-auto):not(.is-mode-plan),' +
      'html[data-bg-active="on"] .branch-pill,' +
      'html[data-bg-active="on"] .sec-meta,' +
      'html[data-bg-active="on"] .pv-mode-seg,' +
      'html[data-bg-active="on"] .vault-key,' +
      'html[data-bg-active="on"] .tree-foot-card,' +
      'html[data-bg-active="on"] .kv-box,' +
      'html[data-bg-active="on"] .spec-card,' +
      'html[data-bg-active="on"] .dock-body,' +
      'html[data-bg-active="on"] .term-input-row,' +
      'html[data-bg-active="on"] .ag-think,' +
      'html[data-bg-active="on"] .ag-tool,' +
      'html[data-bg-active="on"] .ag-impact-cell,' +
      'html[data-bg-active="on"] .ag-mcp-row,' +
      'html[data-bg-active="on"] .ag-perm code,' +
      'html[data-bg-active="on"] .thermal-tile,' +
      'html[data-bg-active="on"] .ctx-card,' +
      'html[data-bg-active="on"] .thinking-body,' +
      'html[data-bg-active="on"] .tool-body,' +
      'html[data-bg-active="on"] .diff-ov-row,' +
      'html[data-bg-active="on"] .diff-file-tabs,' +
      'html[data-bg-active="on"] .ws-env-card,' +
      'html[data-bg-active="on"] .perm-cmd,' +
      'html[data-bg-active="on"] .composer-box,' +
      'html[data-bg-active="on"] .plan-step:not(.active),' +
      'html[data-bg-active="on"] .trace-box,' +
      'html[data-bg-active="on"] .mcp-card,' +
      'html[data-bg-active="on"] .shell-out,' +
      'html[data-bg-active="on"] .kpi-tag,' +
      'html[data-bg-active="on"] .zone-pill,' +
      'html[data-bg-active="on"] .alert-sub code,' +
      'html[data-bg-active="on"] .filter-banner{' +
      'background:color-mix(in srgb,var(--bg-well) var(--bg-ui-pct,86%),transparent)!important;}' +

      /* 4. User prompt bubbles & elevated active pills */
      'html[data-bg-active="on"] .user-turn{' +
      'background:color-mix(in srgb,var(--bg-user-msg) var(--bg-ui-pct,86%),transparent)!important;}' +
      'html[data-bg-active="on"] .ag-user,' +
      'html[data-bg-active="on"] .session-item.active,' +
      'html[data-bg-active="on"] .agent-prose code{' +
      'background:color-mix(in srgb,var(--bg-elev) var(--bg-ui-pct,86%),transparent)!important;}' +
      'html[data-bg-active="on"] .perm-card:not(.is-approved):not(.is-denied){' +
      'background:color-mix(in srgb,var(--amber-soft) var(--bg-ui-pct,86%),transparent)!important;}' +

      /* 5. Chart plot SVG well transparency follows UI opacity cleanly */
      'html[data-bg-active="on"] .chart-plot-rect{fill-opacity:var(--bg-ui-ratio,0.86)!important;}' +

      /* 6. Floating overlays keep a smart readability floor + strong acrylic blur */
      'html[data-bg-active="on"] .popover,' +
      'html[data-bg-active="on"] .select-pop,' +
      'html[data-bg-active="on"] .lang-pop,' +
      'html[data-bg-active="on"] .slash-menu,' +
      'html[data-bg-active="on"] .cmd-modal,' +
      'html[data-bg-active="on"] .drawer,' +
      'html[data-bg-active="on"] .expand-modal,' +
      'html[data-bg-active="on"] .chart-hud,' +
      'html[data-bg-active="on"] .toast{' +
      'background:color-mix(in srgb,var(--bg-island) var(--bg-ui-pop-pct,90%),transparent)!important;' +
      'backdrop-filter:blur(var(--bg-frost-pop,22px)) saturate(var(--bg-frost-pop-sat,145%));-webkit-backdrop-filter:blur(var(--bg-frost-pop,22px)) saturate(var(--bg-frost-pop-sat,145%));}';
    document.head.appendChild(st);
  }

  function ensureLayers() {
    var wp = document.getElementById('studio-wallpaper');
    var dm = document.getElementById('studio-wallpaper-dim');
    if (!wp) {
      wp = document.createElement('div');
      wp.id = 'studio-wallpaper';
      wp.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(wp, document.body.firstChild);
    }
    if (!dm) {
      dm = document.createElement('div');
      dm.id = 'studio-wallpaper-dim';
      dm.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(dm, wp.nextSibling);
    }
    var vid = document.getElementById('studio-wallpaper-video');
    if (!vid) {
      vid = document.createElement('video');
      vid.id = 'studio-wallpaper-video';
      vid.autoplay = true; vid.loop = true; vid.muted = true; vid.playsInline = true;
      vid.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(vid, dm);
    }
    var cv = document.getElementById('studio-wallpaper-live');
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'studio-wallpaper-live';
      cv.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(cv, dm);
    }
    return { wp: wp, vid: vid, cv: cv, dm: dm };
  }

  /* ========================================================================
     Video Wallpaper Storage (IndexedDB + ObjectURL + Direct MP4/WebM URLs)
     ======================================================================== */
  var IDB_NAME = 'pancloud-studio-media';
  var IDB_STORE = 'blobs';
  var IDB_VIDEO_KEY = 'custom-video';
  var activeVideoBlobUrl = '';
  var idbLoadedOnce = false;
  var hasVideoFlag = false;

  function isVideoUrl(src) {
    if (!src || typeof src !== 'string') return false;
    return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(src) || /^blob:/i.test(src) || /^data:video\//i.test(src);
  }

  function openMediaDB(cb) {
    try {
      if (!window.indexedDB) { cb(null); return; }
      var req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = function () { cb(req.result); };
      req.onerror = function () { cb(null); };
    } catch (e) { cb(null); }
  }

  function saveVideoBlob(blob, cb) {
    openMediaDB(function (db) {
      if (!db) { if (cb) cb(false); return; }
      try {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(blob, IDB_VIDEO_KEY);
        tx.oncomplete = function () { db.close(); if (cb) cb(true); };
        tx.onerror = function () { db.close(); if (cb) cb(false); };
      } catch (e) { try { db.close(); } catch (e2) {} if (cb) cb(false); }
    });
  }

  function loadVideoBlob(cb) {
    openMediaDB(function (db) {
      if (!db) { cb(null); return; }
      try {
        var tx = db.transaction(IDB_STORE, 'readonly');
        var req = tx.objectStore(IDB_STORE).get(IDB_VIDEO_KEY);
        req.onsuccess = function () { db.close(); cb(req.result || null); };
        req.onerror = function () { db.close(); cb(null); };
      } catch (e) { try { db.close(); } catch (e2) {} cb(null); }
    });
  }

  function clearCustomVideo(cb) {
    if (activeVideoBlobUrl) { try { URL.revokeObjectURL(activeVideoBlobUrl); } catch (e) {} activeVideoBlobUrl = ''; }
    hasVideoFlag = false;
    openMediaDB(function (db) {
      if (!db) { if (cb) cb(); return; }
      try {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(IDB_VIDEO_KEY);
        tx.oncomplete = function () { db.close(); if (cb) cb(); };
        tx.onerror = function () { db.close(); if (cb) cb(); };
      } catch (e) { try { db.close(); } catch (e2) {} if (cb) cb(); }
    });
  }

  /* ========================================================================
     60fps Scene-Specific Live Scenic Canvas Engine + Ken Burns + Parallax
     ======================================================================== */
  var liveRaf = 0;
  var liveCanvas = null, liveCtx = null;
  var liveW = 0, liveH = 0, liveDpr = 1;
  var livePreset = '', liveSpeed = 'normal', liveFit = '';
  var liveItems = [], liveMeteors = [];
  var ptrTargetX = 0, ptrTargetY = 0, ptrCurX = 0, ptrCurY = 0;
  var ptrWired = false;
  var wpElRef = null, lastFrame = 0;

  function isReducedMotion() {
    return document.documentElement.getAttribute('data-motion') === 'reduced' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function wireParallax() {
    if (ptrWired) return;
    ptrWired = true;
    window.addEventListener('pointermove', function (e) {
      if (!liveRaf || !liveW) return;
      ptrTargetX = (e.clientX / window.innerWidth - 0.5) * 2;
      ptrTargetY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
    window.addEventListener('resize', resizeLiveCanvas, { passive: true });
  }

  function resizeLiveCanvas() {
    if (!liveCanvas || !liveCtx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    if (liveW === window.innerWidth && liveH === window.innerHeight && dpr === liveDpr) return;
    liveDpr = dpr;
    liveW = window.innerWidth; liveH = window.innerHeight;
    liveCanvas.width = Math.round(liveW * liveDpr);
    liveCanvas.height = Math.round(liveH * liveDpr);
    liveCtx.setTransform(liveDpr, 0, 0, liveDpr, 0, 0);
    if (livePreset) seedLiveScene(livePreset, liveSpeed);
  }

  function speedMul(sp) { return sp === 'gentle' ? 0.55 : (sp === 'cinematic' ? 1.45 : 1.0); }

  // Place sky and water effects in the visible crop of the 1672 × 941 originals.
  // Include the wallpaper layer's overscan, which protects the edges during parallax.
  function seedReflections(scene, density) {
    var fjord = scene.id === 'aurora-fjord';
    var tide = scene.id === 'starlight-tide';
    var layerW = wpElRef.offsetWidth, layerH = wpElRef.offsetHeight;
    var cover = wpElRef.style.backgroundSize === 'cover';
    var h = cover ? Math.max(layerH, layerW * 941 / 1672) : liveH;
    var top = cover ? (liveH - layerH) / 2 + (layerH - h) * scene.focus[1] / 100 : 0;
    // Leave the upper edge of the fjord's snow peaks and the coastal arch clear.
    var sky = top + h * (fjord ? 0.20 : 0.30);
    var water = top + h * (fjord ? 0.74 : 0.64);
    if ((tide || fjord) && sky > 0) {
      for (var i = 0; i < Math.round(28 * density); i++) {
        liveItems.push({ kind: 'star', x: rand(0, liveW), y: rand(0, sky), r: rand(0.5, 1.3),
          ph: rand(0, 6.28), sp: rand(1.1, 2.8) });
      }
    }
    var bottom = tide ? liveH * 0.96 : liveH * 0.92;
    if (water >= bottom) return;
    for (var j = 0; j < Math.round(18 * density); j++) {
      liveItems.push({ kind: tide ? 'tide' : 'ripple', x: rand(liveW * 0.15, liveW * 0.95),
        y: rand(water, bottom), w: rand(26, 100), ph: rand(0, 6.28), sp: rand(0.8, 1.7), ci: j % 2 });
    }
  }

  function seedLiveScene(preset, speed) {
    liveItems = []; liveMeteors = [];
    var m = speed === 'gentle' ? 0.65 : (speed === 'cinematic' ? 1.35 : 1.0);
    if (liveW < 600) m *= 0.55;
    var n = Math.round(36 * m);
    if (preset === 'aurora-fjord' || preset === 'starlight-tide') {
      seedReflections(PRESET_MAP[preset], m);
    } else if (preset === 'floating-isles') {
      for (var c = 0; c < Math.round(11 * m); c++) {
        liveItems.push({ kind: 'cloud', x: rand(-120, liveW + 120), y: rand(liveH * 0.45, liveH * 0.96), rx: rand(120, 260), ry: rand(26, 62), vx: rand(0.14, 0.36), a: rand(0.055, 0.125) });
      }
      for (var s = 0; s < Math.round(28 * m); s++) {
        liveItems.push({ kind: 'mote', x: rand(0, liveW), y: rand(0, liveH), r: rand(1.2, 3.0), vx: rand(0.1, 0.32), vy: rand(-0.28, -0.06), ph: rand(0, 6.28), col: s % 2 ? '#FFE6B8' : '#BCE8FF' });
      }
    } else if (preset === 'biolum-forest') {
      for (var f = 0; f < Math.round(42 * m); f++) {
        liveItems.push({ kind: 'firefly', x: rand(0, liveW), y: rand(liveH * 0.12, liveH * 0.95), r: rand(2.2, 5.2), vx: rand(-0.28, 0.28), vy: rand(-0.34, -0.05), ph: rand(0, 6.28), sp: rand(1.2, 2.6), ci: f % 3 });
      }
    } else if (preset === 'alpine-mirror') {
      for (var ms = 0; ms < Math.round(10 * m); ms++) {
        liveItems.push({ kind: 'cloud', x: rand(-140, liveW + 140), y: rand(liveH * 0.36, liveH * 0.64), rx: rand(130, 280), ry: rand(22, 48), vx: rand(0.12, 0.28), a: rand(0.05, 0.11) });
      }
      seedReflections(PRESET_MAP[preset], m);
    } else if (preset === 'misty-bamboo') {
      for (var mv = 0; mv < Math.round(10 * m); mv++) {
        liveItems.push({ kind: 'cloud', x: rand(-140, liveW + 140), y: rand(liveH * 0.18, liveH * 0.85), rx: rand(150, 300), ry: rand(28, 60), vx: rand(0.16, 0.38), a: rand(0.055, 0.12) });
      }
      for (var rn = 0; rn < Math.round(28 * m); rn++) {
        liveItems.push({ kind: 'rain', x: rand(0, liveW), y: rand(0, liveH), len: rand(18, 36), vx: rand(0.8, 1.4), vy: rand(3.6, 5.8), a: rand(0.10, 0.24) });
      }
      for (var bl = 0; bl < Math.round(10 * m); bl++) {
        liveItems.push({ kind: 'leaf', x: rand(0, liveW), y: rand(0, liveH), r: rand(6, 10), vx: rand(0.35, 0.85), vy: rand(0.38, 0.78), rot: rand(0, 6.28), vr: rand(-0.025, 0.025), ph: rand(0, 6.28), col: '#79D49B' });
      }
    } else if (preset === 'autumn-valley') {
      var autCols = ['#F5A24E', '#E36B42', '#F7C96A', '#D9573B'];
      for (var al = 0; al < Math.round(24 * m); al++) {
        liveItems.push({ kind: 'leaf', x: rand(0, liveW), y: rand(0, liveH), r: rand(5.5, 9.5), vx: rand(0.28, 0.78), vy: rand(0.36, 0.85), rot: rand(0, 6.28), vr: rand(-0.03, 0.03), ph: rand(0, 6.28), col: autCols[al % 4] });
      }
      for (var pm = 0; pm < Math.round(18 * m); pm++) {
        liveItems.push({ kind: 'mote', x: rand(0, liveW), y: rand(0, liveH), r: rand(1.2, 2.8), vx: rand(0.12, 0.3), vy: rand(-0.18, 0.08), ph: rand(0, 6.28), col: '#FFE099' });
      }
    } else if (preset === 'crystal-glacier') {
      for (var cr = 0; cr < Math.round(38 * m); cr++) {
        liveItems.push({ kind: 'glint', x: rand(0, liveW), y: rand(0, liveH), r: rand(2.0, 5.2), ph: rand(0, 6.28), sp: rand(1.3, 2.9), ci: cr % 3 });
      }
      for (var sm = 0; sm < Math.round(8 * m); sm++) {
        liveItems.push({ kind: 'cloud', x: rand(-120, liveW + 120), y: rand(liveH * 0.56, liveH * 0.94), rx: rand(140, 260), ry: rand(24, 52), vx: rand(0.14, 0.34), a: rand(0.05, 0.11) });
      }
    } else {
      for (var g = 0; g < Math.round(n * 0.7); g++) {
        liveItems.push({ kind: 'mote', x: rand(0, liveW), y: rand(0, liveH), r: rand(1.4, 3.4), vx: rand(-0.22, 0.22), vy: rand(-0.26, -0.06), ph: rand(0, 6.28), col: g % 2 ? '#98C4FF' : '#CBA6F7' });
      }
    }
  }

  function stepLive(ts) {
    if (!liveRaf) return;
    if (document.hidden) { liveRaf = window.requestAnimationFrame(stepLive); return; }
    var t = ts * 0.001;
    var sp = speedMul(liveSpeed);
    // Particle velocities use a 60 Hz reference frame, including on high refresh displays.
    var delta = lastFrame ? Math.min(3, (ts - lastFrame) * 0.06) : 1;
    lastFrame = ts;
    var travel = delta * sp;
    var light = isLightScheme();

    /* Smooth Ken Burns breathing + subtle mouse parallax on the base image */
    var easing = 1 - Math.pow(0.955, delta);
    ptrCurX += (ptrTargetX - ptrCurX) * easing;
    ptrCurY += (ptrTargetY - ptrCurY) * easing;
    if (wpElRef) {
      var pAmp = liveSpeed === 'gentle' ? 5 : (liveSpeed === 'cinematic' ? 14 : 9);
      var breathe = 1.032 + Math.sin(t * 0.16 * sp) * (liveSpeed === 'gentle' ? 0.012 : (liveSpeed === 'cinematic' ? 0.028 : 0.02));
      var panX = Math.sin(t * 0.11 * sp) * (pAmp * 0.7) - ptrCurX * pAmp;
      var panY = Math.cos(t * 0.09 * sp) * (pAmp * 0.5) - ptrCurY * (pAmp * 0.75);
      wpElRef.style.transform = 'translate3d(' + panX.toFixed(2) + 'px,' + panY.toFixed(2) + 'px,0) scale(' + breathe.toFixed(4) + ')';
    }

    var ctx = liveCtx;
    ctx.clearRect(0, 0, liveW, liveH);

    /* Scene-specific atmospheric ribbons & volumetric light */
    if (livePreset === 'aurora-fjord') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Soft drifting pools of light follow the painted sky without a hard ribbon edge.
      for (var b = 0; b < 3; b++) {
        var phase = t * sp * 0.36 + b * 2.1;
        var ax = 0.18 + b * 0.32 + Math.sin(phase) * 0.09;
        var ay = (b === 1 ? 0.31 : 0.13) + Math.cos(phase * 1.4) * 0.055;
        ctx.save();
        ctx.translate(ax * liveW, ay * liveH);
        ctx.scale(liveW * 0.33, liveH * 0.24);
        var glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        glow.addColorStop(0, b === 1 ? '#6bdeff' : '#44e99d');
        glow.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.10 + 0.07 * Math.sin(phase * 2.2);
        ctx.fillStyle = glow;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      }
      ctx.restore();
    } else if (livePreset === 'floating-isles' || livePreset === 'autumn-valley') {
      ctx.save();
      var gx = livePreset === 'floating-isles' ? liveW * 0.82 : liveW * 0.24;
      var pulse = 0.08 + 0.045 * Math.sin(t * 0.55 * sp);
      var ray = ctx.createRadialGradient(gx, -40, 20, gx, liveH * 0.25, liveW * 0.65);
      ray.addColorStop(0, livePreset === 'floating-isles' ? ('rgba(255, 224, 176, ' + (pulse * 1.45).toFixed(3) + ')') : ('rgba(255, 186, 108, ' + (pulse * 1.4).toFixed(3) + ')'));
      ray.addColorStop(1, 'transparent');
      ctx.fillStyle = ray; ctx.fillRect(0, 0, liveW, liveH);
      ctx.restore();
    } else if (livePreset === 'alpine-mirror' || livePreset === 'crystal-glacier') {
      ctx.save();
      var g2 = ctx.createRadialGradient(liveW * 0.52, liveH * 0.14, 10, liveW * 0.52, liveH * 0.22, liveW * 0.56);
      var a2 = (0.07 + 0.035 * Math.sin(t * 0.45 * sp)).toFixed(3);
      g2.addColorStop(0, livePreset === 'crystal-glacier' ? ('rgba(176, 148, 255, ' + a2 + ')') : ('rgba(255, 198, 178, ' + a2 + ')'));
      g2.addColorStop(1, 'transparent');
      ctx.fillStyle = g2; ctx.fillRect(0, 0, liveW, liveH);
      ctx.restore();
    } else if (livePreset === 'starlight-tide') {
      if (Math.random() < 0.012 * travel && liveMeteors.length < 2) {
        liveMeteors.push({ x: rand(liveW * 0.2, liveW * 0.92), y: rand(18, liveH * 0.26), vx: -rand(5.2, 8.2) * sp, vy: rand(1.8, 3.2) * sp, life: 1 });
      }
      for (var mi = liveMeteors.length - 1; mi >= 0; mi--) {
        var mt = liveMeteors[mi];
        mt.x += mt.vx * delta; mt.y += mt.vy * delta; mt.life -= 0.022 * delta;
        if (mt.life <= 0) { liveMeteors.splice(mi, 1); continue; }
        ctx.save();
        var mg = ctx.createLinearGradient(mt.x, mt.y, mt.x - mt.vx * 12, mt.y - mt.vy * 12);
        mg.addColorStop(0, 'rgba(210, 236, 255, ' + (mt.life * 0.85).toFixed(2) + ')'); mg.addColorStop(1, 'transparent');
        ctx.strokeStyle = mg; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(mt.x, mt.y); ctx.lineTo(mt.x - mt.vx * 12, mt.y - mt.vy * 12); ctx.stroke();
        /* Faint mirror reflection on the tideflat below */
        var mirrorY = liveH * 0.96 - mt.y * 0.65;
        ctx.globalAlpha = mt.life * 0.26;
        ctx.beginPath(); ctx.moveTo(mt.x, mirrorY); ctx.lineTo(mt.x - mt.vx * 10, mirrorY + mt.vy * 8); ctx.stroke();
        ctx.restore();
      }
    }

    /* Scene Particles */
    for (var i = 0; i < liveItems.length; i++) {
      var p = liveItems[i];
      if (p.kind === 'star') {
        var sa = 0.24 + 0.56 * (0.5 + 0.5 * Math.sin(t * p.sp * sp + p.ph));
        ctx.fillStyle = 'rgba(232, 244, 255, ' + sa.toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      } else if (p.kind === 'ripple' || p.kind === 'tide') {
        var phaseWater = t * p.sp * sp + p.ph;
        var rw = p.w * (0.78 + 0.22 * Math.sin(phaseWater * 0.6));
        var rx = p.x + Math.sin(phaseWater) * 9;
        var ry = p.y + Math.cos(phaseWater * 0.7) * 2;
        var foam = ctx.createLinearGradient(rx - rw / 2, ry, rx + rw / 2, ry);
        foam.addColorStop(0, 'transparent');
        foam.addColorStop(0.5, p.kind === 'tide' ? '#50f1fa' :
          (p.ci === 0 ? (livePreset === 'alpine-mirror' ? '#ffceba' : '#68efb6') : '#aedfff'));
        foam.addColorStop(1, 'transparent');
        ctx.globalAlpha = (p.kind === 'tide' ? 0.45 : 0.28) * (0.5 + 0.5 * Math.sin(phaseWater));
        ctx.fillStyle = foam;
        ctx.fillRect(rx - rw / 2, ry, rw, 1.5);
        ctx.globalAlpha = 1;
      } else if (p.kind === 'cloud') {
        p.x += p.vx * travel;
        if (p.x - p.rx > liveW + 60) p.x = -p.rx - 40;
        var cg = ctx.createRadialGradient(0, 0, 4, 0, 0, p.rx);
        var ca = (p.a * (light ? 1.15 : 0.92)).toFixed(3);
        cg.addColorStop(0, 'rgba(240, 246, 255, ' + ca + ')'); cg.addColorStop(1, 'transparent');
        ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, p.ry / p.rx);
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, p.rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      } else if (p.kind === 'firefly') {
        p.x += (p.vx + Math.sin(t * 0.9 * sp + p.ph) * 0.35) * travel;
        p.y += (p.vy + Math.cos(t * 0.7 * sp + p.ph) * 0.22) * travel;
        if (p.y < -12) { p.y = liveH + 10; p.x = rand(0, liveW); }
        if (p.x < -12) p.x = liveW + 10; else if (p.x > liveW + 12) p.x = -10;
        var fa = 0.22 + 0.68 * (0.5 + 0.5 * Math.sin(t * p.sp * sp + p.ph));
        var fc = p.ci === 0 ? '95, 239, 216' : '255, 207, 112';
        var fg = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.r * 3.4);
        fg.addColorStop(0, 'rgba(' + fc + ',' + fa.toFixed(2) + ')');
        fg.addColorStop(0.38, 'rgba(' + fc + ',' + (fa * 0.35).toFixed(2) + ')');
        fg.addColorStop(1, 'transparent');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2); ctx.fill();
      } else if (p.kind === 'rain') {
        p.x += p.vx * travel; p.y += p.vy * travel;
        if (p.y > liveH + 20) { p.y = -24; p.x = rand(-40, liveW); }
        if (p.x > liveW + 20) p.x = -20;
        ctx.strokeStyle = 'rgba(218, 242, 236, ' + p.a.toFixed(2) + ')';
        ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 3.2, p.y - p.len * 0.55); ctx.stroke();
      } else if (p.kind === 'leaf') {
        p.x += (p.vx + Math.sin(t * 1.1 * sp + p.ph) * 0.45) * travel;
        p.y += p.vy * travel; p.rot += p.vr * travel;
        if (p.y > liveH + 16) { p.y = -14; p.x = rand(-40, liveW); }
        if (p.x > liveW + 16) p.x = -14;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = 0.62; ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.quadraticCurveTo(0, -p.r * 0.52, p.r, 0); ctx.quadraticCurveTo(0, p.r * 0.52, -p.r, 0); ctx.fill();
        ctx.restore();
      } else if (p.kind === 'glint') {
        var ga = 0.16 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(t * p.sp * sp + p.ph), 2.2);
        ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = ga;
        ctx.fillStyle = p.ci === 0 ? '#E8F7FF' : (p.ci === 1 ? '#B8E8FF' : '#E2C8FF');
        ctx.beginPath();
        ctx.moveTo(0, -p.r * 1.6); ctx.quadraticCurveTo(0, 0, p.r * 1.6, 0);
        ctx.quadraticCurveTo(0, 0, 0, p.r * 1.6); ctx.quadraticCurveTo(0, 0, -p.r * 1.6, 0);
        ctx.quadraticCurveTo(0, 0, 0, -p.r * 1.6); ctx.fill(); ctx.restore();
      } else if (p.kind === 'mote') {
        p.x += (p.vx + Math.sin(t * 0.7 * sp + p.ph) * 0.18) * travel;
        p.y += p.vy * travel;
        if (p.y < -10) { p.y = liveH + 10; p.x = rand(0, liveW); }
        if (p.x > liveW + 10) p.x = -10; else if (p.x < -10) p.x = liveW + 10;
        var ma = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.4 * sp + p.ph));
        ctx.save(); ctx.globalAlpha = ma; ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }

    liveRaf = window.requestAnimationFrame(stepLive);
  }

  function stopLiveEngine(layers) {
    if (liveRaf) { window.cancelAnimationFrame(liveRaf); liveRaf = 0; }
    livePreset = ''; lastFrame = 0;
    if (layers && layers.cv) {
      layers.cv.classList.remove('is-on');
      if (liveCtx) liveCtx.clearRect(0, 0, liveW, liveH);
    }
    if (layers && layers.wp) layers.wp.style.transform = 'none';
  }

  function startLiveEngine(layers, preset, speed) {
    wireParallax();
    wpElRef = layers.wp;
    liveCanvas = layers.cv;
    liveCtx = liveCanvas.getContext('2d');
    resizeLiveCanvas();
    if (livePreset !== preset || liveSpeed !== speed || liveFit !== layers.wp.style.backgroundSize) {
      livePreset = preset; liveSpeed = speed; liveFit = layers.wp.style.backgroundSize;
      seedLiveScene(preset, speed);
    }
    liveCanvas.classList.add('is-on');
    if (!liveRaf) liveRaf = window.requestAnimationFrame(stepLive);
  }

  function resolveWallpaperStyle(cfg) {
    var light = isLightScheme();
    if (!cfg.bgEnabled || cfg.bgPreset === 'none') return null;
    if (cfg.bgPreset === 'custom') {
      var src = cfg.bgCustomUrl || activeVideoBlobUrl || getCustomImage();
      if (!src) return null;
      if (isVideoUrl(src)) {
        return {
          isVideo: true,
          src: src,
          fit: cfg.bgFit === 'contain' ? 'contain' : 'cover'
        };
      }
      return {
        bg: 'url("' + src.replace(/"/g, '\\"') + '")',
        size: cfg.bgFit === 'repeat' ? 'auto' : cfg.bgFit,
        repeat: cfg.bgFit === 'repeat' ? 'repeat' : 'no-repeat'
      };
    }
    var preset = PRESET_MAP[cfg.bgPreset];
    if (!preset || preset.id === 'none') return null;
    if (preset.img) {
      return {
        bg: 'url("' + preset.img + '")',
        position: cfg.bgFit === 'cover' ? preset.focus.join('% ') + '%' : 'center',
        size: cfg.bgFit === 'repeat' ? 'auto' : (cfg.bgFit || 'cover'),
        repeat: cfg.bgFit === 'repeat' ? 'repeat' : 'no-repeat'
      };
    }
    return {
      bg: light ? preset.cssLight : preset.cssDark,
      size: preset.size || 'cover',
      repeat: preset.size ? 'repeat, no-repeat, no-repeat, no-repeat' : 'no-repeat'
    };
  }

  function refresh() {
    injectStyle();
    var layers = ensureLayers();
    var cfg = readConfig();
    var root = document.documentElement;
    // A preview is local to the open settings dialog. Keep persisted settings intact.
    if (previewId) {
      Object.assign(cfg, { bgEnabled: true, bgPreset: previewId, bgFit: 'cover', bgBlur: 0, bgDim: 0 });
    }

    /* Lazy-restore saved local video blob from IndexedDB on first load if custom preset active */
    if (!idbLoadedOnce && cfg.bgEnabled && cfg.bgPreset === 'custom' && !cfg.bgCustomUrl && !getCustomImage() && !activeVideoBlobUrl) {
      idbLoadedOnce = true;
      loadVideoBlob(function (blob) {
        if (blob) {
          activeVideoBlobUrl = URL.createObjectURL(blob);
          hasVideoFlag = true;
          refresh();
        }
      });
    }

    var resolved = resolveWallpaperStyle(cfg);

    if (!resolved) {
      root.removeAttribute('data-bg-active');
      layers.wp.style.backgroundImage = 'none';
      layers.vid.classList.remove('is-on');
      try { layers.vid.pause(); } catch (e) {}
      stopLiveEngine(layers);
      return;
    }

    root.setAttribute('data-bg-active', 'on');
    var g = cfg.bgGlass;
    root.style.setProperty('--bg-glass-pct', g + '%');
    root.style.setProperty('--bg-glass-bar', (g === 0 ? 0 : (g === 100 ? 100 : Math.max(0, Math.min(100, g - 2)))) + '%');
    root.style.setProperty('--bg-glass-card', (g === 0 ? 0 : (g === 100 ? 100 : Math.max(0, Math.min(100, g + 2)))) + '%');
    root.style.setProperty('--bg-glass-scroll', (g === 0 ? 0 : (g === 100 ? 100 : Math.round(g * 0.72))) + '%');
    root.style.setProperty('--bg-glass-stripe', (g === 0 ? 0 : Math.min(100, Math.round(g * 0.58))) + '%');
    var gb = cfg.bgGlassBlur;
    root.style.setProperty('--bg-frost-island', gb + 'px');
    root.style.setProperty('--bg-frost-bar', (gb === 0 ? 0 : Math.min(40, gb + 2)) + 'px');
    root.style.setProperty('--bg-frost-stripe', (gb === 0 ? 0 : Math.round(gb * 0.55)) + 'px');
    root.style.setProperty('--bg-frost-pop', (gb === 0 ? 0 : Math.min(42, gb + 6)) + 'px');
    root.style.setProperty('--bg-frost-sat', gb === 0 ? '100%' : '132%');
    root.style.setProperty('--bg-frost-pop-sat', gb === 0 ? '100%' : '145%');
    root.style.setProperty('--bg-ui-pct', cfg.bgUiOpacity + '%');
    root.style.setProperty('--bg-ui-ratio', (cfg.bgUiOpacity / 100).toFixed(2));
    root.style.setProperty('--bg-ui-pop-pct', Math.max(76, Math.min(96, cfg.bgUiOpacity + 12)) + '%');

    var blurCss = cfg.bgBlur > 0 ? ('blur(' + cfg.bgBlur + 'px)') : 'none';
    if (resolved.isVideo) {
      stopLiveEngine(layers);
      layers.wp.style.backgroundImage = 'none';
      if (layers.vid.getAttribute('data-src') !== resolved.src) {
        layers.vid.setAttribute('data-src', resolved.src);
        layers.vid.src = resolved.src;
      }
      layers.vid.style.objectFit = resolved.fit;
      layers.vid.style.filter = blurCss;
      layers.vid.classList.add('is-on');
      if (cfg.bgLive && !isReducedMotion()) {
        try { var pr = layers.vid.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
      } else {
        try { layers.vid.pause(); } catch (e) {}
      }
    } else {
      layers.vid.classList.remove('is-on');
      try { layers.vid.pause(); } catch (e) {}
      layers.wp.style.backgroundImage = resolved.bg;
      layers.wp.style.backgroundSize = resolved.size;
      layers.wp.style.backgroundPosition = resolved.position || 'center';
      layers.wp.style.backgroundRepeat = resolved.repeat;
      layers.wp.style.filter = blurCss;

      if (cfg.bgLive && !isReducedMotion()) {
        startLiveEngine(layers, cfg.bgPreset, cfg.bgLiveSpeed);
      } else {
        stopLiveEngine(layers);
      }
    }

    var light = isLightScheme();
    var dimAlpha = (cfg.bgDim / 100).toFixed(2);
    layers.dm.style.background = light
      ? ('rgba(244, 246, 250, ' + dimAlpha + ')')
      : ('rgba(10, 12, 18, ' + dimAlpha + ')');
  }

  /* Smart Client-Side Image Resizer & Local Video Handler (MP4 / WebM) */
  function processUploadVideo(file, onDone) {
    var tt = function (s) { return window.StudioI18n ? window.StudioI18n.t(s) : s; };
    var isVid = file && ((file.type && file.type.indexOf('video/') === 0) || /\.(mp4|webm|ogg|mov)$/i.test(file.name || ''));
    if (!isVid) {
      onDone(null, tt('请选择有效的视频文件 (MP4 / WebM)'));
      return;
    }
    if (file.size > 40 * 1024 * 1024) {
      onDone(null, tt('视频文件过大（建议 ≤ 40MB）'));
      return;
    }
    setCustomImage('');
    if (activeVideoBlobUrl) { try { URL.revokeObjectURL(activeVideoBlobUrl); } catch (e) {} }
    activeVideoBlobUrl = URL.createObjectURL(file);
    hasVideoFlag = true;
    saveVideoBlob(file, function () {
      onDone(activeVideoBlobUrl, null);
    });
  }

  function processUploadFile(file, onDone) {
    var tt = function (s) { return window.StudioI18n ? window.StudioI18n.t(s) : s; };
    if (file && ((file.type && file.type.indexOf('video/') === 0) || /\.(mp4|webm|ogg|mov)$/i.test(file.name || ''))) {
      processUploadVideo(file, onDone);
      return;
    }
    if (!file || !file.type || file.type.indexOf('image/') !== 0) {
      onDone(null, tt('请选择有效的图片或视频文件 (PNG / JPG / WebP / MP4 / WebM)'));
      return;
    }
    clearCustomVideo();
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var maxSide = 1600;
        var w = img.width, h = img.height;
        if (w > maxSide || h > maxSide) {
          var ratio = Math.min(maxSide / w, maxSide / h);
          w = Math.round(w * ratio); h = Math.round(h * ratio);
        }
        var c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        var dataUrl = c.toDataURL('image/jpeg', 0.82);
        var ok = setCustomImage(dataUrl);
        onDone(ok ? dataUrl : null, ok ? null : tt('图片过大，超出浏览器本地存储配额'));
      };
      img.onerror = function () { onDone(null, tt('图片解码失败')); };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', refresh);
  var mo = new MutationObserver(function () { refresh(); });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-scheme', 'data-motion'] });
  document.addEventListener('visibilitychange', function () {
    var vid = document.getElementById('studio-wallpaper-video');
    if (vid && vid.classList.contains('is-on')) {
      if (document.hidden) { try { vid.pause(); } catch (e) {} }
      else {
        var cfg = readConfig();
        if (cfg.bgLive && !isReducedMotion()) { try { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
      }
    }
  });
  window.addEventListener('storage', function (e) {
    if (e.key === PREF_KEY || e.key === CUSTOM_BG_KEY || e.key === 'pancloud-studio-theme') refresh();
  });
  window.addEventListener('message', function (e) {
    if (e.data && e.data.type === 'studio-sync') refresh();
  });

  window.PanCloudBackground = {
    previewScenic: function (id) {
      previewId = PRESET_MAP[id] && PRESET_MAP[id].img ? id : null;
      refresh();
    },
    PRESETS: PRESETS,
    MAP: PRESET_MAP,
    isVideoUrl: isVideoUrl,
    getConfig: readConfig,
    getCustomImage: getCustomImage,
    setCustomImage: setCustomImage,
    hasCustomVideo: function () { return hasVideoFlag || !!activeVideoBlobUrl; },
    clearCustomMedia: function (cb) { setCustomImage(''); clearCustomVideo(cb); },
    processUploadVideo: processUploadVideo,
    processUploadFile: processUploadFile,
    resolveWallpaperStyle: resolveWallpaperStyle,
    isLiveRunning: function () { return !!liveRaf; },
    refresh: refresh
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh);
  else refresh();
})();
