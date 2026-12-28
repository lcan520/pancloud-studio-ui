---
title: 企业级飞书双 Agent 智能助理实践：基于 OpenClaw 打造「马小安 & 马小策」证据链与审批门禁体系
date: 2026-12-28
category: AI 工程实践
series: GPU 集群与 AI 基础设施实战
tags: [AI Agent, OpenClaw, 飞书 Bot, Prompt Engineering, 审批门禁]
summary: 完整复盘从 0 到 1 建设「马小安 & 马小策」企业级飞书双 Agent 助理体系的工程实践：多 Agent 隔离架构、证据驱动三级结论排障法、16 仓跨端 gate 工具链、R0–R4 风险审批门禁、多模型主备降级与运行日志排障实录。
---

> 大多数团队做内部 AI 机器人，第一步都很惊艳——接上大模型、拉进飞书群、随便聊两句；但两周后就沦为「没人敢在生产里真用」的玩具：**排查 BUG 满嘴跑火车、跨群记忆互相串台、写操作没人敢放权、模型超时一断连就彻底失联**。
>
> 本文完整复盘我基于 **OpenClaw** 从 0 到 1 落地的企业级双 Agent 智能助理体系——**「马小安」与「马小策」**，拆解我们如何把「聊天机器人」真正做成**证据驱动、可审计、可审批、可持续自治运行**的研发协作系统。
>
> **🎬 马小策实机演示视频**：[点击观看完整演示（https://aishimmer.cloud/agent/）](https://aishimmer.cloud/agent/)

---

## 一、为什么不做一个「全能大 Agent」，而要拆成「马小安 & 马小策」？

在真实研发团队中，高频协作天然分化为两种截然不同的工作模式：
- **分析与办公协同流**：需要稳重、严谨、善于归纳沉淀——线上出了 BUG 必须先收证据再说话，开完会要输出结构化纪要、周报与复盘文档。
- **需求探索与工具执行流**：需要机灵、主动、爱刨根问底——需求评审时敢于连环追问把模糊口径逼清楚，日常要频繁跑数仓只读查询、跨 16 个代码仓找证据、汇总每日 CR、驱动卡片与看板同步。

如果把这两种人格、几十个工具、以及两套记忆全塞进同一个 Prompt，上下文会迅速膨胀、角色漂移、工具误触发率飙升。因此我们采用 **OpenClaw 双 Agent 隔离架构**：两个 Agent 拥有**独立飞书机器人账号、独立工作区、独立长期记忆、独立路由与权限边界**，各司其职又形成互补。

### 双 Agent 核心架构与运行全景对比

| 维度 | 马小安（`programmer-assistant`） | 马小策（`ma-xiaoce`） |
| --- | --- | --- |
| **核心定位** | 程序员助理 · 证据驱动排障 + 飞书办公 + 团队协同 | 执行型需求侦探 · 需求澄清 + `gate` 工具链 + 风险门禁 |
| **人格基调** | 温婉、俏皮、暖心、靠谱 | 古灵精怪、活泼、爱较真、挖细节、发散后收敛 |
| **飞书接入** | 独立机器人 + WebSocket 长连接（群聊 `@` / 私聊配对 / 话题隔离 / 流式回复） | 独立机器人 + WebSocket 长连接（群聊 `@` / 私聊配对 / 话题隔离 / 流式回复） |
| **模型策略** | 主模型 `DeepSeek V4.1 Flash` + `GLM-5.3` / `Qwen3.8-27B` 主备降级（高思考强度） | 主模型 `DeepSeek V4.1 Flash` + `GLM-5.3` / `deepseek-v4-flash-0731` / `Qwen3.8-27B` 降级 |
| **自动化任务** | 工作日 `09:00` 待办巡检、每日 `09:00` 转人工链路巡检 | 每 `60` 分钟心跳巡检、`09:30` 需求摘要、`18:30` 每日 CR dry-run |
| **累计规模** | **336 个会话 · 122 天工作记忆（131 篇日志）** | **31 个会话 · 23 天工作记忆（24 篇日志）** |
| **能力现状** | BUG 证据链 + 飞书文档/多维表格/日程/任务/周报全通 | `gate` **13 项能力中 11 项已验证可用**（部署与自动拨测降级治理中） |

---

## 二、多 Agent 工程化隔离配置与飞书长连接路由

基于 OpenClaw 运行时，我们将两个 Agent 的 Workspace、Memory、Model Fallback 与 Cron 任务彻底解耦，**严禁马小策跨区读取马小安的记忆上下文**，彻底杜绝「两个机器人在群里互相串话、串业务上下文」的问题：

```yaml
# openclaw-agents.yml（脱敏后的多 Agent 隔离与主备降级配置示例）
agents:
  - id: programmer-assistant
    displayName: 马小安
    workspace: /data/openclaw/workspaces/xiaoan
    memory:
      isolation: strict-self          # 独立长期记忆，支持语义检索与 Self-Improving
      dailyLogDir: memory/daily
    channel:
      type: feishu-ws                 # 飞书 WebSocket 长连接，无需暴露公网回调端口
      botAccount: programmer
      groupTrigger: mention_only      # 群聊 @ 触发，支持话题级会话隔离与流式卡片回复
      dmPolicy: pairing
    model:
      primary: deepseek-v4.1-flash
      thinkingEffort: high
      fallbacks: [glm-5.3, qwen3.8-27b]

  - id: ma-xiaoce
    displayName: 马小策
    workspace: /data/openclaw/workspaces/xiaoce
    memory:
      isolation: strict-self          # 强制跨 Agent 记忆隔离，严禁读取其他 Agent 工作区
      proactivity: true
    channel:
      type: feishu-ws
      botAccount: xiaoce
      groupTrigger: mention_only
    model:
      primary: deepseek-v4.1-flash
      thinkingEffort: high
      fallbacks: [glm-5.3, deepseek-v4-flash-0731, qwen3.8-27b]
    heartbeat:
      intervalMinutes: 60             # 每小时静默巡检，仅有待推进事项才主动触发提醒
```

---

## 三、马小安：用「强制证据链 + 三级结论」终结 AI 排障臆测

在研发排障中，大模型最危险的能力就是「一本正经地编造根因」。为了让马小安真正能帮一线研发省时间而不是添乱，我们在系统契约中为其立下了**五步证据链硬约束**：

1. **前置要素澄清**：信息不全时先追问清楚环境、租户、时间窗与核心检索键（`callId`、`sessionId`、接口路径），绝不盲猜。
2. **先查长期记忆**：检索已沉淀的 122 天历史排障案例库（涵盖呼叫中心路由、通信协议、部署与历史同类缺陷）。
3. **四维证据取证**：必须同时集齐「日志原文片段 → 代码精准定位（`文件:行号:方法`）→ 真实配置值 → 上下游调用链串联」。
4. **结论强制分级**：每条判断必须贴上明确置信度标签，**无日志/代码佐证严禁写成已确认结论**：
   - `✅ 已确认`：有直接日志原文与源码行号闭环证明；
   - `🟡 假设`：符合调用链逻辑，但缺少关键一跳日志或现场配置核实；
   - `⚠️ 证据不足`：明确列出缺失的排查要素与下一步建议执行的命令。
5. **飞书办公闭环**：排查结束后一键把根因、影响面、整改动作与责任人沉淀为飞书云文档复盘、多维表格 BUG 台账、团队日程与迭代任务。

### 马小安真实排障输出结构示例（脱敏）

```log
[马小安 · 证据链排障报告] 会话主题：外呼坐席转人工偶发超时 (callId=C202612248810)
--------------------------------------------------------------------------------
1. 原始日志证据 (gateway-route-02 · 10:14:22.408)
   WARN  FetchSessionHandler - Error sending fetch request to node 2: TimeoutException: The request timed out.
   WARN  TransferRouter - callId=C202612248810 wait agent ack timeout after 5000ms

2. 代码与配置定位
   - 路由等待超时：routing-core/TransferService.java:184#awaitAgentAck() -> timeoutMs = 5000 (config: route.ack.timeout=5000)
   - 消费客户端空闲超时：kafka-consumer.yml:14 -> connections.max.idle.ms 未配置（默认 540000ms）

3. 分级结论
   [✅ 已确认] 本次转人工 5s 超时直接由消费链路在 10:14:22 触发 5 秒拉取中断导致。
   [🟡 假设]   空闲连接超过云网关 NAT 阈值被静默回收，需抓包确认 TCP 无 ACK 重传。
   [⚠️ 证据不足] 尚未获取到 10:14:20-10:14:25 期间宿主机 netstat/tcpdump 指标。

4. 下一步建议
   - 立即将 connections.max.idle.ms 下调至 150000ms 并补充告警复盘文档（已为您起草飞书文档草稿）。
```

---

## 四、马小策：16 仓 `gate` 工具链与 R0–R4 风险分级审批门禁

如果说马小安是「严谨可靠的资深搭档」，那么**马小策**就是团队里「眼尖手快、但严格守规矩的执行型侦探」：

### 1. 需求侦探与「发散 → 收敛」对话协议
- **先接话再追问**：面对模糊需求，不甩长篇大论反问，而是**一次最多追问 3 个关键问题**，并按阻塞程度从高到低排序，迅速暴露需求歧义、边界矛盾与遗漏项。
- **有结论的发散**：每次给出 2–3 个可行技术方向并明确标注 **1 个首选推荐**，最后收敛到可执行的下一步动作。

### 2. 执行型 `gate` 统一工具链（13 项能力中 11 项稳定落地）
围绕通信路由与研发日常，我们将零散脚本收口进统一 `gate` CLI 工具链供马小策编排调用：
- **跨端代码证据检索**：直连本地 **16 个代码仓（前端 5 / 后端 6 / 中台 5）**，跨仓追踪接口定义、消息字段与调用链。
- **只读数据与运维洞察**：`gate dw` 数仓只读 SQL 查询、线上日志检索、自动生成 Mermaid/架构图、历史 QA 问答回溯。
- **研发协同自动化**：每日 `18:30` 运行 `p2-daily-cr` 汇总团队代码评审摘要，工作日 `09:30` 运行 `p2-meego-digest` 推送需求看板摘要，并通过原生飞书交互卡片清晰排版渲染。

### 3. 企业级安全底线：R0–R4 风险分级与审批留痕门禁
把工具执行权交给 AI Agent，最核心的问题不是「能不能跑」，而是**「如何保证它绝对不会闯祸」**。我们在工具调用层植入了硬性 **R0–R4 风险分级门禁**：

| 风险等级 | 典型操作范围 | 执行与审批策略 |
| --- | --- | --- |
| **R0（纯只读）** | 16 仓代码检索、`gate dw` 只读查询、日志检索、架构图与卡片渲染 | 自动放行，记录审计摘要 |
| **R1（低风险草稿）** | 生成飞书文档草稿、CR 摘要 dry-run、群内非破坏性提醒 | 自动执行并附带撤销/修订入口 |
| **R2（受控协同写入）** | 更新看板字段、创建团队任务、写入共享多维表格 | 需前置参数校验 + 用户二次确认卡片 |
| **R3（环境变更）** | 测试/预发环境触发构建、变更非核心路由配置 | 强制走飞书审批流，消费→完成→审计全留痕 |
| **R4（高危禁区）** | **修改受保护分支、SSH 登录生产、直推主干、修改门禁策略本身** | **硬编码拦截，永不自动执行！** |

```log
# gate 门禁全链路审计日志（审批 -> 消费 -> 拦截/完成 -> 归档）
18:30:02.114 INFO  GateAudit - [R1:ALLOW]   agent=ma-xiaoce tool=p2-daily-cr mode=dry-run repos=16 status=SUCCESS
18:42:19.503 WARN  GateAudit - [R2:PENDING] agent=ma-xiaoce tool=meego-sync action=update_status ticket=REQ-4812 awaiting=feishu_approval
18:43:05.819 INFO  GateAudit - [R2:CONSUMED] approvalId=APR-9021 approver=ou_xxx status=COMPLETED auditHash=8f2a9c...
19:11:40.002 ERROR GateAudit - [R4:DENIED]  agent=ma-xiaoce cmd="git push origin main --force" reason=R4_HARD_POLICY_NEVER_AUTO_EXECUTE
```

---

## 五、持续自治运行排障实录：模型超时、网关重启与定时任务漏跑排查

在真实持续运行（336+ 会话、每小时心跳巡检 + 每日多条定时任务）过程中，最容易被忽略的工程痛点不是 Prompt 写得好不好，而是**长时运行的稳定性**：模型接口偶发超时、飞书 WebSocket 网关闪断重启、以及定时任务静默漏跑。

### 1. 线上典型故障日志
```log
# 1. 主模型超时自动触发多模型 Fallback 降级
09:00:08.412 WARN  ModelRouter - agent=programmer-assistant primary=deepseek-v4.1-flash timeout after 30000ms (attempt=1)
09:00:08.415 INFO  ModelRouter - switching to fallback model=glm-5.3 (thinkingEffort=high)
09:00:12.904 INFO  ModelRouter - fallback=glm-5.3 succeeded in 4489ms, streaming reply to feishu chat=oc_xxx

# 2. 飞书 WebSocket 网关重启导致定时任务触发丢失告警
09:30:00.011 ERROR CronRunner - job=p2-meego-digest failed: FeishuWsNotConnectedException (gateway reconnecting...)
09:30:00.015 WARN  CronRunner - no retry policy configured for job=p2-meego-digest, digest skipped!
```

### 2. 四步排查与加固清单
1. **核查网关连接状态与断连重连日志**：检查 OpenClaw 飞书 WebSocket 长连接心跳记录，确认重启后自动重连耗时及期间积压事件是否被丢弃。
2. **核查模型路由降级链**：检查主模型 `DeepSeek V4.1 Flash` 超时阈值与熔断窗口，确保主模型抖动时毫秒级切换至 `GLM-5.3` / `Qwen3.8-27B`，避免整条定时任务直接挂死。
3. **为 Cron 定时任务补齐「指数退避重试 + 死信私聊告警」**：定时巡检与 CR 摘要失败后自动按 `30s → 2m → 5m` 重试 3 次，仍失败则立即给维护者发飞书降级告警卡片，杜绝「静默漏跑一整天没人知道」。
4. **治理降级能力（部署 / 自动拨测）**：对尚未完全收口的外部部署与链路拨测能力明确标注 `DEGRADED` 状态并收紧至 R3/R4 人工审批，待链路幂等性与回滚校验齐备后再逐项升级放行。

---

## 六、Self-Improving 与 Proactivity：让 Agent 越用越懂团队

真正拉开企业级 Agent 差距的，是它能否**跨会话持续变聪明**：
- **长期记忆分层沉淀**：每日对话与排障结论自动归档至独立每日笔记（马小安已沉淀 122 天 / 131 篇，马小策已沉淀 23 天 / 24 篇），核心经验提炼进领域长期记忆库。
- **Self-Improving 纠偏闭环**：每次研发在群里纠正了 Agent 的口径、术语或判断路径，Agent 会将纠偏结果沉淀为后续检索规则，避免「同一个坑下周再踩一遍」。
- **Proactivity 克制主动性**：马小策每 60 分钟静默心跳巡检待办、阻塞单与未闭环回访——**没有待推进事项绝不刷屏打扰，有真实卡点才精准提醒**。

### 写在最后
回看这套「马小安 & 马小策」体系的演进，我们最大的收获是把 **软件工程的确定性** 装进了 **大模型的概率性** 里：用双 Agent 隔离解耦职责，用证据链三级结论约束幻觉，用 R0–R4 门禁守住生产安全底线，用多模型降级与长期记忆撑起 7×24 小时持续运转。

**🎬 观看马小策实机演示视频**：[https://aishimmer.cloud/agent/](https://aishimmer.cloud/agent/)
