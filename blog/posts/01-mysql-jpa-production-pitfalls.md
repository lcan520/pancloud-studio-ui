---
title: MySQL 与 JPA/Hibernate 高并发深水区：死锁、CPU 飙升与跨库同步陷阱复盘
date: 2026-12-28
category: 架构与分布式
series: 生产踩坑与高并发排障录
tags: [MySQL, JPA, Hibernate, 死锁, 性能优化]
summary: 完整复盘生产环境中最隐蔽的 7 类数据库与 ORM 事故，附真实脱敏报错日志、SHOW ENGINE INNODB STATUS 死锁解析、HikariCP 与 Hibernate 统计排查步骤及可落地修复代码。
---

> 线上数据库故障很少源自「某一条语法写错」，而几乎总是由**数据分布演化、主备同步机制、以及 ORM 隐式生命周期**叠加引爆。本文提炼并复现了我在实际后端工程中踩过的 7 个典型 MySQL 与 JPA/Hibernate 深水区问题，每节均补充了**脱敏关键日志、一步步排查命令与验证后的生产修复方案**。

---

## 一、主备/多活环境下的「应用层手动唯一键」为何必然失效

### 1. 线上现象与关键日志
某核心配置表早期未建数据库物理 `UNIQUE KEY`，仅靠应用代码先 `SELECT count(*) WHERE biz_code = ?` 查重再 `INSERT`。一次容灾演练触发主备双写后，恢复数据同步时从库/同步通道直接报错中断：

```log
# MySQL 主从复制 / DTS 同步错误日志（SHOW SLAVE STATUS\G）
Last_SQL_Errno: 1062
Last_SQL_Error: Coordinator stopped because there were error(s) in the worker(s).
  Could not execute Write_rows event on table biz_db.biz_routing_rule;
  Duplicate entry 'RULE-2026-0042' for key 'uk_biz_code', Error_code: 1062;
  handler error HA_ERR_FOUND_DUPP_KEY; the event's master log mysql-bin.000418, end_log_pos 9284102
Seconds_Behind_Master: NULL
```

如果备库同样没建唯一索引，同步虽然「表面没报错」，但下游业务查询单条记录时却开始大面积抛出 `IncorrectResultSizeDataAccessException: query did not return a unique result: 2`。

### 2. 排查步骤
1. **定位同步断点与冲突键值**：在备库执行 `SHOW SLAVE STATUS\G`（或查看 DTS 告警详情），确认 `Last_SQL_Errno: 1062` 及冲突的 `biz_code` 与 Binlog 位点。
2. **解析 Binlog 还原冲突双方的写入来源**：
   ```bash
   mysqlbinlog --no-defaults --base64-output=DECODE-ROWS -v \
     --start-position=9283000 --stop-position=9285000 mysql-bin.000418
   ```
3. **全表摸排存量重复脏数据**：
   ```sql
   SELECT biz_code, COUNT(*) AS dup_cnt, MIN(created_at), MAX(created_at)
   FROM biz_routing_rule
   GROUP BY biz_code
   HAVING COUNT(*) > 1;
   ```

### 3. 根因与修复方案
- **根因**：应用层 `SELECT + INSERT` 既无法抵抗单库并发（幻读窗口），更无法跨越主备隔离网络做跨库查重；当主、备环境各自写入同一键值后，恢复同步必然冲突或产生重复行。
- **修复**：
  1. 数据库层强制补齐物理 `UNIQUE KEY uk_biz_code (biz_code)`，应用层查重仅作为前置快速失败提示。
  2. 主备/双活写入必须隔离键空间（例如键前缀携带机房/环境标识，或使用带 `datacenterId` 的 Snowflake ID），并在同步任务配置冲突幂等规则（基于 `updated_at` / 单调版本号决策覆盖或告警人工介入）。

---

## 二、为什么生产库禁止使用 MySQL 物理外键

### 1. 线上现象与关键日志
在做跨实例分表迁移和并行复制开启（`slave_parallel_type = LOGICAL_CLOCK`）后，同步链路频频中断，同时高频业务接口偶发父子表更新死锁：

```log
# 异构迁移 / 并行回放报错
ERROR 1452 (23000): Cannot add or update a child row: a foreign key constraint fails
  (`biz_db`.`biz_task_item`, CONSTRAINT `fk_task_item_parent`
   FOREIGN KEY (`task_id`) REFERENCES `biz_task` (`id`))

# 高并发更新父表期间，子表写入触发锁等待超时
ERROR 1205 (HY000): Lock wait timeout exceeded; try restarting transaction
```

