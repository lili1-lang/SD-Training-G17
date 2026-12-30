# SD-Training-G17

《软件开发项目实训》第 17 组仓库（完整提交目录，含源码、测试、门禁工具、过程证据与实训报告）。

## 快速查看（作业导览）

| 要看什么 | 点这里 |
|---|---|
| 一页作业展示 | [index.html](index.html) |
| 需求文档 / PRD（v1.0 定稿） | [docs/需求文档.md](docs/%E9%9C%80%E6%B1%82%E6%96%87%E6%A1%A3.md) |
| 整体迭代计划 | [docs/整体迭代计划.md](docs/%E6%95%B4%E4%BD%93%E8%BF%AD%E4%BB%A3%E8%AE%A1%E5%88%92.md) |
| 选题说明 | [docs/选题说明.md](docs/%E9%80%89%E9%A2%98%E8%AF%B4%E6%98%8E.md) |
| Pi 真实盘问（/topic、/needs，含被推翻假设） | [docs/grill/](docs/grill/) |
| 3 分钟答辩脚本与代码导览 | [docs/defense/demo-script.md](docs/defense/demo-script.md) · [code-map.md](docs/defense/code-map.md) |
| 实训报告 | [《软件开发项目实训》实训报告.docx](%E3%80%8A%E8%BD%AF%E4%BB%B6%E5%BC%80%E5%8F%91%E9%A1%B9%E7%9B%AE%E5%AE%9E%E8%AE%AD%E3%80%8B%E5%AE%9E%E8%AE%AD%E6%8A%A5%E5%91%8A.docx) |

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
