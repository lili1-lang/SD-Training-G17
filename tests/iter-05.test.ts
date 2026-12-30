import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

type App = Awaited<ReturnType<typeof createApp>>;
const STUDENT = { 'x-user-role': 'student', 'x-user-id': 'stu-1' };
const STUDENT2 = { 'x-user-role': 'student', 'x-user-id': 'stu-2' };
const ADMIN = { 'x-user-role': 'admin', 'x-user-id': 'admin-1' };

let app: App;
beforeEach(async () => { app = await createApp(':memory:', '2026-12-28'); });
afterEach(async () => { await app.close(); });

describe('迭代 5 · 并发与数量上限', () => {
  it('AC-3.1 两人同时申请最后 1 台 @ac AC-3.1', async () => {
    const dev = await app.inject({ method: 'POST', url: '/devices', headers: ADMIN, payload: { name: '万用表', available: 1 } });
    const [a, b] = await Promise.all([
      app.inject({ method: 'POST', url: '/borrows', headers: STUDENT, payload: { deviceId: dev.json().id, days: 3 } }),
      app.inject({ method: 'POST', url: '/borrows', headers: STUDENT2, payload: { deviceId: dev.json().id, days: 3 } }),
    ]);
    const codes = [a.statusCode, b.statusCode].sort();
    expect(codes).toEqual([201, 409]);
    const failed = a.statusCode === 409 ? a : b;
    expect(failed.json().reason).toBe('out_of_stock');
    expect((await app.inject({ method: 'GET', url: '/devices', headers: ADMIN })).json().devices[0].available).toBe(0);
    const all = await app.inject({ method: 'GET', url: '/borrows', headers: ADMIN });
    expect(all.json().borrows).toHaveLength(1);
  });

  it('AC-3.2 超过同时借用上限 @ac AC-3.2', async () => {
    const dev = await app.inject({ method: 'POST', url: '/devices', headers: ADMIN, payload: { name: '万用表', available: 3 } });
    for (let i = 0; i < 2; i++) {
      const r = await app.inject({ method: 'POST', url: '/borrows', headers: STUDENT, payload: { deviceId: dev.json().id, days: 3 } });
      expect(r.statusCode).toBe(201);
    }
    const res = await app.inject({ method: 'POST', url: '/borrows', headers: STUDENT, payload: { deviceId: dev.json().id, days: 3 } });
    expect(res.statusCode).toBe(409);
    expect(res.json().reason).toBe('limit_exceeded');
    expect((await app.inject({ method: 'GET', url: '/borrows', headers: ADMIN })).json().borrows).toHaveLength(2);
    expect((await app.inject({ method: 'GET', url: '/devices', headers: ADMIN })).json().devices[0].available).toBe(1);
  });

  it('AC-3.3 可借数为 0 时申请 @ac AC-3.3', async () => {
    const dev = await app.inject({ method: 'POST', url: '/devices', headers: ADMIN, payload: { name: '万用表', available: 0 } });
    const res = await app.inject({ method: 'POST', url: '/borrows', headers: STUDENT, payload: { deviceId: dev.json().id, days: 3 } });
    expect(res.statusCode).toBe(409);
    expect(res.json().reason).toBe('out_of_stock');
    expect((await app.inject({ method: 'GET', url: '/borrows', headers: ADMIN })).json().borrows).toHaveLength(0);
    expect((await app.inject({ method: 'GET', url: '/devices', headers: ADMIN })).json().devices[0].available).toBe(0);
  });
});
