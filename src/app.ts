import Fastify from 'fastify';
import { createDataSource } from './infra/data-source';
import { identitySchema, createBorrowSchema } from './domain/schemas';
import { submitBorrow } from './use-cases/submitBorrow';
import { approveBorrow, rejectBorrow } from './use-cases/reviewBorrow';
import { returnBorrow } from './use-cases/returnBorrow';
import { createDevice, setDeviceStock, listDevices, getBorrow, listBorrows } from './use-cases/queries';

export async function createApp(database = ':memory:', today = '2026-12-28') {
  const ds = createDataSource(database);
  await ds.initialize();
  const app = Fastify();

  const identityOf = (headers: Record<string, unknown>) =>
    identitySchema.safeParse({ role: headers['x-user-role'], id: headers['x-user-id'] });

  const idParam = (raw: unknown) => Number(raw);

  app.get('/devices', async (req, reply) => {
    const id = identityOf(req.headers as Record<string, unknown>);
    if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });
    return reply.code(200).send({ devices: await listDevices(ds) });
  });

  app.post('/devices', async (req, reply) => {
    const id = identityOf(req.headers as Record<string, unknown>);
    if (!id.success || id.data.role !== 'admin') return reply.code(403).send({ reason: 'forbidden' });
    const body = req.body as { name?: string; available?: number };
    if (!body?.name || typeof body.available !== 'number' || body.available < 0) {
      return reply.code(400).send({ reason: 'invalid_input' });
    }
    const r = await createDevice(ds, { name: body.name, available: body.available });
    return reply.code(201).send(r);
  });

  app.patch('/devices/:id/stock', async (req, reply) => {
    const id = identityOf(req.headers as Record<string, unknown>);
    if (!id.success || id.data.role !== 'admin') return reply.code(403).send({ reason: 'forbidden' });
    const body = req.body as { available?: number };
    if (typeof body?.available !== 'number' || body.available < 0) {
      return reply.code(400).send({ reason: 'invalid_input' });
    }
    const r = await setDeviceStock(ds, idParam((req.params as { id: string }).id), body.available);
    return reply.code(r.status).send(r.ok ? r.data : { reason: r.reason });
  });

  app.get('/borrows', async (req, reply) => {
    const id = identityOf(req.headers as Record<string, unknown>);
    if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });
    return reply.code(200).send({ borrows: await listBorrows(ds, id.data, today) });
  });

  app.get('/borrows/:id', async (req, reply) => {
    const id = identityOf(req.headers as Record<string, unknown>);
    if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });
    const r = await getBorrow(ds, idParam((req.params as { id: string }).id), id.data, today);
    return reply.code(r.status).send(r.ok ? r.data : { reason: r.reason });
  });

  app.post('/borrows', async (req, reply) => {
    const id = identityOf(req.headers as Record<string, unknown>);
    if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });
    if (id.data.role !== 'student') return reply.code(403).send({ reason: 'forbidden' });
    const parsed = createBorrowSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ reason: 'invalid_input', issues: parsed.error.issues });
    const r = await submitBorrow(ds, id.data, parsed.data, today);
    return reply.code(r.status).send(r.ok ? r.data : { reason: r.reason });
  });

  app.post('/borrows/:id/approve', async (req, reply) => {
    const id = identityOf(req.headers as Record<string, unknown>);
    if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });
    if (id.data.role !== 'admin') return reply.code(403).send({ reason: 'forbidden' });
    const r = await approveBorrow(ds, idParam((req.params as { id: string }).id), id.data.id);
    return reply.code(r.status).send(r.ok ? r.data : { reason: r.reason });
  });

  app.post('/borrows/:id/reject', async (req, reply) => {
    const id = identityOf(req.headers as Record<string, unknown>);
    if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });
    if (id.data.role !== 'admin') return reply.code(403).send({ reason: 'forbidden' });
    const r = await rejectBorrow(ds, idParam((req.params as { id: string }).id), id.data.id);
    return reply.code(r.status).send(r.ok ? r.data : { reason: r.reason });
  });

  app.post('/borrows/:id/return', async (req, reply) => {
    const id = identityOf(req.headers as Record<string, unknown>);
    if (!id.success) return reply.code(401).send({ reason: 'unauthorized' });
    if (id.data.role !== 'admin') return reply.code(403).send({ reason: 'forbidden' });
    const r = await returnBorrow(ds, idParam((req.params as { id: string }).id));
    return reply.code(r.status).send(r.ok ? r.data : { reason: r.reason });
  });

  app.addHook('onClose', async () => { await ds.destroy(); });
  return app;
}
