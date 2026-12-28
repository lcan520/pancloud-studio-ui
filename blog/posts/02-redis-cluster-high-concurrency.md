---
title: Redis 集群高并发实战避坑指南：HashTag、Lua 原子删读、Set 计数与大批量分片
date: 2026-12-27
category: 架构与分布式
series: 生产踩坑与高并发排障录
tags: [Redis, Redis Cluster, Lua, Redisson, 高并发]
summary: 系统拆解 Redis Cluster 生产排障的 6 大核心实战，附真实 CROSSSLOT、MONITOR 脏回填取证、Netty 堆外 OOM 报错堆栈、分步排查命令与可直接复用的 Lua/Java 代码。
---

> Redis 单线程执行模型让它快得惊人，但也正因「极快 + 分布式分片 + 非原子多步调用」，稍微忽略一个边界条件，就会在高并发下暴露出 `CROSSSLOT` 报错、计数漂移、旧数据回填，甚至把客户端打到 OOM。本文完整还原 6 个真实生产场景的**关键报错日志、排障步骤与标准代码**。

---

## 一、切换 Redis Cluster 后 `RENAME` 报错：用 `{HashTag}` 锚定同槽位

### 1. 线上现象与关键日志
单机哨兵架构升级为 Redis Cluster 的当天，配置热切换任务执行 `RENAME` 时直接抛出致命异常，导致新配置全部切流失败：

```log
# Lettuce / Redisson 客户端报错日志
org.springframework.data.redis.RedisSystemException: Error in execution;
  nested exception is io.lettuce.core.RedisCommandExecutionException:
  CROSSSLOT Keys in request don't hash to the same slot
    at io.lettuce.core.internal.ExceptionFactory.createExecutionException(ExceptionFactory.java:147)
    at com.example.cache.ConfigRefreshJob.atomicSwap(ConfigRefreshJob.java:92)
```

### 2. 排查步骤
1. **现场计算新旧 Key 的哈希槽位**，一眼确认是否跨槽：
   ```bash
   redis-cli -c -h 10.0.1.11 -p 6379 CLUSTER KEYSLOT "routing:cfg:staging"
   # (integer) 4192
   redis-cli -c -h 10.0.1.11 -p 6379 CLUSTER KEYSLOT "routing:cfg:active"
   # (integer) 11847   <-- 与 4192 不在同一个 Slot！
   ```
2. **核查同一批业务中所有多 Key 命令**：除 `RENAME` 外，同步排查代码里的 `MGET`、`MSET`、`SUNION` 及传入多 Key 的 Lua 脚本。
3. **验证改造后的同槽路由与均衡度**：
   ```bash
   redis-cli -c -h 10.0.1.11 -p 6379 CLUSTER KEYSLOT "routing:{cfg_v1}:staging"
   # (integer) 7621
   redis-cli -c -h 10.0.1.11 -p 6379 CLUSTER KEYSLOT "routing:{cfg_v1}:active"
   # (integer) 7621    <-- 同属 Slot 7621，RENAME 毫秒级原子成功！
   ```

> **防倾斜红线**：`{HashTag}` 粒度切忌过粗（绝不能把全站数据都标成 `{all}`），否则会把内存和 QPS 全压在单个主分片上；改造后可用 `redis-cli --cluster info 10.0.1.11:6379` 观察各主节点 Key 分布是否均衡。

---

## 二、多业务 `get / set` 乱序与「删缓存后又被旧写回填」的时序治理

### 1. 线上现象与关键日志
运营在后台明明修改了路由开关并触发了缓存清理，但 30 秒后依然有部分用户命中旧规则。开启业务日志追踪并在低峰抽样执行 `redis-cli MONITOR` 抓到了精确到毫秒的「删后回填」铁证：

```log
# 脱敏后的 Redis MONITOR 现场抓取日志（同一 Key 在 18ms 内发生删后回填）
1797932104.112018 [0 10.0.2.15:52190] "GET" "route:rule:8801"         # 请求A未命中，转去查DB读到旧值v1
1797932104.119402 [0 10.0.2.18:49811] "DEL" "route:rule:8801"         # 请求B更新DB为v2并成功删除缓存
1797932104.130845 [0 10.0.2.15:52190] "SET" "route:rule:8801" "v1" "EX" "3600"  # 请求A把旧值v1重新写回！
```

同样地，当多个异步业务并发对同一状态键调用 `set` 和 `get` 时，网络延迟抖动会让先发的旧 `set` 晚于新 `set` 到达 Redis，造成状态回退。

### 2. 排查步骤
1. **核对应用日志时序**：将写操作（`DEL/SET`）与读回源（`loadFromDB + SET`）日志统一带上 `traceId`、DB 数据的 `version/updateTime` 与毫秒时间戳，按 Key 聚合排序即可暴露乱序。
2. **线上短时抓取命令流**：生产高并发严禁长时间跑 `MONITOR`（会拖慢 Redis），可在单分片低峰期限时 2 秒采样过滤目标 Key：`timeout 2 redis-cli -h <shard> MONITOR | grep "route:rule:8801"`，或直接在客户端埋点记录每次 `SET/DEL` 的来源方法。

