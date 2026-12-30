import { beforeEach, afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

type App = Awaited<ReturnType<typeof createApp>>;
const STUDENT = { 'x-user-role': 'student', 'x-user-id': 'stu-1' };
const ADMIN = { 'x-user-role': 'admin', 'x-user-id': 'admin-1' };

let app: App;
beforeEach(async () => { app = await createApp(':memory:', '2026-12-28'); });
afterEach(async () => { await app.close(); });

describe('迭代 2 · 借用垂直切片', () => {
  it('AC-1.1 提交借用成功 @ac AC-1.1', async () => {
    const dev = await app.inject({ method: 'POST', url: '/devices', headers: ADMIN, payload: { name: '示波器', available: 2 } });
    expect(dev.statusCode).toBe(201);
    const res = await app.inject({ method: 'POST', url: '/borrows', headers: STUDENT, payload: { deviceId: dev.json().id, days: 3 } });
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ status: 'PENDING', borrowerId: 'stu-1' });
    const list = await app.inject({ method: 'GET', url: '/devices', headers: STUDENT });
    expect(list.json().devices[0].available).toBe(1);
  });

  it('AC-1.2 学生不能审批借用单 @ac AC-1.2', async () => {
    const dev = await app.inject({ method: 'POST', url: '/devices', headers: ADMIN, payload: { name: '示波器', available: 2 } });
    const br = await app.inject({ method: 'POST', url: '/borrows', headers: STUDENT, payload: { deviceId: dev.json().id, days: 3 } });
    const res = await app.inject({ method: 'POST', url: `/borrows/${br.json().id}/approve`, headers: STUDENT });
    expect(res.statusCode).toBe(403);
    expect(res.json().reason).toBe('forbidden');
    const got = await app.inject({ method: 'GET', url: `/borrows/${br.json().id}`, headers: ADMIN });
    expect(got.json().status).toBe('PENDING');
    const list = await app.inject({ method: 'GET', url: '/devices', headers: STUDENT });
    expect(list.json().devices[0].available).toBe(1);
  });

  it('AC-1.3 空设备列表 @ac AC-1.3', async () => {
    const res = await app.inject({ method: 'GET', url: '/devices', headers: STUDENT });
    expect(res.statusCode).toBe(200);
    expect(res.json().devices).toEqual([]);
  });
});
