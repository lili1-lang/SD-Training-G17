# AC-4.1 事实清单（脚本抽取，0 token）



- 测试：tests/iter-06.test.ts
- 实现：src/app.ts（97 行）
- Given：请求头 `x-user-role=admin`、`x-user-id=admin-1`；借用单 R（id=1）`status="APPROVED"`、`deviceId=1`；设备 D `available=0`
- When：`POST /borrows/1/return`
- Then：返回 200 且 `status="RETURNED"`；设备 D 的 `available` 变为 1

## 分支

- if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });（src/app.ts:21）
- if (!id.success || id.data.role !== 'admin') return reply.code(403).send({ reason: 'forbidden' });（src/app.ts:27）
- if (!body?.name || typeof body.available !== 'number' || body.available < 0) {（src/app.ts:29）
- if (!id.success || id.data.role !== 'admin') return reply.code(403).send({ reason: 'forbidden' });（src/app.ts:38）
- if (typeof body?.available !== 'number' || body.available < 0) {（src/app.ts:40）
- if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });（src/app.ts:49）
- if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });（src/app.ts:55）
- if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });（src/app.ts:62）
- if (id.data.role !== 'student') return reply.code(403).send({ reason: 'forbidden' });（src/app.ts:63）
- if (!parsed.success) return reply.code(400).send({ reason: 'invalid_input', issues: parsed.error.issues });（src/app.ts:65）
- if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });（src/app.ts:72）
- if (id.data.role !== 'admin') return reply.code(403).send({ reason: 'forbidden' });（src/app.ts:73）
- if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });（src/app.ts:80）
- if (id.data.role !== 'admin') return reply.code(403).send({ reason: 'forbidden' });（src/app.ts:81）
- if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });（src/app.ts:88）
- if (id.data.role !== 'admin') return reply.code(403).send({ reason: 'forbidden' });（src/app.ts:89）

## 拒绝路径 / 返回

- 未见

## 边界

- if (!body?.name || typeof body.available !== 'number' || body.available < 0) {（src/app.ts:29）
- if (typeof body?.available !== 'number' || body.available < 0) {（src/app.ts:40）

## 副作用

- 未见

## 脚本读不懂的点

- 判据里的"RETURNED"在实现里没出现
- 判据 Given 提到 0，实现用 `< 0` 比较——临界值含不含？（off-by-one 常在这里）（src/app.ts:29）
- 判据 Given 提到 0，实现用 `< 0` 比较——临界值含不含？（off-by-one 常在这里）（src/app.ts:40）

> 本清单**没有经过语义理解**：它只说"代码里有哪些形式的判断与返回"，
> 不说"这些判断是否对应判据"。后者交给 `--ask` 或人。