### 3. 生产级修复：单调版本号 + Lua CAS 条件覆盖
只允许「更新的版本号」覆盖「旧版本」，旧读回填和乱序旧写会自动被 Lua 拦截丢弃：

```lua
-- KEYS[1]: cacheKey, ARGV[1]: newVersion(如DB递增版本/毫秒戳), ARGV[2]: payload, ARGV[3]: ttlSec
local curVer = redis.call('HGET', KEYS[1], 'ver')
if (not curVer) or (tonumber(ARGV[1]) > tonumber(curVer)) then
  redis.call('HSET', KEYS[1], 'ver', ARGV[1], 'data', ARGV[2])
  redis.call('EXPIRE', KEYS[1], tonumber(ARGV[3]))
  return 1
end
return 0
```

同时，对删除动作可写入一个短 TTL（如 5s）的「高版本号墓碑标记」，阻断删除瞬间在途旧请求的回填；对强状态机流转的 `get/set` 统一按 `bizKey` 路由到单线程队列串行执行。

---

## 三、基于 Key 存在性做计数加减：用 Lua 脚本实现原子「取值并删除」

### 1. 线上现象与关键日志
某通话计费/配额模块逻辑是：根据临时状态 Key 是否存在来决定是否将并发计数器减 1 并移除该 Key。高峰期回调并发到达时，日志清晰暴露了「两线程同时读到 Key 存在 → 重复扣减」：

```log
# 并发回调日志：两个线程间隔 1ms 同时命中同一个临时状态 Key
14:22:08.311 [worker-12] INFO  QuotaService - key=pending:call:99102 exists, val=1 -> decr counter (now=0)
14:22:08.312 [worker-19] INFO  QuotaService - key=pending:call:99102 exists, val=1 -> decr counter (now=-1)  <-- 计数穿底！
14:22:08.313 [worker-12] INFO  QuotaService - del key=pending:call:99102 ret=1
14:22:08.314 [worker-19] INFO  QuotaService - del key=pending:call:99102 ret=0
```

### 2. 排查与修复方案
根因是 `GET` 与 `DEL` 分成两次网络 RTT 执行，中间窗口毫无原子保护。将「读取 + 删除」封装进单条原子 Lua 脚本（存在则清除并返回原值，不存在返回 `nil`）：

```lua
-- get_and_delete.lua
-- KEYS[1]: targetKey
local val = redis.call('GET', KEYS[1])
if val then
  redis.call('DEL', KEYS[1])
  return val
end
return nil
```

```java
private static final DefaultRedisScript<String> GET_AND_DELETE = new DefaultRedisScript<>(
    "local v = redis.call('GET', KEYS[1]); if v then redis.call('DEL', KEYS[1]); return v; end; return nil;",
    String.class
);

public Optional<String> getAndDeleteAtomically(String key) {
    // 50 个并发线程同时执行，必然只有 1 个线程拿到原值，其余 49 个全部拿到 null
    return Optional.ofNullable(stringRedisTemplate.execute(GET_AND_DELETE, Collections.singletonList(key)));
}
```

> 若服务端已全面升级至 **Redis 6.2+**，单 Key 场景可直接使用原生原子命令 `GETDEL key`；若还要同步对同一 `{HashTag}` 下的计数器执行 `DECRBY`，直接并入同一 Lua 脚本即可一气呵成。

---

## 四、高并发计数优化：告别「加锁 + 数值增减」，改用 `Set` 存唯一 ID

### 1. 线上现象与关键日志
某并发限流池用「Redisson 分布式锁 + Redis `INCR/DECR`」维护当前活跃任务数，运行一周后发现实际已无任务，面板却一直显示「当前并发 17」或偶发 `-4`，同时高峰期出现大量拿锁超时：

```log
# 传统加锁计数方案的典型告警
WARN  ConcurrencyGuard - Acquire lock timeout for key=lock:pool:g1 after 500ms, rejecting task=T88210
ERROR ConcurrencyGuard - Counter drift detected: redis_count=17, db_running_tasks=0 (missing 17 decr callbacks)
```

### 2. 排查与范式转换
1. **为什么纯数字计数必然漂移**：上游回调重试一次就多 `-1`，节点重启漏发一次回调就永久残留 `+1`，且面对一个光秃秃的整数 `17`，运维根本不知道是哪 17 个任务卡住了！
2. **用 `Set` 存唯一 ID + `SCARD` 统计**：

| 维度 | 加锁 + 整型 `INCR/DECR` | `Set` 存唯一 ID + `SCARD` |
| --- | --- | --- |
| **锁开销** | 每次增减争抢分布式锁，高并发瓶颈 | **零业务锁**，`SADD/SREM` 单命令原子执行 |
| **幂等抗重放** | 重复回调直接算错数字 | `SADD/SREM` 天然去重，重复 100 次结果不变 |
| **查询复杂度** | `GET` $O(1)$ | `SCARD` 同样 **$O(1)$** |
| **线上排障** | 无法核对差了谁 | `SSCAN` 一键列出当前卡死的具体 `taskId` |

