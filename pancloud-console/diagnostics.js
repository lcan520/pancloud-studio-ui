/* Local diagnostic views. Incident traces are fixed snapshots, independent of later node changes. */
(function () {
  'use strict';

  const id = key => document.getElementById(key);
  const esc = text => String(text).replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const tr = label => window.StudioI18n?.t(label) || label;
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const colors = ['var(--chart-cpu)', 'var(--chart-mem)', 'var(--chart-gpu)', 'var(--chart-threshold)'];
  const metrics = {
    cpu:['vCPU','%'], mem:['内存','%'], temp:['核心温度','°C'], lat:['P99','ms']
  };
  const last = 30;
  const range = Array.from({length:last+1}, (_,i) => i);
  const traces = {
    'INC-8841': {
      name:'核心温度',unit:'°C',limit:85,
      samples:[62,62,64,63,61,63,66,65,66,65,67,68,66,68,69,72,74,73,74,76,79,78,80,83,82,83,85,87,89,92,91],
      events:[[0,'训练池负载稳定'],[15,'训练批次开始'],[27,'温度越过阈值'],[29,'触发功率保护'],[30,'GPU 节点温度越限']]
    },
    'INC-8839': {
      name:'存储使用率',unit:'%',limit:85,
      samples:[77,77.2,77.3,77.6,77.5,77.8,78,78.2,78.3,78.2,78.4,78.5,79.2,79.6,80,80.1,80.2,80.5,80.9,81,81.1,81.3,81.3,81.9,82.3,82.4,82.6,83,83.4,84.5,87.4],
      events:[[0,'增量快照开始'],[12,'写入速率上升'],[27,'快照合并'],[30,'存储池容量预警']]
    },
    'INC-8836': {
      name:'上游 P99',unit:'ms',limit:800,
      samples:[220,183,230,175,168,210,245,226,254,212,217,242,210,218,290,325,302,370,460,422,501,548,636,683,742,865,910,1182,1123,1320,1280],
      events:[[0,'请求延迟稳定'],[14,'连接池使用率上升'],[25,'延迟越过阈值'],[27,'上游重试'],[30,'核心网关延迟升高']]
    },
    'INC-8832': {
      name:'平均 CPU',unit:'%',limit:75,
      samples:[41,43,44,42,41,43,46,45,48,46,49,50,47,49,53,54,58,63,61,64,63,61,64,65,69,72,71,74,76,81,82],
      events:[[0,'请求量稳定'],[14,'流量高峰开始'],[28,'CPU 越过阈值'],[30,'自动伸缩事件触发']]
    },
    'INC-8828': {
      name:'证书剩余天数',unit:'d',step:'d',limit:15,below:true,
      samples:range.map(i=>44-i),
      events:[[0,'证书有效'],[14,'进入续签窗口'],[29,'剩余 15 天'],[30,'TLS 通配符证书即将到期']]
    },
    'INC-8821': {
      name:'内存碎片率',unit:'×',limit:1.5,
      samples:[1.05,1.07,1.09,1.1,1.13,1.1,1.12,1.14,1.09,1.12,1.11,1.14,1.1,1.16,1.12,1.14,1.17,1.19,1.23,1.25,1.21,1.24,1.27,1.28,1.32,1.35,1.31,1.4,1.47,1.49,1.68],
      events:[[0,'内存分配稳定'],[16,'批量键过期'],[27,'内存碎片增加'],[30,'Redis 内存碎片率偏高']]
    }
  };

  // Generate reproducible sample lines ending at the exact inventory values.
  function readings(node, key) {
    const seed = parseInt(node.id.slice(-3),16) + Object.keys(metrics).indexOf(key)*3;
    const end = node[key];
    if (key==='temp' && node.id==='i-gpu8a2' && end===91) return traces['INC-8841'].samples;
    return range.map(i => {
      if (i===last) return end;
      const wave = Math.sin(i*0.53+seed)*0.065 + Math.cos(i*1.65+seed)*0.042;
      const drift = (last-i) / last * (end>=80 ? -0.27 : ((seed%5)-2)*0.085);
      return Math.max(1, Math.min(key==='lat' ? Infinity : 100, Math.round(end*(1+drift+wave))));
    });
  }

  // The graph uses a fixed viewBox for traces and HTML for readable labels at all widths.
  function graph(series, step='m', trace) {
    const values = series.flatMap(s => s.samples);
    const min = Math.min(...values), max = Math.max(...values);
    const span = Math.max(0.1, max-min);
    const scale = 10**Math.floor(Math.log10(span/4));
    const tick = Math.ceil(span*1.16/4/scale)*scale;
    const floor = Math.max(0, Math.floor((min-span*0.08)/tick)*tick);
    const count = Math.ceil((max+span*0.08-floor)/tick);
    const y = v => (100-100*(v-floor)/(count*tick)).toFixed(2);
    const x = i => i/last*100;
    const line = (s, j) => {
      const points = s.samples.map((v,i)=>`${x(i)},${y(v)}`).join(' ');
      return `${trace ? `<polygon points="0,100 ${points} 100,100" fill="url(#diag-fade)"/>` : ''}
        <polyline points="${points}" fill="none" stroke="${colors[j]}" stroke-linejoin="round" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
    };
    const threshold = trace ? y(trace.limit) : 0;
    return `<div class="dg-graph">
      ${Array.from({length:count+1},(_,i)=>`<div class="dg-y" style="bottom:${i/count*100}%"><span>${+(floor+tick*i).toFixed(2)}</span></div>`).join('')}
      ${[0,6,12,18,24,30].map(i=>`<div class="dg-x${i%12===6 && i!==last?' dg-minor':''}" style="left:${x(i)}%"><span>${stamp(i,step)}</span></div>`).join('')}
      ${trace ? `<div class="dg-breach" style="${trace.below?'bottom':'top'}:0;height:${trace.below?100-threshold:threshold}%"></div>
        <div class="dg-threshold" style="top:${threshold}%"><span>${trace.limit}${trace.unit}</span></div>` : ''}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="diag-fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--chart-cpu)" stop-opacity=".26"/><stop offset="1" stop-color="var(--chart-cpu)" stop-opacity=".01"/></linearGradient></defs>
        ${series.map(line).join('')}
      </svg>
      <div id="dg-cursor">${series.map((s,j)=>`<i style="--trace:${colors[j]}" data-y="${s.samples.map(y).join(',')}"></i>`).join('')}</div>
      <input type="range" min="0" max="${last}" id="dg-scrub" aria-label="选择采样时刻">
      <div id="dg-flags"></div>
    </div>`;
  }
  function stamp(i,step='m') {
    return i===last ? 'T' : `−${last-i}${step}`;
  }

  window.createDiagnostics = function ({state,operations,zoneName,statusBadgeHtml,openDrawer,closeDrawer,notify,download,navigate,refresh,inspect}) {
    const view = id('view-diagnostics');
    const pages = {replay:['i-replay','告警回放'], compare:['i-compare','实例对比']};
    const scopes = new Map();
    const initial = {instances:state.instances, alerts:state.alerts};
    let session, frame, playing, visibleNodes = [];

    function sync() {
      const key = state.regionId+'/'+state.envId;
      if (!scopes.has(key)) {
        const copy = rows => rows.map(row=>({...row}));
        scopes.set(key, {
          instances:copy(initial.instances), alerts:copy(initial.alerts), selectedInstIds:{},
          incident:initial.alerts[0].id, records:new Map(),
          compare:{ids:['i-gpu8a2','i-gpu8b5','i-7f2a9c'],metric:'cpu',diff:false,index:last}
        });
      }
      session = scopes.get(key);
      state.instances = session.instances;
      state.alerts = session.alerts;
      state.selectedInstIds = session.selectedInstIds;
      if (Object.hasOwn(pages,state.view)) open();
    }
    function record() {
      if (!session.records.has(session.incident)) {
        session.records.set(session.incident, {index:last,notes:[],draft:''});
      }
      return session.records.get(session.incident);
    }
    const incident = () => state.alerts.find(a=>a.id===session.incident);
    const instance = key => state.instances.find(i=>i.id===key);
    const selected = () => state.instances.filter(i=>state.selectedInstIds[i.id]);
    function replay(key,index) {
      session.incident = key;
      if (Number.isInteger(index)) record().index = index;
      navigate('replay');
    }
    function resolve(a) {
      a.acked = a.resolved = true;
      operations.logIncident('已归档', a.id);
    }
    function compare(nodes,source) {
      session.compare.ids = nodes.map(n=>n.id);
      session.compare.source = source;
      session.compare.index = source && traces[source].step!=='d' ? record().index : last;
      navigate('compare');
    }
    function peers(key,source) {
      const node = instance(key);
      const pool = state.instances.filter(i=>i.pool===node.pool && i!==node);
      compare([node,...pool.slice(0,3)],source);
    }

    // The table header controls the filtered rows only. Hidden selections are made explicit.
    function fleet(list) {
      visibleNodes = list;
      const visible = list.filter(n=>state.selectedInstIds[n.id]).length;
      const total = selected().length, all = id('fleet-select-all');
      all.checked = !!visible && visible===list.length;
      all.indeterminate = visible>0 && visible<list.length;
      all.disabled = !list.length;
      id('fleet-selection').hidden = !total;
      id('fleet-selection').firstElementChild.innerHTML = `<span>已选实例</span> <b>${total}</b>${total>visible ? ` · <span>筛选外</span> ${total-visible}` : ''}`;
      id('fleet-bulk-maint').disabled = !total;
    }
    id('fleet-select-all').onchange = event => {
      visibleNodes.forEach(i=>state.selectedInstIds[i.id]=event.target.checked);
      refresh();
    };
    id('fleet-tbody').onchange = event => {
      const key = event.target.dataset.checkInst;
      if (!key) return;
      state.selectedInstIds[key] = event.target.checked;
      fleet(visibleNodes);
    };
    id('fleet-clear').onclick = () => {
      session.selectedInstIds = {};
      refresh();
      id('fleet-select-all').focus();
    };
    id('fleet-compare').onclick = () => {
      const nodes = selected();
      if (nodes.length>=2 && nodes.length<=4) compare(nodes);
      else pick(nodes.length ? nodes : visibleNodes.length===2 ? visibleNodes : []);
    };
    id('fleet-bulk-maint').onclick = () => {
      const nodes = selected();
      const rows = nodes.map(n=>`<div class="dg-change"><strong>${esc(n.name)}</strong>${statusBadgeHtml(n.status)} → ${statusBadgeHtml(n.status==='maint'?'ok':'maint')}</div>`);
      openDrawer(`${nodes.length} / ${state.instances.length}`, '批量维护切换', rows.join(''),
        '<button type="button" class="btn" id="dg-cancel">取消</button><button type="button" class="btn primary" id="dg-apply">确认切换</button>');
      id('dg-cancel').onclick = closeDrawer;
      id('dg-apply').onclick = () => {
        nodes.forEach(n=>n.status=n.status==='maint'?'ok':'maint');
        session.selectedInstIds = {};
        closeDrawer();
        refresh();
        notify('维护状态已更新','ok');
      };
    };

    function pick(nodes) {
      const chosen = new Set(nodes.map(n=>n.id));
      openDrawer('2 – 4', '选择对比实例',
        `<input class="form-input" type="search" id="dg-query" placeholder="搜索名称、ID、IP 或规格…" aria-label="搜索名称、ID、IP 或规格…">
        <div class="dg-picker">${state.instances.map(n=>`<label>
          <input type="checkbox" value="${n.id}" ${chosen.has(n.id)?'checked':''}>
          <span>${esc(n.name)}<small>${n.spec} · ${n.ip}</small></span>${statusBadgeHtml(n.status)}</label>`).join('')}</div>
        <p id="dg-none" hidden>没有匹配的实例</p>`,
        `<span aria-live="polite" id="dg-total"></span><button class="btn" type="button" id="dg-clear">清空选择</button>
        <button type="button" class="btn primary" id="dg-apply">开始对比</button>`);
      const boxes = [...document.querySelectorAll('.dg-picker input')];
      function update() {
        id('dg-total').textContent = chosen.size+' / 4';
        id('dg-apply').disabled = chosen.size<2 || chosen.size>4;
        for (const box of boxes) {
          box.checked = chosen.has(box.value);
          box.disabled = !box.checked && chosen.size>=4;
        }
      }
      boxes.forEach(box=>box.onchange = () => {
        if (box.checked) chosen.add(box.value);
        else chosen.delete(box.value);
        update();
      });
      id('dg-clear').onclick = () => { chosen.clear(); update(); };
      id('dg-apply').onclick = () => { closeDrawer(); compare([...chosen].map(instance)); };
      id('dg-query').oninput = event => {
        const query = event.target.value.trim().toLowerCase();
        boxes.forEach(box => {
          const n = instance(box.value);
          box.parentNode.hidden = ![n.id,n.name,n.ip,n.spec].join(' ').toLowerCase().includes(query);
        });
        id('dg-none').hidden = boxes.some(box=>!box.parentNode.hidden);
      };
      update();
      id('dg-query').focus();
    }


    // Between two samples only the playhead moves. Values and notes always
    // refer to an actual sample, including when playback is interrupted.
    function positionHead(position) {
      const i = Math.floor(position);
      frame.graph.style.setProperty('--sample-x', position/last*100+'%');
      for (const {dot,points} of frame.dots) {
        const distance = i===last ? 0 : points[i+1]-points[i];
        dot.style.top = points[i]+distance*(position-i)+'%';
      }
    }
    function pause() {
      if (!playing) return;
      cancelAnimationFrame(playing);
      playing = null;
      positionHead(frame.cursor.index);
      id('dg-play').setAttribute('aria-pressed','false');
    }
    function play(item) {
      if (playing) return pause();
      if (item.index===last) seek(0);
      id('dg-play').setAttribute('aria-pressed','true');
      const start = performance.now(), first = item.index;
      function tick(time) {
        const position = Math.min(last, first+Math.max(0,time-start)/400);
        const index = Math.floor(position);
        if (index!==item.index) seek(index);
        if (index===last) return pause();
        if (PanCloudStudio.motionEnabled()) positionHead(position);
        playing = requestAnimationFrame(tick);
      }
      playing = requestAnimationFrame(tick);
    }
    function seek(index) {
      const {cursor,step,update} = frame;
      cursor.index = index;
      const slider = id('dg-scrub');
      slider.value = index;
      positionHead(index);
      const value = update(index);
      slider.setAttribute('aria-valuetext',stamp(index,step)+' · '+value);
    }
    function bind(cursor,update,step='m') {
      const graph = view.querySelector('.dg-graph');
      const dots = [...id('dg-cursor').children].map(dot=>({dot,points:dot.dataset.y.split(',').map(Number)}));
      frame = {cursor,step,update,graph,dots};
      id('dg-scrub').oninput = event => { pause(); seek(+event.target.value); };
      id('dg-scrub').onpointerdown = pause;
      seek(cursor.index);
    }

    function report() {
      const a = incident(), trace = traces[a.id], {notes,index} = record();
      return [
        `${a.id} · ${a.resource} · ${tr(a.title)}`, a.rule,
        `${stamp(index,trace.step)} · ${tr(trace.name)} ${trace.samples[index]}${trace.unit}`,
        ...notes.map(n=>`${stamp(n.index,trace.step)} · ${trace.samples[n.index]}${trace.unit} · ${n.body}`)
      ].join('\n');
    }
    function renderNotes() {
      const item = record(), trace = traces[session.incident];
      id('dg-notes').innerHTML = item.notes.map(({index,body},i) =>
        `<div class="dg-note"><button class="dg-jump" type="button" data-at="${index}">
          <code>${stamp(index,trace.step)} · ${trace.samples[index]}${trace.unit}</code>
          <span data-no-i18n>${esc(body)}</span></button>
          <button class="icon-btn" type="button" data-remove="${i}" aria-label="移除标记" title="移除标记">${icon('close')}</button></div>`).join('');
      id('dg-note-count').textContent = item.notes.length;
      const points = [...new Set(item.notes.map(n=>n.index))];
      id('dg-flags').innerHTML = points.map(i=>{
        const time = stamp(i,trace.step);
        const label = esc(item.notes.find(n=>n.index===i).body);
        return `<button type="button" data-at="${i}" style="left:${i/last*100}%" aria-label="${time} · ${label}" title="${time} · ${label}" data-no-i18n></button>`;
      }).join('');
    }
    function renderReplay() {
      const a = incident(), trace = traces[a.id], item = record();
      const ticket = operations.incidentTicket(a.id);
      const node = instance(a.instId);
      const options = state.alerts.map(row=>`<option data-no-i18n value="${row.id}" ${a===row?'selected':''}>${row.resolved?'✓ ':''}${row.id} · ${esc(tr(row.title))}</option>`);
      const action = a.resolved ? '重新打开' : '处置归档';
      view.innerHTML = `<div class="dg-head">
        <h1>${icon('replay')}<span>告警回放</span></h1>
        <select id="dg-incident" class="form-input" aria-label="选择告警">${options.join('')}</select>
        <div class="dg-actions">
          ${!a.resolved ? `<button class="btn" type="button" id="dg-ack" ${a.acked?'disabled':''}>${a.acked?'已接手':'确认接手'}</button>` : ''}
          <button type="button" id="dg-resolve" class="btn">${icon(a.resolved?'refresh':'check')}<span>${action}</span></button>
        </div></div>
        <div class="dg-work">
          <div class="dg-track dg-panel">
            <header class="dg-strip">
              <span class="dg-sev ${a.sev}">${a.sev}</span><strong>${a.title}</strong>
              <code>${a.resource}</code><span class="dg-state">${a.resolved?'已归档':a.acked?'已接手':'待处理'}</span>
            </header>
            <div class="dg-readout"><div><span>${trace.name}</span><strong id="dg-reading"></strong></div>
              <div><span>阈值</span><b>${trace.below?'&lt;':'&gt;'} ${trace.limit}${trace.unit}</b></div>
              <div><span>${trace.below?'最低值':'峰值'}</span><b>${(trace.below?Math.min:Math.max)(...trace.samples)}${trace.unit}</b></div>
            </div>
            ${graph([trace],trace.step,trace)}
            <div class="dg-transport">
              <button type="button" class="btn" id="dg-play" aria-pressed="false">
                <span>${icon('play')}<span>播放</span></span><span>Ⅱ <span>暂停</span></span></button>
              <button class="icon-btn" type="button" id="dg-prev" aria-label="上一个事件" title="上一个事件">${icon('chevron-right')}</button>
              <code id="dg-time"></code>
              <button class="icon-btn" type="button" id="dg-next" aria-label="下一个事件" title="下一个事件">${icon('chevron-right')}</button>
              <button type="button" class="link-btn" id="dg-mark">${icon('pin')}<span>标记</span></button>
              <span>模拟采样</span>
            </div>
            <section class="dg-timeline"><h2><span>关键事件</span><small>T 为触发时刻</small></h2>
              ${trace.events.map(([i,label])=>`<button type="button" data-at="${i}" class="dg-event">
                <code>${stamp(i,trace.step)}</code><i></i><span>${label}</span><b>${trace.samples[i]}${trace.unit}</b></button>`).join('')}
            </section>
          </div>
          <aside class="dg-panel dg-inspector">
            <header class="dg-strip">${icon('pulse')}<h2>排查线索</h2></header>
            <div class="dg-diagnosis">
              <code>${esc(a.rule)}</code><p>${a.diagnosis}</p>
              <button type="button" class="dg-node" id="dg-node">${icon('server')}<span>${esc(node.name)}</span>${icon('arrow-right')}</button>
              <button type="button" class="btn" id="dg-peers">${icon('compare')}<span>对比同池实例</span></button>
            </div>
            <header class="dg-strip"><h2>排查标记</h2><code id="dg-note-count"></code>
              <button class="link-btn" type="button" id="dg-copy">${icon('copy')}<span>复制摘要</span></button>
            </header>
            <div class="dg-marks">
              <form id="dg-form">
                <textarea maxlength="160" id="dg-message" rows="2" placeholder="记录这个时刻的发现…" aria-label="标记内容"></textarea>
                <div><code id="dg-stamp"></code><button class="btn" id="dg-submit" type="submit">${icon('plus')}<span>添加标记</span></button></div>
              </form>
              <div id="dg-notes"></div>
            </div>
            <footer class="dg-ticket">
              ${ticket ? `<small>${ticket.id} · <span>${ticket.status}</span></small>` : ''}
              <button type="button" class="btn primary" id="dg-ticket">${icon('ticket')}<span>${ticket?'查看工单':'提交工单'}</span></button>
            </footer>
          </aside>
        </div>`;
      id('dg-incident').onchange = event => {
        session.incident = event.target.value;
        open('dg-incident');
      };
      id('dg-resolve').onclick = () => {
        if (a.resolved) {
          a.resolved = a.acked = false;
          operations.logIncident('重新打开',a.id);
        } else resolve(a);
        refresh();
        id('dg-resolve').focus();
        notify(a.resolved?'已归档':'已重新打开','ok');
      };
      if (id('dg-ack')) id('dg-ack').onclick = () => {
        a.acked = true;
        operations.logIncident('已接手',a.id);
        refresh();
        id('dg-resolve').focus();
      };
      id('dg-node').onclick = () => { pause(); inspect(node.id); };
      id('dg-peers').onclick = () => {
        session.compare.metric = ({'INC-8841':'temp','INC-8836':'lat','INC-8821':'mem'})[a.id] || 'cpu';
        peers(node.id,a.id);
      };
      id('dg-play').onclick = () => play(item);
      const prev = () => trace.events.filter(([i])=>i<item.index).at(-1);
      const next = () => trace.events.find(([i])=>i>item.index);
      id('dg-prev').onclick = () => { pause(); seek(prev()[0]); };
      id('dg-next').onclick = () => { pause(); seek(next()[0]); };
      const message = id('dg-message');
      id('dg-mark').onclick = () => {
        pause();
        message.focus();
        message.scrollIntoView({block:'center'});
      };
      message.value = item.draft;
      function draft() {
        item.draft = message.value;
        id('dg-submit').disabled = !item.draft.trim();
      }
      message.onfocus = pause;
      message.oninput = draft;
      draft();
      message.onkeydown = e => {
        if (e.key==='Enter' && (e.ctrlKey||e.metaKey) && !e.isComposing) {
          e.preventDefault();
          if (!id('dg-submit').disabled) id('dg-form').requestSubmit();
        }
      };
      id('dg-form').onsubmit = event => {
        event.preventDefault();
        pause();
        if (!message.value.trim()) return;
        item.notes.unshift({index:item.index,body:message.value.trim()});
        message.value = '';
        draft();
        renderNotes();
        id('dg-flags').firstElementChild.classList.add('dg-new');
        id('dg-notes').firstElementChild.classList.add('dg-new');
        message.focus();
      };
      renderNotes();
      id('dg-copy').onclick = () => {
        pause();
        PanCloudStudio.copyText(report(),()=>notify('已复制到剪贴板','ok'));
      };
      id('dg-ticket').onclick = () => {
        pause();
        if (ticket) return operations.openTicket(ticket.id);
        operations.draftIncident({incident:a.id,sample:item.index, name:a.resource+' · '+tr(a.title),
          note:report(),priority:{P1:'高',P2:'中',P3:'低'}[a.sev]});
      };
      bind(item, index => {
        const value = trace.samples[index]+trace.unit;
        id('dg-reading').textContent = value;
        id('dg-reading').classList.toggle('dg-high', trace.below ? trace.samples[index]<trace.limit : trace.samples[index]>trace.limit);
        id('dg-time').textContent = stamp(index,trace.step);
        id('dg-stamp').textContent = stamp(index,trace.step)+' · '+value;
        id('dg-prev').disabled = !prev();
        id('dg-next').disabled = !next();
        const current = trace.events.filter(([i])=>i<=index).at(-1)[0];
        for (const button of view.querySelectorAll('.dg-event')) button.setAttribute('aria-current',+button.dataset.at===current);
        return value;
      },trace.step);
    }


    function renderCompare() {
      const cmp = session.compare;
      const nodes = cmp.ids.map(instance);
      const samples = nodes.map(node=>Object.fromEntries(Object.keys(metrics).map(key=>[key,readings(node,key)])));
      const series = samples.map(s=>({samples:s[cmp.metric]}));
      const fmt = (n,key) => key==='cost' ? '¥'+n.toLocaleString('en-US') : n+(metrics[key]?.[1]||'');
      const rows = [
        ...Object.entries(metrics).map(([key,[name]])=>[key,name]),
        ['cost','预估月费'], ['status','状态'], ['spec','规格型号'], ['zone','可用区'], ['ip','内网 IP'], ['uptime','运行时长']
      ];
      const read = (key,i) => samples[i][key]?.[cmp.index] ?? (key==='zone' ? zoneName(nodes[i].zoneIdx) : nodes[i][key]);
      function cell(key,j) {
        const value = read(key,j);
        if (key==='status') return statusBadgeHtml(value);
        if (typeof value!=='number') return esc(value);
        const delta = value-read(key,0);
        const distance = metrics[key]?.[1]==='%' ? Math.abs(delta)+' pp' : fmt(Math.abs(delta),key);
        const change = !j || !delta ? '' : `<small>${delta>0?'+':'−'}${distance}</small>`;
        return `<span>${fmt(value,key)}</span>${change}`;
      }
      function table() {
        id('dg-matrix').innerHTML = rows.map(([key,label])=>{
          if (cmp.diff && nodes.every((n,i)=>read(key,i)===read(key,0))) return '';
          return `<tr class="${key===cmp.metric?'dg-current':''}"><th scope="row">${label}</th>
            ${nodes.map((n,j)=>`<td>${cell(key,j)}</td>`).join('')}</tr>`;
        }).join('');
      }
      view.innerHTML = `<div class="dg-head">
        <h1>${icon('compare')}<span>实例对比</span><small>${nodes.length} / 4</small></h1>
        ${cmp.source ? `<button type="button" data-replay-id="${cmp.source}" class="link-btn">${icon('replay')}${cmp.source}</button>` : ''}
        <div class="dg-actions">
          <button type="button" class="btn" id="dg-export">${icon('download')}<span>导出</span></button>
          <button type="button" class="btn primary" id="dg-pick">${icon('edit')}<span>选择实例</span></button>
        </div></div>
        <section class="dg-panel dg-overlay">
          <header class="dg-strip">
            <div class="dg-metrics">${Object.entries(metrics).map(([key,[name]])=>
              `<button type="button" data-metric-key="${key}" id="dg-${key}" aria-pressed="${cmp.metric===key}">${name}</button>`).join('')}</div>
            <span class="dg-live"><span>模拟采样</span> · <code id="dg-time"></code></span>
          </header>
          <div class="dg-legend">${nodes.map((n,i)=>`<div><i style="--trace:${colors[i]}"></i><span>${esc(n.name)}</span><b></b></div>`).join('')}</div>
          ${graph(series)}
        </section>
        <section class="dg-panel dg-data">
          <header class="dg-strip">
            <h2 title="pp 表示百分点">指标差值</h2><span class="dg-base-info"><span>基准</span> · ${esc(nodes[0].name)}</span>
            <label><input type="checkbox" id="dg-diff" ${cmp.diff?'checked':''}>仅看差异</label>
          </header>
          <div class="dg-table" tabindex="0" role="region" aria-label="实例对比">
            <table style="--columns:${nodes.length}"><thead><tr>
              <th scope="col"><span>采样时刻</span><code id="dg-at"></code></th>
              ${nodes.map((n,i)=>`<th scope="col"><div><i style="--trace:${colors[i]}"></i>
                <button type="button" data-inspect="${n.id}">${esc(n.name)}</button></div>
                <button type="button" class="dg-base" data-base="${n.id}" ${i?'':'disabled'}>${i?'设为基准':'基准'}</button></th>`).join('')}
            </tr></thead><tbody id="dg-matrix"></tbody></table>
          </div>
        </section>`;
      id('dg-diff').onchange = event => { cmp.diff = event.target.checked; table(); };
      id('dg-pick').onclick = () => pick(nodes);
      id('dg-export').onclick = () => {
        const snapshot = {
          region:state.regionId,environment:state.envId,baseline:cmp.ids[0],sample:stamp(cmp.index),
          nodes:nodes.map((node,i)=>({id:node.id,name:node.name,...Object.fromEntries(rows.map(([key])=>[key,read(key,i)]))}))
        };
        download('compare-'+state.regionId+'-'+state.envId+'.json',JSON.stringify(snapshot,null,2),'application/json');
      };
      bind(cmp, index => {
        id('dg-time').textContent = id('dg-at').textContent = stamp(index);
        const values = series.map(s=>fmt(s.samples[index],cmp.metric));
        view.querySelectorAll('.dg-legend b').forEach((el,i)=>el.textContent = values[i]);
        table();
        return values.join(', ');
      });
    }

    view.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const {at,remove,base,metricKey,inspect:key} = button.dataset;
      if (at!==undefined) {
        pause();
        seek(+at);
        if (button.classList.contains('dg-jump') || id('dg-scrub').getBoundingClientRect().bottom<80)
          id('dg-scrub').scrollIntoView({block:'center'});
      } else if (remove!==undefined) {
        record().notes.splice(+remove,1);
        renderNotes();
        id('dg-message').focus();
      } else if (base) {
        const cmp = session.compare;
        cmp.ids = [base,...cmp.ids.filter(n=>n!==base)];
        open('dg-diff');
      } else if (metricKey && metricKey!==session.compare.metric) {
        session.compare.metric = metricKey;
        open(button.id);
        view.querySelector('.dg-graph svg').classList.add('trace-reveal');
      } else if (key) inspect(key);
    });
    function open(focus) {
      pause();
      view.dataset.page = state.view;
      if (state.view==='replay') renderReplay();
      else renderCompare();
      if (focus) id(focus)?.focus({preventScroll:true});
    }
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause(); });
    return {pages,sync,open,pause,fleet,replay,resolve,peers};
  };
})();
