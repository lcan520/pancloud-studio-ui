/* The account directory is shared across regions in the current demo workspace. */
window.createAccounts = function (options) {
  'use strict';
  const {navigate, openDrawer, closeDrawer, notify, download, now, audit} = options;
  const $ = id => document.getElementById(id);
  const view = $('view-accounts');
  const pages = {
    users: ['i-users','用户管理'],
    roles: ['i-key','角色与权限'],
    profile: ['i-person','个人中心'],
    security: ['i-shield','账号安全']
  };
  const html = value => String(value).replace(/[&<>"']/g, ch =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
  const tr = text => window.StudioI18n?.t(text) || text;
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
  const button = (cmd,text,glyph='',style='') => `<button type="button" class="btn ${style}" data-ac="${cmd}">
    ${glyph ? icon(glyph):''}<span>${text}</span></button>`;
  const iconButton = (cmd,label,glyph) => `<button type="button" class="icon-action" title="${label}" aria-label="${label}" data-ac="${cmd}">${icon(glyph)}</button>`;
  const link = (cmd,text) => `<button type="button" class="ac-link" data-ac="${cmd}">${text}${icon('i-chevron-right')}</button>`;
  const row = (key,value) => `<div><dt>${key}</dt><dd>${value}</dd></div>`;
  const card = (title,glyph,body,action='') => `<section class="ac-panel">
    <header><h2>${icon(glyph)}<span>${title}</span></h2>${action}</header>${body}</section>`;
  const tones = ['blue','violet','green','amber','cyan','rose'];
  const teams = ['平台工程组','算法训练组','安全合规组','产品设计组','数据平台组','财务运营组'];
  const states = {active:'已启用',pending:'待加入',disabled:'已停用'};
  const stateBadge = status => `<span class="ac-status ac-${status}">${states[status]}</span>`;
  const resources = [
    ['i-server','计算实例'],['i-storage','存储与快照'],['i-network','网络与负载'],
    ['i-pulse','监控与告警'],['i-chart','成本与账单'],['i-flow','任务与自动化'],['i-users','成员与权限']
  ];
  const levels = ['无权限','只读','管理'];
  const roles = [
    {name:'平台管理员',tone:'blue',desc:'管理全部资源、团队和工作台配置',levels:[2,2,2,2,2,2,2]},
    {name:'运维工程师',tone:'green',desc:'管理云资源、监控告警和运维任务',levels:[2,2,2,2,1,2,0]},
    {name:'开发者',tone:'violet',desc:'开发和调试应用，查看运行状态',levels:[2,1,1,1,0,2,0]},
    {name:'只读成员',tone:'cyan',desc:'查看资源状态和监控数据',levels:[1,1,1,1,0,1,0]},
    {name:'成本分析师',tone:'amber',desc:'分析资源用量与账单，管理预算',levels:[1,1,1,0,2,0,0],custom:true}
  ];
  // Seed rows with a login are ordered from the most recent to the oldest.
  const members = [
    ['林砚','lin.yan','LY',0,0,'active','在线','平台负责人'],
    ['陈默','chen.mo','CM',0,1,'active','5 分钟前','SRE'],
    ['周航','zhou.hang','ZH',1,2,'active','18 分钟前','算法工程师'],
    ['许宁','xu.ning','XN',2,0,'active','42 分钟前','安全负责人'],
    ['苏晴','su.qing','SQ',3,3,'pending','—','交互设计师'],
    ['沈知远','shen.zhiyuan','SZ',4,2,'active','1 小时前','数据工程师'],
    ['陆明','lu.ming','LM',0,1,'active','2 小时前','系统工程师'],
    ['顾予安','gu.yuan','GY',5,4,'active','昨天','FinOps'],
    ['李桐','li.tong','LT',1,2,'disabled','12/18 15:27','算法工程师'],
    ['唐可','tang.ke','TK',3,3,'active','12/17 16:02','产品经理'],
    ['江澄','jiang.cheng','JC',0,1,'pending','—','SRE'],
    ['黎夏','li.xia','LX',4,2,'active','12/16 10:15','数据工程师'],
    ['陆遥','lu.yao','LY',2,3,'active','12/15 09:50','审计员'],
    ['秦川','qin.chuan','QC',1,2,'disabled','12/10 12:05','开发工程师'],
    ['沈嘉','shen.jia','SJ',5,4,'active','12/09 10:15','FinOps'],
    ['宋雨','song.yu','SY',0,1,'active','12/09 09:12','运维工程师']
  ].map(([name,alias,initials,team,role,status,last,title],i) => ({
    id:1001+i,name,email:alias+'@pancloud.example',initials,team,role,status,last,title,tone:tones[i%tones.length],
    lastOrder:last==='—'?null:-i,
    joined:'2025-'+String(1+Math.floor(i/2)).padStart(2,'0')+'-'+String(10+i),mfa:i%4!==2 && status==='active'
  }));
  const me = members[0];
  let nextId = me.id + members.length;
  const devices = [
    {id:1,icon:'i-desktop',name:'MacBook Pro',os:'Chrome · macOS',city:'苏州',time:'在线'},
    {id:2,icon:'i-phone',name:'iPhone 15 Pro',os:'Safari · iOS',city:'苏州',time:'今天 09:12'},
    {id:3,icon:'i-desktop',name:'ThinkPad X1',os:'Edge · Windows 11',city:'上海',time:'昨天 18:30'}
  ];
  const events = [
    ['登录控制台','MacBook Pro · Chrome','今天 09:42','i-desktop'],
    ['通过工单审批','TK-4079','昨天 16:38','i-ticket'],
    ['更新个人资料','PanCloud Studio','12/20 14:26','i-person']
  ];
  const loginLog = [
    ['登录成功','MacBook Pro · Chrome','今天 09:42','i-desktop'],
    ['登录成功','iPhone 15 Pro · Safari','今天 09:12','i-phone'],
    ['登录成功','ThinkPad X1 · Edge','昨天 18:30','i-desktop']
  ];
  const prefs = {alerts:true, tickets:true, report:false, signIn:true};
  const filters = {text:'',status:'',role:'',team:'',page:1,sort:'',direction:1,limit:10};
  const picked = new Set();
  let activeRole = 0;
  let currentPage;
  const roleLabel = i => `<span class="ac-role" data-tone="${roles[i].tone}">${html(roles[i].name)}</span>`;
  const avatar = (m,large='') => `<span aria-hidden="true" class="ac-avatar ${large}" data-tone="${m.tone}">${html(m.initials)}</span>`;
  const person = (m,large='',withRole=false) => `<div class="ac-person">${avatar(m,large)}
    <div><strong><span>${html(m.name)}</span>${m===me?'<small>我</small>':''}${withRole?roleLabel(m.role):''}</strong><span data-no-i18n>${html(m.email)}</span></div></div>`;
  const getMember = id => members.find(m=>m.id===Number(id));
  const memberCount = role => members.filter(m=>m.role===role).length;
  const titlebar = (name,actions='',extra='') => `<header class="ac-heading">
    <h1>${icon(pages[name][0])}<span>${pages[name][1]}</span>${extra}</h1><div class="ac-actions">${actions}</div></header>`;
  const optionsFor = (items,selected) => items.map((v,i)=>`<option value="${i}" ${String(selected)===String(i)?'selected':''}>${html(v)}</option>`).join('');
  const select = (id,items,label,selected) => `<select class="ac-select" id="ac-${id}" aria-label="${label}">
    <option value="">${label}</option>${optionsFor(items,selected)}</select>`;
  const field = (label,control) => `<label class="ac-field"><span>${label}</span>${control}</label>`;
  const textField = (label,name,value='',max=40,type='text',placeholder='') =>
    field(label,`<input class="ac-input" type="${type}" name="${name}" maxlength="${max}" placeholder="${placeholder}" value="${html(value)}" required>`);
  const choice = (label,name,items,value) => field(label,`<select name="${name}" class="ac-select">${optionsFor(items,value)}</select>`);
  const initials = name => {
    const parts = name.trim().split(/[\s.]+/).filter(Boolean);
    return (parts.length>1 ? Array.from(parts[0])[0]+Array.from(parts.at(-1))[0] : Array.from(name.trim()).slice(0,2).join('')).toUpperCase();
  };

  function updateIdentity() {
    $('user-btn').innerHTML = avatar(me)+`<span class="ac-top-name">${html(me.name)}</span>${icon('i-chevron-down')}`;
    $('ac-user-total').textContent = members.length;
  }
  function menu() {
    return `<div class="ac-menu-head">${person(me)}</div>` + ['profile','security','users','roles'].map(key =>
      `<button type="button" class="pop-item ac-menu-link" data-pop-nav="${key}">${icon(pages[key][0])}<span>${pages[key][1]}</span>${icon('i-chevron-right')}</button>`).join('')+'<div class="pop-sep"></div>';
  }
  function record(label, target, glyph='i-users', security=false) {
    const event = [label,target,now(),glyph];
    events.unshift(event);
    if (security) loginLog.unshift(event);
    audit(label, target, me.name);
    notify(label,'ok');
  }
  function open(name) {
    currentPage=name;
    view.dataset.account=name;
    updateIdentity();
    if (name==='users') directory();
    if (name==='roles') rolePage();
    if (name==='profile') profile();
    if (name==='security') securityPage();
    // Keep the selected item visible in horizontally scrolling toolbars.
    const active = view.querySelector('.ac-roles [aria-pressed=true], .ac-tabs [aria-pressed=true]');
    if (active) requestAnimationFrame(()=>{
      const list = active.parentElement;
      if (!active.isConnected || list.scrollWidth<=list.clientWidth) return;
      const x=active.getBoundingClientRect().left-list.getBoundingClientRect().left;
      if (x<0 || x+active.offsetWidth>list.clientWidth) list.scrollLeft+=x-(list.clientWidth-active.offsetWidth)/2;
    });
  }
  function refresh(focus) {
    open(currentPage);
    if (focus) view.querySelector(focus)?.focus({preventScroll:true});
  }
  function showRole(index) {
    activeRole=index;
    navigate('roles');
  }
  function clearFilter() {
    Object.assign(filters,{status:'',role:'',team:'',text:'',page:1});
    picked.clear();
  }

  function directory() {
    const tabs = [['','全部用户'], ...Object.entries(states)].map(([value,label])=>{
      const size = members.filter(m=>!value || m.status===value).length;
      return `<button type="button" data-member-status="${value}" aria-pressed="${filters.status===value}"><span>${label}</span><small>${size}</small></button>`;
    }).join('');
    view.innerHTML=titlebar('users',button('export','导出','i-download')+button('invite','邀请成员','i-plus','primary'),
      `<small>PanCloud Studio</small>`)+
      `<section class="ac-panel ac-directory">
        <header><div class="ac-tabs">${tabs}</div>${link('roles','角色与权限')}</header>
        <div class="ac-tools">
          <label class="ac-search">${icon('i-search')}<input type="search" id="ac-search" aria-label="搜索成员" placeholder="搜索姓名、邮箱或用户 ID" value="${html(filters.text)}"></label>
          ${select('team',teams,'全部部门',filters.team)}${select('role',roles.map(r=>r.name),'全部角色',filters.role)}
          ${iconButton('reset','重置筛选','i-refresh')}
        </div>
        <div id="ac-selection" hidden></div>
        <div class="ac-table-wrap">
          <table class="ac-table">
            <thead><tr>
              <th class="ac-tick"><input type="checkbox" id="ac-all" aria-label="选择本页成员"></th>
              ${[['name','用户'],['team','部门'],['role','角色'],['status','状态'],['mfa','二步验证'],['last','最近登录']].map(([key,label])=>
                `<th class="ac-col-${key}" data-col="${key}"><button type="button" data-sort-member="${key}"><span>${label}</span><i></i></button></th>`).join('')}
              <th class="ac-col-menu">操作</th></tr></thead>
            <tbody id="ac-members"></tbody>
          </table>
          <div class="ac-empty" id="ac-empty" hidden>${icon('i-search')}<strong>没有匹配的成员</strong>${button('reset','重置筛选')}</div>
        </div>
        <footer class="ac-pages"></footer>
      </section>`;
    renderTable();
  }
  function matches() {
    const terms=filters.text.trim().toLowerCase().split(/\s+/);
    const rows=members.filter(m=>
      (!filters.status||m.status===filters.status) && (!filters.team||m.team===+filters.team) &&
      (!filters.role||m.role===+filters.role) && terms.every(t=>
        [m.name,tr(m.name),m.email, 'PC-'+m.id].join(' ').toLowerCase().includes(t)));
    if (filters.sort) {
      const val=m=>({name:tr(m.name),team:tr(teams[m.team]),role:tr(roles[m.role].name),
        status:tr(states[m.status]),mfa:+m.mfa,last:m.lastOrder})[filters.sort];
      rows.sort((a,b)=> {
        const x=val(a),y=val(b);
        if (x==null || y==null) return (x==null)-(y==null);
        return filters.direction * (typeof x==='string'?x.localeCompare(y,document.documentElement.lang):x-y);
      });
    }
    return rows;
  }
  function renderTable() {
    const data=matches();
    const pages=Math.max(1,Math.ceil(data.length/filters.limit));
    filters.page=Math.min(pages,filters.page);
    const start=(filters.page-1)*filters.limit;
    const rows=data.slice(start,start+filters.limit);
    view.querySelectorAll('[data-col]').forEach(th=>{
      const sorted = th.dataset.col===filters.sort;
      th.setAttribute('aria-sort',sorted ? filters.direction===1?'ascending':'descending':'none');
      th.querySelector('i').textContent=sorted ? filters.direction===1?'↑':'↓':'';
    });
    $('ac-members').innerHTML=rows.map(m=>
      `<tr data-uid="${m.id}">
        <td class="ac-tick"><input type="checkbox" data-pick="${m.id}" aria-label="${html(m.name)}" ${m===me?'disabled':''} ${picked.has(m.id)?'checked':''}></td>
        <td class="ac-col-name"><button type="button" data-ac="inspect">${person(m,'',true)}</button></td>
        <td class="ac-col-team">${teams[m.team]}</td>
        <td class="ac-col-role">${roleLabel(m.role)}</td>
        <td class="ac-col-status">${stateBadge(m.status)}</td>
        <td class="ac-col-mfa">${m.mfa?`<span class="ac-safe">${icon('i-shield')}<span>已开启</span></span>`:'<span class="ac-dim">未开启</span>'}</td>
        <td class="ac-col-last">${m.last}</td>
        <td class="ac-col-menu">${iconButton('edit',m===me?'编辑资料':'编辑成员','i-edit')}${iconButton('inspect','查看详情','i-chevron-right')}</td>
      </tr>`).join('');
    $('ac-empty').hidden=!!data.length;
    view.querySelector('[data-ac=export]').disabled=!data.length;
    view.querySelector('.ac-pages').innerHTML=`<span role="status">${data.length?start+1:0}–${start+rows.length} / ${data.length}</span>
      <div>${iconButton('prev','上一页','i-chevron-right')}<span>${filters.page} / ${pages}</span>${iconButton('next','下一页','i-chevron-right')}</div>`;
    view.querySelector('[data-ac=prev]').disabled=filters.page===1;
    view.querySelector('[data-ac=next]').disabled=filters.page===pages;
    view.querySelector('.ac-table-wrap').scrollTop=0;
    selection();
  }
  function selection() {
    const visible=Array.from(view.querySelectorAll('[data-pick]:enabled'));
    const n=visible.filter(el=>el.checked).length;
    $('ac-all').checked=n>0 && n===visible.length;
    $('ac-all').indeterminate=n>0 && n<visible.length;
    $('ac-all').disabled=!visible.length;
    const bar=$('ac-selection');
    bar.hidden=!picked.size;
    bar.innerHTML=`<span>已选择</span><b>${picked.size}</b>${button('batch','批量分配角色','i-key')+button('clear','取消选择')}`;
  }

  function rolePage() {
    const role=roles[activeRole];
    const controls=roles.map((r,i)=>`<button type="button" data-role-id="${i}" aria-pressed="${i===activeRole}">
      <span class="ac-mark" data-tone="${r.tone}">${icon(r.custom?'i-key':'i-shield')}</span>
      <span>${html(r.name)}</span><small>${memberCount(i)}</small></button>`).join('');
    const actions=button('duplicate','复制角色','i-copy')+
      (role.custom?button('edit-role','编辑权限','i-edit','primary'):'');
    const ledger=resources.map(([glyph,label],i)=>`<tr><th scope="row">${icon(glyph)}<span>${label}</span></th>
      ${[0,1,2].map(level=>`<td>${level===role.levels[i]?`<span class="grant grant-${level}" role="img" aria-label="${levels[level]}">${icon('i-check')}</span>`:'<span class="ac-dash">–</span>'}</td>`).join('')}</tr>`).join('');
    view.innerHTML=titlebar('roles',button('users','用户管理','i-users')+button('add-role','新建角色','i-plus','primary'))+
      `<div class="ac-role-grid"><section class="ac-panel ac-roles">
        <header><h2><span>角色列表</span><small>${roles.length}</small></h2></header>
        <div>${controls}</div></section>
        <section class="ac-panel ac-grants">
          <div class="ac-role-title"><div><h2>${html(role.name)}<small>${role.custom?'自定义':'系统内置'}</small></h2><p>${html(role.desc)}</p></div>
            <div class="ac-actions">${actions}</div></div>
          <table><thead><tr><th scope="col">资源范围</th>${levels.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead>
          <tbody>${ledger}</tbody></table>
          <footer><span>已分配成员</span><strong>${memberCount(activeRole)}</strong>
            <span class="ac-stack">${members.filter(m=>m.role===activeRole).slice(0,5).map(m=>avatar(m)).join('')}</span>
            ${link('role-users','查看成员')}</footer>
        </section></div>`;
  }

  // A contour motif drawn in the current palette, kept outside the profile text.
  // Small contour drawing for the profile, tinted with the member's avatar color.
  function contour() {
    return `<svg class="ac-contour" viewBox="0 0 520 120" fill="none" stroke="currentColor" aria-hidden="true">
      <defs>
        <pattern id="map-dots" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="5" r=".7" fill="currentColor" stroke="none"/>
        </pattern>
        <path id="summit" d="M0 100 56 78 80 80 119 60 155 47 180 55 222 44 260 23 297 46 310 44 352 69 387 56 402 58 466 32 520 58"/>
        <path id="foothill" d="M0 129 98 108 128 94 166 98 240 73 283 78 310 88 347 83 381 70 410 75 455 62 520 82"/>
      </defs>
      <rect width="520" height="120" fill="url(#map-dots)" opacity=".45" stroke="none"/>
      <circle cx="377" cy="39" r="22" fill="var(--ac-bg)" stroke-width=".8"/>
      <use href="#summit"/>
      <g opacity=".46" stroke-width=".7">
        <use href="#summit" y="6"/><use href="#summit" y="12"/><use href="#summit" y="18"/>
        <use href="#summit" y="24"/><use href="#summit" y="30"/><use href="#summit" y="36"/>
        <path stroke-dasharray="3 4" d="M155 6v87M260 0v76M466 10v55"/>
      </g>
      <path fill="var(--bg-island)" stroke="none" d="M0 129 98 108 128 94 166 98 240 73 283 78 310 88 347 83 381 70 410 75 455 62 520 82V130H0Z"/>
      <use href="#foothill"/>
      <g opacity=".6" stroke-width=".7">
        <use href="#foothill" y="7"/><use href="#foothill" y="14"/><use href="#foothill" y="21"/>
        <use href="#foothill" y="28"/><use href="#foothill" y="35"/><use href="#foothill" y="42"/>
      </g>
      <g fill="var(--bg-island)"><circle cx="155" cy="47" r="3"/><circle cx="260" cy="23" r="3"/><circle cx="466" cy="32" r="3"/></g>
    </svg>`;
  }
  function timeline(entries) {
    return `<ol class="ac-timeline">${entries.map(([label,detail,time,glyph])=>
      `<li><span>${icon(glyph)}</span><div><b>${html(label)}</b><small>${html(detail)}</small></div><time>${time}</time></li>`).join('')}</ol>`;
  }
  function deviceList() {
    return `<ul class="ac-devices">${devices.map(d=>`<li>
      <span class="ac-mark" data-tone="${d.id===1?'blue':'gray'}">${icon(d.icon)}</span>
      <div><strong>${d.name}</strong>${d.id===1?'<small>当前设备</small>':''}
      <p>${d.os} · <span>${d.city}</span> · <span>${d.time}</span></p></div>
      ${d.id===1?'':`<button type="button" class="ac-link" data-device="${d.id}">退出登录</button>`}</li>`).join('')}</ul>`;
  }
  function prefRow(key,title,hint,glyph) {
    return `<div class="ac-pref">${icon(glyph)}<div><b>${title}</b><p>${hint}</p></div>
      <button role="switch" data-pref="${key}" type="button" aria-label="${title}" aria-checked="${prefs[key]}"><i></i></button></div>`;
  }
  function profile() {
    const info=`<dl class="ac-details">
      ${row('用户 ID',`<code>PC-${me.id}</code>${iconButton('copy-id','复制用户 ID','i-copy')}`)}
      ${row('工作邮箱',`<span data-no-i18n>${html(me.email)}</span>${iconButton('copy-email','复制邮箱','i-copy')}`)}
      ${row('所属部门',teams[me.team])}
      ${row('职位',html(me.title))}
      ${row('当前角色',roleLabel(me.role))}
      ${row('加入时间',me.joined)}</dl>`;
    const prefsList=prefRow('alerts','资源告警','资源异常与容量预警','i-bell')+
      prefRow('tickets','工单动态','审批结果与处理进度','i-ticket')+
      prefRow('report','用量周报','每周一接收资源用量摘要','i-chart');
    view.innerHTML=titlebar('profile',button('users','用户管理','i-users')+button('edit','编辑资料','i-edit','primary'))+
      `<section class="ac-panel ac-hero" data-tone="${me.tone}">${contour()}
        ${avatar(me,'large')}<div><h2>${html(me.name)}</h2>
        <p><span>${teams[me.team]}</span><span>·</span><span>${html(me.title)}</span></p></div>
        <span class="ac-online">在线</span>
      </section>
      <div class="ac-profile-grid">
        <div>${card('个人资料','i-person',info,link('my-role','查看权限'))}
          ${card('通知偏好','i-bell',prefsList)}</div>
        <div>${card('账号安全','i-shield',
          `<div class="ac-protection"><span class="ac-mark" data-tone="${me.mfa?'green':'amber'}">${icon('i-shield')}</span>
          <div><b>${me.mfa?'二步验证已开启':'二步验证未开启'}</b><p><span>登录设备</span> · ${devices.length}</p></div></div>`,link('security','安全设置'))}
          ${card('近期动态','i-pulse',timeline(events.slice(0,6)))}
          ${card('工作台外观','i-gear',
            `<a class="ac-appearance" href="../settings/index.html#appearance"><i></i>
              <span id="ac-theme-name">${PanCloudStudio.themeMap[PanCloudStudio.currentThemeId()].name}</span>
              <span>外观与主题</span>${icon('i-chevron-right')}</a>`)}
        </div>
      </div>`;
  }
  function securityPage() {
    const verification=`<div class="ac-pref">${icon('i-shield')}<div><b>二步验证</b>
      <p>${me.mfa?'身份验证器已绑定':'尚未绑定身份验证器'}</p></div>
      ${button('mfa',me.mfa?'管理':'开启','',me.mfa?'':'primary')}</div>`+
      prefRow('signIn','登录提醒','新设备登录时发送提醒','i-bell');
    const endAll=devices.length>1?button('sign-out','退出其他设备','','sm'):'';
    view.innerHTML=titlebar('security',button('profile','个人中心','i-person'))+
      `<div class="ac-profile-grid">
        <div>${card('安全设置','i-shield',verification)}
          ${card('登录设备','i-desktop',deviceList(),endAll)}</div>
        <div>${card('安全动态','i-pulse',timeline(loginLog.slice(0,8)))}
          <div class="ac-demo">${icon('i-info')}<span>仅演示账号安全操作，不影响真实设备或验证方式。</span></div>
        </div>
      </div>`;
  }
  function drawer(title,content,submit,save,context='PanCloud Studio',tone='primary') {
    openDrawer(context,title,`<form id="ac-form" autocomplete="off">${content}<p class="ac-error" id="ac-error" role="alert"></p></form>`,
      button('cancel','取消')+`<button type="submit" form="ac-form" class="btn ${tone}">${submit}</button>`);
    const form=$('ac-form');
    const defaultFocus=form.querySelector('input:not([type=radio]),select,textarea');
    defaultFocus?.focus({preventScroll:true});
    const error=$('ac-error');
    form.addEventListener('input',()=>{
      error.textContent='';
      const invalid=form.querySelector('[aria-invalid]');
      invalid?.removeAttribute('aria-invalid');
      invalid?.removeAttribute('aria-describedby');
    });
    form.onsubmit=e=>{
      e.preventDefault();
      const fail=(message,name)=>{
        const input=form.elements.namedItem(name);
        const field=input.closest('.ac-field');
        field.append(error);
        input.setAttribute('aria-invalid','true');
        input.setAttribute('aria-describedby',error.id);
        error.textContent=message;
        input.focus();
        field.scrollIntoView({block:'nearest'});
      };
      const data=Object.fromEntries(new FormData(form));
      for (const name in data) {
        data[name]=data[name].trim();
        if (!data[name] && form.elements.namedItem(name)?.required) return fail('请填写必填项',name);
      }
      const result=save(data,fail);
      if (!result) return;
      closeDrawer();
      refresh(result.focus);
      record(result.event,result.target,result.icon,result.security);
    };
  }
  function inspect(m) {
    const info=`<div class="ac-inspect">${person(m,'medium')}${stateBadge(m.status)}</div>
      <dl class="ac-details">
        ${row('用户 ID','PC-'+m.id)+row('所属部门',teams[m.team])+row('职位',html(m.title))+row('角色',roleLabel(m.role))}
        ${row('二步验证',m.mfa?'已开启':'未开启')+row('最近登录',m.last)+row(m.status==='pending'?'邀请时间':'加入时间',m.joined)}
      </dl><h3 class="ac-subhead">权限明细</h3>
      <dl class="ac-details">${resources.map(([,name],i)=>row(name,levels[roles[m.role].levels[i]])).join('')}</dl>`;
    const action=m===me?button('profile','个人中心','i-person'):
      button('change',m.status==='pending'?'撤销邀请':m.status==='disabled'?'启用成员':'停用成员','',m.status==='disabled'?'':'ac-danger');
    openDrawer('PC-'+m.id,'成员详情',info,action+button('edit',m===me?'编辑资料':'编辑成员','i-edit','primary'));
    $('drawer-foot').querySelector('[data-ac=edit]').onclick=()=>editMember(m);
    $('drawer-foot').querySelector('[data-ac=change]')?.addEventListener('click',()=>changeStatus(m));
    $('drawer-foot').querySelector('[data-ac=profile]')?.addEventListener('click',()=>navigate('profile'));
  }

  function editMember(m) {
    const own=m===me;
    const title=own?'编辑资料':m?'编辑成员':'邀请成员';
    const identity=own ? `<div class="ac-avatar-picker">${avatar(me,'medium')}
      <fieldset><legend>头像颜色</legend>${tones.map((tone,i)=>`<label data-tone="${tone}">
        <input type="radio" name="tone" value="${tone}" aria-label="${['蓝色','紫色','绿色','橙色','青色','玫红'][i]}" ${me.tone===tone?'checked':''}>
        <span>${icon('i-check')}</span></label>`).join('')}</fieldset></div>` : '';
    const nameFields=textField('显示名称','name',m?tr(m.name):'',24,'text','姓名或昵称')+
      textField('工作邮箱','email',m?.email||'',96,'email','name@company.example');
    const teamFields=choice('所属部门','team',teams,m?.team??0)+
      field('职位',`<input name="title" class="ac-input" maxlength="40" value="${html(m && m.title!=='—'?tr(m.title):'')}" placeholder="选填">`);
    const permissions=own ? '' : choice('角色','role',roles.map(r=>r.name),m?.role??3);
    const hint=m?'':'<p class="ac-demo">'+icon('i-info')+'<span>邀请仅供演示，不会发送邮件。</span></p>';
    drawer(title,identity+nameFields+teamFields+permissions+hint,m?'保存更改':'创建邀请',(data,fail)=>{
      if (members.some(other=>other!==m && other.email.toLowerCase()===data.email.toLowerCase())) return fail('此邮箱已在成员列表中','email');
      if (m && data.name===tr(m.name)) data.name=m.name;
      if (m && data.title===tr(m.title)) data.title=m.title;
      const changes={name:data.name,email:data.email,title:data.title||'—',team:+data.team,role:own?me.role:+data.role,
        initials:m?.name===data.name?m.initials:initials(data.name),tone:data.tone||m?.tone||tones[members.length%tones.length]};
      if (m) Object.assign(m,changes);
      else {
        const today=new Date().toISOString().slice(0,10);
        members.unshift({...changes,id:nextId++,mfa:false,last:'—',joined:today,status:'pending'});
        clearFilter();
        filters.sort='';
      }
      return {event:own?'已更新个人资料':m?'已更新成员':'已创建邀请',target:data.name,
        focus:currentPage==='profile'?'[data-ac=edit]':`[data-uid="${m?.id||members[0].id}"] .ac-col-name button`};
    });
    if (own) {
      const form=$('ac-form');
      const preview=form.querySelector('.ac-avatar');
      form.oninput=()=>{
        preview.dataset.tone=form.elements.tone.value;
        const name=form.elements.namedItem('name').value.trim();
        preview.textContent=name && name!==tr(me.name)?initials(name):me.initials;
      };
    }
  }
  function changeStatus(m) {
    if (m===me) return;
    const revoke=m.status==='pending';
    const enable=m.status==='disabled';
    const action=revoke?'撤销邀请':enable?'启用成员':'停用成员';
    const description=revoke?'撤销后将从待加入列表移除该成员。':enable?'恢复该成员的工作台访问权限。':'停用后将保留角色和资料，成员无法访问工作台。';
    drawer(action,person(m,'medium')+`<p>${description}</p>`,action,()=>{
      if (revoke) members.splice(members.indexOf(m),1);
      else m.status=enable?'active':'disabled';
      picked.delete(m.id);
      return {event:revoke?'已撤销邀请':enable?'已启用成员':'已停用成员',target:m.name,focus:'#ac-search'};
    },'PC-'+m.id,enable?'primary':'ac-danger');
  }
  function assign() {
    const selected=members.filter(m=>picked.has(m.id)&&m!==me);
    if (!selected.length) return;
    const list=selected.map(m=>person(m)).join('');
    drawer('批量分配角色',choice('目标角色','role',roles.map(r=>r.name),selected[0].role)+
      `<div class="ac-selection-list">${list}</div>`,'确认分配',data=>{
        selected.forEach(m=>{m.role=+data.role;});
        picked.clear();
        return {event:'已分配角色',target:roles[+data.role].name+' · '+selected.length,icon:'i-key',focus:'#ac-search'};
      });
  }
  function roleForm(mode) {
    const editing=mode==='edit-role';
    const source=mode==='add-role'?roles[3]:roles[activeRole];
    if (editing && !source.custom) return;
    const name=editing?tr(source.name):mode==='duplicate'?tr(source.name)+' (2)':'';
    const setup=textField('角色名称','name',name,32)+textField('角色说明','desc',tr(source.desc),96);
    const matrix=resources.map(([,label],i)=>
      `<div class="ac-perm-line"><span id="ac-res-${i}">${label}</span><div role="radiogroup" aria-labelledby="ac-res-${i}">${levels.map((level,index)=>
        `<label><input type="radio" name="grant${i}" value="${index}" ${index===source.levels[i]?'checked':''}>
          <span>${level}</span></label>`).join('')}</div></div>`).join('');
    drawer(editing?'编辑权限':mode==='duplicate'?'复制角色':'新建角色',setup+
      `<fieldset class="ac-permissions"><legend>权限明细</legend>${matrix}</fieldset>`,editing?'保存更改':'创建角色',(data,fail)=>{
      if (editing && data.name===tr(source.name)) data.name=source.name;
      if (data.desc===tr(source.desc)) data.desc=source.desc;
      if (roles.some((r,i)=>(!editing||i!==activeRole) && tr(r.name).toLowerCase()===tr(data.name).toLowerCase())) return fail('名称已存在','name');
      const role={name:data.name,desc:data.desc,custom:true,tone:editing?source.tone:tones[roles.length%tones.length],
        levels:resources.map((_,i)=>Number(data['grant'+i]))};
      if (editing) roles[activeRole]=role;
      else activeRole=roles.push(role)-1;
      return {event:editing?'已更新权限':'已创建角色',target:role.name,icon:'i-key',focus:`[data-role-id="${activeRole}"]`};
    });
  }
  function endSessions(device) {
    const action=device?'退出登录':'退出其他设备';
    const list=device?[device]:devices.slice(1);
    const content=list.map(d=>`<div class="ac-session">${icon(d.icon)}<b>${d.name}</b><small>${d.os}</small></div>`).join('')+
      '<p>仅结束选中设备的模拟会话，当前设备保持登录。</p>';
    drawer(action,content,'确认退出',()=>{
      if (device) devices.splice(devices.indexOf(device),1);
      else devices.splice(1);
      return {event:'已退出设备',target:list.map(d=>d.name).join(', '),security:true,icon:'i-desktop',focus:'[data-ac=mfa]'};
    },'PanCloud Studio','ac-danger');
  }
  function mfa() {
    const action=me.mfa?'关闭二步验证':'开启二步验证';
    drawer('二步验证',`<div class="ac-session">${icon('i-shield')}<b>${me.mfa?'身份验证器已绑定':'尚未绑定身份验证器'}</b></div>
      <p>仅演示账号安全操作，不影响真实设备或验证方式。</p>`,action,()=>{
        me.mfa=!me.mfa;
        return {event:me.mfa?'已开启二步验证':'已关闭二步验证',target:'PanCloud Studio',icon:'i-shield',security:true,focus:'[data-ac=mfa]'};
      },'PanCloud Studio',me.mfa?'ac-danger':'primary');
  }
  $('drawer-foot').addEventListener('click',e=>{
    if (e.target.closest('[data-ac="cancel"]')) closeDrawer();
  });
  view.addEventListener('input',e=>{
    if (e.target.id!=='ac-search') return;
    filters.text=e.target.value;
    filters.page=1;
    picked.clear();
    renderTable();
  });
  view.addEventListener('change',e=>{
    const target=e.target;
    if (target.matches('#ac-team,#ac-role')) {
      filters[target.id.slice(3)]=target.value;
      filters.page=1;
      picked.clear();
      renderTable();
    } else if (target.matches('#ac-all,[data-pick]')) {
      const set=target.id==='ac-all'?view.querySelectorAll('[data-pick]:enabled'):[target];
      for (const el of set) {
        el.checked=target.checked;
        if (target.checked) picked.add(+el.dataset.pick);
        else picked.delete(+el.dataset.pick);
      }
      selection();
    }
  });
  view.addEventListener('click',e=>{
    const el=e.target.closest('button');
    const member=getMember(e.target.closest('[data-uid]')?.dataset.uid);
    if (!el) {
      if (member && !e.target.closest('.ac-tick')) {
        e.target.closest('tr').querySelector('button').focus({preventScroll:true});
        inspect(member);
      }
      return;
    }
    const data=el.dataset;
    if ('memberStatus' in data) {
      filters.status=data.memberStatus;
      filters.page=1;
      picked.clear();
      refresh(`[data-member-status="${data.memberStatus}"]`);
      return;
    }
    if (data.sortMember) {
      filters.direction=filters.sort===data.sortMember?-filters.direction:(data.sortMember==='last'?-1:1);
      filters.sort=data.sortMember;
      filters.page=1;
      renderTable();
      return;
    }
    if ('roleId' in data) {
      activeRole=+data.roleId;
      refresh(`[data-role-id="${activeRole}"]`);
      return;
    }
    if (data.device) return endSessions(devices.find(d=>d.id===Number(data.device)));
    if (data.pref) {
      prefs[data.pref]=!prefs[data.pref];
      el.setAttribute('aria-checked',String(prefs[data.pref]));
      const login=data.pref==='signIn';
      const label=login?'已更新登录提醒':'已更新通知偏好';
      record(label,el.getAttribute('aria-label'),'i-bell',login);
      refresh(`[data-pref="${data.pref}"]`);
      return;
    }
    const cmd=data.ac;
    if (Object.hasOwn(pages,cmd)) return navigate(cmd);
    switch (cmd) {
      case 'invite': editMember(); break;
      case 'inspect': inspect(member); break;
      case 'edit': editMember(member||me); break;
      case 'batch': assign(); break;
      case 'clear': picked.clear(); refresh('#ac-search'); break;
      case 'reset': clearFilter();filters.sort='';refresh('#ac-search');break;
      case 'prev': case 'next':
        filters.page+=cmd==='prev'?-1:1;
        renderTable();
        view.querySelector('.ac-pages button:enabled')?.focus({preventScroll:true});
        if (e.detail) view.querySelector('.ac-table thead').scrollIntoView({block:'nearest'});
        break;
      case 'export':
        download('pancloud-members.json',JSON.stringify(matches().map(m=>({
          id:'PC-'+m.id,name:m.name,email:m.email,department:teams[m.team],role:roles[m.role].name,status:m.status,mfa:m.mfa
        })),null,2),'application/json');
        break;
      case 'role-users': clearFilter();filters.role=String(activeRole);navigate('users');break;
      case 'my-role': showRole(me.role);break;
      case 'edit-role': case 'add-role': case 'duplicate': roleForm(cmd);break;
      case 'sign-out': endSessions();break;
      case 'mfa': mfa();break;
      case 'copy-id': case 'copy-email':
        PanCloudStudio.copyText(cmd==='copy-id'?'PC-'+me.id:me.email,()=>notify('已复制到剪贴板','ok'));
        break;
    }
  });
  window.addEventListener('studio-theme',()=>{
    if ($('ac-theme-name')) $('ac-theme-name').textContent=PanCloudStudio.themeMap[PanCloudStudio.currentThemeId()].name;
  });
  updateIdentity();
  return {pages,menu,open};
};