### 2. 排查步骤
1. **盘点库内所有存量物理外键**：
   ```sql
   SELECT TABLE_NAME, CONSTRAINT_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
   FROM information_schema.KEY_COLUMN_USAGE
   WHERE TABLE_SCHEMA = 'biz_db' AND REFERENCED_TABLE_NAME IS NOT NULL;
   ```
2. **定位因外键引发的父表隐式共享锁冲突**：在并发锁等待时查询 `SELECT * FROM information_schema.INNODB_LOCKS;` 与 `INNODB_LOCK_WAITS`，确认子表 `INSERT` 正在等待父表主键上的 `S` 锁。
3. **验证清理影响并在线摘除**：确认代码层已补齐存在性校验与定时对账后，在低峰期通过 `ALTER TABLE biz_task_item DROP FOREIGN KEY fk_task_item_parent;` 摘除物理外键（注意保留普通二级索引 `idx_task_id`！）。

| 风险维度 | 生产表现与根因 |
| --- | --- |
| **主从/异构同步失败** | 并行复制或 DTS 同步时子表记录先于父表到达，直接报 `Error 1452` 阻断链路。 |
| **隐式锁升级死锁** | 写子表外键列会对父表行隐式加 `S` 锁，父子交叉更新极易触发死锁。 |
| **历史大表归档受阻** | 无法直接 `TRUNCATE` 或分批清理父表历史数据，DDL 变更成本极高。 |

---

## 三、UUID 无序主键插入如何把 MySQL CPU 打到 100%

### 1. 线上现象与关键日志
某流水表数据量涨到 400 万行后，原本平稳的写入接口在早高峰突然将 MySQL CPU 推上 95%，慢查询日志里出现大量单条 `INSERT` 耗时超过 800ms 的诡异记录：

```log
# MySQL Slow Query Log
# Time: 2026-12-22T09:32:14.812031Z
# Query_time: 0.942118  Lock_time: 0.000142  Rows_sent: 0  Rows_examined: 0
SET timestamp=1797931934;
INSERT INTO biz_call_log (id, tenant_id, payload, created_at)
VALUES ('f47ac10b-58cc-4372-a567-0e02b2c3d479', 1024, '...', '2026-12-22 09:32:13');
```

### 2. 排查步骤
1. **检查表结构确认聚簇主键类型**：`SHOW CREATE TABLE biz_call_log\G` 发现 `PRIMARY KEY (id)` 为 `VARCHAR(36)` 随机 UUIDv4。
2. **验证 InnoDB 页分裂与 Buffer Pool 随机读暴涨**：
   ```sql
   -- 1. 查看页分裂计数（MySQL 5.7+ / 开启 metrics）
   SELECT NAME, COUNT FROM information_schema.INNODB_METRICS
   WHERE NAME IN ('index_page_splits', 'index_page_merge_attempts', 'buffer_pool_reads');

   -- 2. 对比 Buffer Pool 物理磁盘读与逻辑读比例
   SHOW GLOBAL STATUS WHERE Variable_name IN (
     'Innodb_buffer_pool_read_requests', 'Innodb_buffer_pool_reads', 'Innodb_pages_written'
   );
   ```
   现场观察到 `index_page_splits` 每秒跃升数百次，`Innodb_buffer_pool_reads` 物理读占比暴涨，大量随机冷页被频繁换入换出。
3. **核对二级索引膨胀体积**：执行以下 SQL 核查索引页体积，可看到每个二级索引都冗余携带 36 字节随机字符串主键，体积是 `BIGINT` 主键的 2.5 倍以上：
   ```sql
   SELECT index_name,
          ROUND(stat_value * @@innodb_page_size / 1024 / 1024, 1) AS size_mb
   FROM mysql.innodb_index_stats
   WHERE table_name = 'biz_call_log' AND stat_name = 'size';
   ```

### 3. 根因与修复方案
InnoDB 聚簇索引按主键物理有序组织 B+Tree。随机 UUIDv4 导致每次写入都砸向树的随机中间页，引发剧烈页分裂与随机 I/O。

