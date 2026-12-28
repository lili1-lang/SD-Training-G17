import type { DataSource } from 'typeorm';
import { Device } from '../entities/Device';
import { BorrowRecord } from '../entities/BorrowRecord';
import type { UseCaseResult } from './submitBorrow';

export async function approveBorrow(
  ds: DataSource,
  id: number,
  reviewerId: string,
): Promise<UseCaseResult<BorrowRecord>> {
  return ds.transaction(async (manager) => {
    const repo = manager.getRepository(BorrowRecord);
    const record = await repo.findOneBy({ id });
    if (!record) return { ok: false, status: 404, reason: 'not_found' };
    if (record.status !== 'PENDING') return { ok: false, status: 409, reason: 'invalid_state' };
    record.status = 'APPROVED';
    record.reviewerId = reviewerId;
    const saved = await repo.save(record);
    return { ok: true, status: 200, data: saved };
  });
}

export async function rejectBorrow(
  ds: DataSource,
  id: number,
  reviewerId: string,
): Promise<UseCaseResult<BorrowRecord>> {
  return ds.transaction(async (manager) => {
    const repo = manager.getRepository(BorrowRecord);
    const record = await repo.findOneBy({ id });
    if (!record) return { ok: false, status: 404, reason: 'not_found' };
    if (record.status !== 'PENDING') return { ok: false, status: 409, reason: 'invalid_state' };
    record.status = 'REJECTED';
    record.reviewerId = reviewerId;
    const saved = await repo.save(record);
    await manager
      .createQueryBuilder()
      .update(Device)
      .set({ available: () => 'available + 1' })
      .where('id = :id', { id: record.deviceId })
      .execute();
    return { ok: true, status: 200, data: saved };
  });
}
