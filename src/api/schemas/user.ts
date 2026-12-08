import { z } from 'zod';

export const user = z.object({
  id: z.number().int(),
  email: z.email(),
  displayedName: z.string(),
  isActive: z.boolean(),
  lastLogin: z.iso.datetime().nullable(),
});

export const session = z.object({
  user,
  token: z.jwt(),
  expiration: z.object({ hours: z.number() }),
  loginTime: z.iso.datetime(),
});

export type User = z.infer<typeof user>;
export type Session = z.infer<typeof session>;
