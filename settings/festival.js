/* Browsing never changes preferences. Only an explicit choice pins a theme. */
window.setupFestivalPane = function (save) {
  'use strict';
  const api = window.PanCloudFestival;
  const $ = id => document.getElementById(id);
  const t = s => window.StudioI18n.t(s);
  const gallery = $('fest-grid');
  const hero = document.querySelector('.fest-hero .fest-scene');
  const dialog = $('fest-dialog');
  const large = dialog.querySelector('.fest-scene');
  const pad = n => String(n).padStart(2, '0');
  const shortDate = date => pad(date.getMonth() + 1) + '.' + pad(date.getDate());
  let config, calendar, selected, enlarged, hoverTimer;

  function period(id) {
    const range = calendar.dates[id];
    if (!range) return t('仅手动选择');
    const { start, end } = range;
    const crossYear = start.getFullYear() !== end.getFullYear();
    return start.getFullYear() + '.' + shortDate(start) + ' – ' +
      (crossYear ? end.getFullYear() + '.' : '') + shortDate(end);
  }

  function preview(theme) {
    clearTimeout(hoverTimer);
    api.paint(hero, theme, config.festivalIntensity);
    $('fest-title').textContent = t(theme.title);
    $('fest-name').textContent = t(theme.name);
    $('fest-icon').innerHTML = api.ICONS[theme.icon];
    $('fest-dates').textContent = period(theme.id);
  }

  function showLarge(theme) {
    enlarged = theme;
    api.paint(large, theme, config.festivalIntensity);
    $('fest-large-title').textContent = t(theme.name) + ' · ' + t(theme.title);
    $('fest-large-date').textContent = period(theme.id);
    $('fest-counter').textContent = pad(api.LIST.indexOf(theme) + 1) + ' / ' + api.LIST.length;
  }

  function step(delta) {
    const index = api.LIST.indexOf(enlarged) + delta;
    showLarge(api.LIST[(index + api.LIST.length) % api.LIST.length]);
  }

  function choose(theme) {
    save({ festivalEnabled: true, festivalMode: theme.id });
  }

  for (const theme of api.LIST) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'fest-card';
    button.dataset.pickFest = theme.id;
    button.innerHTML = '<img alt="" draggable="false"><span></span>' +
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>';
    button.querySelector('img').src = theme.src;
    button.querySelector('span').textContent = theme.name;
    button.addEventListener('pointerenter', event => {
      // Ignore cards crossed on the way to the options below the gallery.
      if (event.pointerType !== 'mouse') return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => preview(theme), 110);
    });
    button.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    button.addEventListener('focus', () => preview(theme));
    button.addEventListener('click', () => choose(theme));
    gallery.appendChild(button);
  }
  gallery.addEventListener('pointerleave', () => preview(selected));
  gallery.addEventListener('focusout', e => {
    if (!gallery.contains(e.relatedTarget)) preview(selected);
  });

  $('fest-expand').addEventListener('click', () => {
    showLarge(selected);
    dialog.showModal();
  });
  $('fest-prev').addEventListener('click', () => step(-1));
  $('fest-next').addEventListener('click', () => step(1));
  $('fest-close').addEventListener('click', () => dialog.close());
  $('fest-apply').addEventListener('click', () => {
    dialog.close();
    choose(enlarged);
  });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    }
  });

  const switches = {
    'sw-fest-enabled': 'festivalEnabled',
    'sw-fest-ui': 'festivalUiAccents',
    'sw-fest-badge': 'festivalBadge'
  };
  for (const [id, key] of Object.entries(switches)) {
    $(id).addEventListener('click', () => save({ [key]: !config[key] }));
  }
  $('sw-fest-auto').addEventListener('click', () => {
    save({ festivalMode: config.festivalMode === 'auto' ? selected.id : 'auto' });
  });

  function render(state) {
    config = state;
    calendar = api.schedule();
    const auto = config.festivalMode === 'auto';
    const active = config.festivalEnabled && api.resolveFestival(config);
    const status = active ? t(active.name) : t(config.festivalEnabled ? '等待节日' : '已关闭');
    $('nav-fest-badge').textContent = status;
    $('fest-status-meta').textContent = active ? t(auto ? '自动' : '手动') + ' · ' + status : status;
    for (const [id, key] of Object.entries(switches)) {
      $(id).setAttribute('aria-checked', String(config[key]));
    }
    $('sw-fest-auto').setAttribute('aria-checked', String(auto));
    const slot = calendar.current || calendar.next;
    $('fest-date-desc').textContent = auto && slot
      ? [t(calendar.current ? '今日' : '下一档'), t(api.MAP[slot.id].name), period(slot.id)].join(' · ')
      : t('按日期切换，非节日期间恢复常规外观');
    $('fest-motion-note').textContent = t(PanCloudStudio.motionEnabled()
      ? '仅在插画内播放' : '已按减少动态效果设置暂停');
    for (const card of gallery.children) {
      card.setAttribute('aria-pressed', String(active?.id === card.dataset.pickFest));
    }
    selected = api.MAP[config.festivalMode] || active ||
      (config.festivalEnabled && api.MAP[calendar.next?.id]) || api.LIST[0];
    preview(selected);
    if (dialog.open) showLarge(enlarged);
  }

  window.addEventListener('festival-day', () => render(config));
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => render(config));
  return render;
};
