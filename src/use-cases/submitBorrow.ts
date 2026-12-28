import { In, type DataSource } from 'typeorm';
import { Device } from '../entities/Device';
import { BorrowRecord } from '../entities/BorrowRecord';
import { ACTIVE_STATUSES, addDays, canBorrowMore } from '../domain/rules';
import type { Identity } from '../domain/schemas';

export type UseCaseResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; reason: string };

export async function submitBorrow(
  ds: DataSource,
  identity: Identity,
  body: { deviceId: number; days: number },
  today: string,
): Promise<UseCaseResult<BorrowRecord>> {
  const activeCount = await ds.getRepository(BorrowRecord).count({
    where: { borrowerId: identity.id, status: In([...ACTIVE_STATUSES]) },
  });
  if (!canBorrowMore(activeCount)) {
    return { ok: false, status: 409, reason: 'limit_exceeded' };
  }

  return ds.transaction(async (manager) => {
    const updated = await manager
      .createQueryBuilder()
      .update(Device)
      .set({ available: () => 'available - 1' })
      .where('id = :id AND available >= 1', { id: body.deviceId })
      .execute();
    if (!updated.affected) {
      return { ok: false, status: 409, reason: 'out_of_stock' };
    }
    const record = manager.create(BorrowRecord, {
      deviceId: body.deviceId,
      borrowerId: identity.id,
      status: 'PENDING',
      days: body.days,
      dueDate: addDays(today, body.days),
      reviewerId: null,
      createdAt: today,
    });
    const saved = await manager.save(record);
    return { ok: true, status: 201, data: saved };
  });
}
