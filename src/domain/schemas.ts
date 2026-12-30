import { z } from 'zod';

export const identitySchema = z.object({
  role: z.enum(['student', 'admin']),
  id: z.string().min(1),
});

export const createBorrowSchema = z.object({
  deviceId: z.number().int().positive(),
  days: z.number().int().min(1).max(7),
});

export type Identity = z.infer<typeof identitySchema>;