```sql
-- ✅ 推荐方案：趋势递增 BIGINT（Snowflake / UUIDv7）作为聚簇主键，防枚举 UUID 仅作唯一索引
CREATE TABLE biz_call_log (
  id BIGINT UNSIGNED NOT NULL PRIMARY KEY COMMENT 'Snowflake/趋势递增主键',
  biz_uuid CHAR(36) NOT NULL COMMENT '对外暴露防枚举标识',
  tenant_id BIGINT NOT NULL,
  created_at DATETIME NOT NULL,
  UNIQUE KEY uk_biz_uuid (biz_uuid),
  KEY idx_tenant_created (tenant_id, created_at)
) ENGINE=InnoDB;
```

---

## 四、MySQL 5.6 自增主键死锁：`INSERT ... ON DUPLICATE KEY UPDATE` 经典复现

### 1. 线上现象与关键日志
在 MySQL 5.6 集群中，高并发任务状态上报接口使用 `INSERT ... ON DUPLICATE KEY UPDATE`（简称 IODKU）更新带 `AUTO_INCREMENT` 主键 + 二级唯一索引的表，频繁抛出 `Error 1213` 死锁：

```log
# 应用侧异常
com.mysql.cj.jdbc.exceptions.MySQLTransactionRollbackException:
  Deadlock found when trying to get lock; try restarting transaction (Error Code: 1213)

# 执行 SHOW ENGINE INNODB STATUS\G 提取的核心死锁段
------------------------
LATEST DETECTED DEADLOCK
------------------------
*** (1) TRANSACTION:
TRANSACTION 48291044, ACTIVE 0 sec inserting
mysql tables in use 1, locked 1
LOCK WAIT 4 lock struct(s), heap size 1184, 2 row lock(s), undo log entries 1
INSERT INTO agent_daily_stat (agent_id, stat_date, call_cnt) VALUES (10086, '2026-12-20', 1)
  ON DUPLICATE KEY UPDATE call_cnt = call_cnt + 1
*** (1) WAITING FOR THIS LOCK TO BE GRANTED:
RECORD LOCKS space id 92 page no 4 n bits 80 index `uk_agent_date` of table `biz_db`.`agent_daily_stat`
  trx id 48291044 lock_mode X waiting

*** (2) TRANSACTION:
TRANSACTION 48291045, ACTIVE 0 sec inserting
LOCK WAIT 5 lock struct(s), heap size 1184, 3 row lock(s), undo log entries 1
INSERT INTO agent_daily_stat (agent_id, stat_date, call_cnt) VALUES (10086, '2026-12-20', 1)
  ON DUPLICATE KEY UPDATE call_cnt = call_cnt + 1
*** (2) HOLDS THE LOCK(S):
RECORD LOCKS space id 92 page no 4 n bits 80 index `uk_agent_date` of table `biz_db`.`agent_daily_stat`
  trx id 48291045 lock mode S
*** (2) WAITING FOR THIS LOCK TO BE GRANTED:
RECORD LOCKS space id 92 page no 4 n bits 80 index `uk_agent_date` of table `biz_db`.`agent_daily_stat`
  trx id 48291045 lock_mode X locks gap before rec insert intention waiting
*** WE ROLL BACK TRANSACTION (1)
```

### 2. 排查步骤
1. 立即执行 `SHOW ENGINE INNODB STATUS\G`（并可临时 `SET GLOBAL innodb_print_all_deadlocks = ON;` 将后续所有死锁落盘到 MySQL `error.log` 方便复盘）。
2. 检查自增锁模式与隔离级别：`SHOW VARIABLES WHERE Variable_name IN ('innodb_autoinc_lock_mode', 'tx_isolation', 'version');`——确认处于 MySQL 5.6 默认 `innodb_autoinc_lock_mode = 1` + `REPEATABLE-READ`。
3. 顺着死锁日志对比两个事务的 `HOLDS THE LOCK(S)` 与 `WAITING FOR THIS LOCK`：多个并发 IODKU 对同一唯一键先申请 `S` 锁判重，再同时升级 `X` 锁 / `insert intention` 间隙锁，同时伴随自增分配交错（MySQL 5.6 Bug #66301 类问题），形成循环等待。

### 3. 修复方案
- **代码层拆解热点 IODKU（最推荐）**：改为先 `UPDATE`，未命中再 `INSERT`，命中唯一键冲突时退避重做一次 `UPDATE`，彻底避开并发 `S -> X` 锁升级死锁：
  ```java
  int updated = statMapper.incrementCount(agentId, statDate);
  if (updated == 0) {
      try {
          statMapper.insertInit(agentId, statDate, 1);
      } catch (DuplicateKeyException e) {
          // 并发首插已被其他线程完成，直接重试 UPDATE 即可
          statMapper.incrementCount(agentId, statDate);
      }
  }
  ```
