(function () {
  'use strict';

  const studio = window.PanCloudStudio;
  const i18n = window.StudioI18n;
  const root = document.documentElement;
  const byId = id => document.getElementById(id);
  const apps = Array.from(document.querySelectorAll('.app-card'));
  // Local files cannot reference external SVG fragments in some browsers.
  if (location.protocol === 'file:') {
    for (const art of document.querySelectorAll('svg.instrument')) {
      const image = new Image();
      image.className = 'instrument';
      image.alt = '';
      image.src = art.querySelector('use').getAttribute('href').split('#')[0];
      art.replaceWith(image);
    }
  }
  const filter = byId('filter');
  const dialog = byId('shortcut-dialog');
  const keywords = [
    'cloud pancloud cpu gpu monitor alerts cost resources 告警 监控 实例 资源 成本 日志 检索 存储 快照 网络 负载 镜像 仓库 任务 调度 自动化 运维 配额 审计 工单 审批 logs storage network images scheduler automation audit tickets 终端',
    'ai code agent diff 编程 代码 bash mcp 任务 智能体',
    'settings preferences themes appearance typography shortcuts wallpaper 主题 外观 壁纸 排版 语言 设置 快捷键',
    'mobile preview phone 手机 预览 三屏 体验台 移动端',
    'blog 个人博客 墨屿志 文章 阅读 专栏 手记 归档 写作 markdown 友链'
  ];
  const layoutKey = 'pancloud-studio-layout';
  const projects = byId('projects');
  const splitter = byId('splitter');
  const shade = document.querySelector('.panel-shade');
  const editor = document.querySelector('.editor-scroll');
  const mobile = matchMedia('(max-width: 768px)');
  const treeButton = byId('project-toggle');
  const restoreFocus = () => (mobile.matches ? byId('mobile-menu') : treeButton).focus();
  const compact = matchMedia('(max-width: 1039px)');

  function setProjects(open) {
    projects.hidden = !open;
    splitter.hidden = !open;
    treeButton.classList.toggle('active', open);
    treeButton.setAttribute('aria-expanded', open);
    byId('mobile-menu').setAttribute('aria-expanded', open);
    const expand = byId('expand');
    expand.setAttribute('aria-pressed', !open);
    expand.title = open ? '展开工作区' : '显示项目导航';
    expand.setAttribute('aria-label', expand.title);
    expand.querySelector('use').setAttribute('href', open ? '#i-maximize' : '#i-minimize');
    const overlay = mobile.matches && open;
    shade.hidden = !overlay;
    document.querySelector('main').inert = overlay;
    document.querySelector('.titlebar').inert = overlay;
    if (overlay) byId('close-projects').focus();
  }
  for (const button of [treeButton, byId('mobile-menu'), byId('expand')]) {
    button.addEventListener('click', () => setProjects(projects.hidden));
  }
  function closeProjects() {
    setProjects(false);
    restoreFocus();
  }
  byId('close-projects').addEventListener('click', closeProjects);
  shade.addEventListener('click', closeProjects);
  projects.addEventListener('click', event => {
    if (mobile.matches && event.target.closest('a')) closeProjects();
  });
  compact.addEventListener('change', () => setProjects(!compact.matches));
  mobile.addEventListener('change', () => {
    setProjects(!compact.matches);
    document.body.classList.remove('searching');
    filterApps();
  });
  setProjects(!compact.matches);

  const groups = Array.from(projects.querySelectorAll('details'));
  const fold = byId('fold-all');
  function updateFold() {
    fold.title = groups.some(group => group.open) ? '折叠全部分组' : '展开全部分组';
    fold.setAttribute('aria-label', fold.title);
  }
  fold.addEventListener('click', () => {
    const expand = !groups.some(group => group.open);
    groups.forEach(group => { group.open = expand; });
  });
  groups.forEach(group => group.addEventListener('toggle', updateFold));

  studio.splitter('splitter', '--project-width', 196, 340);

  function startSearch() {
    if (byId('workspace-view').hidden) {
      location.hash = 'workspace';
      showView();
    }
    document.body.classList.add('searching');
    filter.focus();
    filter.select();
    filterApps();
  }
  function exitSearch() {
    clearFilter();
    filter.blur();
    document.body.classList.remove('searching');
    if (mobile.matches) byId('mobile-search').focus();
  }
  byId('mobile-search').addEventListener('click', startSearch);
  filter.addEventListener('focus', () => {
    if (byId('workspace-view').hidden) location.hash = 'workspace';
    editor.scrollTop = 0;
  });

  function setLayout(layout) {
    byId('apps').classList.toggle('list', layout === 'list');
    document.querySelectorAll('[data-layout]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.layout === layout);
    });
  }

  document.querySelectorAll('[data-layout]').forEach(button => {
    button.addEventListener('click', () => {
      setLayout(button.dataset.layout);
      try { localStorage.setItem(layoutKey, button.dataset.layout); } catch { /* Session only */ }
    });
  });
  try { if (localStorage.getItem(layoutKey) === 'list') setLayout('list'); } catch { /* Grid by default */ }

  const pageHits = byId('page-hits');
  const destinations = Array.from(projects.querySelectorAll('.nested a'));
  // Reuse actual project targets, so a saved shortcut cannot open an arbitrary URL.
  const linksKey = 'pancloud-studio-favorites';
  const defaultLinks = ['monitor', 'users', 'diff', 'logs', 'profile', 'shortcuts'];
  const projectLinks = new Map(destinations.map(link => [
    link.hash.slice(1) || (link.search ? 'wall' : link.closest('.project').dataset.project), link
  ]));
  const linkDialog = byId('links-dialog');
  const linkForm = byId('links-form');
  function readLinks() {
    try {
      const saved = JSON.parse(localStorage.getItem(linksKey));
      if (Array.isArray(saved)) return [...new Set(saved.filter(id => projectLinks.has(id)))];
    } catch { /* The file preview may not have access to storage. */ }
    return defaultLinks;
  }
  let favorites = readLinks();
  let draftOrder;
  function renderFavorites() {
    const rows = favorites.map(id => {
      const source = projectLinks.get(id);
      const link = source.cloneNode(true);
      const group = source.closest('.project');
      link.classList.add('quick-link', group.dataset.project);
      const owner = document.createElement('small');
      owner.textContent = group.querySelector('summary span').textContent;
      link.append(owner);
      link.insertAdjacentHTML('beforeend', '<svg class="icon" aria-hidden="true"><use href="#chevron"/></svg>');
      return link;
    });
    byId('favorites-list').replaceChildren(...rows);
    byId('add-link').hidden = rows.length > 0;
  }
  function chooseLinks(selected) {
    draftOrder = selected;
    const options = byId('link-options');
    options.replaceChildren();
    let lastGroup, fieldset;
    for (const [id, link] of projectLinks) {
      const group = link.closest('.project');
      if (group !== lastGroup) {
        fieldset = document.createElement('fieldset');
        const legend = document.createElement('legend');
        legend.textContent = group.querySelector('summary span').textContent;
        fieldset.append(legend);
        options.append(fieldset);
        lastGroup = group;
      }
      const label = document.createElement('label');
      if (link.classList.contains('desktop-link')) label.classList.add('desktop-link');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.name = 'page';
      box.value = id;
      box.checked = selected.includes(id);
      label.append(box, link.textContent.trim());
      fieldset.append(label);
    }
  }
  function editFavorites() {
    chooseLinks(favorites);
    linkDialog.showModal();
    byId('link-options').scrollTop = 0;
  }
  byId('edit-links').addEventListener('click', editFavorites);
  byId('add-link').addEventListener('click', editFavorites);
  byId('reset-links').addEventListener('click', () => chooseLinks(defaultLinks));
  for (const id of ['cancel-links', 'close-links']) byId(id).addEventListener('click', () => linkDialog.close());
  linkForm.addEventListener('submit', () => {
    const selected = new FormData(linkForm).getAll('page');
    favorites = [...new Set([...draftOrder.filter(id => selected.includes(id)), ...selected])];
    try { localStorage.setItem(linksKey, JSON.stringify(favorites)); } catch { /* Keep the in-memory list. */ }
    renderFavorites();
  });
  window.addEventListener('storage', event => {
    if (event.key === linksKey || event.key === null) { favorites = readLinks(); renderFavorites(); }
  });
  renderFavorites();


  const searchNames = {compare:'对照 比较 基准 实例 comparison diff',replay:'排查 回放 归档 节点 incident timeline',users:'用户 成员 邀请 members user',roles:'角色 权限 访问控制 role permissions',profile:'个人 资料 账号 账户 avatar account',security:'登录 设备 二步验证 安全 devices', tickets:'工单 审批 ticket',storage:'volume 卷 快照 snapshot',scheduler:'job queue 作业 队列',logs:'trace 追踪',audit:'quota 配额'};
  function filterApps() {
    const terms = filter.value.toLowerCase().trim().split(/\s+/);
    byId('workspace-view').classList.toggle('filtering', !!terms[0]);
    let count = 0;
    apps.forEach((card, index) => {
      const text = (card.querySelector('.app-head').textContent + ' ' + card.querySelector('.app-foot').textContent + ' ' + card.getAttribute('href') + ' ' + keywords[index]).toLowerCase();
      card.hidden = !terms.every(term => text.includes(term));
      if (!card.hidden) count++;
    });
    const direct = terms[0] ? destinations.filter(link => {
      const route = link.hash.slice(1);
      const haystack = [link.textContent, route, searchNames[route] || ''].join(' ').toLowerCase();
      return terms.every(term => haystack.includes(term));
    }) : [];
    pageHits.hidden = !direct.length;
    pageHits.replaceChildren(...direct.map(link => {
      const hit = link.cloneNode(true);
      const owner = document.createElement('small');
      owner.textContent = link.closest('.project').querySelector('summary span').textContent;
      hit.append(owner);
      return hit;
    }));
    count += direct.length;
    byId('no-results').hidden = count > 0;
    byId('clear-filter').hidden = !filter.value && !mobile.matches;
    document.querySelector('.quick-search kbd').hidden = !!filter.value;
    byId('result-count').textContent = count ? i18n.t('搜索结果') + ' ' + count : i18n.t('没有匹配的原型');
  }

  function clearFilter() {
    filter.value = '';
    filterApps();
    filter.focus();
  }
  filter.addEventListener('input', filterApps);
  byId('clear-filter').addEventListener('click', () => mobile.matches ? exitSearch() : clearFilter());
  byId('reset-results').addEventListener('click', clearFilter);

  function showView() {
    const previous = document.querySelector('nav a[aria-current]');
    const design = location.hash === '#design';
    byId('workspace-view').hidden = design;
    byId('design-view').hidden = !design;
    byId('status-view').textContent = design ? '设计规范' : '工作台';
    document.querySelectorAll('nav a, .project-entry, .stripe [href^="#"]').forEach(link => {
      if (link.hash === (design ? '#design' : '#workspace')) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    studio.slideTab(previous, document.querySelector('nav a[aria-current]'));
    if (design) {
      document.body.classList.remove('searching');
      renderSpecs();
    }
    i18n.setTitle((design ? '设计规范' : '原型工作台') + ' · PanCloud Studio');
  }
  window.addEventListener('hashchange', () => {
    showView();
    editor.scrollTop = 0;
  });

  byId('shortcuts').addEventListener('click', () => dialog.showModal());
  byId('show-shortcuts').addEventListener('click', () => dialog.showModal());
  for (const modal of document.querySelectorAll('dialog')) {
    modal.addEventListener('click', event => {
      if (event.target !== modal) return;
      const { left, top, right, bottom } = modal.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) modal.close();
    });
  }
  document.addEventListener('keydown', event => {
    if (event.isComposing || document.querySelector('dialog[open], .lang-pop.open')) return;
    if ((event.ctrlKey || event.metaKey) && event.key === ',') {
      event.preventDefault();
      location.href = './settings/index.html';
      return;
    }
    if (event.altKey) {
      if (event.code === 'Digit1') {
        event.preventDefault();
        setProjects(projects.hidden);
      }
      return;
    }
    if (!shade.hidden) {
      if (event.key === 'Escape') closeProjects();
      return;
    }
    if (event.ctrlKey || event.metaKey) {
      if (event.key.toLowerCase() === 'k') {
        event.preventDefault();
        startSearch();
      }
      return;
    }
    if (event.target === filter) {
      if (event.key === 'Enter') (pageHits.firstElementChild || apps.find(card => !card.hidden))?.click();
      if (event.key === 'Escape') {
        event.preventDefault();
        exitSearch();
      }
      return;
    }
    if (event.key === '?' || (event.shiftKey && event.code === 'Slash')) {
      event.preventDefault();
      dialog.showModal();
    }
    if (!byId('workspace-view').hidden) {
      apps.find(card => !card.hidden && card.dataset.key === event.key)?.click();
    }
  });

  const schemeButton = byId('scheme-toggle');
  const lastTheme = { dark: 'dark', light: 'light' };
  const themes = studio.themes;
  for (const theme of themes) {
    const button = document.createElement('button');
    button.dataset.swatch = theme.id;
    button.setAttribute('aria-label', theme.name);
    button.title = theme.name;
    button.style.setProperty('--surface', theme.sw[1]);
    button.style.setProperty('--hue', theme.sw[2]);
    button.addEventListener('click', () => studio.applyTheme(theme.id, true));
    byId('swatches').append(button);
  }

  function updateTheme() {
    const theme = studio.themeMap[studio.currentThemeId()];
    const light = theme.scheme === 'light';
    lastTheme[theme.scheme] = theme.id;
    schemeButton.querySelector('use').setAttribute('href', light ? '#moon' : '#sun');
    schemeButton.title = light ? '切换到深色模式' : '切换到浅色模式';
    schemeButton.setAttribute('aria-label', schemeButton.title);
    byId('theme-name').textContent = theme.name;
    for (const button of byId('swatches').children) {
      button.setAttribute('aria-pressed', button.dataset.swatch === theme.id);
    }
    if (!byId('design-view').hidden) renderSpecs();
  }
  schemeButton.addEventListener('click', () => {
    studio.applyTheme(lastTheme[root.dataset.scheme === 'light' ? 'dark' : 'light'], true);
  });
  window.addEventListener('studio-theme', updateTheme);

  const { colors, spaces, radii, type } = studio.design;
  const sizes = Array.from(document.querySelectorAll('[data-size]'));
  const css = getComputedStyle(root);
  const value = name => css.getPropertyValue(name).trim();

  let noticeTimer;
  function copy(text) {
    studio.copyText(text, () => {
      byId('notice').textContent = i18n.t('已复制到剪贴板');
      byId('notice').hidden = false;
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(() => { byId('notice').hidden = true; }, 1800);
    });
  }

  byId('copy-css').addEventListener('click', () => copy(studio.themeCSS()));
  for (const [name, label] of Object.entries(colors)) {
    const button = document.createElement('button');
    button.className = 'token';
    button.title = name;
    button.style.setProperty('--token', 'var(' + name + ')');
    const span = document.createElement('span');
    span.textContent = label;
    button.append(span, document.createElement('code'));
    button.addEventListener('click', () => copy(value(name)));
    byId('tokens').append(button);
  }

  function renderMeasure(id, names) {
    const items = names.map(name => {
      const item = document.createElement('code');
      item.style.setProperty('--size', 'var(' + name + ')');
      item.textContent = value(name);
      item.title = name;
      return item;
    });
    byId(id).replaceChildren(...items);
  }

  function updateStatus() {
    byId('status-density').textContent = {compact: '紧凑', comfortable: '标准', spacious: '舒展'}[root.dataset.density];
    byId('status-font').textContent = value('--base-font-size');
  }

  function renderSpecs() {
    updateStatus();
    for (const button of byId('tokens').children) button.querySelector('code').textContent = value(button.title);
    document.querySelectorAll('.typography dt').forEach((sample, index) => {
      const px = parseFloat(getComputedStyle(sample).fontSize);
      sample.nextElementSibling.textContent = Math.round(px * 10) / 10 + 'px';
      sample.title = type[index];
    });
    for (const metric of sizes) {
      const name = metric.dataset.size;
      metric.title = name;
      if (metric.textContent !== value(name)) metric.textContent = value(name);
    }
    renderMeasure('spaces', spaces);
    renderMeasure('radii', radii);
    document.querySelectorAll('button[data-density]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.density === root.dataset.density);
    });
    byId('reduce').setAttribute('aria-checked', root.dataset.motion === 'reduced');
  }

  let prefs = studio.preferences();
  function setLayoutPreference(change) {
    Object.assign(prefs, change);
    studio.applyLayout(prefs);
    try { localStorage.setItem('pancloud-studio-prefs', JSON.stringify(prefs)); } catch { /* Session only */ }
    renderSpecs();
  }
  document.querySelectorAll('button[data-density]').forEach(button => {
    button.addEventListener('click', () => setLayoutPreference({ density: button.dataset.density }));
  });
  byId('reduce').addEventListener('click', () => {
    setLayoutPreference({ motion: root.dataset.motion === 'reduced' ? 'full' : 'reduced' });
  });
  window.addEventListener('resize', () => {
    if (!byId('design-view').hidden) renderSpecs();
  });
  window.addEventListener('storage', event => {
    if (event.key === 'pancloud-studio-prefs' || event.key === null) {
      prefs = studio.preferences();
      updateStatus();
      if (!byId('design-view').hidden) renderSpecs();
    }
  });
  i18n.onChange(() => {
    showView();
    renderFavorites();
    if (filter.value) filterApps();
  });
  showView();
  updateTheme();
  updateStatus();
})();
