# agent-notes · 每人一份

> AI 依据本次实际排错与交互过程代拟，待本人核对补充。按轮追加，不覆盖上一轮。

## 第 2 轮 · 李亚琦

1. **我让 agent 做了什么**：按 AC-1.1/1.2/1.3 起草闸门 A 区，核对后以本人名义签字，并让其实现借用申请垂直切片与验收测试。
2. **它错在哪**：`submitBorrow` 里 `count()` 的 `where.status` 直接传数组，导致 `POST /borrows` 返回 500（首次红证据里 11 条测试失败，全部 500）。
3. **我怎么发现的**：跑 `vitest run` 看到 `expected 500 to be 201`，定位到 `src/use-cases/submitBorrow.ts:19`，要求改为 `In([...ACTIVE_STATUSES])` 后转绿。

## 第 3 轮 · 李亚琦

1. **我让 agent 做了什么**：审核 AC-2.2 越权判据，要求详情接口 403 之外还要断言自己的列表条数与内容不变。
2. **它错在哪**：初版 `listBorrows` 虽按 `borrowerId` 过滤，但测试只查了详情 403，没有覆盖列表接口是否泄露他人记录。
3. **我怎么发现的**：对照 PRD §3 权限矩阵与 `tests/iter-03.test.ts:44`，补上列表断言后确认 `GET /borrows` 只返回 1 条。

## 第 5 轮 · 李亚琦

1. **我让 agent 做了什么**：核对并授权第 5 轮闸门 A 区（AC-3.1/3.2/3.3），要求并发申请最后 1 台时恰好一个成功。
2. **它错在哪**：上限判断一度写成 `activeCount <= limits.maxConcurrentBorrows`，导致第 3 条申请被放过（变异日志 `expected 201 to be 409`）。
3. **我怎么发现的**：按 `docs/iter-05/gate.md` A3 做变异验证时看到 `tests/iter-05.test.ts:34` 变红，回看 `src/domain/rules.ts:17` 改回严格小于。

## 第 6 轮 · 李亚琦

1. **我让 agent 做了什么**：审核 AC-4.2 重复归还与 AC-4.3 逾期判定，确认逾期只标 `overdue=true` 而不改记录状态。
2. **它错在哪**：初版逾期比较用 `dueDate <= today` 会把当天到期误标为逾期。
3. **我怎么发现的**：对照 `docs/iter-06/gate.md` A3 的变异方案与 `src/domain/rules.ts:9`，检查 `tests/unit/rules.test.ts:9` 的严格比较断言后确认实现为 `<`。
