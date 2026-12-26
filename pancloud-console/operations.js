/* Interactive, simulated operations. State lives in this tab, per region and environment. */
(function () {
  'use strict';
  const modules = {
    storage: ['i-storage', '存储卷', '新建存储卷', ['水位偏高', '正常']],
    network: ['i-network', '网关', null, ['延迟升高', '健康']],
    images: ['i-cube', '镜像', null, ['待复查', '已通过']],
    scheduler: ['i-flow', '作业', '新建作业', ['运行中', '排队中', '已暂停', '已完成']],
    automation: ['i-terminal', '运维剧本', null, ['已启用', '已停用']],
    logs: ['i-log', '日志', null, ['ERROR', 'WARN', 'INFO']],
    audit: ['i-shield', '审计事件', null, ['人工操作', '系统事件']],
    tickets: ['i-ticket', '工单', '新建工单', ['待审批', '处理中', '已结单']]
  };
  const id = name => document.getElementById(name);
  const icon = key => `<svg class="icon" aria-hidden="true"><use href="#${key}"/></svg>`;
  const esc = value => String(value).replace(/[&<>"']/g, s =>
    ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[s]));
  const tr = value => window.StudioI18n?.t(String(value)) || String(value);
  const total = (rows, field) => rows.reduce((sum, row) => sum + row[field], 0);
  const digits = n => String(n).padStart(2, '0');
  const formatTime = ms => new Date(ms).toISOString().slice(11, 23);
  const count = (rows, status) => rows.filter(r => r.status === status).length;
  const swatch = state => {
    if (['ERROR','延迟升高','高','已驳回'].includes(state)) return 'red';
    if (['WARN','待审批','水位偏高','排队中','待复查','已暂停','中'].includes(state)) return 'amber';
    if (['INFO','运行中','人工操作','处理中'].includes(state)) return 'blue';
    if (['已停用','系统事件','已结单'].includes(state)) return 'muted';
    return 'green';
  };
  const badge = value => `<span class="ops-badge ${swatch(value)}">${esc(value)}</span>`;
  const button = (action, label, primary = false, glyph = '') =>
    `<button type="button" class="btn${primary ? ' primary' : ''}" data-op="${action}">${glyph ? icon(glyph) : ''}<span>${label}</span></button>`;
  const meter = (pct, color = 'blue') => `<span class="ops-meter ${color}"><i style="width:${Math.min(100, pct)}%"></i></span>`;
  const pair = (name, value) => `<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`;
  const details = rows => `<dl class="ops-props">${rows.map(row => pair(...row)).join('')}</dl>`;
  const section = (label, contents) => `<section class="ops-section"><h3>${label}</h3>${contents}</section>`;
  const entry = (time, label, note = '') => ({ time, label, note });

  // Each log row contributes to one time bucket. Filtering and export use the same data.
  function logSamples() {
    const templates = [
      ['gpu-train-01','ERROR','GPU temperature exceeded threshold (91°C > 85°C)', 426],
      ['api-gateway-03','WARN','Upstream pool saturated (512/512), retry succeeded', 1280],
      ['asg-controller','INFO','Scale-out completed, four new workers ready', 86],
      ['scheduler','INFO','Dispatched training batch to pool gn8', 52],
      ['api-gateway-03','INFO','GET /v1/instances 200 OK', 35],
      ['vol-prod-07','WARN','Volume utilization exceeded 85% threshold', 75],
      ['gpu-train-01','INFO','Checkpoint persisted to shared storage', 228],
      ['api-gateway-03','ERROR','Upstream timeout on GET /v1/metrics', 2050],
      ['scheduler','INFO','Resource pool heartbeat received', 12],
      ['log-router','INFO','Flushed 1024 events to archive', 42],
      ['gpu-train-01','WARN','Clock frequency reduced to protect device', 58]
    ];
    const samples = [];
    for (let minute = 0; minute < 60; minute++) {
      const size = [4, 3, 5, 2, 4, 6, 7, 3, 5, 2, 3, 4, 1, 3, 2, 6, 4][minute % 17];
      for (let j = 0; j < size; j++) {
        const n = samples.length;
        const k = n < 6 ? n : [2,3,9,4,6,8,1,4,3,7,8,5,9,3,10,2,0,8,4][(minute * 7 + j) % 19];
        const [name,status,summary,latency] = templates[k];
        const time = formatTime(37800000 - minute * 60000 - Math.round(59000 * (j + 1) / (size + 1)) - n);
        samples.push({ id: 'tr-' + (0x90a2f1 - n * 7).toString(16), minute, time, name, status, summary, latency });
      }
    }
    return samples;
  }

  function volume(name, type, capacity, used, iops, mount) {
    return { name, type, capacity, used, iops, mount, snapshots: [],
      status: used / capacity >= .85 ? '水位偏高' : '正常' };
  }
  function seed() {
    const storage = [
      volume('vol-prod-07', 'NVMe-SSD', 32, 28, 64200, 'web-prod-01'),
      volume('vol-db-core-01', 'NVMe-SSD', 24, 14.2, 88400, 'db-core-02'),
      volume('vol-gpu-ckpt-02', 'Parallel-FS', 64, 41.6, 142000, 'gpu-train-01'),
      volume('vol-log-arch-09', 'HDD-Archive', 80, 38.4, 12800, 'log-router'),
      volume('vol-etl-04', 'NVMe-SSD', 32, 20.4, 45600, 'data-etl-07'),
      volume('vol-cache-03', 'NVMe-SSD', 16, 7.8, 26400, 'api-gateway-03'),
      volume('vol-search-02', 'Parallel-FS', 46, 32.2, 32600, 'search-prod-02')
    ];
    storage.forEach((v, i) => {
      v.snapshots = [22,21,20].slice(0, 3 - i % 3).map(d => entry('12/' + d + ' 02:00', 'snap-' + v.name.slice(4) + '-12' + d, '7 d'));
    });
    const network = [
      ['gw-api-03','HTTP/2',38910,1280,3], ['alb-prod-edge-01','HTTPS / gRPC',64200,14,4],
      ['nlb-gpu-rdma','RoCE v2',15640,2,4], ['nat-outbound-a','NAT44',18400,11,4],
      ['alb-portal-02','HTTPS',8570,18,4], ['lb-metrics-01','TCP',2480,5,4]
    ].map(([name,type,qps,latency,ready],i) => ({name,type,qps,latency,ready,
      vip: '10.24.0.' + (21 + i), status: ready < 4 ? '延迟升高' : '健康'}));
    const images = [
      ['api-gateway','v3.14.2-alpine',64,0], ['torch-cuda124','v2.6.0-gn8',2810,0],
      ['data-etl-spark','v4.1.8',597,2], ['edge-envoy','v1.31.4',72,0],
      ['scheduler','v1.9.6',156,0], ['log-router','v2.6.1',88,0]
    ].map(([name,tag,size,risk],i) => ({name:'pancloud/'+name,tag,size,risk,
      arch: i === 1 || i === 2 ? 'amd64' : 'amd64 / arm64', status: risk ? '待复查' : '已通过'}));
    const scheduler = [
      ['job-llm-sft-204','GN8','8 × H800',74,'运行中'], ['job-etl-daily-1222','D7','64 vCPU',91,'运行中'],
      ['job-snap-gc-07','C7','8 vCPU',0,'排队中'], ['job-inference-042','GN8','2 × H800',48,'运行中'],
      ['job-data-sync-18','D7','16 vCPU',0,'排队中'], ['job-train-118','GN8','4 × H800',38,'已暂停'],
      ['job-billing-221','C7','16 vCPU',100,'已完成']
    ].map(([name,pool,request,progress,status]) => ({name,pool,request,progress,status}));
    const automation = [
      ['gpu-thermal-throttle','GPU > 85°C · 3 min',3,4.2,'GN8','已启用'],
      ['web-asg-scale-out','CPU > 75% · 2 min',9,38,'C7','已启用'],
      ['vol-snapshot-prune','DISK > 85%',2,12.6,'D7','已启用'],
      ['gateway-failover','P99 > 500 ms',5,8.9,'API','已启用'],
      ['db-backup','0 2 * * *',7,16.2,'R7','已停用'],
      ['log-archiver','0 4 * * *',7,11.4,'D7','已启用']
    ].map(([name,condition,runs,elapsed,pool,status]) => ({name,condition,runs,elapsed,pool,status}));
    const audit = [
      ['10:14:12','林砚','UpdateAutoscalePolicy','asg-gpu-gn8'],
      ['09:45:03','陈默','ApproveChangeWindow','CHG-261222'],
      ['08:30:44','system-bot','RotateServiceToken','iam-telemetry-rw'],
      ['08:10:52','周航','CreateInstance','gpu-train-01'],
      ['08:00:00','system-bot','BackupVolume','vol-prod-07'],
      ['07:23:28','许宁','UpdateCertificate','alb-prod-edge-01']
    ].map(([time,actor,name,target]) => ({time,actor,name,target,status:actor === 'system-bot' ? '系统事件' : '人工操作'}));
    const tickets = [
      ['TK-4092','申请扩容 16 卡 GN8 GPU 节点配额','周航','高','待审批','训练任务预计持续 7 天，申请将 GPU 配额从 64 卡提升至 80 卡。','10:24'],
      ['TK-4091','更新生产网关限流策略','陈默','中','待审批','晚高峰前将流量分配到备用网关，观察 P99 延迟。','10:08'],
      ['TK-4088','苏州-B 机柜散热风扇巡检','陆明','高','处理中','B04 机柜温度偏高，请安排现场巡检。','09:35'],
      ['TK-4086','为推理服务挂载共享卷','李桐','中','处理中','需要共享只读模型目录。','09:10'],
      ['TK-4082','调整日志归档周期','林砚','低','已结单','保留最近 14 天的热数据。','08:40'],
      ['TK-4079','变更窗口 CHG-261222 证书续签','许宁','中','已结单','生产证书续签已完成。','08:15']
    ].map(([id,name,actor,priority,status,description,time]) => ({id,name,actor,priority,status,description,time}));
    const data = {storage,network,images,scheduler,automation,audit,tickets,logs:logSamples()};
    for (const [key, rows] of Object.entries(data)) rows.forEach((r,i) => {
      r.id ||= key + '-' + (i + 1);
      r.history = [];
      if (key === 'tickets') {
        r.history.push(entry(r.time, '提交申请', r.actor));
        if (r.status !== '待审批') r.history.unshift(entry(r.time, '已通过', '陈默'));
        if (r.status === '已结单') r.history.unshift(entry(r.time, '已结单', '林砚'));
      }
    });
    return data;
  }

  function stats(key, rows) {
    const n = rows.length;
    const by = status => count(rows, status);
    const metrics = {
      storage: () => [['存储卷', n, 'i-storage'], ['已用容量', total(rows,'used').toFixed(1)+' TB','i-chart'],
        ['快照数量', rows.reduce((v,r) => v+r.snapshots.length,0), 'i-cube'],['水位偏高',by('水位偏高'),'i-alert-triangle']],
      network: () => [['网关',n,'i-network'],['请求速率',total(rows,'qps').toLocaleString('en-US')+' /s','i-pulse'],
        ['健康后端',total(rows,'ready')+' / '+n*4,'i-server'],['延迟升高',by('延迟升高'),'i-alert-triangle']],
      images: () => [['镜像仓库',n,'i-cube'],['存储占用',(total(rows,'size')/1024).toFixed(2)+' GB','i-storage'],
        ['已通过',by('已通过'),'i-shield'],['待复查',by('待复查'),'i-alert-triangle']],
      scheduler: () => [['全部作业',n,'i-flow'],['运行中',by('运行中'),'i-play'],['已完成',by('已完成'),'i-check'],['排队中',by('排队中'),'i-terminal']],
      automation: () => [['运维剧本',n,'i-terminal'],['近 7 日执行',total(rows,'runs'),'i-pulse'],['已启用',by('已启用'),'i-play'],['已停用',by('已停用'),'i-square']],
      tickets: () => [['全部工单',n,'i-ticket'],['处理中',by('处理中'),'i-flow'],['已结单',by('已结单'),'i-check'],['待审批',by('待审批'),'i-bell']],
      audit: () => [['审计事件',n,'i-shield'],['人工操作',by('人工操作'),'i-terminal'],['vCPU 配额使用','3,064 / 4,480','i-server',68.4],['GPU 卡配额','58 / 64','i-chart',90.6]]
    };
    return metrics[key]().map(([label, number, glyph, ratio]) =>
      `<div class="ops-stat"><span>${icon(glyph)}</span><div><small>${label}</small><strong>${number}</strong>${ratio?meter(ratio,ratio>80?'amber':'green'):''}</div></div>`).join('');
  }

  function histogram(rows, current) {
    const span = current.range / 30;
    const buckets = Array.from({length:30}, () => []);
    rows.forEach(r => buckets[Math.floor(r.minute/span)].push(r));
    const peak = Math.max(1, ...buckets.map(b => b.length));
    const stamp = offset => formatTime(37800000 - offset * 60000).slice(0,5);
    const focusBucket = current.bucket ?? buckets.findIndex(b=>b.length);
    const bars = buckets.map((bucket, i) => {
      const time = stamp((i+1)*span);
      const title = time + ' – ' + stamp(i*span) + ' · ' + bucket.length;
      const blocks = ['INFO','WARN','ERROR'].map(level =>
        `<i class="${swatch(level)}" style="height:${count(bucket,level)/peak*100}%"></i>`).join('');
      return `<button type="button" data-bucket="${i}" tabindex="${focusBucket===i?0:-1}" title="${title}" aria-label="${title}"
        aria-pressed="${current.bucket===i}" ${bucket.length?'':'disabled'}>${blocks}</button>`;
    }).reverse().join('');
    const scale = [1,.8,.6,.4,.2,0].map(v=>`<span>${stamp(v * current.range)}</span>`).join('');
    return `<div class="ops-chart-top"><strong>${icon('i-chart')}<span>日志分布</span></strong>
      <span class="ops-legend">${['INFO','WARN','ERROR'].map(level=>`<span class="${swatch(level)}">${level} ${count(rows,level)}</span>`).join('')}</span>
      <div class="ops-choices">${[30,60].map(m=>`<button type="button" data-range-min="${m}" aria-pressed="${current.range===m}">${m} min</button>`).join('')}</div></div>
      <div class="ops-bars">${bars}</div><div class="ops-scale">${scale}</div>`;
  }

  function line(key,r) {
    const summary = {
      storage: () => {
        const pct = (r.used/r.capacity*100).toFixed(1);
        return [r.type, r.used+' / '+r.capacity+' TB', meter(pct,pct>=85?'amber':'cyan')+pct+'%'];
      },
      network: () => [r.vip + ' · ' + r.type, r.qps.toLocaleString('en-US')+' /s', r.latency+' ms'],
      images: () => [r.tag, r.arch, r.size+' MB'],
      scheduler: () => [r.pool+' · '+r.request, '', meter(r.progress, r.status==='已暂停'?'amber':'blue')+r.progress+'%'],
      automation: () => [r.condition, r.pool, r.runs+' ×'],
      audit: () => [r.time+' · '+r.actor, '', esc(r.target)],
      tickets: () => [r.id+' · '+r.actor+' · '+r.time, '', `<span class="ops-priority ${swatch(r.priority)}">${r.priority}</span>`]
    };
    if (key === 'logs') return `<span class="ops-log-time">${r.time}</span>${badge(r.status)}
      <span class="ops-log-service">${r.name}</span><span class="ops-log-text">${r.summary}</span>`;
    const [sub, extra, metric] = summary[key]();
    return `<span class="ops-kind">${icon(modules[key][0])}</span>
      <span class="ops-name"><strong>${esc(r.name)}</strong><small>${esc(sub)}</small></span>
      ${extra ? `<span class="ops-extra">${extra}</span>` : ''}
      <span class="ops-metric">${metric}</span>${badge(r.status)}`;
  }

  const timeline = events => `<ol class="ops-history">${events.map(e =>
    `<li><time>${esc(e.time)}</time><div><b>${esc(e.label)}</b>${e.note?`<p data-no-i18n>${esc(e.note)}</p>`:''}</div></li>`).join('')}</ol>`;

  function inspection(key,r,scope) {
    let body = '', actions = '';
    if (key === 'storage') {
      const pct = (r.used / r.capacity * 100).toFixed(1);
      body = section('容量分布', `<div class="ops-cap"><b>${pct}%</b>${r.used} / ${r.capacity} TB</div>
        ${meter(pct,pct>=85?'amber':'cyan')}`) +
        details([['存储类型',r.type],['挂载节点',r.mount],['IOPS',r.iops.toLocaleString('en-US')],['剩余容量',(r.capacity-r.used).toFixed(1)+' TB']]) +
        section('快照记录', r.snapshots.length ? timeline(r.snapshots) : '<p>暂无快照</p>');
      actions = button('expand','扩容') + button('snapshot','创建快照',true,'i-plus');
    } else if (key === 'network') {
      const nodes = [1,2,3,4].map(n => `<div class="ops-endpoint"><i class="${n<=r.ready?'green':'red'}"></i>
        <code>10.24.8.${n+10}</code>${meter(n<=r.ready ? [38,61,25,48][n-1] : 100,n<=r.ready?'cyan':'red')}
        <span>${n<=r.ready ? [12,18,9,14][n-1]+' ms' : '超时'}</span></div>`).join('');
      body = details([['VIP',r.vip],['协议',r.type],['P99 延迟',r.latency+' ms'],['请求速率',r.qps.toLocaleString('en-US')+' /s']]) +
        section('后端健康检查',`<div class="ops-nodes">${nodes}</div>`);
      actions = button('ticket','提交工单') + button('check','执行检查',true,'i-pulse');
    } else if (key === 'images') {
      body = details([['最新版本',r.tag],['架构',r.arch],['镜像大小',r.size+' MB'],['签名状态','已签名']]) +
        section('镜像拉取地址',`<pre>${imageRef(r)}</pre>`) +
        section('安全扫描', `<div class="ops-risks">${['高','中','低'].map((k,i) => `<span>${badge(k)}<b>${[0,r.risk,3][i]}</b></span>`).join('')}</div>`);
      actions = button('copy','复制地址')+button('scan','重新扫描',true,'i-shield');
    } else if (key === 'scheduler') {
      body = section('作业进度', `<div class="ops-cap"><b>${r.progress}%</b><span>${r.pool}</span></div>${meter(r.progress)}`) +
        details([['调度池',r.pool],['资源申请',r.request],['重试次数','0 / 3']]) +
        section('作业阶段', `<ol class="ops-steps">${['入队','分配资源','执行作业','完成'].map((label,i) =>
          `<li class="${(r.progress===100 || i< (r.progress?2:1))?'done':i===(r.progress?2:1)?'current':''}">${icon(i===2?'i-terminal':'i-check')}<span>${label}</span></li>`).join('')}</ol>`);
      actions = button('clone','复制作业');
      if (r.status !== '已完成') actions += button('run',r.status==='运行中'?'暂停作业':r.status==='已暂停'?'恢复作业':'开始执行',true);
    } else if (key === 'automation') {
      body = details([['触发条件',r.condition],['调度池',r.pool],['近 7 日执行',r.runs+' ×'],['平均耗时',r.elapsed+' s']]) +
        section('执行步骤',`<ol class="ops-steps">${['检查触发条件','读取资源状态','执行剧本','校验结果'].map((s,i) =>
          `<li class="${r.tested?'done':''}"><b>${digits(i+1)}</b><span>${s}</span></li>`).join('')}</ol>`);
      actions = button('toggle',r.status==='已启用'?'停用':'启用')+button('test','模拟执行',true,'i-play');
    } else if (key === 'tickets') {
      body = details([['工单编号',r.id],['申请人',r.actor],['优先级',r.priority]]) +
        section('申请说明',`<p>${esc(r.description)}</p>`);
      if (r.incident) body += button('replay', '告警回放', false, 'i-replay');
      if (r.status === '待审批') actions = button('reject','驳回')+button('approve','通过审批',true,'i-check');
      if (r.status === '处理中') actions = button('comment','添加备注')+button('finish','关闭工单',true);
      if (r.status === '已结单') actions = button('reopen','重新打开');
    } else if (key === 'logs') {
      const stages = ['Ingress','Queue','Worker','Response'];
      const lengths = r.status==='ERROR'?[5,12,77,6]:[10,52,29,9];
      body = details([['追踪 ID',r.id],['时间戳',r.time],['耗时',r.latency+' ms']]) +
        section('日志原文', `<pre>${r.summary}</pre>`) +
        section('调用链', `<div class="ops-trace">${stages.map((stage,i) =>
        `<div><code>${stage}</code><span><i style="margin-left:${lengths.slice(0,i).reduce((a,b)=>a+b,0)}%;width:${lengths[i]}%"></i></span>
        <small>${(r.latency*lengths[i]/100).toFixed(1)} ms</small></div>`).join('')}</div>`);
      actions = button('copy','复制日志')+button('ticket','提交工单',true,'i-ticket');
    } else if (key === 'audit') {
      body = details([['事件 ID',r.id],['审计时间',r.time],['操作人',r.actor],['目标资源',r.target],['区域',scope.region],['环境',scope.env]])+
        section('事件详情', `<pre>${esc(asJSON(r,scope))}</pre>`);
      actions = button('copy','复制 JSON')+(r.source ? button('origin','查看资源',true,'i-arrow-right') : '');
    }
    if (r.history.length) body += section(key==='tickets'?'处理记录':'操作记录', timeline(r.history));
    return `<div class="ops-detail-title">
      <button class="icon-action" type="button" data-op="back" aria-label="返回列表">${icon('i-chevron-right')}</button>
      <h2 tabindex="-1">${esc(r.name)}</h2>${badge(r.status)}</div><div class="ops-info">${body}</div>
      <footer class="ops-footer">${actions}</footer>`;
  }

  function imageRef(r) { return 'registry.pancloud.local/' + r.name + ':' + r.tag; }
  function asJSON(record,scope) {
    const {region,env} = scope;
    return JSON.stringify({region,env,...record}, (key,value) => key==='history' ? undefined : value, 2);
  }

  window.createOperations = function ({names, region, env, now, openDrawer, closeDrawer, notify, download, navigate, replay}) {
    const view = id('view-module');
    const scopes = new Map();
    let scope, key, current, visible, selected;
    function workspace() {
      const code = region() + '/' + env();
      if (!scopes.has(code)) scopes.set(code, {region:region(),env:env(),data:seed(),filters:{}});
      return scopes.get(code);
    }

    function syncBadges() {
      const {scheduler,tickets} = workspace().data;
      document.querySelector('.tree-node[data-nav="tickets"] .tree-pill').textContent = count(tickets,'待审批');
      document.querySelector('.tree-node[data-nav="scheduler"] .tree-pill').textContent = count(scheduler,'运行中');
    }
    function open(nextKey) {
      scope = workspace();
      key = nextKey;
      current = scope.filters[key] ||= {text:'',filter:'',range:30,bucket:null,selected:''};
      const [glyph, , create] = modules[key];
      view.dataset.module = key;
      view.classList.remove('show-record');
      view.innerHTML = `<div class="ops-heading">
        <h1>${icon(glyph)}<span>${names[key]}</span><small>${scope.region} / ${scope.env}</small></h1>
        <div class="ops-actions">${button('export','导出',false,'i-download')}
        ${create?button('create',create,true,'i-plus'):key==='audit'?button('quota','申请配额',true,'i-plus'):''}</div></div>
        <div id="ops-summary" class="${key==='logs'?'ops-chart':'ops-stats'}"></div>
        <div class="ops-columns">
          <section class="ops-master" aria-label="资源列表">
            <header class="ops-tools">
              <label class="ops-search">${icon('i-search')}<input type="search" id="ops-query" autocomplete="off"
                placeholder="${key==='logs'?'搜索服务、消息或追踪 ID':'搜索名称、编号或关键词'}" aria-label="筛选列表"></label>
              <div id="ops-filters" class="ops-choices"></div>
            </header>
            <div id="ops-list"></div>
            <footer><span id="ops-count" role="status"></span><button class="link-btn" type="button" data-op="reset">清除筛选</button></footer>
          </section>
          <section id="ops-inspector" aria-label="详情"></section>
        </div>`;
      id('ops-query').value = current.text;
      render();
    }
    function matches(row,terms) {
      if (!terms.length) return true;
      const text = Object.values(row).filter(v=>typeof v==='string').map(v=>v+' '+tr(v)).join(' ').toLowerCase();
      return terms.every(t=>text.includes(t));
    }

    function render(resetScroll = true) {
      const terms = current.text.toLowerCase().trim().split(/\s+/).filter(Boolean);
      const all = scope.data[key];
      const rows = all.filter(r => (key!=='logs'||r.minute<current.range) && matches(r,terms));
      const filtered = rows.filter(r=> !current.filter || r.status === current.filter);
      visible = filtered.filter(r=>current.bucket===null || Math.floor(r.minute/(current.range/30))===current.bucket);
      id('ops-summary').innerHTML = key==='logs' ? histogram(filtered,current) : stats(key,all);
      id('ops-filters').innerHTML = ['',...modules[key][3]].map(f =>
        `<button type="button" data-filter="${f}" aria-pressed="${current.filter===f}"><span>${f||'全部'}</span><small>${f?count(rows,f):rows.length}</small></button>`).join('');
      selected = visible.find(r=>r.id===current.selected) || visible[0];
      const list = id('ops-list');
      list.innerHTML = visible.map(r =>
        `<button type="button" class="ops-row" data-record="${r.id}" aria-pressed="${r===selected}"
          tabindex="${r===selected?'0':'-1'}">${line(key,r)}${icon('i-chevron-right')}</button>`).join('') ||
          `<div class="ops-empty">${icon('i-search')}<b>没有匹配的记录</b>${button('reset','清除筛选')}</div>`;
      if (resetScroll) list.scrollTop = 0;
      id('ops-count').innerHTML = `<span>${modules[key][1]}</span> · ${visible.length} / ${all.length}`;
      view.querySelector('.ops-master footer button').hidden = !visible.length || !(current.text||current.filter||current.bucket!==null);
      view.querySelector('[data-op="export"]').disabled = !visible.length;
      current.selected = selected?.id || '';
      const active = list.querySelector('[aria-pressed="true"]');
      if (active && (active.offsetTop < list.scrollTop || active.offsetTop + active.clientHeight > list.scrollTop + list.clientHeight)) list.scrollTop = active.offsetTop;
      inspect();
    }

    function inspect() {
      id('ops-inspector').innerHTML = selected ? inspection(key,selected,scope) :
        `<div class="ops-empty">${icon(modules[key][0])}<span>暂无详情</span></div>`;
    }
    function select(target, jump) {
      const previous = id('ops-list').querySelector('[aria-pressed=true]');
      previous.tabIndex = -1;
      previous.setAttribute('aria-pressed','false');
      target.tabIndex = 0;
      target.setAttribute('aria-pressed','true');
      current.selected = target.dataset.record;
      selected = visible.find(r=>r.id===current.selected);
      inspect();
      if (jump && getComputedStyle(view.querySelector('[data-op="back"]')).display !== 'none') {
        view.classList.add('show-record');
        view.parentNode.scrollTop = 0;
        id('ops-inspector').querySelector('h2').focus({preventScroll:true});
      }
    }
    function reset() {
      current.text = current.filter = '';
      current.bucket = null;
      id('ops-query').value = '';
    }
    function back() {
      view.classList.remove('show-record');
      id('ops-list').querySelector('[aria-pressed=true]')?.focus();
    }
    function jumpTo(destination, recordId) {
      navigate(destination);
      reset();
      current.selected = recordId;
      render();
      const target = id('ops-list').querySelector('[aria-pressed=true]');
      if (target) { target.focus(); select(target,true); }
    }
    function record(row, event, note = '') {
      const time = now();
      row.history.unshift(entry(time,event,note));
      scope.data.audit.unshift({id:'audit-'+(scope.data.audit.length+1),name:event,actor:'林砚',time,
        status:'人工操作',target:key==='tickets'?row.id:row.name,source:key,recordId:row.id,history:[]});
      current.selected = row.id;
      if ((current.filter && current.filter !== row.status) || (current.text && !matches(row,current.text.toLowerCase().trim().split(/\s+/)))) reset();
      render(false);
      syncBadges();
      notify(event,'ok');
      const focus = view.classList.contains('show-record') ? id('ops-inspector').querySelector('h2') :
        id('ops-list').querySelector('[aria-pressed=true]');
      focus?.focus({preventScroll:true});
      if (!view.classList.contains('show-record')) focus?.scrollIntoView({block:'nearest'});
    }

    const input = (label, name, value, length=64, type='text', bounds='') =>
      `<div class="form-field"><label for="ops-${name}">${label}</label><input id="ops-${name}" name="${name}"
        class="form-input" type="${type}" value="${esc(value)}" maxlength="${length}" ${bounds} required></div>`;
    const field = (label, name, values, initial) =>
      `<div class="form-field"><label for="ops-${name}">${label}</label><select class="form-input" id="ops-${name}" name="${name}">
      ${values.map(v=>`<option value="${v}" ${v===initial?'selected':''}>${v}</option>`).join('')}</select></div>`;
    const noteField = (label,value='',required=true) =>
      `<div class="form-field"><label for="ops-note">${label}</label><textarea class="form-input" name="note" id="ops-note"
        maxlength="${Math.max(500,value.length+100)}" ${required?'required':''}>${esc(value)}</textarea></div>`;
    function edit(title, fields, submit, save, context='', kind=key) {
      openDrawer(scope.region+' / '+scope.env, title,
        `<form class="ops-form" id="ops-form" autocomplete="off">
          ${context?`<div class="ops-context">${icon(modules[kind][0])}<strong>${esc(context)}</strong></div>`:''}
          ${fields}<p class="ops-error" role="alert"></p></form>`,
        `<button class="btn" id="ops-cancel" type="button">取消</button><button type="submit" class="btn primary" form="ops-form">${submit}</button>`);
      id('ops-cancel').onclick = closeDrawer;
      const form = id('ops-form');
      form.querySelector('input, textarea, select')?.focus();
      form.onsubmit = event => {
        event.preventDefault();
        const data = {};
        for (const el of form.elements) {
          data[el.name] = el.value.trim();
          if (el.required && !data[el.name]) {
            form.querySelector('p').textContent = '请填写必填项';
            el.focus();
            return;
          }
        }
        if (data.name && kind!=='tickets' && scope.data[kind].some(r=>r.name.toLowerCase()===data.name.toLowerCase())) {
          form.querySelector('p').textContent = '名称已存在';
          id('ops-name').focus();
          return;
        }
        if (data.snapshot && selected.snapshots.some(s=>s.label===data.snapshot)) {
          form.querySelector('p').textContent = '名称已存在';
          id('ops-snapshot').focus();
          return;
        }
        closeDrawer();
        save(data);
      };
    }
    function ticketForm(source, save) {
      edit('新建工单', input('工单标题','name',source?.name||'',90) +
        field('优先级','priority',['高','中','低'],source?.priority||'中') +
        noteField('申请说明',source?.note), '提交申请', data => {
          save({name:data.name,id:'TK-'+(4087+scope.data.tickets.length),actor:'林砚',time:now(),
            description:data.note,priority:data.priority,status:'待审批',incident:source?.incident, sample:source?.sample});
        },source?.incident,'tickets');
    }

    function create(source) {
      const rows = scope.data[key];
      const num = rows.length+1;
      const insert = (row,event) => {
        row.history = [];
        row.id ||= key + '-' + num;
        rows.unshift(row);
        reset();
        record(row,event);
        select(id('ops-list').querySelector('[aria-pressed=true]'), true);
      };
      if (key==='storage') {
        edit('新建存储卷',input('卷名称','name','vol-data-'+digits(num))+
          field('存储类型','type',['NVMe-SSD','Parallel-FS','HDD-Archive'])+
          input('容量 (TB)','size',8,4,'number','min="1" max="1024"'), '创建',
          data=>insert(volume(data.name,data.type,+data.size,0,0,'—'),'已创建存储卷'));
      } else if (key==='scheduler') {
        edit(source?'复制作业':'新建作业',input('作业名称','name',source?source.name+'-copy':'job-batch-'+digits(num))+
          field('调度池','pool',['C7','GN8','D7'],source?.pool)+
          field('资源数量','units',[1,2,4,8,16,32,64],source?parseInt(source.request):8),
          '加入队列', data => insert({name:data.name,pool:data.pool,request:data.units+(data.pool==='GN8'?' × H800':' vCPU'),
            progress:0,status:'排队中'},'已加入队列'));
      } else if (key==='tickets') {
        ticketForm(source, row => insert(row, '提交申请'));
      }
    }

    function act(action) {
      const r = selected;
      switch (action) {
        case 'back': back(); break;
        case 'export':
          download(`${key}-${scope.region}-${scope.env}.json`,
            JSON.stringify({region:scope.region,environment:scope.env,records:visible},null,2),'application/json');
          break;
        case 'create': create(); break;
        case 'reset': reset(); render(); id('ops-query').focus(); break;
        case 'clone': create(r); break;
        case 'replay': replay(r.incident,r.sample); break;
        case 'origin':
          if (r.source==='replay') replay(r.recordId);
          else jumpTo(r.source,r.recordId);
          break;
        case 'copy':
          PanCloudStudio.copyText(key==='images'?imageRef(r):asJSON(r,scope),()=>notify('已复制到剪贴板','ok'));
          break;
        case 'quota': navigate('tickets'); create({name:tr('申请配额'),note:tr('GPU 卡配额')+' · 58 / 64'}); break;
        case 'ticket': {
          const related = {name:r.name,note:key==='logs' ? [r.id,r.time,r.status,r.summary].join(' · ') :
              [r.vip,r.type,'P99 '+r.latency+' ms'].join(' · ')};
          navigate('tickets');
          create(related);
          break;
        }
        case 'expand':
          edit('扩容',details([['当前容量',r.capacity+' TB'],['已用容量',r.used+' TB']])+
            input('增加容量 (TB)','size',8,4,'number','min="1" max="1024"'),'确认扩容', data=>{
              r.capacity+=Number(data.size);
              r.status=r.used/r.capacity>=.85?'水位偏高':'正常';
              record(r,'扩容完成','+'+data.size+' TB');
            },r.name);
          break;
        case 'snapshot':
          edit('创建快照',input('快照名称','snapshot','snap-'+r.name+'-'+(r.snapshots.length+1))+
            field('保留时间','retention',['7 d','14 d','30 d','90 d']),'创建快照',data=>{
              r.snapshots.unshift(entry(now(),data.snapshot,data.retention));
              record(r,'已创建快照',data.snapshot);
            },r.name);
          break;
        case 'check': record(r,'健康检查完成',r.ready+' / 4 · P99 '+r.latency+' ms'); break;
        case 'scan': record(r,'镜像扫描完成',r.risk+' MEDIUM · 3 LOW'); break;
        case 'toggle':
          r.status = r.status==='已启用'?'已停用':'已启用';
          record(r,r.status);
          break;
        case 'test':
          r.tested = true;
          record(r,'模拟执行通过','4 / 4 · '+r.elapsed+' s');
          break;
        case 'run':
          r.status = r.status==='运行中'?'已暂停':'运行中';
          if (!r.progress) r.progress=1;
          record(r,r.status);
          break;
        case 'comment': case 'approve': case 'reject': case 'finish': case 'reopen': {
          const [label,status,event] = {
            comment:['添加备注',r.status,'已添加备注'],approve:['通过审批','处理中','已通过'],
            reject:['驳回','已结单','已驳回'],finish:['关闭工单','已结单','已结单'],reopen:['重新打开','处理中','已重新打开']
          }[action];
          edit(label,noteField(action==='reject'?'驳回原因':action==='approve'?'审批意见':'处理说明',
            action==='approve'?tr('同意'):'',action!=='reopen'),label,data=>{
              r.status=status;
              record(r,event,'林砚'+(data.note?' · '+data.note:''));
            },r.id+' · '+r.name);
          break;
        }
      }
    }
    view.addEventListener('click', e => {
      const target = e.target.closest('button');
      if (!target) return;
      const data = target.dataset;
      if (data.op) return act(data.op);
      if (data.record) return select(target,true);
      if ('filter' in data) { current.filter=data.filter; current.bucket=null; }
      if ('bucket' in data) current.bucket=current.bucket===+data.bucket?null:+data.bucket;
      if (data.rangeMin) { current.range=Number(data.rangeMin); current.bucket=null; }
      render();
      const attr = data.rangeMin ? 'range-min' : 'bucket' in data ? 'bucket' : 'filter';
      view.querySelector(`[data-${attr}="${target.getAttribute('data-'+attr)}"]`)?.focus({preventScroll:true});
    });
    view.addEventListener('input', e => {
      if (e.target.id!=='ops-query') return;
      current.text=e.target.value;
      current.bucket=null;
      render();
    });
    view.addEventListener('keydown', e => {
      if (e.isComposing) return;
      if (e.key==='Escape' && view.classList.contains('show-record')) {
        e.preventDefault();
        back();
      }
      if (e.target.matches('[data-bucket]')) {
        const bars = Array.from(view.querySelectorAll('[data-bucket]:enabled'));
        const currentIndex = bars.indexOf(e.target);
        const next = {ArrowRight:currentIndex+1,ArrowLeft:currentIndex-1,Home:0,End:bars.length-1}[e.key];
        if (next===undefined) return;
        e.preventDefault();
        const bar = bars[Math.max(0,Math.min(next,bars.length-1))];
        e.target.tabIndex = -1;
        bar.tabIndex = 0;
        bar.focus();
        return;
      }
      if (!e.target.matches('[data-record]')) return;
      const rows = Array.from(id('ops-list').children);
      const i = rows.indexOf(e.target);
      const j = {ArrowDown:i+1,ArrowUp:i-1,Home:0,End:rows.length-1}[e.key];
      if (j===undefined) return;
      e.preventDefault();
      const target=rows[Math.max(0,Math.min(j,rows.length-1))];
      select(target,false);
      target.focus();
    });
    return {
      open, modules,
      incidentTicket(id) {
        return workspace().data.tickets.find(row => row.incident === id);
      },
      openTicket(id) { jumpTo('tickets',id); },
      draftIncident(source) {
        ticketForm(source, row => {
          row.history = [];
          scope.data.tickets.unshift(row);
          navigate('tickets');
          reset();
          record(row,'提交申请');
          select(id('ops-list').querySelector('[aria-pressed=true]'), true);
        });
      },
      logIncident(name, id) {
        const events = workspace().data.audit;
        events.unshift({id:'audit-'+(events.length+1), time:now(), actor:'林砚', name, target:id,
          source:'replay',recordId:id,status:'人工操作',history:[]});
      },
      logAccount(name, target, actor) {
        const events = workspace().data.audit;
        events.unshift({id:'audit-'+(events.length+1), time:now(), actor, name, target, status:'人工操作', history:[]});
      },
      sync(viewId) {
        if (scope!==workspace()) {
          syncBadges();
          if (Object.hasOwn(modules,viewId)) open(viewId);
          else scope = workspace();
        }
      }
    };
  };
})();
