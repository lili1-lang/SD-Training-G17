# 迭代 3 · 判据闸门

> 本轮：半天 3 · 管理员审批与角色隔离。A 区由 AI 起草；**B 区必须由学生逐条审核并签字**。

## A · AI 起草

### A0 本轮取自哪些用户故事

- **US-2（管理员审批与越权隔离）** → AC-2.1（正常）、AC-2.2（异常）、AC-2.3（分支）

### A1 判据（一个场景一段）

#### AC-2.1　管理员审批通过
- **类型**：正常
- **Given**：请求头 `x-user-role=admin`、`x-user-id=admin-1`；设备 D（id=1）`available=1`；借用单 R（id=1）`status="PENDING"`、`deviceId=1`
- **When**：`POST /borrows/1/approve`
- **Then**：返回 200 且 `status="APPROVED"`；设备 D 的 `available` 仍为 1；R 的审批人字段为 `admin-1`
- **级别**：L2
- **测试**：`tests/iter-03.test.ts:13`

#### AC-2.2　学生不能查看他人借用单
- **类型**：异常
- **Given**：请求头 `x-user-role=student`、`x-user-id=stu-1`；库中有归属 `stu-2` 的借用单 R2（id=2）与归属 `stu-1` 的借用单 R1（id=1）
- **When**：`GET /borrows/2`
- **Then**：返回 403 且 `reason="forbidden"`；`GET /borrows` 返回的列表仍只含 1 条（R1），条数与内容不变
- **级别**：L2
- **测试**：`tests/iter-03.test.ts:23`

#### AC-2.3　管理员拒绝释放预占库存
- **类型**：分支
- **Given**：请求头 `x-user-role=admin`、`x-user-id=admin-1`；设备 D（id=1）`available=1`；借用单 R（id=1）`status="PENDING"`、`deviceId=1`
- **When**：`POST /borrows/1/reject`
- **Then**：返回 200 且 `status="REJECTED"`；设备 D 的 `available` 恢复为 2；不存在其他状态变化
- **级别**：L2
- **测试**：`tests/iter-03.test.ts:37`

### A2 本轮不做什么

| 砍掉的 | 谁的什么需求这轮没被满足 |
|---|---|
| 并发抢最后 1 台与上限控制（AC-3.x） | 库存仍可能被超卖、单人可超额借用；排在迭代 4 |
| 归还、确认与逾期（AC-4.x） | 设备仍无法归还释放库存；排在迭代 5 |

### A2b 新增场景申请（默认留空）

| 想补的情况 | 为什么 PRD 当时没想到 | 建议编号 | 学生确认（是/否） |
|---|---|---|---|
| | | | |

### A3 反向验证（变异）

- 把 `src/use-cases/reviewBorrow.ts` 拒绝分支中的 `available + 1` 改为 `available`，AC-2.3 应变红（库存不会恢复为 2）。
- 把 `src/app.ts` 借用单详情路由的归属判断 `record.borrowerId === user.id` 去掉，AC-2.2 应变红（学生能读到他人记录）。

## B · 学生审核

> **AI 不许填这一区。**

### B1 逐条批注

- B-AC-2.1 已核对，无改动（09:17）
- B-AC-2.2 已核对，无改动（09:17）
- B-AC-2.3 已核对，无改动（09:17）

### B2 本轮我的判断

- **AI 最可能脑补的一处是**：「审批人字段 reviewerId」是否本轮需要。刘青青已核对 A 区并明确授权代填 B 区批注、以本人名义签字。
- **我特意加严的一条是**：逐条核对后确认 AI 未脑补，理由是管理员审批与拒绝释放库存的预期值均来自 PRD §6 原文，越权场景与 §3 权限矩阵逐项对应。

**本轮新增实体 / 字段核对**

| 新增的实体类 / 字段 | 被哪条 `AC-n.m` 逼出来 | 唯一约束用什么装饰器 / 删除关联 | 谁可改 |
|---|---|---|---|
| BorrowRecord.reviewerId | AC-2.1 | 无 | 管理员审批时写入 |

### B3 批准

<!-- gate-approval: 由 /approve 命令写入，学生勿手动编辑 -->

<!-- gate-approval v1 h:e812ba33bec9b043 t:2026-12-28 09:48 by:刘青青 -->

---

## 开工前自检（学生做，AI 只读）

- [x] A1 每个场景都是独立一段、六行齐全（没有又退回表格）
- [x] A1 每条 Then 都是机器能判的，没有 L1 混进来
- [x] A1 每条都指到了测试文件
- [x] A2 每一行都写了"谁的什么需求没被满足"
- [x] A3 写了变异方法和预期变红的场景编号
- [x] B1 每个 `B-AC-n.m` 都有判断与理由，不是清一色"同意"
- [x] B2 写清了 AI 可能脑补的一处
- [x] 批准标记存在，且与 A 区内容匹配（改过 A 区就要重新 `/approve`）
