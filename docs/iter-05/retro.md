# retro.md · 第 5 轮复盘

## 第 5 轮（2026-12-28）

- **卡在哪 / 怎么解**：上限判断写成 <= 会让第 3 条申请被放过；解法：canBorrowMore 用严格小于，并把上限收敛到 src/domain/config.ts 的 maxConcurrentBorrows。证据：src/domain/rules.ts:17 与变异日志 expected 201 to be 409。
- **代价**：砍掉归还确认与逾期（AC-4.x），本轮专攻并发与上限；不砍则库存增减与并发条件更新同轮叠加，风险不可控。
- **下轮候选**：归还确认与逾期判定（AC-4.1/4.2/4.3），已排进迭代 6。
