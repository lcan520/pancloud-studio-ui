/* Local worktree review. All commits are examples, isolated to their session. */
window.createChangeReview = function (options) {
  'use strict';
  const { sessions, current, renderDiff, repaint, notify, initial } = options;
  const $ = id => document.getElementById(id);
  const dialog = $('review-dialog');
  const form = $('review-form');
  const message = $('review-message');
  const files = $('review-files');
  const all = $('review-all');
  const btn = $('review-submit');
  const history = $('review-history');
  function file(path, add, del, start, lines) {
    let number = start;
    return { name:path.split('/').pop(), path, add, del, flag:'M', lines:lines.map(line => {
      const t = line[0]==='+'?'add':line[0]==='-'?'del':'ctx';
      return { t, ln:t==='del'?number:number++, tx:line.slice(1) };
    }) };
  }
  sessions[0].changes = initial;
  sessions[1].changes = [
    file('src/gateway/pool_guard.ts',42,12,16,[
      ' export function poolLimits() {',
      '-  const maxSockets = 256;',
      '+  const maxSockets = 512;',
      '+  const jitter = Math.floor(Math.random() * 40);',
      '-  return { maxSockets, retryMs: 80 };',
      '+  return { maxSockets, retryMs: 80 + jitter };',
      ' }'
    ]),
    file('src/gateway/pool_guard.spec.ts',22,7,21,[
      ' it("bounds retry delay", () => {',
      '   const cfg = poolLimits();',
      '-  expect(cfg.maxSockets).toBe(256);',
      '+  expect(cfg.maxSockets).toBe(512);',
      '+  expect(cfg.retryMs).toBeGreaterThanOrEqual(80);',
      '+  expect(cfg.retryMs).toBeLessThan(120);',
      ' });'
    ])
  ];
  sessions[2].changes = [file('src/finops/snapshot_gc.ts',58,6,37,[
    ' export function eligible(snapshot: Snapshot) {',
    '-  return snapshot.ageDays > 14;',
    '+  if (snapshot.tags.protected) return false;',
    '+  if (snapshot.generation < 2) return false;',
    '+  return snapshot.orphaned && snapshot.ageDays > 14;',
    ' }'
  ])];

  function pending() { return (current().changes || []).filter(item=>!item.commit); }
  function delta(items, prop) { return items.reduce((sum,item)=>sum+item[prop],0); }
  function refresh() {
    const session = current(), list = pending();
    const plus = delta(list,'add'), minus = delta(list,'del');
    const n = list.length;
    for (const key of ['st-diff-cnt','rt-diff-cnt','left-diff-cnt','mob-diff-badge']) {
      $(key).textContent = n;
      $(key).hidden = !n;
    }
    $('sb-add').textContent = '+' + plus;
    $('sb-del').textContent = '-' + minus;
    $('diff-summary').textContent = '+' + plus + ' −' + minus + ' · ' + n;
    $('accept-all-btn').hidden = !list.some(item=>!item.accepted);
    $('commit-btn').hidden = !n;
    $('history-btn').hidden = !session.submissions?.length;
    $('toggle-diff-btn').querySelector('span').textContent = n ? 'Diff · ' + n : 'Diff';
  }
  function update() {
    const chosen = Array.from(files.querySelectorAll('input:checked')).map(control=>current().changes[control.value]);
    const count = chosen.length;
    all.checked = count===pending().length;
    all.indeterminate = count>0 && !all.checked;
    $('review-count').textContent = count+' / '+pending().length;
    $('review-add').textContent = '+'+delta(chosen,'add');
    $('review-del').textContent = '−'+delta(chosen,'del');
    $('review-length').textContent = message.value.length+' / 160';
    $('review-help').textContent = !count?'请先选择文件':!message.value.trim()?'请填写提交说明':'仅模拟提交，不会写入仓库';
    btn.disabled = !count || !message.value.trim();
  }
  function preview(index) {
    const item = current().changes[index];
    for (const control of files.querySelectorAll('[data-preview]')) {
      control.setAttribute('aria-pressed',String(Number(control.dataset.preview)===index));
    }
    $('review-path').textContent = item.path;
    $('review-code').innerHTML = renderDiff(item, false);
    $('review-code').scrollTop = 0;
  }
  function open(historyOnly = false, index = -1) {
    const session = current(), list = pending();
    const isHistory = historyOnly || !list.length;
    $('review-title').textContent = isHistory?'提交记录':'提交变更';
    $('review-branch').textContent = session.branch;
    history.hidden = !isHistory;
    form.hidden = isHistory;
    if (isHistory) {
      history.replaceChildren();
      for (const entry of session.submissions || []) {
        const article = document.createElement('article');
        article.innerHTML = '<header><code></code><time></time></header><h3 data-no-i18n></h3>';
        article.querySelector('code').textContent = entry.id;
        article.querySelector('time').textContent = entry.time;
        article.querySelector('h3').textContent = entry.message;
        for (const item of entry.items) {
          const block = document.createElement('details');
          block.innerHTML = `<summary>${item.path} <span class="diff-stat"><span class="add">+${item.add}</span><span class="del">−${item.del}</span></span></summary>${renderDiff(item,false)}`;
          article.append(block);
        }
        history.append(article);
      }
      history.scrollTop = 0;
    } else {
      const accepted = list.some(item=>item.accepted);
      files.innerHTML = list.map(item => {
        const i = session.changes.indexOf(item);
        const checked = session.selection ? session.selection.includes(i) : (!accepted || item.accepted);
        return `<div class="review-file">
          <input type="checkbox" value="${i}" aria-label="${item.path}" ${checked?'checked':''}>
          <button type="button" data-preview="${i}" title="${item.path}">
            <b class="git-flag ${item.flag}">${item.flag}</b><span>${item.name}</span>
            <span class="diff-stat mono"><span class="add">+${item.add}</span><span class="del">−${item.del}</span></span>
          </button></div>`;
      }).join('');
      message.value = session.draft ?? window.StudioI18n.t(session.title);
      preview(list.includes(session.changes[index])?index:session.changes.indexOf(list[0]));
      update();
    }
    dialog.showModal();
    if (!isHistory) { message.focus({preventScroll:true}); message.select(); }
  }
  all.addEventListener('change', () => {
    for (const box of files.querySelectorAll('input')) box.checked = all.checked;
    update();
  });
  files.addEventListener('click', event => {
    const el = event.target.closest('[data-preview]');
    if (el) preview(+el.dataset.preview);
  });
  files.addEventListener('change',update);
  message.addEventListener('input',update);
  form.addEventListener('keydown', event => {
    if (!event.isComposing && (event.ctrlKey || event.metaKey) && event.key==='Enter') {
      event.preventDefault();
      if (!btn.disabled) form.requestSubmit();
    }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const session = current();
    const items = Array.from(files.querySelectorAll('input:checked')).map(el=>session.changes[el.value]);
    if (!items.length || !message.value.trim() || items.some(item=>item.commit)) return;
    const submissions = session.submissions ||= [];
    const id = 'demo-' + session.id.slice(5) + '-' + String(submissions.length + 1).padStart(2,'0');
    submissions.unshift({id,items,time:new Date().toLocaleTimeString(),message:message.value.trim()});
    items.forEach(item=>{ item.commit=id; item.accepted=true; });
    session.draft = undefined;
    session.selection = undefined;
    dialog.close('submitted');
    repaint();
    notify('已模拟提交','ok');
    $('history-btn').focus();
  });
  dialog.addEventListener('close', () => {
    if (!form.hidden && dialog.returnValue!=='submitted') {
      current().draft = message.value;
      current().selection = Array.from(files.querySelectorAll('input:checked')).map(el=>+el.value);
    }
    dialog.returnValue = '';
  });
  for (const close of dialog.querySelectorAll('[data-review-close]')) close.onclick = () => dialog.close();
  dialog.addEventListener('click',event=>{
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  $('history-btn').onclick = () => open(true);
  return {open,refresh,pending};
};
