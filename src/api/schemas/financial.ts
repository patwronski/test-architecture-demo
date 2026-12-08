import { z } from 'zod';

export const transaction = z.object({
  id: z.number().int(),
  type: z.enum(['income', 'expense']),
  amount: z.number().positive(),
  description: z.string(),
  category: z.string(),
  referenceId: z.number().int().nullable(),
  timestamp: z.iso.datetime(),
  balanceBefore: z.number(),
  balanceAfter: z.number(),
});

export const account = z.object({
  id: z.number().int(),
  userId: z.number().int(),
  balance: z.number(),
  currency: z.literal('ROL'),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  transactions: z.array(transaction),
});

export const statistics = z.object({
  currentBalance: z.number(),
  totalIncome: z.number(),
  totalExpenses: z.number(),
  totalTransferred: z.number(),
  transactionCount: z.number().int(),
  categories: z.record(z.string(), z.unknown()),
  monthlyStats: z.record(z.string(), z.unknown()),
});

export const transactionPage = z.object({
  transactions: z.array(transaction),
  total: z.number().int(),
  limit: z.number().int(),
  offset: z.number().int(),
  hasMore: z.boolean(),
});

export const accountResponse = z.object({ account }).transform((body) => body.account);
export const statisticsResponse = z.object({ statistics }).transform((body) => body.statistics);
export const transactionResponse = z.object({ transaction }).transform((body) => body.transaction);

export type Account = z.infer<typeof account>;
export type Statistics = z.infer<typeof statistics>;
export type Transaction = z.infer<typeof transaction>;
