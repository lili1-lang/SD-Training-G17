# SD-Training-G17

《软件开发项目实训》第 17 组仓库（完整提交目录，含源码、测试、门禁工具、过程证据与实训报告）。

## 选题

面向实验室场景的设备借用与审批系统——设计与实现

## 组成员

| 姓名 | 学号 | 角色 / 主要职责 |
|---|---|---|
| 李亚琦 | 2024010940108 | 需求拆解、边界与并发判据；主审并签字 iter-02、iter-05 |
| 刘青青 | 2024010940109 | 证据复核、权限与逾期判据、答辩材料；主审并签字 iter-03、iter-06 |

## 技术栈

TypeScript + TypeORM + better-sqlite3 + Vitest + pnpm（半天 2 开工前搭骨架）

## 常用命令

```bash
pnpm verify                       # 类型检查 + lint + 全部测试
node tools/gate-check.mjs         # 门禁核验
node tools/plan-check.mjs         # PRD ↔ 迭代计划一致性
node tools/approve.mjs N --by 名字 # 学生签字（AI 不得代签）
node tools/trace-report.mjs       # 期末：学情分析 + 报告素材
```

## 课程规则

见根目录 `AGENTS.md`（对 Pi / Codex / WorkBuddy 自动生效）。
