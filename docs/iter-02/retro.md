# retro.md · 第 2 轮复盘

## 第 2 轮（2026-12-28）

- **卡在哪 / 怎么解**：TypeORM count() 的 where.status 传数组时返回 500；解法：改用 In([...ACTIVE_STATUSES])。证据：src/use-cases/submitBorrow.ts:19 与 tests/iter-02.test.ts 首次运行的 500 输出。
- **代价**：砍掉管理员审批与归还（AC-2.x、AC-4.x），本轮只做申请垂直切片；不砍则半天内无法跑通端到端并留齐红绿证据。
- **下轮候选**：管理员审批与角色隔离（AC-2.1/2.2/2.3），已排进迭代 3。
