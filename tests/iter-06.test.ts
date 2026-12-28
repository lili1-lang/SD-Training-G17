import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rmSync } from 'node:fs';
import { createApp } from '../src/app';

type App = Awaited<ReturnType<typeof createApp>>;
const STUDENT = { 'x-user-role': 'student', 'x-user-id': 'stu-1' };
const ADMIN = { 'x-user-role': 'admin', 'x-user-id': 'admin-1' };

let app: App;
beforeEach(async () => { app = await createApp(':memory:', '2026-12-28'); });
afterEach(async () => { await app.close(); });

describe('迭代 6 · 归还、确认与逾期', () => {
  it('AC-4.1 归还并释放库存 @ac AC-4.1', async () => {
    const dev = await app.inject({ method: 'POST', url: '/devices', headers: ADMIN, payload: { name: '示波器', available: 1 } });
    const br = await app.inject({ method: 'POST', url: '/borrows', headers: STUDENT, payload: { deviceId: dev.json().id, days: 3 } });
    await app.inject({ method: 'POST', url: `/borrows/${br.json().id}/approve`, headers: ADMIN });
    const res = await app.inject({ method: 'POST', url: `/borrows/${br.json().id}/return`, headers: ADMIN });
    expect(res.statusCode).toBe(200);
    expect(res.json().status).toBe('RETURNED');
    expect((await app.inject({ method: 'GET', url: '/devices', headers: ADMIN })).json().devices[0].available).toBe(1);
  });

  it('AC-4.2 重复归还被拒 @ac AC-4.2', async () => {
    const dev = await app.inject({ method: 'POST', url: '/devices', headers: ADMIN, payload: { name: '示波器', available: 1 } });
    const br = await app.inject({ method: 'POST', url: '/borrows', headers: STUDENT, payload: { deviceId: dev.json().id, days: 3 } });
    await app.inject({ method: 'POST', url: `/borrows/${br.json().id}/approve`, headers: ADMIN });
    await app.inject({ method: 'POST', url: `/borrows/${br.json().id}/return`, headers: ADMIN });
    const res = await app.inject({ method: 'POST', url: `/borrows/${br.json().id}/return`, headers: ADMIN });
    expect(res.statusCode).toBe(409);
    expect(res.json().reason).toBe('already_returned');
    expect((await app.inject({ method: 'GET', url: '/devices', headers: ADMIN })).json().devices[0].available).toBe(1);
  });

  it('AC-4.3 逾期判定 @ac AC-4.3', async () => {
    const dbFile = join(tmpdir(), 'sd-g17-ac43.db');
    rmSync(dbFile, { force: true });
    try {
      await app.close();
      app = await createApp(dbFile, '2026-12-28');
      const dev = await app.inject({ method: 'POST', url: '/devices', headers: ADMIN, payload: { name: '示波器', available: 1 } });
      const br = await app.inject({ method: 'POST', url: '/borrows', headers: STUDENT, payload: { deviceId: dev.json().id, days: 1 } });
      expect(br.json().dueDate).toBe('2026-12-29');
      await app.inject({ method: 'POST', url: `/borrows/${br.json().id}/approve`, headers: ADMIN });
      await app.close();
      app = await createApp(dbFile, '2026-12-30');
      const res = await app.inject({ method: 'GET', url: `/borrows/${br.json().id}`, headers: ADMIN });
      expect(res.statusCode).toBe(200);
      expect(res.json().overdue).toBe(true);
      expect(res.json().status).toBe('APPROVED');
      expect((await app.inject({ method: 'GET', url: '/devices', headers: ADMIN })).json().devices[0].available).toBe(0);
    } finally {
      await app.close();
      rmSync(dbFile, { force: true });
    }
  });
});
