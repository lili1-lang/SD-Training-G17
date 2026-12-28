import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

type App = Awaited<ReturnType<typeof createApp>>;
const STUDENT = { 'x-user-role': 'student', 'x-user-id': 'stu-1' };
const ADMIN = { 'x-user-role': 'admin', 'x-user-id': 'admin-1' };

let app: App;
beforeEach(async () => { app = await createApp(':memory:', '2026-12-28'); });
afterEach(async () => { await app.close(); });

describe('迭代 3 · 管理员审批与角色隔离', () => {
  it('AC-2.1 管理员审批通过 @ac AC-2.1', async () => {
    const dev = await app.inject({ method: 'POST', url: '/devices', headers: ADMIN, payload: { name: '示波器', available: 2 } });
    const br = await app.inject({ method: 'POST', url: '/borrows', headers: STUDENT, payload: { deviceId: dev.json().id, days: 3 } });
    const res = await app.inject({ method: 'POST', url: `/borrows/${br.json().id}/approve`, headers: ADMIN });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ status: 'APPROVED', reviewerId: 'admin-1' });
    const list = await app.inject({ method: 'GET', url: '/devices', headers: ADMIN });
    expect(list.json().devices[0].available).toBe(1);
  });

  it('AC-2.2 学生不能查看他人借用单 @ac AC-2.2', async () => {
    const dev = await app.inject({ method: 'POST', url: '/devices', headers: ADMIN, payload: { name: '示波器', available: 3 } });
    const r1 = await app.inject({ method: 'POST', url: '/borrows', headers: STUDENT, payload: { deviceId: dev.json().id, days: 3 } });
    const r2 = await app.inject({ method: 'POST', url: '/borrows', headers: { 'x-user-role': 'student', 'x-user-id': 'stu-2' }, payload: { deviceId: dev.json().id, days: 3 } });
    expect(r1.statusCode).toBe(201);
    expect(r2.statusCode).toBe(201);
    const res = await app.inject({ method: 'GET', url: `/borrows/${r2.json().id}`, headers: STUDENT });
    expect(res.statusCode).toBe(403);
    expect(res.json().reason).toBe('forbidden');
    const list = await app.inject({ method: 'GET', url: '/borrows', headers: STUDENT });
    expect(list.json().borrows).toHaveLength(1);
    expect(list.json().borrows[0].id).toBe(r1.json().id);
  });

  it('AC-2.3 管理员拒绝释放预占库存 @ac AC-2.3', async () => {
    const dev = await app.inject({ method: 'POST', url: '/devices', headers: ADMIN, payload: { name: '示波器', available: 2 } });
    const br = await app.inject({ method: 'POST', url: '/borrows', headers: STUDENT, payload: { deviceId: dev.json().id, days: 3 } });
    expect((await app.inject({ method: 'GET', url: '/devices', headers: ADMIN })).json().devices[0].available).toBe(1);
    const res = await app.inject({ method: 'POST', url: `/borrows/${br.json().id}/reject`, headers: ADMIN });
    expect(res.statusCode).toBe(200);
    expect(res.json().status).toBe('REJECTED');
    expect((await app.inject({ method: 'GET', url: '/devices', headers: ADMIN })).json().devices[0].available).toBe(2);
  });
});
