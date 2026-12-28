/* Load before styles to apply the saved appearance on the first paint, including offline. */
(function () {
  'use strict';

  const root = document.documentElement;
  if (window.parent !== window && window.name.startsWith('studio-preview-')) root.dataset.embedded = 'true';
  const themeKey = root.dataset.themeKey || 'pancloud-studio-theme';
  const prefsKey = 'pancloud-studio-prefs';
  const themes = [
    { id: 'dark', scheme: 'dark', name: 'Islands Dark', short: 'Islands Dark', desc: '深空灰 · 钴蓝',
      sw: ['#24262B', '#1F2126', '#336CE3', '#699EFF'], muted: '#A9B0BE', code: ['#E89679', '#6B9DF8', '#7CD9A5'] },
    { id: 'obsidian', scheme: 'dark', name: 'Warm Obsidian', short: 'Obsidian', desc: '暖调黑曜石 · 陶土橙',
      sw: ['#151412', '#21201C', '#D97757', '#58B97F'], muted: '#ADA698', code: ['#E89679', '#82B2F5', '#8CD39F'] },
    { id: 'tokyo', scheme: 'dark', name: 'Tokyo Night', short: 'Tokyo Night', desc: '东京夜色 · 靛蓝霓虹',
      sw: ['#11131E', '#1A1E2E', '#7AA2F7', '#73DACA'], muted: '#98A5CE', code: ['#BB9AF7', '#7AA2F7', '#9ECE6A'] },
    { id: 'nord', scheme: 'dark', name: 'Nord Frost', short: 'Nord Frost', desc: '北欧极光 · 冰川松石',
      sw: ['#212630', '#2E3440', '#88C0D0', '#D08770'], muted: '#AFBBD0', code: ['#81A1C1', '#88C0D0', '#A3BE8C'] },
    { id: 'mocha', scheme: 'dark', name: 'Catppuccin Mocha', short: 'Mocha', desc: '摩卡丝绒 · 粉紫柔和',
      sw: ['#11111B', '#1E1E2E', '#CBA6F7', '#FAB387'], muted: '#A5ABC3', code: ['#CBA6F7', '#89B4FA', '#A6E3A1'] },
    { id: 'light', scheme: 'light', name: 'Islands Light', short: 'Islands Light', desc: '云雾白 · 晴空蓝',
      sw: ['#F0F2F5', '#FFFFFF', '#275FEB', '#2A68DD'], muted: '#576782', code: ['#2352C4', '#6F45D8', '#167844'] },
    { id: 'paper', scheme: 'light', name: 'Warm Paper', short: 'Warm Paper', desc: '经典暖黄纸页 · 陶土橙',
      sw: ['#EAE5DC', '#FDFCF9', '#B95736', '#1E824C'], muted: '#645E55', code: ['#B84A24', '#2457AB', '#1C7242'] },
    { id: 'forest', scheme: 'light', name: 'Everforest Paper', short: 'Everforest', desc: '森系护眼 · 浅翠纸张',
      sw: ['#E6E3D5', '#FBF9F1', '#2F855A', '#C95F32'], muted: '#525F56', code: ['#B84C42', '#2F855A', '#217C85'] }
  ];
  const themeMap = Object.create(null);
  for (const theme of themes) themeMap[theme.id] = theme;
  const fallbackTheme = themeMap[root.dataset.defaultTheme] ? root.dataset.defaultTheme : 'light';

  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function preferences() {
    try {
      const prefs = JSON.parse(read(prefsKey));
      return prefs && typeof prefs === 'object' ? prefs : {};
    } catch { return {}; }
  }

  function savedTheme() {
    if (root.dataset.embedded) {
      const embId = read('pancloud-studio-theme');
      if (themeMap[embId]) return embId;
    }
    const id = root.dataset.themeKey
      ? read(themeKey)
      : (read(themeKey) || read('pancloud-ui-theme') || read('code-agent-theme'));
    return themeMap[id] ? id : fallbackTheme;
  }

  function currentThemeId() {
    return root.dataset.theme || 'dark';
  }

  function applyTheme(id, persist = false) {
    const theme = themeMap[id] || themeMap[fallbackTheme];
    const changed = currentThemeId() !== theme.id;
    if (theme.id === 'dark') root.removeAttribute('data-theme');
    else if (changed) root.dataset.theme = theme.id;
    if (root.dataset.scheme !== theme.scheme) root.dataset.scheme = theme.scheme;
    const label = document.getElementById('theme-pill-name');
    if (label) label.textContent = theme.short;
    if (persist) {
      try {
        localStorage.setItem(themeKey, theme.id);
        if (!root.dataset.themeKey) {
          localStorage.setItem('pancloud-ui-theme', theme.id);
          localStorage.setItem('code-agent-theme', theme.id);
        }
      } catch { /* The selected theme still works for this document. */ }
    }
    if (changed) window.dispatchEvent(new Event('studio-theme'));
  }

  function applyLayout(prefs) {
    root.dataset.density = ['compact', 'comfortable', 'spacious'].includes(prefs.density) ? prefs.density : 'compact';
    root.dataset.radius = ['standard', 'sharp', 'rounded'].includes(prefs.radius) ? prefs.radius : 'standard';
    if (prefs.motion === 'reduced') root.dataset.motion = 'reduced';
    else root.removeAttribute('data-motion');
    if (prefs.islandElevation === false) root.dataset.flatIslands = 'true';
    else root.removeAttribute('data-flat-islands');
    const size = Number(prefs.fontSize) || 13;
    root.style.setProperty('--base-font-size', Math.max(11.5, Math.min(16, size)) + 'px');
    const mono = {
      cascadia: '"Cascadia Code", "Cascadia Mono", Consolas, monospace',
      fira: '"Fira Code", "SF Mono", Consolas, monospace'
    };
    root.style.setProperty('--font-mono', mono[prefs.monoFont] || '');
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function motionEnabled() {
    return !reduced.matches && root.dataset.motion !== 'reduced';
  }

  // Both editor strips inset their underline by 6px at each end.
  function slideTab(previous, current) {
    if (!current || previous === current || !motionEnabled()) return;
    const start = previous?.getBoundingClientRect();
    const end = current.getBoundingClientRect();
    const visible = start?.width > 12 && end.width > 12;
    current.style.setProperty('--tab-offset', visible ? (start.left-end.left)+'px' : '0px');
    current.style.setProperty('--tab-scale', visible ? (start.width-12)/(end.width-12) : 1);
  }

  function themeMenu() {
    const selected = currentThemeId();
    function row(t) {
      const active = t.id === selected;
      return '<button class="theme-opt' + (active ? ' active' : '') + '" type="button" data-pick-theme="' + t.id + '" aria-pressed="' + active + '">' +
        '<span class="theme-thumb" style="background:' + t.sw[0] + '"><span class="tt-side"><i class="tt-a" style="background:' + t.sw[2] + '"></i><i class="tt-b" style="background:' + t.sw[3] + '"></i></span><span class="tt-main" style="background:' + t.sw[1] + '"></span></span>' +
        '<span class="to-copy"><strong>' + t.name + '</strong><span>' + t.desc + '</span></span>' +
        '<span class="to-check">✓</span></button>';
    }
    return '<div class="theme-pop-grp">暗色系</div>' +
      themes.filter(t => t.scheme === 'dark').map(row).join('') +
      '<div class="theme-pop-grp">亮色系</div>' +
      themes.filter(t => t.scheme === 'light').map(row).join('') +
      '<div class="theme-pop-foot"><a href="../settings/index.html">完整设置 →</a></div>';
  }

  // Handles on either side share pointer capture, keyboard steps and double-click reset.
  function splitter(id, property, min, max, right = false) {
    const handle = document.getElementById(id);
    const frame = handle.parentElement;
    const panel = right ? handle.nextElementSibling : handle.previousElementSibling;
    const sign = right ? -1 : 1;
    let startX, startWidth;

    handle.tabIndex = 0;
    handle.setAttribute('role', 'separator');
    handle.setAttribute('aria-orientation', 'vertical');
    handle.setAttribute('aria-valuemin', min);
    handle.setAttribute('aria-valuemax', max);
    if (panel.id) handle.setAttribute('aria-controls', panel.id);

    function sync() {
      const width = panel.offsetWidth;
      if (width >= min) handle.setAttribute('aria-valuenow', Math.min(max, width));
    }
    function change(width) {
      frame.style.setProperty(property, Math.round(Math.max(min, Math.min(max, width))) + 'px');
    }
    function reset() {
      frame.style.removeProperty(property);
      requestAnimationFrame(sync);
    }
    handle.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return;
      startX = event.clientX;
      startWidth = panel.offsetWidth;
      handle.setPointerCapture(event.pointerId);
      handle.classList.add('dragging');
    });
    handle.addEventListener('pointermove', event => {
      if (handle.hasPointerCapture(event.pointerId)) change(startWidth + (event.clientX - startX) * sign);
    });
    handle.addEventListener('lostpointercapture', () => handle.classList.remove('dragging'));
    handle.addEventListener('dblclick', reset);
    handle.addEventListener('keydown', event => {
      switch (event.key) {
        case 'ArrowLeft': change(panel.offsetWidth - 12 * sign); break;
        case 'ArrowRight': change(panel.offsetWidth + 12 * sign); break;
        case 'Home': change(min); break;
        case 'End': change(max); break;
        case 'Enter': reset(); break;
        default: return;
      }
      event.preventDefault();
    });
    sync();
    if (window.ResizeObserver) new ResizeObserver(sync).observe(panel);
  }

  // Keep DOM focus in the editor, so IME composition and caret movement still work.
  function optionList(input, list) {
    let rows = [];
    let active = -1;
    const isCombo = input.tagName === 'INPUT';
    if (isCombo) input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', list.id);
    list.setAttribute('role', 'listbox');

    function select(index, scroll) {
      const before = rows[active];
      if (before) {
        before.classList.remove('active');
        before.setAttribute('aria-selected', 'false');
      }
      active = index;
      const row = rows[active];
      if (!row) {
        input.removeAttribute('aria-activedescendant');
        return;
      }
      row.classList.add('active');
      row.setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', row.id);
      if (scroll) row.scrollIntoView({ block: 'nearest' });
    }

    function refresh(open = true) {
      rows = open ? Array.from(list.querySelectorAll('button')) : [];
      rows.forEach((row, index) => {
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', 'false');
        row.id = list.id + '-' + index;
        row.tabIndex = -1;
      });
      list.scrollTop = 0;
      if (isCombo) input.setAttribute('aria-expanded', String(open));
      active = -1;
      select(rows.length ? 0 : -1, false);
    }

    input.addEventListener('keydown', event => {
      if (!rows.length || event.isComposing || event.shiftKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Enter') rows[active].click();
      else if (event.key === 'ArrowDown') select((active + 1) % rows.length, true);
      else if (event.key === 'ArrowUp') select((active + rows.length - 1) % rows.length, true);
      else return;
      event.preventDefault();
    });
    list.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const index = rows.indexOf(event.target.closest('button'));
      if (index !== -1 && index !== active) select(index, false);
    });
    refresh(false);
    return refresh;
  }

  function commandPalette(list, render) {
    const dialog = document.getElementById('cmd-modal');
    const input = document.getElementById('cmd-input');
    const updateOptions = optionList(input, list);
    const refresh = () => {
      render();
      updateOptions();
    };
    const open = () => {
      input.value = '';
      refresh();
      dialog.showModal();
      input.focus();
    };
    dialog.addEventListener('close', () => updateOptions(false));
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target.closest('[data-dismiss]')) dialog.close();
    });
    input.addEventListener('input', refresh);
    document.addEventListener('keydown', event => {
      if (event.isComposing || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      if (dialog.open) dialog.close();
      else if (!document.querySelector('dialog[open], [aria-modal="true"][aria-hidden="false"]')) open();
    });
    return { open, refresh };
  }

  const colors = {
    '--primary': '主色', '--ink-1': '主要文字', '--ink-3': '次要文字', '--bg-frame': '页面底色',
    '--bg-island': '面板底色', '--green': '成功', '--amber': '警告', '--red': '危险'
  };
  const spaces = [1, 2, 3, 4, 5, 6, 8].map(step => '--space-' + step);
  const radii = ['--r-xs', '--r-sm', '--r-md', '--r-lg'];
  const type = ['--type-display', '--type-title', '--type-heading', '--type-body', '--type-caption'];
  const sizes = ['--titlebar-h', '--stripe-w', '--control-h', '--statusbar-h'];
  const variables = [
    ...Object.keys(colors), '--ink-2', '--ink-4', '--bg-titlebar', '--bg-island-alt', '--bg-well', '--bg-elev',
    '--primary-hover', '--primary-hi', '--primary-ink', '--primary-soft', '--primary-border', '--focus-ring',
    '--border-subtle', '--border-default', '--border-island', '--border-strong',
    ...spaces, ...radii, ...type, '--type-small', '--base-font-size', '--font-ui', '--font-mono',
    ...sizes, '--touch-h', '--density-gap', '--density-pad', '--row-py'
  ];

  function themeCSS() {
    const style = getComputedStyle(root);
    const declarations = variables.map(name => '  ' + name + ': ' + style.getPropertyValue(name).trim() + ';');
    return ':root {\n' + declarations.join('\n') + '\n}';
  }

  // In embedded or non-secure previews clipboard access may be unavailable.
  async function copyText(text, onCopied) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const modal = document.createElement('dialog');
      modal.id = 'copy-dialog';
      modal.setAttribute('aria-labelledby', 'copy-heading');
      modal.innerHTML = '<header><h2 id="copy-heading">选择并复制</h2>' +
        '<form method="dialog"><button class="icon-action" aria-label="关闭">×</button></form></header>' +
        '<textarea readonly autofocus aria-labelledby="copy-heading"></textarea>';
      const area = modal.querySelector('textarea');
      area.rows = text.includes('\n') ? 8 : 3;
      area.value = text;
      modal.addEventListener('close', () => modal.remove(), {once: true});
      modal.addEventListener('click', event => {
        if (event.target !== modal) return;
        const {left, top, right, bottom} = modal.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) modal.close();
      });
      document.body.append(modal);
      modal.showModal();
      area.select();
      return;
    }
    onCopied();
  }

  function matchesQuery(query, text) {
    if (!query || text.toLowerCase().includes(query)) return true;
    return !!window.StudioI18n?.t(text).toLowerCase().includes(query);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) {
      document.querySelectorAll('[data-modifier]').forEach(key => { key.textContent = '⌘'; });
    }
    for (const el of document.querySelectorAll('[data-tip], button[title], .resizer-v[title]')) {
      if (!el.hasAttribute('aria-label') && (el.hasAttribute('data-tip') || !el.textContent.trim())) {
        el.setAttribute('aria-label', el.dataset.tip || el.title);
      }
    }
  });

  const prefs = preferences();
  const lang = read('pancloud-studio-lang') || prefs.lang;
  if (['zh-CN', 'en-US', 'ja-JP'].includes(lang)) {
    root.lang = lang;
    root.dataset.lang = lang;
  }
  applyTheme(savedTheme());
  applyLayout(prefs);
  window.addEventListener('storage', event => {
    if (event.key === themeKey || event.key === null) applyTheme(savedTheme());
    if (event.key === prefsKey || event.key === null) applyLayout(preferences());
  });

  window.addEventListener('message', event => {
    if (root.dataset.embedded && event.source === window.parent && event.data?.type === 'studio-sync') {
      applyTheme(savedTheme());
      applyLayout(preferences());
    }
  });

  window.PanCloudStudio = {
    themes, themeMap, fallbackTheme, currentThemeId, savedTheme,
    design: { colors, spaces, radii, type }, themeCSS, copyText,
    preferences, applyTheme, applyLayout, motionEnabled, slideTab, themeMenu, splitter, optionList, commandPalette, matchesQuery
  };
})();
