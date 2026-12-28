# 验收记录 · 第 3 轮（2026-12-28）

> 判定依据：本轮闸门 A 区 + `pnpm verify` + `node tools/ac-coverage.mjs --iter 3` 全绿。
> 验收员签名为**待另一组现场互验后填写**，本表不代签。

| 验收标准 | 判定条件（抄闸门 A1 一句话） | 负责人 | 证据（测试文件 / 命令输出 / 提交） | 判定 | 验收员 |
|---|---|---|---|---|---|
| AC-2.1 | 管理员审批通过，状态 APPROVED 且可借数不变 | 刘青青 | `tests/iter-03.test.ts:12、docs/iter-03/evidence.md` | 通过 | 待互验组签字 |
| AC-2.2 | 学生查他人记录被拒且自己列表不变 | 李亚琦 | `tests/iter-03.test.ts:31、docs/iter-03/evidence.md` | 通过 | 待互验组签字 |
| AC-2.3 | 管理员拒绝后状态 REJECTED 且库存释放 | 李亚琦 | `tests/iter-03.test.ts:48、docs/iter-03/evidence.md` | 通过 | 待互验组签字 |

## 未通过 / 阻断项

（无；12 条 AC 中本轮 3 条全部通过。若互验组判不通过，按阻断与否处置并写在此处。）

## 本轮覆盖自检

- [x] 闸门 A 区每条 AC 都出现在本表
- [x] 每条证据指向真实文件与 `evidence.md` 原文输出
- [x] `node tools/ac-coverage.mjs --iter 3` 通过
- [x] 负责人列两人都有

## 教师怎么用

只看本表 + 闸门 A 区；未做的计入分母。