- **工程兜底**：避免单表挂多个二级唯一索引；拆分超大批量 IODKU；对 `Error 1213` 做好有限次（≤ 3 次）随机退避重试；条件允许时升级至 MySQL 5.7+ / 8.0。

---

## 五、JPA 的两大隐蔽坑：OSIV 拖长连接 + 与 MyBatis 混用不复用连接

### 1. 线上现象与关键日志
高峰期数据库本身 CPU 不到 20%，但业务服务却持续报数据库连接池耗尽超时；同时部分刚改造的接口出现「刚用 JPA 改完状态，紧接着 MyBatis 查出来还是旧值」的灵异现象：

```log
# 1. HikariCP 连接池打满报错
java.sql.SQLTransientConnectionException: HikariPool-1 - Connection is not available,
  request timed out after 30000ms. (active=30, idle=0, waiting=114, total=30)

# 2. 开启 leak-detection-threshold: 5000 后抓到的连接泄漏堆栈（真凶一目了然！）
WARN com.zaxxer.hikari.pool.ProxyLeakTask - Connection leak detection triggered for
  com.mysql.cj.jdbc.ConnectionImpl@5f184fc6 on thread http-nio-8080-exec-47
  at org.springframework.orm.jpa.support.OpenEntityManagerInViewInterceptor.preHandle(...)
  at com.example.web.OrderController.submit(OrderController.java:68)
  -- 此时线程实际卡在外部 HTTP 客户端 readTimeout 等待下游 4.8 秒！
```

### 2. 排查步骤
1. **核查 OSIV 启动警告**：检查 Spring Boot 启动日志，是否早已打印过一行被忽略的警告：
   ```log
   WARN JpaBaseConfiguration$JpaWebConfiguration - spring.jpa.open-in-view is enabled by default.
   ```
2. **开启连接泄漏检测抓现行**：在预发/灰度环境配置 `spring.datasource.hikari.leak-detection-threshold=5000`，立刻抓出连接在事务结束后依然被 Controller 持有的完整调用栈。
3. **验证 JPA 与 MyBatis 连接复用**：开启 `logging.level.org.springframework.jdbc.datasource.DataSourceUtils=DEBUG` 与 `org.mybatis.spring.SqlSessionUtils=DEBUG`，对比同一次 `@Transactional` 内两条日志打印的 `Connection` 对象哈希值是否一致——若不一致，说明事务管理器未统一绑定同一 `DataSource`，导致双倍占用连接且无法原子回滚！

### 3. 修复方案
```yaml
spring:
  jpa:
    open-in-view: false  # 强制关闭 OSIV，事务结束立刻归还 HikariCP 连接
  datasource:
    hikari:
      leak-detection-threshold: 10000
```
若项目必须混用 JPA 与 MyBatis，确保统一使用挂载同一 `DataSource` 的 `JpaTransactionManager`，并在「JPA 写 → MyBatis 读」边界显式调用 `entityManager.flush()`，在「MyBatis 写 → JPA 读」边界显式调用 `entityManager.clear()` 清空一级缓存。

---

## 六、JPA/Hibernate 百万级实体脏检查与 Auto Flush 如何打爆数据库 CPU

### 1. 线上现象与关键日志
某凌晨对账批处理任务并没有写任何 `save()` 或 `update()`，只是在事务里加载历史记录再执行了几次 `@Query` 校验查询，结果跑起来后应用 CPU 飙升、MySQL CPU 瞬间飙到 100%，随后触发接口全线雪崩：

