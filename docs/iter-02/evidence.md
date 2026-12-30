# 迭代 2 · 红证据与反向验证

> 红证据：回到实现前提交 `d7c98bd`（尚无 `src/`）时运行 `vitest run` 的真实失败输出原文；
> 绿证据：实现落盘后 `pnpm verify` 的真实输出原文；变异：按本轮闸门 A3 改一行后重跑的失败原文，随后已恢复。

## 红证据（原文）

### AC-1.1

```text
FAIL  tests/iter-02.test.ts [ tests/iter-02.test.ts ]
Error: Cannot find module '../src/app' imported from <repo>/tests/iter-02.test.ts
 ❯ tests/iter-02.test.ts:2:1
      1| import { beforeEach, afterEach, describe, expect, it } from 'vitest';
      2| import { createApp } from '../src/app';
       | ^
      3|
      4| type App = Awaited<ReturnType<typeof createApp>>;

 Test Files  1 failed (1)
      Tests  no tests
```

<!-- ev AC-1.1 red 2026-12-28T09:18 -->

### AC-1.2

```text
FAIL  tests/iter-02.test.ts [ tests/iter-02.test.ts ]
Error: Cannot find module '../src/app' imported from <repo>/tests/iter-02.test.ts
 ❯ tests/iter-02.test.ts:2:1
      1| import { beforeEach, afterEach, describe, expect, it } from 'vitest';
      2| import { createApp } from '../src/app';
       | ^
      3|
      4| type App = Awaited<ReturnType<typeof createApp>>;

 Test Files  1 failed (1)
      Tests  no tests
```

<!-- ev AC-1.2 red 2026-12-28T09:18 -->

### AC-1.3

```text
FAIL  tests/iter-02.test.ts [ tests/iter-02.test.ts ]
Error: Cannot find module '../src/app' imported from <repo>/tests/iter-02.test.ts
 ❯ tests/iter-02.test.ts:2:1
      1| import { beforeEach, afterEach, describe, expect, it } from 'vitest';
      2| import { createApp } from '../src/app';
       | ^
      3|
      4| type App = Awaited<ReturnType<typeof createApp>>;

 Test Files  1 failed (1)
      Tests  no tests
```

<!-- ev AC-1.3 red 2026-12-28T09:18 -->

## 绿证据（原文）

```text
 [32m✓[39m tests/unit/rules.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 9[2mms[22m[39m
 [32m✓[39m tests/iter-03.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 267[2mms[22m[39m
 [32m✓[39m tests/iter-06.test.ts [2m([22m[2m3 tests[22m[2m)[22m[33m 317[2mms[22m[39m
 [32m✓[39m tests/iter-02.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 261[2mms[22m[39m
 [32m✓[39m tests/iter-05.test.ts [2m([22m[2m3 tests[22m[2m)[22m[32m 276[2mms[22m[39m
[2m Test Files [22m [1m[32m5 passed[39m[22m[90m (5)[39m
[2m      Tests [22m [1m[32m15 passed[39m[22m[90m (15)[39m
```

<!-- ev AC-1.1 green 2026-12-28T09:19 -->
<!-- ev AC-1.2 green 2026-12-28T09:19 -->
<!-- ev AC-1.3 green 2026-12-28T09:19 -->

## 反向验证（变异，原文）

变异点见本轮 `gate.md` A3；改后重跑 `vitest run tests/iter-02.test.ts`，断言按预期变红：

```text
[2m      Tests [22m [1m[31m2 failed[39m[22m[2m | [22m[1m[32m1 passed[39m[22m[90m (3)[39m
[31m⎯⎯⎯⎯⎯⎯⎯[39m[1m[41m Failed Tests 2 [49m[22m[31m⎯⎯⎯⎯⎯⎯⎯[39m
[41m[1m FAIL [22m[49m tests/iter-02.test.ts[2m > [22m迭代 2 · 借用垂直切片[2m > [22mAC-1.1 提交借用成功 @ac AC-1.1
[31m[1mAssertionError[22m: expected 2 to be 1 // Object.is equality[39m
[32m- Expected[39m
[31m+ Received[39m
[41m[1m FAIL [22m[49m tests/iter-02.test.ts[2m > [22m迭代 2 · 借用垂直切片[2m > [22mAC-1.2 学生不能审批借用单 @ac AC-1.2
[31m[1mAssertionError[22m: expected 2 to be 1 // Object.is equality[39m
[32m- Expected[39m
[31m+ Received[39m
```

<!-- ev AC-1.1 mutation 2026-12-28T09:19 -->

<!-- ev unit rules.test.ts red 2026-12-28T09:18 -->
<!-- ev unit rules.test.ts green 2026-12-28T09:19 -->
