# 代码导览图（半天 7 结项整理）

## 目录骨架（半天 2 开工前搭好）

```text
SD-Training-G17/
├─ package.json          # 仅四个脚本：check / lint / test / verify
├─ tsconfig.json         # experimentalDecorators: true，module ESNext + Bundler
├─ vitest.config.ts
├─ .gitignore
├─ src/
│  ├─ entities/          # 带装饰器的实体类：表结构唯一真源（逐轮增量）
│  │  ├─ Device.ts
│  │  └─ BorrowRecord.ts
│  ├─ domain/            # Zod 输入 schema + 纯业务规则 + config 常量
│  │  ├─ config.ts
│  │  ├─ rules.ts
│  │  └─ schemas.ts
│  ├─ use-cases/         # 一个业务动作一个函数
│  │  ├─ submitBorrow.ts
│  │  ├─ reviewBorrow.ts
│  │  ├─ returnBorrow.ts
│  │  └─ queries.ts
│  ├─ infra/
│  │  └─ data-source.ts  # DataSource 唯一组装处
│  └─ app.ts             # Fastify 入口：身份头 → Zod → 用例 → 响应
├─ tests/
│  ├─ iter-02.test.ts    # AC-1.1 / AC-1.2 / AC-1.3
│  ├─ iter-03.test.ts    # AC-2.1 / AC-2.2 / AC-2.3
│  ├─ iter-05.test.ts    # AC-3.1 / AC-3.2 / AC-3.3
│  ├─ iter-06.test.ts    # AC-4.1 / AC-4.2 / AC-4.3
│  └─ unit/rules.test.ts # 纯业务规则单元测试
└─ docs/                 # 过程文档（grill / iter-NN / trace / defense）
```

## 逐轮增量实体类清单

| 轮次 | 新增实体类 / 字段 | 对应 AC |
|---|---|---|
| iter-02 | `Device(id, name, available)`、`BorrowRecord(id, deviceId, borrowerId, status, days, dueDate, reviewerId, createdAt)` | AC-1.1、AC-1.3 |
| iter-03 | `BorrowRecord.reviewerId` 写入审批人 | AC-2.1 |
| iter-05 | 无新增实体（新增 `src/domain/config.ts` 的 `maxConcurrentBorrows=2`、`maxLoanDays=7`） | AC-3.2 |
| iter-06 | `BorrowRecord.dueDate` 逾期判定（与 AC-1.1 借期一起写入） | AC-4.3 |

## 自动生成的表结构与 DataSource 配置

**DataSource**：`src/infra/data-source.ts` 使用 `type: 'better-sqlite3'`、`database` 默认 `:memory:`、`entities: [Device, BorrowRecord]`、`synchronize: true`、`dropSchema: false`。测试默认 `:memory:` 真库；AC-4.3 用临时文件库关闭后重开验证持久化与跨天逾期。

**表结构（由实体类装饰器生成，无手写 DDL）**：

| 表 | 列 | 类型 / 约束 |
|---|---|---|
| `devices` | `id` | integer，主键自增 |
| | `name` | varchar(80) |
| | `available` | integer |
| `borrow_records` | `id` | integer，主键自增 |
| | `deviceId` | integer |
| | `borrowerId` | varchar(50) |
| | `status` | varchar(20)，`PENDING / APPROVED / REJECTED / RETURNED` |
| | `days` | integer |
| | `dueDate` | varchar(10)，nullable（ISO 日期） |
| | `reviewerId` | varchar(50)，nullable |
| | `createdAt` | varchar(30) |

## 关键入口与答辩指认点

| 文件 | 职责 | 指认要点 |
|---|---|---|
| `src/use-cases/submitBorrow.ts:19` | 借用上限 + 事务内条件更新库存 | `WHERE id = :id AND available >= 1` 保证并发下恰好一个成功（AC-3.1），`In([...ACTIVE_STATUSES])` 统计在借数（AC-3.2） |
| `src/use-cases/reviewBorrow.ts` | 审批通过与拒绝释放库存 | 拒绝时事务内 `available + 1`（AC-2.3） |
| `src/use-cases/returnBorrow.ts` | 归还释放库存与重复归还拒绝 | 仅 `APPROVED` 可归还，重复归还返回 `already_returned`（AC-4.2） |
| `src/domain/rules.ts:9` | `isOverdue` 严格小于比较 | `dueDate < today`，当天到期不算逾期（AC-4.3） |
| `src/app.ts` | 身份头解析、Zod 校验、路由与错误码 | `x-user-role` / `x-user-id` 模拟已登录；越权返回 403 `forbidden`（AC-1.2、AC-2.2） |
