/* Shared festival art and calendar. Only display surfaces opt into the palette. */
(function () {
  'use strict';
  const PREF_KEY = 'pancloud-studio-prefs';
  const base = new URL('.', document.currentScript.src);
  const root = document.documentElement;
  const LIST = [
    { id: 'spring',     name: '春节',    title: '灯火迎春', icon: 'lantern', dark: '#ff9580', light: '#ad3629', ink: '#391226', effect: 'ember' },
    { id: 'dragonboat', name: '端午',    title: '碧波竞渡', icon: 'bamboo',  dark: '#78dcbc', light: '#096b54', ink: '#0c373b', effect: 'leaf' },
    { id: 'qixi',       name: '七夕',    title: '鹊桥星河', icon: 'stars',   dark: '#ccaeff', light: '#6d41ae', ink: '#161743', effect: 'star' },
    { id: 'midautumn',  name: '中秋',    title: '桂月清辉', icon: 'moon',    dark: '#f6cd80', light: '#945908', ink: '#0b2840', effect: 'ember' },
    { id: 'national',   name: '国庆',    title: '山河锦绣', icon: 'ribbon',  dark: '#ffa173', light: '#ad3e24', ink: '#742229', effect: 'ember' },
    { id: 'christmas',  name: '圣诞季',  title: '雪夜松林', icon: 'snow',    dark: '#98dfff', light: '#186597', ink: '#092840', effect: 'snow' },
    { id: 'newyear',    name: '元旦跨年', title: '零点烟火', icon: 'spark',   dark: '#f9cd84', light: '#975508', ink: '#1a183e', effect: 'star' },
    { id: 'valentine',  name: '情人节',  title: '云端来信', icon: 'heart',   dark: '#ffa2ba', light: '#b33062', ink: '#772445', effect: 'petal' },
    { id: 'sakura',     name: '樱花季',  title: '晴川花雨', icon: 'sakura',  dark: '#ffb9d4', light: '#a13462', ink: '#35446b', effect: 'petal' },
    { id: 'halloween',  name: '万圣夜',  title: '南瓜古堡', icon: 'pumpkin', dark: '#ffb273', light: '#a0420e', ink: '#231739', effect: 'ember' }
  ];
  const MAP = Object.create(null);
  for (const theme of LIST) {
    theme.src = new URL('assets/festivals/' + theme.id + '.svg', base).href;
    MAP[theme.id] = theme;
  }

  const ICONS_SVG = {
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

  // Gregorian MDD or MMDD for lunar 1/1, 5/5, 7/7 and 8/15, in that order.
  // Cross-checked with sxtwl and lunar-python. Browser ICU versions can disagree
  // near midnight (notably Lunar New Year 2027). No network or runtime dependency.
  const lunarDates = [
    /* 2000 */ [205,606,806,912], [124,625,825,1001], [212,615,815,921], [201,604,804,911],
    /* 2004 */ [122,622,822,928], [209,611,811,918], [129,531,731,1006], [218,619,819,925],
    /* 2008 */ [207,608,807,914], [126,528,826,1003], [214,616,816,922], [203,606,806,912],
    /* 2012 */ [123,623,823,930], [210,612,813,919], [131,602,802,908], [219,620,820,927],
    /* 2016 */ [208,609,809,915], [128,530,828,1004], [216,618,817,924], [205,607,807,913],
    /* 2020 */ [125,625,825,1001], [212,614,814,921], [201,603,804,910], [122,622,822,929],
    /* 2024 */ [210,610,810,917], [129,531,829,1006], [217,619,819,925], [206,609,808,915],
    /* 2028 */ [126,528,826,1003], [213,616,816,922], [203,605,805,912], [123,624,824,1001],
    /* 2032 */ [211,612,812,919], [131,601,801,908], [219,620,820,927], [208,610,810,916],
    /* 2036 */ [128,530,828,1004], [215,618,817,924], [204,607,807,913], [124,527,826,1002],
    /* 2040 */ [212,614,814,920], [201,603,803,910], [122,622,822,928], [210,611,811,917],
    /* 2044 */ [130,531,731,1005], [217,619,819,925], [206,608,808,915], [126,529,827,1004],
    /* 2048 */ [214,615,816,922], [202,604,805,911], [123,623,823,930], [211,613,812,919],
    /* 2052 */ [201,601,801,907], [219,620,820,926], [208,610,810,916], [128,530,829,1005],
    /* 2056 */ [215,617,817,924], [204,606,806,913], [124,625,825,1002], [212,614,814,921],
    /* 2060 */ [202,603,802,909], [121,622,821,928], [209,611,811,917], [129,601,801,1006],
    /* 2064 */ [217,619,819,925], [205,608,808,915], [126,528,827,1003], [214,616,816,923],
    /* 2068 */ [203,604,804,911], [123,623,823,929], [211,613,812,919], [131,602,802,908],
    /* 2072 */ [219,620,820,926], [207,610,810,916], [127,530,828,1005], [215,617,818,924],
    /* 2076 */ [205,606,806,912], [124,624,824,1001], [212,614,814,920], [202,604,803,910],
    /* 2080 */ [122,622,821,928], [209,611,811,917], [129,601,731,1006], [217,619,819,926],
    /* 2084 */ [206,607,808,914], [126,527,826,1003], [214,615,815,922], [203,605,805,911],
    /* 2088 */ [124,623,823,929], [210,613,812,918], [130,602,802,908], [218,621,821,927],
    /* 2092 */ [207,609,809,916], [127,529,828,1005], [215,617,817,924], [205,606,806,913],
    /* 2096 */ [125,624,824,930], [212,614,813,920], [201,604,803,909], [121,623,822,929]
  ];

  // Compare local civil days at noon, including the end date in every window.
  const calendars = new Map();
  function calendar(year) {
    if (calendars.has(year)) return calendars.get(year);
    const day = (month, date) => new Date(year, month - 1, date, 12);
    const dates = {};
    const add = (id, start, end) => { dates[id] = { id, start, end }; };
    const lunar = lunarDates[year - 2000];
    if (lunar) {
      ['spring', 'dragonboat', 'qixi', 'midautumn'].forEach((id, index) => {
        const stamp = lunar[index];
        const offset = delta => day(Math.floor(stamp / 100), stamp % 100 + delta);
        add(id, offset(id === 'spring' ? 0 : -1), offset(id === 'spring' ? 6 : 1));
      });
    }
    add('national', day(10, 1), day(10, 7));
    add('christmas', day(12, 15), day(12, 28));
    add('newyear', day(12, 29), day(13, 5));
    add('valentine', day(2, 10), day(2, 16));
    add('sakura', day(3, 20), day(4, 20));
    add('halloween', day(10, 25), day(11, 2));
    calendars.set(year, dates);
    return dates;
  }

  function schedule(date = new Date()) {
    const year = date.getFullYear();
    const today = new Date(year, date.getMonth(), date.getDate(), 12);
    const dates = { ...calendar(year) };
    if (date.getMonth() === 0 && date.getDate() <= 5) dates.newyear = calendar(year - 1).newyear;
    // Lunar holidays take priority when two seasons coincide.
    const current = Object.values(dates).find(item => item.start <= today && item.end >= today);
    const next = Object.values(dates).filter(item => item.start > today).sort((a, b) => a.start - b.start)[0];
    return { dates, current, next };
  }

  function detectDateFestival(date) {
    return schedule(date).current?.id || null;
  }

  function getConfig() {
    const p = PanCloudStudio.preferences();
    const mode = p.festivalMode === 'manual' ? p.festivalManual : p.festivalMode;
    const level = p.festivalIntensity === 'festive' ? 'rich' : p.festivalIntensity;
    return {
      festivalEnabled: p.festivalEnabled === true,
      festivalMode: MAP[mode] ? mode : 'auto',
      festivalIntensity: ['medium', 'rich'].includes(level) ? level : 'subtle',
      festivalBadge: p.festivalBadge !== false,
      festivalUiAccents: p.festivalUiAccents !== false
    };
  }

  function setConfig(patch) {
    const prefs = { ...PanCloudStudio.preferences(), ...patch };
    try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {}
    refresh();
  }

  function resolveFestival(config = getConfig()) {
    const mode = config.festivalMode;
    return MAP[mode === 'auto' ? detectDateFestival() : mode] || null;
  }

  // Decorative motion stays inside the illustration and never covers work surfaces.
  function paint(scene, theme, level) {
    const key = theme.id + '-' + level;
    if (scene.dataset.sceneKey === key) return;
    scene.dataset.sceneKey = key;
    scene.dataset.effect = theme.effect;
    scene.style.setProperty('--scene-ink', theme.ink);
    const art = new Image();
    art.src = theme.src;
    art.alt = '';
    art.draggable = false;
    scene.replaceChildren(art);
    const count = level === 'rich' ? 22 : level === 'medium' ? 9 : 0;
    for (let i = 0; i < count; i++) {
      const flake = document.createElement('i');
      flake.style.left = (12 + (i * 37) % 86) + '%';
      flake.style.top = (10 + (i * 29) % 80) + '%';
      flake.style.animationDelay = -(i * 1.73) + 's';
      flake.style.animationDuration = (5 + i % 5) + 's';
      scene.appendChild(flake);
    }
  }

  function makeShortcut(className) {
    const here = document.querySelector('#nav-tree [data-pane="festival"]');
    const el = document.createElement(here ? 'button' : 'a');
    if (here) {
      el.type = 'button';
      el.addEventListener('click', () => here.click());
    } else {
      el.href = new URL('settings/index.html#festival', base).href;
    }
    el.className = className;
    return el;
  }

  function refresh() {
    const config = getConfig();
    const theme = config.festivalEnabled && resolveFestival(config);
    let chip = document.getElementById('festival-tb-chip');
    if (!theme) {
      chip?.remove();
      document.querySelectorAll('.fest-inset').forEach(el => el.remove());
      delete root.dataset.festival;
      delete root.dataset.festUi;
      root.style.removeProperty('--fest-dark');
      root.style.removeProperty('--fest-light');
      return;
    }
    root.dataset.festival = theme.id;
    root.dataset.festUi = config.festivalUiAccents ? 'on' : 'off';
    root.style.setProperty('--fest-dark', theme.dark);
    root.style.setProperty('--fest-light', theme.light);
    const translate = s => window.StudioI18n ? StudioI18n.t(s) : s;
    const label = translate('节日主题') + ' · ' + translate(theme.name);
    const bar = document.querySelector('.titlebar .tb-left');
    if (config.festivalBadge && bar) {
      if (!chip) {
        chip = makeShortcut('fest-chip');
        chip.id = 'festival-tb-chip';
        bar.appendChild(chip);
      }
      chip.title = label;
      chip.setAttribute('aria-label', label);
      chip.innerHTML = ICONS_SVG[theme.icon] + '<span></span>';
      chip.lastChild.textContent = translate(theme.name);
    } else chip?.remove();

    const hosts = '#workspace-view .page-heading, .tree-foot-card, .ws-env-card, .sync-card, #preset-grid';
    document.querySelectorAll(hosts).forEach(host => {
      let inset = host.querySelector('.fest-inset');
      if (!inset) {
        inset = makeShortcut('fest-inset');
        inset.innerHTML = '<span class="fest-scene" aria-hidden="true"></span><span class="fest-caption"></span>';
        host.prepend(inset);
      }
      inset.title = label;
      inset.setAttribute('aria-label', label);
      inset.lastChild.textContent = translate(theme.title);
      if (host.classList.contains('page-heading')) {
        const tag = document.createElement('small');
        tag.innerHTML = ICONS_SVG[theme.icon];
        tag.append(translate(theme.name));
        inset.lastChild.prepend(tag);
      }
      paint(inset.firstChild, theme, config.festivalIntensity);
    });
  }

  let midnightTimer;
  function scheduleRefresh() {
    clearTimeout(midnightTimer);
    if (document.hidden) return;
    const midnight = new Date();
    midnight.setHours(24, 0, 1, 0);
    midnightTimer = setTimeout(() => {
      refresh();
      window.dispatchEvent(new Event('festival-day'));
      scheduleRefresh();
    }, midnight - Date.now());
  }

  window.PanCloudFestival = {
    LIST, MAP, ICONS: ICONS_SVG, schedule, detectDateFestival, getConfig, setConfig, resolveFestival, refresh, paint
  };
  window.addEventListener('storage', e => { if (e.key === PREF_KEY || e.key === null) refresh(); });
  window.addEventListener('message', e => { if (e.data?.type === 'studio-sync') refresh(); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      refresh();
      window.dispatchEvent(new Event('festival-day'));
    }
    scheduleRefresh();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh);
  else refresh();
  scheduleRefresh();
})();
