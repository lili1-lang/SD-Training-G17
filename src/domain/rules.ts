import { limits } from './config';

export const ACTIVE_STATUSES = ['PENDING', 'APPROVED'] as const;

export function isOverdue(dueDate: string | null, today: string): boolean {
  if (!dueDate) return false;
  return dueDate < today;
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function canBorrowMore(activeCount: number): boolean {
  return activeCount < limits.maxConcurrentBorrows;
}