```java
// 任务入池（无需加锁，天然防重）
stringRedisTemplate.opsForSet().add("inflight:pool:" + poolId, taskId);
// 任务出池（回调重放绝不会扣成负数）
stringRedisTemplate.opsForSet().remove("inflight:pool:" + poolId, taskId);
// O(1) 实时并发数
Long activeCount = stringRedisTemplate.opsForSet().size("inflight:pool:" + poolId);
```

> **进阶兜底**：若需自动清理因进程强杀遗留的僵尸 ID，可平滑升级为 `ZSET`（Score 存到期时间戳），查询并发前或定时执行 `ZREMRANGEBYSCORE key -inf <now>` + `ZCARD key`！

---

## 五、Redisson `putAll` / `addAll` 超过 10 万条触发 OOM：大集合分片写入

### 1. 线上现象与关键日志
定时同步任务把 16 万条号码黑名单一次性传给 `rSet.addAll(hugeList)` / `rMap.putAll(hugeMap)`，运行到一半应用容器直接崩溃重启，同时 Redis 慢日志刷屏：

```log
# 1. 客户端 Netty 直接内存 / JVM 堆 OOM 堆栈
io.netty.util.internal.OutOfDirectMemoryError: failed to allocate 33554432 byte(s) of direct memory
  (used: 503316480, max: 536870912)
    at io.netty.buffer.PooledByteBufAllocator.newDirectBuffer(PooledByteBufAllocator.java:402)
    at org.redisson.client.protocol.CommandEncoder.encode(CommandEncoder.java:96)
    at org.redisson.RedissonMap.putAll(RedissonMap.java:742)

# 2. Redis 服务端 SLOWLOG GET 5 查到的主线程阻塞记录（耗时 684ms！）
1) (integer) 4021
2) (integer) 1797933012
3) (integer) 684210     <-- 单位微秒，单条大命令阻塞整个分片近 0.7 秒！
4) 1) "SADD"
   2) "blacklist:global:set"
   3) "13800000001" ... (160000 more arguments)
```

### 2. 排查步骤
1. **查看 JVM 退出日志与监控**：确认是 `OutOfDirectMemoryError`（Netty 缓冲区）或 `Java heap space`，用 `jmap -histo:live <pid> | head -n 30` 排查超大 `byte[]` / `Object[]` 分配点。
2. **核查 Redis 慢日志与大 Key**：执行 `SLOWLOG GET 10` 与 `redis-cli --bigkeys`，确认是否出现超 10 万元素的单次写入命令。

### 3. 标准分片修复代码
```java
// ✅ 1. RMap 直接使用 Redisson 内置 batchSize 重载（推荐 1000~2000 条/批）
RMap<String, RouteDTO> rMap = redissonClient.getMap("route:{v1}:map");
rMap.putAll(hugeMap, 1000);

// ✅ 2. RSet 手动按 1000 条切片写入，避免单帧巨包与 OOM
public static <T> void addAllInBatches(RSet<T> rSet, List<T> items, int batchSize) {
    if (items == null || items.isEmpty()) return;
    for (int i = 0; i < items.size(); i += batchSize) {
        rSet.addAll(items.subList(i, Math.min(i + batchSize, items.size())));
    }
}
```

读取大集合时同样严禁调用 `readAll()`，务必改用 `rSet.iterator(1000)` 游标分批扫描。

---

## 六、系统初始化加载 DB 到 Redis 缓存的五步架构设计

### 1. 线上踩坑现象与日志
发版滚动重启 6 个 Pod，每个 Pod 在 `@PostConstruct` 中同步全量加载 30 万条路由配置到 Redis，结果直接引爆连锁故障：

```log
# 1. K8s 启动探针超时反复杀 Pod（CrashLoopBackOff）
Warning  Unhealthy  kubelet  Startup probe failed: dial tcp 10.244.3.18:8080: connect: connection refused
# 2. MySQL 连接打满，线上正常业务受连带影响
ERROR HikariPool-1 - Connection is not available, request timed out after 30000ms
```

### 2. 生产级五步预热方案
1. **分布式预热锁防惊群**：启动后先用 `SET warmup:lock:{cfg} <nodeId> NX EX 300` 抢锁，仅放行 1 个实例拉库预热，其余实例直接放行启动并读取现有缓存。
2. **异步化脱钩健康检查**：超过 1 万行的预热逻辑放到独立异步线程池（或独立 Job）执行，绝不卡死 Spring 启动主线程与 K8s 探针。
3. **主键游标分页读 + 1000 条分片写**：用 `WHERE id > :lastId ORDER BY id LIMIT 2000` 读 DB，每 1000 条分片写入带 `{HashTag}` 的临时键 `cfg:{routing}:staging`。
4. **校验条数 + `RENAME` 原子切换**：写完核对 `SCARD/HLEN` 与 DB 预期量级一致后，执行 `RENAME cfg:{routing}:staging cfg:{routing}:active` 零空窗切流。
5. **增量追平兜底**：记录预热起始时间戳 `t0`，切流后再扫一次 `WHERE updated_at >= :t0` 补齐预热期间的新增修改，彻底消除窗口期数据丢失。
