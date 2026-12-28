import type { DataSource } from 'typeorm';
import { Device } from '../entities/Device';
import { BorrowRecord } from '../entities/BorrowRecord';
import { isOverdue } from '../domain/rules';
import type { Identity } from '../domain/schemas';
import type { UseCaseResult } from './submitBorrow';

export async function createDevice(
  ds: DataSource,
  body: { name: string; available: number },
): Promise<Device> {
  return ds.getRepository(Device).save(
    ds.getRepository(Device).create({ name: body.name, available: body.available }),
  );
}

export async function setDeviceStock(
  ds: DataSource,
  id: number,
  available: number,
): Promise<UseCaseResult<Device>> {
  const repo = ds.getRepository(Device);
  const device = await repo.findOneBy({ id });
  if (!device) return { ok: false, status: 404, reason: 'not_found' };
  device.available = available;
  return { ok: true, status: 200, data: await repo.save(device) };
}

export async function listDevices(ds: DataSource): Promise<Device[]> {
  return ds.getRepository(Device).find({ order: { id: 'ASC' } });
}

export async function getBorrow(
  ds: DataSource,
  id: number,
  identity: Identity,
  today: string,
): Promise<UseCaseResult<Record<string, unknown>>> {
  const record = await ds.getRepository(BorrowRecord).findOneBy({ id });
  if (!record) return { ok: false, status: 404, reason: 'not_found' };
  if (identity.role === 'student' && record.borrowerId !== identity.id) {
    return { ok: false, status: 403, reason: 'forbidden' };
  }
  return {
    ok: true,
    status: 200,
    data: { ...record, overdue: isOverdue(record.dueDate, today) },
  };
}

export async function listBorrows(
  ds: DataSource,
  identity: Identity,
  today: string,
): Promise<Record<string, unknown>[]> {
  const repo = ds.getRepository(BorrowRecord);
  const rows = identity.role === 'admin'
    ? await repo.find({ order: { id: 'ASC' } })
    : await repo.findBy({ borrowerId: identity.id });
  return rows.map((r) => ({ ...r, overdue: isOverdue(r.dueDate, today) }));
}
