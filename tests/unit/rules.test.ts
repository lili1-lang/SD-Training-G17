import { describe, expect, it } from 'vitest';
import { addDays, isOverdue, canBorrowMore } from '../../src/domain/rules';

describe('纯业务规则单元测试', () => {
  it('addDays 跨月正确', () => {
    expect(addDays('2026-12-28', 7)).toBe('2027-01-04');
  });
  it('isOverdue 仅严格早于当天算逾期', () => {
    expect(isOverdue('2026-12-27', '2026-12-28')).toBe(true);
    expect(isOverdue('2026-12-28', '2026-12-28')).toBe(false);
    expect(isOverdue(null, '2026-12-28')).toBe(false);
  });
  it('canBorrowMore 按上限 2 判断', () => {
    expect(canBorrowMore(1)).toBe(true);
    expect(canBorrowMore(2)).toBe(false);
  });
});
