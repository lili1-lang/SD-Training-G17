# 3 分钟演示脚本（按验收标准走，不演计划外内容）

> 演示顺序严格对应 PRD §6 与《整体迭代计划》的 4 轮；全程使用 `pnpm verify` 与真实入口（`Fastify.inject()` / 本地启动后的 HTTP 请求）。
> 答辩现场教师会**随机指定一条 AC**，要求切到实现前提交跑红、切回当前跑绿；并随机点一名成员指认 `docs/defense/code-map.md` 中的关键文件。

## 0:00–0:30　一句话目标与状态机

- 目标：让实验室管理员核对借用、审批与逾期变简单，学生提交申请与归还时有据可查。
- 指着 `src/entities/BorrowRecord.ts` 说清状态机：`PENDING → APPROVED → RETURNED`，拒绝为 `REJECTED`，逾期用 `overdue=true` 标记、不改状态。
- 指着 `src/infra/data-source.ts` 说明 TypeORM Code First：`synchronize: true`、`dropSchema: false`，表结构唯一真源是实体类。

## 0:30–1:10　AC-1.1 → AC-1.2（迭代 2：借用与越权）

- 运行 `pnpm vitest run tests/iter-02.test.ts`。
- 指着 `tests/iter-02.test.ts:12`：学生 stu-1 借用 available=2 的设备 → 返回 201、`status=PENDING`、available 变 1。
- 指着 `tests/iter-02.test.ts:31`：同一学生调审批接口 → 403 `forbidden`，状态与库存均不变。
- 指认 `src/use-cases/submitBorrow.ts:19`：解释为什么申请即预占库存、为什么用 `In([...ACTIVE_STATUSES])` 统计在借数。

## 1:10–1:50　AC-2.1 → AC-2.3（迭代 3：审批与拒绝回滚）

- 运行 `pnpm vitest run tests/iter-03.test.ts`。
- 管理员审批通过 → `APPROVED`、库存不变；管理员拒绝 → `REJECTED`、库存恢复。
- 学生查他人借用单 → 403 且自己列表条数不变（AC-2.2）。
- 指认 `src/use-cases/reviewBorrow.ts:42`：拒绝分支在事务里 `available + 1`。

## 1:50–2:30　AC-3.1 → AC-3.3（迭代 5：并发与上限）

- 运行 `pnpm vitest run tests/iter-05.test.ts`。
- 重点讲 AC-3.1：`Promise.all` 并发申请最后 1 台 → 恰好 201 与 409，库存为 0。
- 指认 `src/use-cases/submitBorrow.ts:26` 的条件更新 `WHERE id = :id AND available >= 1`：这是不超卖的关键；再指 `src/domain/config.ts` 的 `maxConcurrentBorrows=2`（N=2 暂定、上线一周后按 `config.limits` 校准）。

## 2:30–3:00　AC-4.1 → AC-4.3（迭代 6：归还与逾期）与收尾

- 运行 `pnpm vitest run tests/iter-06.test.ts`。
- 归还确认后状态 `RETURNED`、库存加一；重复归还被拒 `already_returned`。
- AC-4.3：临时文件库以 2026-12-28 建库借期 1 天，关闭后以 2026-12-30 重开 → `overdue=true`，状态与库存不变。
- 最后跑 `pnpm verify`（`check` → `lint` → `test`，15 个测试全绿）与 `node tools/ac-coverage.mjs --iter 6`。

## 现场「先红后绿」一键演示

老师随机抽一条 AC 时，双击仓库根目录的 **`答辩演示-先红后绿.cmd`**，按提示输入轮次 `1/2/3/4`（分别对应 `iter-02/03/05/06`）：

1. 脚本先把 `src/` 临时移走（等价于回到实现前提交 `d7c98bd`，该提交尚无 `src/`），跑对应测试 → **红**（`Cannot find module '../src/app'`，1 failed）
2. 自动恢复 `src/`，再跑同一条测试 → **绿**（3 passed）
3. 结束后实现代码已完整恢复，工作区不留改动

手动等价命令（以 `iter-02` 为例）：

```
ren src src_bak
pnpm vitest run tests/iter-02.test.ts
ren src_bak src
pnpm vitest run tests/iter-02.test.ts
```

## 现场被问到时的兜底

- 「红→绿怎么证？」：打开 `docs/iter-NN/evidence.md`，有未实现时的真实失败输出原文与变异失败原文。
- 「为什么没做登录？」：PRD §9 与《选题说明》明确列为不做及代价（身份头模拟，真实上线需补认证）。
- 「AC-5.1/5.2 呢？」：《整体迭代计划》§3 逐条写了砍掉的代价，不假装做了。