```log
# 1. 开启 spring.jpa.properties.hibernate.generate_statistics=true 后的惊人指标
INFO org.hibernate.engine.internal.StatisticalLoggingSessionEventListener - Session Metrics {
    14820412 nanoseconds spent acquiring 1 JDBC connections;
    38910421900 nanoseconds spent executing 1 flushes (flushing a total of 1120480 entities and 420190 collections);
    9214011200 nanoseconds spent executing 24180 partial-flushes
}

# 2. jstack 抓取正在疯狂空转的业务线程
"batch-reconcile-1" #89 prio=5 runnable
   at org.hibernate.type.TypeHelper.findDirty(TypeHelper.java:320)
   at org.hibernate.persister.entity.AbstractEntityPersister.findDirty(AbstractEntityPersister.java:4682)
   at org.hibernate.event.internal.DefaultFlushEntityEventListener.dirtyCheck(DefaultFlushEntityEventListener.java:589)
   at org.hibernate.event.internal.AbstractFlushingEventListener.flushEverythingToExecutions(AbstractFlushingEventListener.java:93)
   at org.hibernate.event.internal.DefaultAutoFlushEventListener.onAutoFlush(DefaultAutoFlushEventListener.java:50)
   at org.hibernate.query.internal.AbstractProducedQuery.list(AbstractProducedQuery.java:1604)
```

### 2. 排查步骤
1. **看 `jstack` 热点栈**：若线程反复停在 `DefaultAutoFlushEventListener.onAutoFlush` → `dirtyCheck`，基本 100% 锁定是 Hibernate 一级缓存堆积海量受管实体引发的脏检查风暴。
2. **开 Hibernate Statistics 量化实体数量**：开启 `hibernate.generate_statistics=true`，观察单次 `flush` 扫描的 `entities` 与 `collections` 是否达到数十万/百万级，同时检查实体关联注解是否存在滥用的 `cascade = CascadeType.ALL` / `PERSIST`。
3. **核查 MySQL 侧执行 SQL**：通过 `SHOW FULL PROCESSLIST` 或慢日志确认是否有大量非预期的隐式 `UPDATE` 语句在查询前被批量刷出。

### 3. 修复方案
```java
// ✅ 1. 纯读查询声明 readOnly + DTO 投影 + Hibernate readOnly Hint，彻底跳过快照与脏检查
@Transactional(readOnly = true)
public List<OrderSummaryDTO> loadSummary(LocalDate day) {
    return entityManager.createQuery(
            "SELECT new com.example.dto.OrderSummaryDTO(o.id, o.amount) FROM Order o WHERE o.bizDay = :day",
            OrderSummaryDTO.class)
        .setParameter("day", day)
        .setHint("org.hibernate.readOnly", true)
        .getResultList();
}

// ✅ 2. 百万级清洗/批处理：主键游标分批 + 每批 flush/clear 释放一级缓存（或直接用 JdbcTemplate / StatelessSession）
long lastId = 0L;
while (true) {
    List<BizEntity> batch = repo.findTop500ByIdGreaterThanOrderByIdAsc(lastId);
    if (batch.isEmpty()) break;
    processBatch(batch);
    entityManager.flush();
    entityManager.clear(); // 关键：释放本批 500 个实体与快照，杜绝内存与脏检查膨胀
    lastId = batch.get(batch.size() - 1).getId();
}
```

---

## 七、依赖第三方写入的表：强制按「500 万量级」做容量与监控设计

### 1. 线上现象与关键日志
某张承接外部回调同步的表在评审时口头评估「每天最多几千条」，因此只建了主键和单列时间索引。三个月后上游做了一次全量历史重推，表行数在两天内暴涨至 640 万，后台列表页查询直接拖垮主库：

```sql
-- 故障现场 EXPLAIN 诊断结果：全表扫描 + 临时文件排序，单次查询 14.8 秒
EXPLAIN SELECT * FROM third_party_callback_log
WHERE tenant_id = 88 AND status = 'FAILED' ORDER BY id DESC LIMIT 100000, 20\G
-- type: ALL | key: NULL | rows: 6382910 | Extra: Using where; Using filesort
```

### 2. 排查与预防步骤
1. **建立每日表容量与增量巡检脚本**（监控接入 Prometheus / 告警群）：
   ```sql
   SELECT table_name, table_rows,
          ROUND((data_length + index_length) / 1024 / 1024, 1) AS total_mb
   FROM information_schema.TABLES
   WHERE table_schema = 'biz_db'
   ORDER BY table_rows DESC LIMIT 20;
   ```
2. **强制容量红线**：凡依赖外部/三方系统写入且无硬配额上限的表，评审阶段**强制按 ≥ 500 万行量级**设计覆盖联合索引（如 `KEY idx_tenant_status_id (tenant_id, status, id)`），分页接口强制采用游标翻页（`WHERE id < :lastId ORDER BY id DESC LIMIT 20`），并前置配置按月分区或 90 天冷归档任务。
